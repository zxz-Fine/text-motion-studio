// Offline Frame-by-Frame MP4 Exporter (WebCodecs VideoEncoder + Mp4Muxer)
window.TextAnim = window.TextAnim || {};

window.TextAnim.Exporter = (() => {
  const CODECS = ['avc1.640032', 'avc1.4d002a', 'avc1.42001f'];

  async function pickCodec(width, height, fps, bitrate) {
    for (const codec of CODECS) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec, width, height, bitrate, framerate: fps
        });
        if (res.supported) return codec;
      } catch (_) {}
    }
    return null;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function exportMP4(cfg, onProgress) {
    if (typeof VideoEncoder === 'undefined' || typeof Mp4Muxer === 'undefined') {
      throw new Error('当前浏览器不支持 WebCodecs H.264 编码，请使用新版 Chrome 或 Edge 打开本页面。');
    }

    const width = cfg.width % 2 === 0 ? cfg.width : cfg.width - 1;
    const height = cfg.height % 2 === 0 ? cfg.height : cfg.height - 1;
    const fps = cfg.fps || 30;
    const totalDur = Math.max(0.5, cfg.inDur + cfg.holdDur + cfg.outDur);
    const totalFrames = Math.ceil(totalDur * fps);
    const bitrate = cfg.bitrate || 12_000_000;

    const codec = await pickCodec(width, height, fps, bitrate);
    if (!codec) {
      throw new Error('未找到可用的 H.264 硬件/软件编码器配置，请尝试降低分辨率或更换 Chrome/Edge。');
    }

    const muxer = new Mp4Muxer.Muxer({
      target: new Mp4Muxer.ArrayBufferTarget(),
      video: { codec: 'avc', width, height, frameRate: fps },
      fastStart: 'in-memory'
    });

    let encodeErr = null;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => { encodeErr = err; }
    });

    encoder.configure({ codec, width, height, bitrate, framerate: fps });

    if (document.fonts && document.fonts.load) {
      try {
        await document.fonts.load(`${cfg.fontWeight} ${cfg.fontSize}px ${cfg.fontFamily}`, (cfg.text || '') + (cfg.replaceText || ''));
        await document.fonts.ready;
      } catch (_) {}
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const frameDurUs = Math.round(1_000_000 / fps);

    for (let i = 0; i < totalFrames; i++) {
      if (encodeErr) throw encodeErr;
      while (encoder.encodeQueueSize > 8) {
        await new Promise((r) => setTimeout(r, 8));
      }
      const t = i / fps;
      window.TextAnim.Engine.renderFrame(ctx, t, { ...cfg, width, height });
      const frame = new VideoFrame(canvas, {
        timestamp: i * frameDurUs,
        duration: frameDurUs
      });
      encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
      if (onProgress && (i % 3 === 0 || i === totalFrames - 1)) {
        onProgress((i + 1) / totalFrames, i + 1, totalFrames);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await encoder.flush();
    encoder.close();
    muxer.finalize();

    const blob = new Blob([muxer.target.buffer], { type: 'video/mp4' });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    downloadBlob(blob, `text-anim-${stamp}.mp4`);
    return { size: blob.size, frames: totalFrames, codec };
  }

  return { exportMP4 };
})();
