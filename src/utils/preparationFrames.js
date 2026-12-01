// A full-size contact sheet samples the whole preparation. Nearby sheets supply
// every original frame, so a long flick can land anywhere at the same resolution.
export function createPreparationRenderer(canvas, frames, profile, onReady) {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return null;
  const { width, height, sheets } = profile;
  canvas.width = width;
  canvas.height = height;

  const last = frames.count - 1;
  const perSheet = frames.columns * frames.rows;
  const detailTiles = new Array(frames.count);
  const anchorTiles = [], guideTiles = [];
  const cache = new Map();
  const prefetch = !navigator.connection?.saveData;
  let anchorImage, guideImage, anchorsSettled = false;
  let focus = -1, direction = 1, pending = 0, wanted = [];
  let active = true, visible = false;
  let paintedLeft, paintedRight, paintedMix = -1;

  function decode(url, complete) {
    const image = new Image();
    image.decoding = 'async';
    const done = () => { if (active) complete(image); };
    const fail = () => { if (active) complete(null); };
    if (image.decode) {
      image.src = url;
      image.decode().then(done, fail);
    } else {
      image.onload = done;
      image.onerror = fail;
      image.src = url;
    }
    return image;
  }

  function tile(image, cell, columns, frame) {
    return { image, x: (cell % columns) * width, y: Math.floor(cell / columns) * height, frame };
  }

  function loadGuide(url, step, tiles, settled) {
    return decode(url, image => {
      if (image) {
        for (let cell = 0; cell <= Math.ceil(last / step); cell++) {
          tiles.push(tile(image, cell, frames.guideColumns, Math.min(cell * step, last)));
        }
        onReady();
      }
      settled();
    });
  }

  function trim() {
    for (const [index, entry] of cache) {
      if (entry.loading || wanted.includes(index)) continue;
      const start = index * perSheet;
      detailTiles.fill(undefined, start, start + perSheet);
      cache.delete(index);
    }
  }

  function requestSheet(index) {
    const entry = { loading: true };
    cache.set(index, entry);
    pending++;
    entry.image = decode(sheets[index], image => {
      pending--;
      entry.loading = false;
      if (image && wanted.includes(index)) {
        const start = index * perSheet;
        for (let cell = 0; cell < perSheet && start + cell <= last; cell++) {
          detailTiles[start + cell] = tile(image, cell, frames.columns, start + cell);
        }
        onReady();
      }
      trim();
      pump();
    });
  }

  function pump() {
    if (!visible) return;
    // A few anchors cover the whole action while the denser guide is in flight.
    if (anchorsSettled && !guideImage) {
      guideImage = loadGuide(profile.guide, frames.guideStep, guideTiles, () => {
        if (guideTiles.length) { anchorTiles.length = 0; anchorImage = null; }
      });
    }
    for (const index of wanted) {
      if (pending >= (anchorsSettled ? 2 : 1)) break;
      if (!cache.has(index)) requestSheet(index);
    }
  }

  function prepare(position, travelDirection) {
    if (!visible) return;
    const index = Math.floor(Math.min(last, Math.max(0, position)) / perSheet);
    if (!anchorImage && !anchorsSettled) {
      anchorImage = loadGuide(profile.anchors, frames.anchorStep, anchorTiles, () => {
        anchorsSettled = true;
        pump();
      });
    }
    if (focus === index && direction === travelDirection) return;
    focus = index;
    direction = travelDirection;
    wanted = (prefetch ? [index, index + direction, index - direction] : [index])
      .filter(i => i >= 0 && i < sheets.length);
    trim();
    pump();
  }

  function draw(tile) {
    context.drawImage(tile.image, tile.x, tile.y, width, height, 0, 0, width, height);
  }

  function paint(position) {
    if (!visible) return;
    const frame = Math.max(0, Math.min(last, position));
    const lo = detailTiles[Math.floor(frame)];
    const hi = detailTiles[Math.ceil(frame)];
    let left = lo || guideTiles[Math.floor(frame / frames.guideStep)] || anchorTiles[Math.floor(frame / frames.anchorStep)];
    let right = hi || guideTiles[Math.ceil(frame / frames.guideStep)] || anchorTiles[Math.ceil(frame / frames.anchorStep)];
    if (!left && !right) return;
    left ??= right;
    right ??= left;
    let mix = right.frame === left.frame ? 0 : Math.round(255 * (frame - left.frame) / (right.frame - left.frame)) / 255;
    if (mix >= 1) { left = right; mix = 0; }
    if (mix <= 0) { right = left; mix = 0; }
    if (paintedLeft === left && paintedRight === right && paintedMix === mix) return;

    draw(left);
    if (mix > 0) {
      context.globalAlpha = mix;
      draw(right);
      context.globalAlpha = 1;
    }
    paintedLeft = left;
    paintedRight = right;
    paintedMix = mix;
    if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = '';
    const nearest = String(Math.round(frame));
    if (canvas.dataset.frame !== nearest) canvas.dataset.frame = nearest;
    const detail = lo && hi ? 'full' : guideTiles.length ? 'guide' : 'anchors';
    if (canvas.dataset.detail !== detail) canvas.dataset.detail = detail;
  }

  return {
    prepare, paint,
    setVisible(value) {
      if (!value) focus = -1;
      visible = value;
    },
    destroy() {
      active = visible = false;
      anchorImage?.removeAttribute('src');
      guideImage?.removeAttribute('src');
      for (const { image, loading } of cache.values()) if (loading) image.removeAttribute('src');
      cache.clear();
      anchorTiles.length = guideTiles.length = detailTiles.length = 0;
      paintedLeft = paintedRight = null;
      canvas.width = canvas.height = 1;
      delete canvas.dataset.ready;
      delete canvas.dataset.frame;
      delete canvas.dataset.detail;
    },
  };
}
