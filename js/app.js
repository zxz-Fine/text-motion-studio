// Main Studio Controller
(() => {
  const $ = (id) => document.getElementById(id);
  const TA = window.TextAnim;

  const COMBOS = {
    'crawl-party': { entranceId: 'crawl-in', loopIds: ['human-hop'], exitId: 'elastic-fly-out' },
    'slot-pop': { entranceId: 'elastic-fly-in', loopIds: ['text-replace-slot'], exitId: 'spin-fly-out' },
    'cyber-glitch': { entranceId: 'glitch-decode', loopIds: ['text-replace-glitch', 'glitch-pulse'], exitId: 'explode-scatter' },
    'peek-jelly': { entranceId: 'peek-climb', loopIds: ['jelly-bounce'], exitId: 'crawl-out' },
    'cinema-fade': { entranceId: 'fade-blur-in', loopIds: ['shine-sweep'], exitId: 'fade-blur-out' },
    'slice-impact': { entranceId: 'split-slice', loopIds: ['shake-impact'], exitId: 'gravity-fall' },
    'stamp-hormozi': { entranceId: 'stamp-slam', loopIds: ['hormozi-pop'], exitId: 'rocket-launch' },
    'magnet-blackhole': { entranceId: 'magnet-snap', loopIds: ['float-zero-g'], exitId: 'blackhole-suck' },
    'curtain-neon': { entranceId: 'curtain-rise', loopIds: ['neon-flicker'], exitId: 'zipper-close' }
  };

  const state = {
    tab: 'entrance',
    playing: true,
    loop: true,
    currentTime: 0,
    lastTs: 0,
    cfg: {
      text: '剪辑师效率起飞',
      replaceText: '一键导出高清MP4',
      fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      fontWeight: '700',
      fontSize: 108,
      letterSpacing: 6,
      bgColor: '#00ff00',
      textColor: '#ffffff',
      strokeColor: '#111317',
      strokeWidth: 4,
      shadowBlur: 0,
      entranceId: 'elastic-fly-in',
      loopIds: ['text-replace-slot'],
      exitId: 'spin-fly-out',
      inDur: 1.0,
      holdDur: 1.6,
      outDur: 0.9,
      width: 1280,
      height: 720,
      fps: 30,
      params: {
        direction: 'bottom',
        intensity: 1.0,
        elastic: 1.0,
        stagger: 0.36,
        speed: 1.0
      }
    }
  };

  const totalDur = () => Math.max(0.4, state.cfg.inDur + state.cfg.holdDur + state.cfg.outDur);
  const canvas = $('previewCanvas');
  const ctx = canvas.getContext('2d');

  function updatePipelineSummary() {
    const inObj = TA.Entrance.find((a) => a.id === state.cfg.entranceId);
    const outObj = TA.Exit.find((a) => a.id === state.cfg.exitId);
    const loopNames = state.cfg.loopIds
      .map((id) => TA.Loop.find((a) => a.id === id)?.name)
      .filter(Boolean);

    $('pipeIn').textContent = inObj ? inObj.name : '无';
    $('pipeLoop').textContent = loopNames.length ? loopNames.join(' + ') : '无';
    $('pipeOut').textContent = outObj ? outObj.name : '无';
  }

  function updateTrackLayout() {
    const dur = totalDur();
    $('timeScrubber').max = dur.toFixed(2);
    $('trackIn').style.flex = state.cfg.inDur;
    $('trackHold').style.flex = state.cfg.holdDur;
    $('trackOut').style.flex = state.cfg.outDur;
  }

  window.__studioState = state;
  window.__studioHooks = { totalDur, updatePipelineSummary, updateTrackLayout, canvas, ctx };
})();

(() => {
  const $ = (id) => document.getElementById(id);
  const TA = window.TextAnim;
  const state = window.__studioState;
  const { totalDur, updatePipelineSummary, updateTrackLayout, canvas, ctx } = window.__studioHooks;

  const HINTS = {
    entrance: '单选一种入场方式，可与持续特效和出场特效自由组合。',
    loop: '支持多选叠加（如：老虎机替换 + 波浪律动 + 扫光流影）。',
    exit: '单选一种出场方式，在停留阶段结束后自动触发。'
  };

  function renderAnimList() {
    const listEl = $('animList');
    const items = state.tab === 'entrance' ? TA.Entrance : state.tab === 'loop' ? TA.Loop : TA.Exit;
    $('tabHint').textContent = HINTS[state.tab];
    listEl.innerHTML = '';

    items.forEach((anim) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anim-item';
      const isSelected =
        (state.tab === 'entrance' && state.cfg.entranceId === anim.id) ||
        (state.tab === 'exit' && state.cfg.exitId === anim.id) ||
        (state.tab === 'loop' && state.cfg.loopIds.includes(anim.id));
      if (isSelected) btn.classList.add('selected');

      btn.innerHTML = `<div class="anim-item-title"><span>${anim.name}</span></div>` +
        `<div class="anim-item-desc">${anim.desc}</div>`;

      btn.addEventListener('click', () => {
        $('comboSelect').value = 'custom';
        if (state.tab === 'entrance') {
          state.cfg.entranceId = anim.id;
          state.currentTime = 0;
        } else if (state.tab === 'exit') {
          state.cfg.exitId = anim.id;
          state.currentTime = Math.max(0, state.cfg.inDur + state.cfg.holdDur - 0.15);
        } else {
          const idx = state.cfg.loopIds.indexOf(anim.id);
          if (idx >= 0) {
            state.cfg.loopIds.splice(idx, 1);
          } else {
            if (anim.isReplace) {
              state.cfg.loopIds = state.cfg.loopIds.filter(
                (id) => !TA.Loop.find((x) => x.id === id)?.isReplace
              );
            }
            state.cfg.loopIds.push(anim.id);
          }
          state.currentTime = anim.isReplace ? state.cfg.inDur : 0;
        }
        state.playing = true;
        $('playBtn').textContent = '暂停';
        renderAnimList();
        updatePipelineSummary();
      });
      listEl.appendChild(btn);
    });
  }

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      state.tab = btn.dataset.tab;
      renderAnimList();
    });
  });

  window.__studioHooks.renderAnimList = renderAnimList;
})();

(() => {
  const $ = (id) => document.getElementById(id);
  const state = window.__studioState;
  const { updatePipelineSummary, updateTrackLayout, renderAnimList, canvas } = window.__studioHooks;

  const COMBOS = {
    'guangdong-dong': {
      entranceId: 'door-squeeze-hop', loopIds: ['sky-drop-bump'], exitId: 'elastic-fly-out',
      text: '广东', replaceText: '广冬', inDur: 1.2, holdDur: 1.8, outDur: 0.8
    },
    'crawl-party': { entranceId: 'crawl-in', loopIds: ['human-hop'], exitId: 'elastic-fly-out' },
    'slot-pop': { entranceId: 'elastic-fly-in', loopIds: ['text-replace-slot'], exitId: 'spin-fly-out' },
    'cyber-glitch': { entranceId: 'glitch-decode', loopIds: ['text-replace-glitch', 'glitch-pulse'], exitId: 'explode-scatter' },
    'peek-jelly': { entranceId: 'peek-climb', loopIds: ['jelly-bounce'], exitId: 'crawl-out' },
    'cinema-fade': { entranceId: 'fade-blur-in', loopIds: ['shine-sweep'], exitId: 'fade-blur-out' },
    'slice-impact': { entranceId: 'split-slice', loopIds: ['shake-impact'], exitId: 'gravity-fall' },
    'stamp-hormozi': { entranceId: 'stamp-slam', loopIds: ['hormozi-pop'], exitId: 'rocket-launch' },
    'magnet-blackhole': { entranceId: 'magnet-snap', loopIds: ['float-zero-g'], exitId: 'blackhole-suck' },
    'curtain-neon': { entranceId: 'curtain-rise', loopIds: ['neon-flicker'], exitId: 'zipper-close' }
  };

  $('comboSelect').addEventListener('change', (e) => {
    const preset = COMBOS[e.target.value];
    if (!preset) return;
    state.cfg.entranceId = preset.entranceId;
    state.cfg.loopIds = [...preset.loopIds];
    state.cfg.exitId = preset.exitId;
    if (preset.text) {
      state.cfg.text = preset.text;
      $('mainText').value = preset.text;
    }
    if (preset.replaceText) {
      state.cfg.replaceText = preset.replaceText;
      $('replaceText').value = preset.replaceText;
    }
    if (preset.inDur) {
      state.cfg.inDur = preset.inDur;
      $('inDur').value = preset.inDur;
      $('inDurVal').textContent = `${preset.inDur.toFixed(1)}s`;
    }
    if (preset.holdDur) {
      state.cfg.holdDur = preset.holdDur;
      $('holdDur').value = preset.holdDur;
      $('holdDurVal').textContent = `${preset.holdDur.toFixed(1)}s`;
    }
    if (preset.outDur) {
      state.cfg.outDur = preset.outDur;
      $('outDur').value = preset.outDur;
      $('outDurVal').textContent = `${preset.outDur.toFixed(1)}s`;
    }
    updateTrackLayout();
    state.currentTime = 0;
    state.playing = true;
    $('playBtn').textContent = '暂停';
    renderAnimList();
    updatePipelineSummary();
  });

  const bindVal = (id, setter) => {
    $(id).addEventListener('input', (e) => setter(e.target.value));
  };

  bindVal('mainText', (v) => { state.cfg.text = v; });
  bindVal('replaceText', (v) => { state.cfg.replaceText = v; });
  bindVal('fontFamily', async (v) => {
    state.cfg.fontFamily = v;
    window.TextAnim.Engine.clearGlyphCache();
    const hint = $('fontLoadHint');
    if (document.fonts && document.fonts.load) {
      if (hint) hint.textContent = '加载中...';
      try {
        await document.fonts.load(`${state.cfg.fontWeight} ${state.cfg.fontSize}px ${v}`, state.cfg.text || 'Aa文字');
      } catch (_) {}
      window.TextAnim.Engine.clearGlyphCache();
      if (hint) hint.textContent = '';
    }
  });
  bindVal('fontWeight', (v) => { state.cfg.fontWeight = v; });

  $('customFontFile').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const hint = $('fontLoadHint');
    if (hint) hint.textContent = '导入中...';
    try {
      const url = URL.createObjectURL(file);
      const fam = `CustomFont_${Date.now()}`;
      const face = new FontFace(fam, `url(${url})`);
      await face.load();
      document.fonts.add(face);
      const label = file.name.replace(/\.[^.]+$/, '');
      const opt = document.createElement('option');
      opt.value = `"${fam}", "Microsoft YaHei", sans-serif`;
      opt.textContent = `${label}（本地导入）`;
      $('fontFamily').prepend(opt);
      $('fontFamily').value = opt.value;
      state.cfg.fontFamily = opt.value;
      window.TextAnim.Engine.clearGlyphCache();
    } catch (err) {
      alert(`字体导入失败：${err.message || err}`);
    } finally {
      if (hint) hint.textContent = '';
      e.target.value = '';
    }
  });
  bindVal('bgColor', (v) => { state.cfg.bgColor = v; canvas.style.background = v; });
  bindVal('textColor', (v) => { state.cfg.textColor = v; });
  bindVal('strokeColor', (v) => { state.cfg.strokeColor = v; });
  bindVal('direction', (v) => { state.cfg.params.direction = v; });
  bindVal('fps', (v) => { state.cfg.fps = Number(v); });

  $('resolution').addEventListener('change', (e) => {
    const [w, h] = e.target.value.split('x').map(Number);
    state.cfg.width = w;
    state.cfg.height = h;
    canvas.width = w;
    canvas.height = h;
  });

  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bg = btn.dataset.bg;
      const fg = btn.dataset.fg;
      state.cfg.bgColor = bg;
      state.cfg.textColor = fg;
      $('bgColor').value = bg;
      $('textColor').value = fg;
      canvas.style.background = bg;
    });
  });

  const bindSlider = (id, fmt, onChange) => {
    const el = $(id);
    const out = $(id + 'Val');
    el.addEventListener('input', () => {
      const num = Number(el.value);
      out.textContent = fmt(num);
      onChange(num);
    });
  };

  bindSlider('fontSize', (n) => `${n}px`, (n) => { state.cfg.fontSize = n; });
  bindSlider('letterSpacing', (n) => `${n}px`, (n) => { state.cfg.letterSpacing = n; });
  bindSlider('strokeWidth', (n) => `${n}px`, (n) => { state.cfg.strokeWidth = n; });
  bindSlider('shadowBlur', (n) => `${n}px`, (n) => { state.cfg.shadowBlur = n; });
  bindSlider('inDur', (n) => `${n.toFixed(1)}s`, (n) => { state.cfg.inDur = n; updateTrackLayout(); });
  bindSlider('holdDur', (n) => `${n.toFixed(1)}s`, (n) => { state.cfg.holdDur = n; updateTrackLayout(); });
  bindSlider('outDur', (n) => `${n.toFixed(1)}s`, (n) => { state.cfg.outDur = n; updateTrackLayout(); });
  bindSlider('intensity', (n) => n.toFixed(2), (n) => { state.cfg.params.intensity = n; });
  bindSlider('elastic', (n) => n.toFixed(2), (n) => { state.cfg.params.elastic = n; });
  bindSlider('stagger', (n) => `${Math.round(n * 100)}%`, (n) => { state.cfg.params.stagger = n; });
  bindSlider('speed', (n) => `${n.toFixed(2)}x`, (n) => { state.cfg.params.speed = n; });
})();

(() => {
  const $ = (id) => document.getElementById(id);
  const TA = window.TextAnim;
  const state = window.__studioState;
  const { totalDur, updatePipelineSummary, updateTrackLayout, renderAnimList, ctx } = window.__studioHooks;

  $('playBtn').addEventListener('click', () => {
    state.playing = !state.playing;
    $('playBtn').textContent = state.playing ? '暂停' : '播放';
  });

  $('replayBtn').addEventListener('click', () => {
    state.currentTime = 0;
    state.playing = true;
    $('playBtn').textContent = '暂停';
  });

  $('loopCheck').addEventListener('change', (e) => {
    state.loop = e.target.checked;
  });

  $('timeScrubber').addEventListener('input', (e) => {
    state.currentTime = Number(e.target.value);
    state.playing = false;
    $('playBtn').textContent = '播放';
  });

  $('exportBtn').addEventListener('click', async () => {
    const btn = $('exportBtn');
    const modal = $('exportModal');
    const status = $('exportStatus');
    const bar = $('exportBar');

    const wasPlaying = state.playing;
    state.playing = false;
    btn.disabled = true;
    modal.hidden = false;
    bar.style.width = '0%';
    status.textContent = '正在初始化 H.264 编码器...';

    try {
      const info = await TA.Exporter.exportMP4(state.cfg, (ratio, cur, total) => {
        bar.style.width = `${Math.round(ratio * 100)}%`;
        status.textContent = `正在渲染第 ${cur} / ${total} 帧 (${Math.round(ratio * 100)}%)`;
      });
      const mb = (info.size / (1024 * 1024)).toFixed(2);
      status.textContent = `导出完成（${info.frames} 帧，${mb} MB），已自动下载 MP4。`;
      setTimeout(() => { modal.hidden = true; }, 1200);
    } catch (err) {
      status.textContent = `导出失败：${err.message || err}`;
      setTimeout(() => { modal.hidden = true; }, 3500);
    } finally {
      btn.disabled = false;
      state.playing = wasPlaying;
    }
  });

  function tick(ts) {
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;

    const dur = totalDur();
    if (state.playing) {
      state.currentTime += dt;
      if (state.currentTime >= dur) {
        if (state.loop) {
          state.currentTime = 0;
        } else {
          state.currentTime = dur;
          state.playing = false;
          $('playBtn').textContent = '播放';
        }
      }
    }

    TA.Engine.renderFrame(ctx, state.currentTime, state.cfg);
    $('timeScrubber').value = state.currentTime.toFixed(2);
    $('timecode').textContent = `${state.currentTime.toFixed(2)}s / ${dur.toFixed(2)}s`;
    requestAnimationFrame(tick);
  }

  const realCount = (TA.Entrance.length - 1) + TA.Loop.length + (TA.Exit.length - 1);
  $('totalAnimCount').textContent = `${realCount} 种动画`;
  $('comboSelect').value = 'slot-pop';
  renderAnimList();
  updatePipelineSummary();
  updateTrackLayout();
  requestAnimationFrame(tick);
})();
