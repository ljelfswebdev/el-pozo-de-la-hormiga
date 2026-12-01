// Load a small overview and consecutive strips of original poses before spending
// bandwidth on the full-size photographs. Only the selected scene has a renderer.
export function createPreparationRenderer(canvas, frames, profile, onReady) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return null;
  const { width, height, motion, sheets } = profile;
  canvas.width = width;
  canvas.height = height;
  const last = frames.count - 1;
  const detailSize = frames.columns * frames.rows;
  const motionSize = motion ? motion.columns * motion.rows : 1;
  const motionStatus = new Array(motion?.sheets.length || 0).fill('idle');
  const motionFrames = [], detailFrames = [], overviewFrames = [];
  const detailCache = new Map(), requests = new Set();
  const saveData = Boolean(navigator.connection?.saveData);
  const poster = canvas.parentElement.querySelector('picture img');
  let firstFrame, overviewStep = frames.guideStep, overviewStarted = false, overviewSettled = false;
  let motionPending = 0, motionFinished = 0, detailPending = false;
  let visible = false, active = true, stopped = false, stopTimer;
  let target = -1, direction = 1, detailIndex = -1, wanted = [];
  let previousLeft, previousRight, previousMix;

  function request(url, complete, priority = 'auto') {
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = priority;
    requests.add(image);
    function finish(result) {
      requests.delete(image);
      image.onload = image.onerror = null;
      if (active) complete(result);
    }
    if (image.decode) {
      image.src = url;
      image.decode().then(() => finish(image), () => finish(null));
    } else {
      image.onload = () => finish(image);
      image.onerror = () => finish(null);
      image.src = url;
    }
  }

  function readPoster() {
    if (!poster?.naturalWidth) return;
    const w = Math.min(poster.naturalWidth, poster.naturalHeight * width / height);
    const h = w * height / width;
    firstFrame = { image: poster, x: (poster.naturalWidth - w) / 2, y: (poster.naturalHeight - h) / 2,
      w, h, frame: 0, level: 'full' };
    onReady();
  }
  poster?.addEventListener('load', readPoster);
  readPoster();

  function cell(image, index, columns, w, h, frame, level) {
    return { image, x: index % columns * w, y: Math.floor(index / columns) * h, w, h, frame, level };
  }

  function unpack(image, index, size, columns, w, h, tiles, level) {
    const start = index * size;
    for (let i = 0; i < size && start + i <= last; i++) {
      tiles[start + i] = cell(image, i, columns, w, h, start + i, level);
    }
  }

  function loadOverview(track) {
    request(track.url, image => {
      overviewSettled = true;
      if (!image && track.url !== profile.guide) {
        loadOverview({ url: profile.guide, width, height, columns: frames.guideColumns, step: frames.guideStep });
        pump();
        return;
      }
      if (image) {
        overviewStep = track.step;
        for (let i = 0; i <= Math.ceil(last / overviewStep); i++) {
          overviewFrames[i] = cell(image, i, track.columns, track.width, track.height,
            Math.min(last, i * overviewStep), 'overview');
        }
        onReady();
      }
      pump();
    }, 'high');
  }

  function nextMotionSheet() {
    const current = Math.floor(target / motionSize);
    if (motionStatus[current] === 'idle') return current;
    if (!saveData) {
      for (let offset = 1; offset < motionStatus.length; offset++) {
        if (motionStatus[current + offset * direction] === 'idle') return current + offset * direction;
        if (motionStatus[current - offset * direction] === 'idle') return current - offset * direction;
      }
    }
    return -1;
  }

  function loadMotion(index) {
    motionStatus[index] = 'loading';
    motionPending++;
    request(motion.sheets[index], image => {
      motionPending--;
      motionFinished++;
      motionStatus[index] = image ? 'ready' : 'failed';
      if (image) {
        unpack(image, index, motionSize, motion.columns, motion.width, motion.height, motionFrames, 'motion');
        onReady();
      }
      pump();
    }, 'high');
  }

  function trimDetail() {
    for (const [index, state] of detailCache) {
      if (state === 'loading' || wanted.includes(index)) continue;
      detailFrames.fill(undefined, index * detailSize, (index + 1) * detailSize);
      detailCache.delete(index);
    }
  }

  function loadDetail(index) {
    detailPending = true;
    detailCache.set(index, 'loading');
    request(sheets[index], image => {
      detailPending = false;
      detailCache.set(index, image ? 'ready' : 'failed');
      if (image && wanted.includes(index)) {
        unpack(image, index, detailSize, frames.columns, width, height, detailFrames, 'full');
        onReady();
      }
      trimDetail();
      pump();
    }, 'low');
  }

  function pump() {
    if (!visible || target < 0) return;
    if (!overviewStarted) {
      overviewStarted = true;
      loadOverview(motion?.overview || { url: profile.guide, width, height,
        columns: frames.guideColumns, step: frames.guideStep });
    }
    // Give the first small response the connection. It contains a real pose
    // every two source frames, including the end of the scene after a fast flick.
    if (!overviewSettled) return;
    const slots = saveData ? 1 : 2;
    while (motion && motionPending < slots) {
      const index = nextMotionSheet();
      if (index < 0) break;
      loadMotion(index);
    }
    if (detailPending) return;
    const complete = motionFinished === motionStatus.length;
    const localState = motionStatus[Math.floor(target / motionSize)];
    const idleDetail = stopped && target > 0 && (localState === 'ready' || localState === 'failed');
    if (!complete && !idleDetail) return;
    const candidates = complete && !saveData ? wanted.slice(0, 2) : [detailIndex];
    const next = candidates.find(index => !detailCache.has(index));
    if (next !== undefined) loadDetail(next);
  }

  function prepare(position, travelDirection) {
    if (!visible) return;
    const frame = Math.max(0, Math.min(last, position));
    if (frame !== target) {
      stopped = false;
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => { stopped = true; pump(); }, 160);
    }
    target = frame;
    const index = Math.floor(target / detailSize);
    if (index !== detailIndex || direction !== travelDirection) {
      detailIndex = index;
      direction = travelDirection;
      wanted = [index, index + direction, index - direction].filter(i => i >= 0 && i < sheets.length);
      trimDetail();
    }
    pump();
  }

  function sample(index, overviewIndex) {
    return detailFrames[index] || (index === 0 && firstFrame) || motionFrames[index] || overviewFrames[overviewIndex];
  }

  function draw(tile) {
    context.drawImage(tile.image, tile.x, tile.y, tile.w, tile.h, 0, 0, width, height);
  }

  function paint(position) {
    if (!visible) return;
    const frame = Math.max(0, Math.min(last, position));
    let left = sample(Math.floor(frame), Math.floor(frame / overviewStep));
    let right = sample(Math.ceil(frame), Math.ceil(frame / overviewStep));
    if (!left && !right) return;
    left ??= right;
    right ??= left;
    let mix = right.frame === left.frame ? 0 : Math.round(255 * (frame - left.frame) / (right.frame - left.frame)) / 255;
    if (mix >= 1) { left = right; mix = 0; }
    if (mix <= 0) { right = left; mix = 0; }
    if (previousLeft === left && previousRight === right && previousMix === mix) return;

    draw(left);
    if (mix) {
      context.globalAlpha = mix;
      draw(right);
      context.globalAlpha = 1;
    }
    previousLeft = left;
    previousRight = right;
    previousMix = mix;
    if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = '';
    const nearest = String(Math.round(frame));
    if (canvas.dataset.frame !== nearest) canvas.dataset.frame = nearest;
    const detail = left.level === right.level ? left.level : 'mixed';
    if (canvas.dataset.detail !== detail) canvas.dataset.detail = detail;
  }

  return {
    prepare, paint,
    setVisible(value) {
      visible = value;
      if (!visible) {
        clearTimeout(stopTimer);
        target = -1;
      }
    },
    destroy() {
      active = visible = false;
      clearTimeout(stopTimer);
      poster?.removeEventListener('load', readPoster);
      for (const image of requests) image.removeAttribute('src');
      requests.clear();
      detailCache.clear();
      overviewFrames.length = motionFrames.length = detailFrames.length = 0;
      previousLeft = previousRight = firstFrame = null;
      canvas.width = canvas.height = 1;
      delete canvas.dataset.ready;
      delete canvas.dataset.frame;
      delete canvas.dataset.detail;
    },
  };
}
