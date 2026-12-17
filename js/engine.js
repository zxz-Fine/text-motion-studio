// Deterministic Canvas 2D Text Animation Engine
window.TextAnim = window.TextAnim || {};

window.TextAnim.Engine = (() => {
  const findAnim = (list, id) => list.find((a) => a.id === id) || list[0];

  const getChars = (str) => Array.from(str || '');

  const layoutChars = (ctx, text, replaceText, cfg) => {
    const aChars = getChars(text || '炫酷文字动画');
    const bChars = getChars(replaceText || '');
    const maxLen = bChars.length > 0 ? Math.max(aChars.length, bChars.length) : aChars.length;
    const widths = [];
    let totalW = 0;

    for (let i = 0; i < maxLen; i++) {
      const ca = aChars[i] || '';
      const cb = bChars[i] || '';
      const wa = ca ? ctx.measureText(ca).width : 0;
      const wb = cb ? ctx.measureText(cb).width : 0;
      const w = Math.max(wa, wb, cfg.fontSize * 0.35);
      widths.push({ ca, cb, w });
      totalW += w + (i < maxLen - 1 ? cfg.letterSpacing : 0);
    }

    let x = cfg.width / 2 - totalW / 2;
    return widths.map((item) => {
      const cx = x + item.w / 2;
      x += item.w + cfg.letterSpacing;
      return { ca: item.ca, cb: item.cb, cx, w: item.w };
    });
  };

  const glyphCache = new Map();
  let fontGen = 0;

  const clearGlyphCache = () => {
    glyphCache.clear();
    fontGen++;
  };

  const getGlyphSprite = (char, cfg, colorOverride) => {
    const sw = colorOverride ? 0 : cfg.strokeWidth;
    const fill = colorOverride || cfg.textColor;
    const key = `${fontGen}|${char}|${cfg.fontWeight}|${cfg.fontSize}|${cfg.fontFamily}|${fill}|${sw}|${cfg.strokeColor}`;
    let entry = glyphCache.get(key);
    if (entry) return entry;

    if (glyphCache.size > 160) glyphCache.clear();
    const size = Math.ceil(cfg.fontSize * 2.4 + sw * 4);
    const half = size / 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    g.font = `${cfg.fontWeight} ${cfg.fontSize}px ${cfg.fontFamily}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (sw > 0) {
      g.lineJoin = 'round';
      g.lineWidth = sw * 2;
      g.strokeStyle = cfg.strokeColor;
      g.strokeText(char, half, half);
    }
    g.fillStyle = fill;
    g.fillText(char, half, half);
    entry = { canvas: c, half };
    glyphCache.set(key, entry);
    return entry;
  };

  const drawGlyph = (ctx, char, cfg, colorOverride) => {
    if (!char) return;
    const sp = getGlyphSprite(char, cfg, colorOverride);
    ctx.drawImage(sp.canvas, -sp.half, -sp.half);
  };

  const renderChar = (ctx, st, cx, cy, cfg) => {
    if (!st.char || st.alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, st.alpha));

    if (st.clipBottom != null || st.clipLeft != null) {
      ctx.beginPath();
      const x0 = st.clipLeft != null ? st.clipLeft : 0;
      const h = st.clipBottom != null ? cy + st.clipBottom : cfg.height;
      ctx.rect(x0, 0, cfg.width - x0, h);
      ctx.clip();
    }

    ctx.translate(cx + st.dx, cy + st.dy);
    if (st.rot) ctx.rotate(st.rot);
    if (st.skewX) ctx.transform(1, 0, st.skewX, 1, 0, 0);
    ctx.scale(st.scaleX, st.scaleY);

    if (st.blur > 0.4) {
      ctx.filter = `blur(${Math.min(20, st.blur).toFixed(1)}px)`;
    }
    if (cfg.shadowBlur > 0) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = cfg.shadowBlur;
      ctx.shadowOffsetY = Math.round(cfg.shadowBlur * 0.25);
    }

    if (st.glitchRGB > 0.5) {
      ctx.save();
      ctx.globalAlpha *= 0.72;
      ctx.translate(-st.glitchRGB, 0);
      drawGlyph(ctx, st.char, cfg, '#00f0ff');
      ctx.translate(st.glitchRGB * 2, 0);
      drawGlyph(ctx, st.char, cfg, '#ff0055');
      ctx.restore();
    }
    renderSlicedOrSolid(ctx, st, cfg);
    ctx.restore();
  };

  const renderSlicedOrSolid = (ctx, st, cfg) => {
    const fs = cfg.fontSize;
    if (Math.abs(st.sliceShift) > 0.5) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-fs * 2, -fs * 1.2, fs * 4, fs * 1.2);
      ctx.clip();
      ctx.translate(st.sliceShift, 0);
      drawGlyph(ctx, st.char, cfg);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(-fs * 2, 0, fs * 4, fs * 1.2);
      ctx.clip();
      ctx.translate(-st.sliceShift, 0);
      drawGlyph(ctx, st.char, cfg);
      ctx.restore();
    } else {
      drawGlyph(ctx, st.char, cfg);
    }

    if (st.showCursor) {
      const w = ctx.measureText(st.char).width;
      ctx.fillStyle = cfg.textColor;
      ctx.fillRect(w * 0.5 + 6, -fs * 0.45, Math.max(4, fs * 0.08), fs * 0.9);
    }
  };

  let layerCanvas = null;
  let layerCtx = null;

  const ensureLayer = (w, h) => {
    if (!layerCanvas || layerCanvas.width !== w || layerCanvas.height !== h) {
      layerCanvas = document.createElement('canvas');
      layerCanvas.width = w;
      layerCanvas.height = h;
      layerCtx = layerCanvas.getContext('2d');
    }
    layerCtx.clearRect(0, 0, w, h);
    return layerCtx;
  };

  const renderFrame = (ctx, t, cfg) => {
    const { width, height, inDur, holdDur, outDur } = cfg;
    ctx.save();
    ctx.fillStyle = cfg.bgColor;
    ctx.fillRect(0, 0, width, height);

    const ent = findAnim(window.TextAnim.Entrance, cfg.entranceId);
    const ext = findAnim(window.TextAnim.Exit, cfg.exitId);
    const loops = (cfg.loopIds || []).map((id) => findAnim(window.TextAnim.Loop, id));
    const hasShine = cfg.loopIds && cfg.loopIds.includes('shine-sweep');

    const drawCtx = hasShine ? ensureLayer(width, height) : ctx;
    drawCtx.font = `${cfg.fontWeight} ${cfg.fontSize}px ${cfg.fontFamily}`;
    drawCtx.textAlign = 'center';
    drawCtx.textBaseline = 'middle';

    const items = layoutChars(drawCtx, cfg.text, cfg.replaceText, cfg);
    const cy = height / 2;
    const inP = inDur > 0 ? Math.min(1, Math.max(0, t / inDur)) : 1;
    const holdP = holdDur > 0 ? Math.min(1, Math.max(0, (t - inDur) / holdDur)) : 1;
    const outStart = inDur + holdDur;
    const outP = outDur > 0 ? Math.min(1, Math.max(0, (t - outStart) / outDur)) : 0;
    let shinePos = null;

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const st = {
        char: it.ca, dx: 0, dy: 0, scaleX: 1, scaleY: 1,
        rot: 0, skewX: 0, alpha: 1, blur: 0,
        clipBottom: null, clipLeft: null, glitchRGB: 0, sliceShift: 0,
        showCursor: false, shinePos: null, extraGlyphs: null
      };
      const base = {
        t, i, n: items.length, char: it.ca, altChar: it.cb,
        cx: it.cx, cy,
        hasReplace: Boolean(cfg.replaceText && cfg.replaceText.trim().length > 0),
        fontSize: cfg.fontSize, width, height, params: cfg.params
      };

      if (t < inDur && inDur > 0) ent.apply(st, { ...base, p: inP });
      loops.forEach((lp) => lp.apply(st, { ...base, p: holdP, holdP }));
      if (t >= outStart && outDur > 0) ext.apply(st, { ...base, p: outP });
      if (st.shinePos != null) shinePos = st.shinePos;

      renderChar(drawCtx, st, it.cx, cy, cfg);
      if (st.extraGlyphs) {
        st.extraGlyphs.forEach((g) => renderChar(drawCtx, g, it.cx, cy, cfg));
      }
    }

    if (hasShine && shinePos != null) {
      drawCtx.save();
      drawCtx.globalCompositeOperation = 'source-atop';
      const x0 = width * shinePos;
      const g = drawCtx.createLinearGradient(x0 - 140, 0, x0 + 140, height * 0.6);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.85)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      drawCtx.fillStyle = g;
      drawCtx.fillRect(0, 0, width, height);
      drawCtx.restore();
      ctx.drawImage(layerCanvas, 0, 0);
    }
    ctx.restore();
  };

  return { renderFrame, clearGlyphCache };
})();
