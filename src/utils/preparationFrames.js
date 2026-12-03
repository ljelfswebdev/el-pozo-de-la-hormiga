// Keep full-resolution frames near the playhead and a sparse guide for jumps.
export function createPreparationRenderer(canvas, frames, profile, onReady) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return null;

  const { width, height, sheets } = profile;
  canvas.width = width;
  canvas.height = height;

  const last = frames.count - 1;
  const sheetSize = frames.columns * frames.rows;
  const saveData = Boolean(navigator.connection?.saveData);
  const requests = new Set();
  const loaded = new Map();
  const pending = new Set();
  const failed = new Set();
  const poster = canvas.parentElement.querySelector('picture img');

  let visible = false;
  let active = true;
  let target = -1;
  let wanted = [];
  let guide;
  let guideRequested = false;
  let previousFrame;
  let previousImage;

  function request(url, complete, priority) {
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

  function pump() {
    if (!visible || target < 0) return;

    const limit = saveData ? 1 : 2;
    for (const index of wanted) {
      if (pending.size >= limit) break;
      if (loaded.has(index) || pending.has(index) || failed.has(index)) continue;
      pending.add(index);
      request(sheets[index], image => {
        pending.delete(index);
        if (!image) failed.add(index);
        else if (wanted.includes(index)) {
          loaded.set(index, image);
          onReady();
        }
        pump();
      }, index === wanted[0] ? 'high' : 'auto');
    }

    if (!guideRequested && (!saveData || failed.has(wanted[0]))) {
      guideRequested = true;
      request(profile.guide, image => {
        guide = image;
        if (guide) onReady();
      }, 'low');
    }
  }

  function prepare(position, direction) {
    if (!visible) return;
    target = Math.max(0, Math.min(last, Math.round(position)));
    const index = Math.floor(target / sheetSize);
    wanted = saveData ? [index] : [index, index + direction, index + 2 * direction, index - direction]
      .filter(candidate => candidate >= 0 && candidate < sheets.length);
    for (const cached of loaded.keys()) {
      if (!wanted.includes(cached)) loaded.delete(cached);
    }
    pump();
  }

  function paint(position) {
    if (!visible) return;
    const frame = Math.max(0, Math.min(last, Math.round(position)));
    const exact = loaded.get(Math.floor(frame / sheetSize));
    let image = exact;
    let pose = frame;
    let tile = frame % sheetSize;
    let columns = frames.columns;
    let detail = 'full';

    if (!exact) {
      const step = frames.guideStep;
      tile = Math.round(frame / step);
      // The final guide cell holds the last source frame even when it falls
      // between the regularly spaced guide frames.
      if (last - frame < Math.abs(frame - tile * step)) tile = Math.ceil(last / step);
      pose = Math.min(last, tile * step);
      const nearby = loaded.get(Math.floor(pose / sheetSize));
      if (nearby) {
        image = nearby;
        tile = pose % sheetSize;
      } else if (guide && frame) {
        image = guide;
        columns = frames.guideColumns;
        detail = 'guide';
      } else if (!frame && poster?.naturalWidth) {
        image = poster;
        pose = 0;
      } else {
        // Keep the last sharp pose on screen while a distant sheet loads.
        return;
      }
    }

    if (image === previousImage && pose === previousFrame) return;
    if (image === poster) {
      const w = Math.min(poster.naturalWidth, poster.naturalHeight * width / height);
      const h = w * height / width;
      context.drawImage(poster, (poster.naturalWidth - w) / 2, (poster.naturalHeight - h) / 2, w, h, 0, 0, width, height);
    } else {
      context.drawImage(image, tile % columns * width, Math.floor(tile / columns) * height, width, height, 0, 0, width, height);
    }
    previousImage = image;
    previousFrame = pose;
    canvas.dataset.ready = '';
    canvas.dataset.frame = String(pose);
    canvas.dataset.detail = detail;
  }

  function posterReady() {
    onReady();
  }

  poster?.addEventListener('load', posterReady);

  return {
    prepare, paint,
    setVisible(value) {
      visible = value;
      if (!visible) target = -1;
    },
    destroy() {
      active = visible = false;
      poster?.removeEventListener('load', posterReady);
      for (const image of requests) image.removeAttribute('src');
      requests.clear();
      loaded.clear();
      guide = previousImage = undefined;
      canvas.width = canvas.height = 1;
      delete canvas.dataset.ready;
      delete canvas.dataset.frame;
      delete canvas.dataset.detail;
    },
  };
}
