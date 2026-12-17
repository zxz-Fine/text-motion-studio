// 11 Entrance Animations (入场特效)
window.TextAnim = window.TextAnim || {};
window.TextAnim.Entrance = (() => {
  const E = window.TextAnim.Easings;
  const dirVec = (dir, dist) => {
    if (dir === 'left') return { x: -dist, y: 0 };
    if (dir === 'right') return { x: dist, y: 0 };
    if (dir === 'top') return { x: 0, y: -dist };
    return { x: 0, y: dist };
  };

  const list = [
    {
      id: 'none', name: '无入场', desc: '直接显示文字',
      apply() {}
    },
    {
      id: 'elastic-fly-in', name: '弹性飞入', desc: '带弹性回弹的高速飞入',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const v = dirVec(c.params.direction, c.fontSize * 3.2 * c.params.intensity);
        const k = E.easeOutElastic(p, 0.85 * c.params.elastic);
        s.dx += v.x * (1 - k);
        s.dy += v.y * (1 - k);
        const sc = E.easeOutBack(p, 1.4 * c.params.elastic);
        s.scaleX *= Math.max(0.01, sc);
        s.scaleY *= Math.max(0.01, sc);
        s.alpha *= E.clamp01(p * 4);
      }
    },
    {
      id: 'spin-fly-in', name: '旋转飞入', desc: '螺旋翻滚并缩放落位',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = E.easeOutBack(p, 1.2 * c.params.elastic);
        const v = dirVec(c.params.direction, c.fontSize * 2.8 * c.params.intensity);
        s.dx += v.x * (1 - k);
        s.dy += v.y * (1 - k);
        s.rot += (1 - E.easeOutCubic(p)) * Math.PI * 2.2 * c.params.intensity;
        const sc = E.lerp(0.15, 1, Math.max(0, k));
        s.scaleX *= sc;
        s.scaleY *= sc;
        s.alpha *= E.clamp01(p * 3.5);
      }
    },
    {
      id: 'crawl-in', name: '拟人爬出', desc: '像毛毛虫一样弯腰伸展爬入画面',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, Math.max(0.25, c.params.stagger));
        const steps = 3;
        const dist = c.fontSize * 3.4 * c.params.intensity;
        const stepPhase = (p * steps) % 1;
        const stepIdx = Math.floor(p * steps);
        const smoothStep = (stepIdx + E.easeInOutCubic(stepPhase)) / steps;
        const crawlX = (1 - (p >= 1 ? 1 : smoothStep)) * dist;
        const arch = p >= 1 ? 0 : Math.sin(stepPhase * Math.PI);
        s.dx -= crawlX;
        s.dy -= arch * c.fontSize * 0.24 * c.params.intensity;
        s.scaleX *= 1 + arch * 0.28 * c.params.elastic - (p < 1 ? (1 - arch) * 0.14 : 0);
        s.scaleY *= 1 - arch * 0.22 * c.params.elastic + (p < 1 ? (1 - arch) * 0.14 : 0);
        s.skewX += (p >= 1 ? 0 : Math.cos(stepPhase * Math.PI * 2) * 0.24);
        s.rot += (p >= 1 ? 0 : Math.sin(stepPhase * Math.PI * 2) * 0.12);
        s.alpha *= E.clamp01(p * 6);
      }
    },
    {
      id: 'peek-climb', name: '拟人探头翻墙', desc: '先探头张望再起跳翻越遮罩线',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, Math.max(0.2, c.params.stagger));
        const fs = c.fontSize;
        if (p < 0.38) {
          const u = E.easeOutCubic(p / 0.38);
          s.dy += E.lerp(fs * 1.15, fs * 0.42, u);
          s.rot += Math.sin(u * Math.PI) * 0.14 * (c.i % 2 === 0 ? 1 : -1);
          s.clipBottom = fs * 0.56;
        } else if (p < 0.58) {
          const u = (p - 0.38) / 0.2;
          s.dy += fs * 0.42 + Math.sin(u * Math.PI) * fs * 0.14;
          s.scaleX *= 1 + Math.sin(u * Math.PI) * 0.2;
          s.scaleY *= 1 - Math.sin(u * Math.PI) * 0.22;
          s.clipBottom = fs * 0.56;
        } else {
          const u = (p - 0.58) / 0.42;
          const hop = Math.sin(u * Math.PI) * fs * 0.48 * c.params.elastic;
          s.dy += E.lerp(fs * 0.42, 0, E.easeOutCubic(u)) - hop;
          const land = u > 0.78 ? Math.sin(((u - 0.78) / 0.22) * Math.PI) : 0;
          s.scaleX *= 1 + land * 0.22 - (u < 0.5 ? 0.1 : 0);
          s.scaleY *= 1 - land * 0.2 + (u < 0.5 ? 0.16 : 0);
        }
        s.alpha *= E.clamp01(p * 8);
      }
    },
    {
      id: 'drop-bounce', name: '重力弹跳坠落', desc: '高空坠落并带真实挤压弹跳',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const b = E.easeOutBounce(p);
        s.dy -= (1 - b) * c.fontSize * 3.0 * c.params.intensity;
        const impact = Math.abs(p - 0.36) < 0.08 ? 1 - Math.abs(p - 0.36) / 0.08 : 0;
        s.scaleX *= 1 + impact * 0.28 * c.params.elastic;
        s.scaleY *= 1 - impact * 0.24 * c.params.elastic;
        s.alpha *= E.clamp01(p * 6);
      }
    },
    {
      id: 'typewriter', name: '机械打字机', desc: '逐字清脆敲击并伴随光标',
      apply(s, c) {
        const threshold = (c.i + 0.5) / Math.max(1, c.n);
        if (c.p < threshold) {
          s.alpha = 0;
        } else if (c.p < threshold + 0.08) {
          const u = (c.p - threshold) / 0.08;
          s.scaleY *= E.lerp(1.25, 1, u);
        }
        const activeIdx = Math.min(c.n - 1, Math.floor(c.p * c.n));
        if (c.i === activeIdx && c.p < 0.99) s.showCursor = true;
      }
    },
    {
      id: 'glitch-decode', name: '故障乱码解码', desc: '赛博字符乱码跳动与 RGB 撕裂解码',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const glyphs = '01#$%&@*+?/!<>[]{}';
        if (p < 0.82) {
          const tick = Math.floor(c.t * 28 + c.i * 7);
          s.char = glyphs[Math.floor(E.seeded(tick) * glyphs.length)];
          s.glitchRGB = Math.max(s.glitchRGB, (1 - p) * 14 * c.params.intensity);
          s.sliceShift += (E.seeded(tick + 3) - 0.5) * 18 * (1 - p) * c.params.intensity;
          s.dx += (E.seeded(tick + 11) - 0.5) * 10 * (1 - p);
        }
        s.alpha *= E.clamp01(p * 4);
      }
    },
    {
      id: 'split-slice', name: '刀锋切割合拢', desc: '上下半身错位高速合拢',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = 1 - E.easeOutExpo(p);
        s.sliceShift += k * c.fontSize * 1.4 * c.params.intensity * (c.i % 2 === 0 ? 1 : -1);
        s.alpha *= E.clamp01(p * 3);
      }
    },
    {
      id: 'rubber-stretch', name: '橡皮筋弹射', desc: '横向极限拉伸后弹性回缩',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const el = E.easeOutElastic(p, 0.9 * c.params.elastic);
        s.scaleX *= Math.max(0.05, E.lerp(2.6 * c.params.intensity, 1, el));
        s.scaleY *= Math.max(0.05, E.lerp(0.25, 1, el));
        s.alpha *= E.clamp01(p * 5);
      }
    },
    {
      id: 'card-flip-in', name: '3D 翻牌入场', desc: '模拟纵轴 3D 翻转逐字亮出',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = E.easeOutBack(p, 1.1 * c.params.elastic);
        const angle = (1 - Math.min(1.15, k)) * (Math.PI / 2);
        s.scaleX *= Math.max(0.02, Math.cos(angle));
        s.skewX += Math.sin(angle) * 0.25;
        s.alpha *= E.clamp01(p * 3);
      }
    },
    {
      id: 'fade-blur-in', name: '柔焦渐显', desc: '电影感字距收拢与渐显入场',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.6);
        const k = E.easeOutCubic(p);
        const centerOffset = c.i - (c.n - 1) / 2;
        s.dx += centerOffset * (1 - k) * c.fontSize * 0.45 * c.params.intensity;
        s.scaleX *= E.lerp(0.92, 1, k);
        s.scaleY *= E.lerp(0.92, 1, k);
        s.blur += (1 - k) * 10 * c.params.intensity;
        s.alpha *= k;
      }
    },
    {
      id: 'door-squeeze-hop', name: '门缝拥挤蹦入', desc: '从门缝挤出蹦进画面，急刹车后弹性回弹展开',
      apply(s, c) {
        const fs = c.fontSize;
        const amp = c.params.intensity;
        const el = c.params.elastic;
        const doorX = c.width * 0.22;
        const centerIdx = (c.n - 1) / 2;
        const crowdPull = -(c.i - centerIdx) * fs * 0.42;
        const p = E.staggerProgress(c.p, c.i, c.n, Math.min(0.22, c.params.stagger * 0.6));

        if (p < 0.56) {
          const u = p / 0.56;
          const run = E.easeOutCubic(u);
          const startDx = (doorX - c.cx) - fs * 0.9;
          const overshoot = fs * 0.32 * amp;
          const hops = Math.abs(Math.sin(u * Math.PI * 2));
          s.dx += E.lerp(startDx, overshoot, run) + crowdPull * (1 - u * 0.2);
          s.dy -= hops * fs * 0.45 * amp;
          s.scaleX *= E.lerp(0.55, 0.82, u) - hops * 0.08;
          s.scaleY *= E.lerp(1.28, 1.12, u) + hops * 0.12;
          s.skewX -= 0.22 * (1 - u * 0.35);
          s.rot += Math.sin(u * Math.PI * 4) * 0.1;
          if (u < 0.85) s.clipLeft = doorX;
          s.alpha *= E.clamp01(u * 6);
        } else {
          const u = (p - 0.56) / 0.44;
          const k = E.easeOutElastic(u, 0.9 * el);
          const brake = Math.sin(Math.min(1, u * 2.2) * Math.PI);
          s.dx += fs * 0.32 * amp * (1 - k) + crowdPull * 0.8 * (1 - k);
          s.scaleX *= 1 - brake * 0.24 * el + (k - 1) * 0.18;
          s.scaleY *= 1 + brake * 0.22 * el - (k - 1) * 0.15;
          s.skewX += brake * 0.3 * amp;
          s.dy += brake * fs * 0.06;
        }
      }
    },
    {
      id: 'stamp-slam', name: '重锤盖章砸入', desc: '超大字号猛砸落地并带冲击微震',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.65);
        if (p < 0.45) {
          const u = E.easeInCubic(p / 0.45);
          const sc = E.lerp(3.4 * c.params.intensity, 0.92, u);
          s.scaleX *= sc;
          s.scaleY *= sc;
          s.alpha *= E.clamp01(p * 5);
        } else {
          const u = (p - 0.45) / 0.55;
          const damp = Math.exp(-u * 6);
          const sc = E.lerp(0.92, 1, E.easeOutElastic(u, 0.7 * c.params.elastic));
          s.scaleX *= sc + damp * 0.14;
          s.scaleY *= sc - damp * 0.12;
          s.dx += Math.sin(u * 38) * damp * c.fontSize * 0.12 * c.params.intensity;
          s.dy += Math.cos(u * 44) * damp * c.fontSize * 0.1 * c.params.intensity;
        }
      }
    },
    {
      id: 'pendulum-swing', name: '钟摆荡入', desc: '从上方悬吊入场并带阻尼钟摆摇晃',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = E.easeOutCubic(p);
        s.dy -= (1 - k) * c.fontSize * 2.2 * c.params.intensity;
        const damp = Math.exp(-p * 3.8);
        const swing = Math.cos(p * Math.PI * 3.5) * damp * 0.85 * c.params.elastic;
        s.rot += swing;
        s.dx += Math.sin(swing) * c.fontSize * 0.65;
        s.alpha *= E.clamp01(p * 4);
      }
    },
    {
      id: 'curtain-rise', name: '舞台揭幕升起', desc: '从水平底线遮罩中利落升起，高级质感',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = E.easeOutExpo(p);
        s.dy += (1 - k) * c.fontSize * 1.25 * c.params.intensity;
        s.clipBottom = c.fontSize * 0.56;
        s.alpha *= E.clamp01(p * 6);
      }
    },
    {
      id: 'domino-topple', name: '多米诺立起', desc: '逐字像骨牌一样从平躺弹起立正',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, Math.max(0.28, c.params.stagger));
        const k = E.easeOutBack(p, 1.8 * c.params.elastic);
        const angle = (1 - Math.min(1.2, k)) * (Math.PI / 2);
        s.scaleY *= Math.max(0.05, Math.cos(angle));
        s.skewX -= (1 - Math.min(1, p)) * 0.55 * c.params.intensity;
        s.dy += (1 - Math.cos(angle)) * c.fontSize * 0.35;
        s.alpha *= E.clamp01(p * 4);
      }
    },
    {
      id: 'magnet-snap', name: '磁吸归位', desc: '字符从四周散落状态瞬间磁吸对齐',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.45);
        const k = E.easeOutBack(p, 1.35 * c.params.elastic);
        const ang = E.seeded(c.i * 53 + 11) * Math.PI * 2;
        const rad = (1.8 + E.seeded(c.i * 29 + 5) * 2.4) * c.fontSize * c.params.intensity;
        s.dx += Math.cos(ang) * rad * (1 - k);
        s.dy += Math.sin(ang) * rad * (1 - k);
        s.rot += (E.seeded(c.i * 71) - 0.5) * 4.5 * (1 - E.easeOutCubic(p));
        s.alpha *= E.clamp01(p * 3.5);
      }
    },
    {
      id: 'slingshot-whip', name: '弹弓鞭甩入场', desc: '高速横移拉出速度斜切，过冲回弹刹车',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.7);
        const k = E.easeOutBack(p, 1.9 * c.params.elastic);
        const dist = c.fontSize * 4.2 * c.params.intensity;
        s.dx -= (1 - k) * dist;
        const vel = Math.sin(Math.min(1, p * 1.4) * Math.PI);
        s.skewX -= vel * 0.62 * c.params.intensity;
        s.scaleX *= 1 + vel * 0.32;
        s.scaleY *= 1 - vel * 0.14;
        s.alpha *= E.clamp01(p * 5);
      }
    }
  ];
  return list;
})();
