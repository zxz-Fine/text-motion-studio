// 6 Exit Animations (出场特效)
window.TextAnim = window.TextAnim || {};
window.TextAnim.Exit = (() => {
  const E = window.TextAnim.Easings;
  const dirVec = (dir, dist) => {
    if (dir === 'left') return { x: -dist, y: 0 };
    if (dir === 'right') return { x: dist, y: 0 };
    if (dir === 'top') return { x: 0, y: -dist };
    return { x: 0, y: dist };
  };

  const list = [
    {
      id: 'none', name: '无出场', desc: '保持显示直到结束',
      apply() {}
    },
    {
      id: 'elastic-fly-out', name: '弹性飞出', desc: '先反向蓄力再高速弹射飞出',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = E.easeInBack(p, 2.2 * c.params.elastic);
        const v = dirVec(c.params.direction, c.fontSize * 3.4 * c.params.intensity);
        s.dx += v.x * k;
        s.dy -= v.y * k;
        const sc = Math.max(0.01, 1 - Math.max(0, k) * 0.65);
        s.scaleX *= sc * (1 + Math.sin(p * Math.PI) * 0.25);
        s.scaleY *= sc * (1 - Math.sin(p * Math.PI) * 0.15);
        s.alpha *= 1 - E.clamp01((p - 0.55) / 0.45);
      }
    },
    {
      id: 'spin-fly-out', name: '旋转飞出', desc: '加速螺旋翻转飞离画面',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger);
        const k = E.easeInBack(p, 1.4 * c.params.elastic);
        const v = dirVec(c.params.direction, c.fontSize * 3.0 * c.params.intensity);
        s.dx += v.x * k;
        s.dy -= v.y * k;
        s.rot -= E.easeInCubic(p) * Math.PI * 2.5 * c.params.intensity;
        const sc = Math.max(0.01, 1 - E.easeInCubic(p) * 0.85);
        s.scaleX *= sc;
        s.scaleY *= sc;
        s.alpha *= 1 - E.clamp01((p - 0.5) / 0.5);
      }
    },
    {
      id: 'fade-blur-out', name: '柔焦渐隐', desc: '电影感字距散开与柔焦淡出',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.6);
        const k = E.easeInCubic(p);
        const centerOffset = c.i - (c.n - 1) / 2;
        s.dx += centerOffset * k * c.fontSize * 0.55 * c.params.intensity;
        s.scaleX *= E.lerp(1, 1.08, k);
        s.scaleY *= E.lerp(1, 1.08, k);
        s.blur += k * 12 * c.params.intensity;
        s.alpha *= 1 - k;
      }
    },
    {
      id: 'gravity-fall', name: '重力塌落', desc: '逐字失去平衡歪斜坠落出画',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, Math.max(0.25, c.params.stagger));
        const dir = c.i % 2 === 0 ? 1 : -1;
        if (p < 0.25) {
          const u = p / 0.25;
          s.rot += dir * u * 0.28;
        } else {
          const u = (p - 0.25) / 0.75;
          const fall = u * u;
          s.dy += fall * c.fontSize * 4.2 * c.params.intensity;
          s.dx += dir * u * c.fontSize * 0.6;
          s.rot += dir * (0.28 + fall * 1.5);
        }
        s.alpha *= 1 - E.clamp01((p - 0.65) / 0.35);
      }
    },
    {
      id: 'explode-scatter', name: '爆破飞散', desc: '字符向四周放射状炸裂消散',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.35);
        const k = E.easeOutExpo(p);
        const angle = (E.seeded(c.i * 31 + 7) * 2 - 1) * Math.PI;
        const dist = (1.6 + E.seeded(c.i * 17 + 3) * 2.2) * c.fontSize * c.params.intensity;
        s.dx += Math.cos(angle) * dist * k;
        s.dy += Math.sin(angle) * dist * k;
        s.rot += (E.seeded(c.i * 41) - 0.5) * 6 * k;
        const sc = Math.max(0.01, 1 - k * 0.7);
        s.scaleX *= sc;
        s.scaleY *= sc;
        s.alpha *= 1 - E.clamp01((p - 0.35) / 0.65);
      }
    },
    {
      id: 'crawl-out', name: '拟人溜走', desc: '下蹲缩身并迈步快速爬离画面',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, Math.max(0.2, c.params.stagger));
        const steps = 3;
        const stepPhase = (p * steps) % 1;
        const stepIdx = Math.floor(p * steps);
        const smooth = (stepIdx + E.easeInOutCubic(stepPhase)) / steps;
        const arch = Math.sin(stepPhase * Math.PI);
        s.dx += (p >= 1 ? 1 : smooth) * c.fontSize * 3.8 * c.params.intensity;
        s.dy -= arch * c.fontSize * 0.22 * c.params.intensity;
        s.scaleX *= 1 + arch * 0.25 - (1 - arch) * 0.12;
        s.scaleY *= 1 - arch * 0.22 + (1 - arch) * 0.12;
        s.skewX -= Math.cos(stepPhase * Math.PI * 2) * 0.22;
        s.alpha *= 1 - E.clamp01((p - 0.7) / 0.3);
      }
    },
    {
      id: 'blackhole-suck', name: '黑洞螺旋吸入', desc: '所有字符旋转扭曲并被吸入画面中心',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.4);
        const k = E.easeInCubic(p);
        const toCenterX = (c.width / 2) - c.cx;
        const swirl = k * Math.PI * 3.2 * c.params.intensity;
        s.dx += toCenterX * k + Math.sin(swirl) * c.fontSize * 0.55 * (1 - k);
        s.dy += Math.cos(swirl) * c.fontSize * 0.55 * k * (1 - k);
        s.rot += swirl;
        const sc = Math.max(0.01, 1 - k * 0.96);
        s.scaleX *= sc;
        s.scaleY *= sc;
        s.alpha *= 1 - E.clamp01((p - 0.6) / 0.4);
      }
    },
    {
      id: 'zipper-close', name: '拉链对折收起', desc: '奇偶字符上下交错急速拉离画面',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, Math.max(0.25, c.params.stagger));
        const k = E.easeInBack(p, 1.4 * c.params.elastic);
        const dir = c.i % 2 === 0 ? -1 : 1;
        s.dy += dir * k * c.fontSize * 3.2 * c.params.intensity;
        s.scaleY *= Math.max(0.05, 1 + Math.abs(k) * 0.35);
        s.alpha *= 1 - E.clamp01((p - 0.5) / 0.5);
      }
    },
    {
      id: 'paper-fold-out', name: '折叠压扁消失', desc: '纵向对折压成细线后瞬间消隐',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.6);
        const k = E.easeInCubic(p);
        s.scaleY *= Math.max(0.01, 1 - k);
        s.scaleX *= 1 + k * 0.35 * c.params.intensity;
        s.alpha *= 1 - E.clamp01((p - 0.65) / 0.35);
      }
    },
    {
      id: 'rocket-launch', name: '火箭蓄力升空', desc: '先原地高频震颤蓄力再高速垂直冲天',
      apply(s, c) {
        const p = E.staggerProgress(c.p, c.i, c.n, c.params.stagger * 0.5);
        const fs = c.fontSize;
        if (p < 0.38) {
          const u = p / 0.38;
          const shake = Math.sin(u * 42) * fs * 0.06 * c.params.intensity;
          s.dx += shake;
          s.dy += u * fs * 0.22;
          s.scaleX *= 1 + u * 0.22 * c.params.elastic;
          s.scaleY *= 1 - u * 0.24 * c.params.elastic;
        } else {
          const u = (p - 0.38) / 0.62;
          const blast = E.easeInExpo(u);
          s.dy += fs * 0.22 - blast * fs * 5.2 * c.params.intensity;
          s.scaleX *= Math.max(0.45, 1 - blast * 0.45);
          s.scaleY *= 1 + blast * 0.9;
          s.alpha *= 1 - E.clamp01((u - 0.6) / 0.4);
        }
      }
    }
  ];
  return list;
})();
