// 9 Continuous / Mid-stage / Text-Replace Animations (持续 & 替换特效，可多选叠加)
window.TextAnim = window.TextAnim || {};
window.TextAnim.Loop = (() => {
  const E = window.TextAnim.Easings;

  const list = [
    {
      id: 'text-replace-slot', name: '老虎机文字替换', desc: '中段将主文字纵向滚动替换为目标文字',
      isReplace: true,
      apply(s, c) {
        if (!c.hasReplace) return;
        const p = E.staggerProgress(c.holdP, c.i, c.n, c.params.stagger * 0.8);
        const start = 0.25, end = 0.72;
        if (p <= start) return;
        if (p >= end) {
          s.char = c.altChar;
          return;
        }
        const u = (p - start) / (end - start);
        const k = E.easeInOutCubic(u);
        const fs = c.fontSize * 1.15;
        if (u < 0.5) {
          s.dy -= k * 2 * fs * 0.65;
          s.alpha *= 1 - u * 2;
        } else {
          s.char = c.altChar;
          const v = (u - 0.5) * 2;
          s.dy += (1 - E.easeOutBack(v, 1.3 * c.params.elastic)) * fs * 0.7;
          s.alpha *= v;
        }
      }
    },
    {
      id: 'text-replace-glitch', name: '故障文字替换', desc: '中段通过乱码与 RGB 撕裂切换为目标文字',
      isReplace: true,
      apply(s, c) {
        if (!c.hasReplace) return;
        const p = E.staggerProgress(c.holdP, c.i, c.n, c.params.stagger * 0.7);
        const start = 0.25, end = 0.72;
        if (p <= start) return;
        if (p >= end) { s.char = c.altChar; return; }
        const u = (p - start) / (end - start);
        const peak = Math.sin(u * Math.PI);
        const glyphs = '01#@%&*+?!';
        const tick = Math.floor(c.t * 32 + c.i * 11);
        s.char = u > 0.52 ? (peak > 0.55 ? glyphs[Math.floor(E.seeded(tick) * glyphs.length)] : c.altChar)
          : (peak > 0.35 ? glyphs[Math.floor(E.seeded(tick) * glyphs.length)] : s.char);
        s.glitchRGB = Math.max(s.glitchRGB, peak * 16 * c.params.intensity);
        s.sliceShift += (E.seeded(tick + 5) - 0.5) * 24 * peak * c.params.intensity;
      }
    },
    {
      id: 'text-replace-flip', name: '翻牌文字替换', desc: '中段纵轴翻转切换为目标文字',
      isReplace: true,
      apply(s, c) {
        if (!c.hasReplace) return;
        const p = E.staggerProgress(c.holdP, c.i, c.n, c.params.stagger * 0.75);
        const start = 0.25, end = 0.72;
        if (p <= start) return;
        if (p >= end) { s.char = c.altChar; return; }
        const u = (p - start) / (end - start);
        const angle = u * Math.PI;
        if (u >= 0.5) s.char = c.altChar;
        s.scaleY *= Math.max(0.03, Math.abs(Math.cos(angle)));
        s.skewX += Math.sin(angle) * 0.18;
      }
    },
    {
      id: 'wave-dance', name: '波浪律动', desc: '丝滑正弦波浪上下起伏与摆动',
      apply(s, c) {
        const w = c.t * 4.5 * c.params.speed - c.i * 0.55;
        s.dy += Math.sin(w) * c.fontSize * 0.18 * c.params.intensity;
        s.rot += Math.cos(w) * 0.11 * c.params.intensity;
      }
    },
    {
      id: 'jelly-bounce', name: '果冻 Q 弹', desc: '节奏感的挤压拉伸果冻形变',
      apply(s, c) {
        const w = c.t * 5.2 * c.params.speed - c.i * 0.35;
        const j = Math.sin(w) * 0.16 * c.params.intensity * c.params.elastic;
        s.scaleX *= 1 + j;
        s.scaleY *= 1 - j;
        s.dy += j * c.fontSize * 0.2;
      }
    },
    {
      id: 'human-hop', name: '拟人排队蹦跳', desc: '字符依次下蹲蓄力并欢快起跳落地',
      apply(s, c) {
        const cycle = 1.4 / Math.max(0.3, c.params.speed);
        const phase = ((c.t - c.i * 0.12) % cycle + cycle) % cycle / cycle;
        if (phase < 0.18) {
          const u = Math.sin((phase / 0.18) * Math.PI);
          s.scaleX *= 1 + u * 0.22 * c.params.elastic;
          s.scaleY *= 1 - u * 0.24 * c.params.elastic;
          s.dy += u * c.fontSize * 0.1;
        } else if (phase < 0.56) {
          const u = (phase - 0.18) / 0.38;
          const arc = Math.sin(u * Math.PI);
          s.dy -= arc * c.fontSize * 0.42 * c.params.intensity;
          s.scaleX *= 1 - arc * 0.12;
          s.scaleY *= 1 + arc * 0.16;
          s.rot += Math.sin(u * Math.PI * 2) * 0.12;
        } else if (phase < 0.72) {
          const u = Math.sin(((phase - 0.56) / 0.16) * Math.PI);
          s.scaleX *= 1 + u * 0.2 * c.params.elastic;
          s.scaleY *= 1 - u * 0.2 * c.params.elastic;
          s.dy += u * c.fontSize * 0.08;
        }
      }
    },
    {
      id: 'shake-impact', name: '高能震动', desc: '强冲击感的高频微震动',
      apply(s, c) {
        const tick = Math.floor(c.t * 36 * c.params.speed);
        const amp = c.fontSize * 0.07 * c.params.intensity;
        s.dx += (E.seeded(tick * 3 + c.i * 13) - 0.5) * 2 * amp;
        s.dy += (E.seeded(tick * 5 + c.i * 17) - 0.5) * 2 * amp;
        s.rot += (E.seeded(tick * 7 + c.i * 19) - 0.5) * 0.1 * c.params.intensity;
      }
    },
    {
      id: 'shine-sweep', name: '扫光流影', desc: '金属质感高光斜向扫过字面',
      apply(s, c) {
        const period = 1.6 / Math.max(0.3, c.params.speed);
        const pos = ((c.t % period) / period) * 1.6 - 0.3;
        s.shinePos = pos;
      }
    },
    {
      id: 'glitch-pulse', name: '故障闪烁', desc: '周期性 RGB 色散分离与错位切片',
      apply(s, c) {
        const step = Math.floor(c.t * 14 * c.params.speed);
        const burst = E.seeded(step * 19) > 0.68 ? 1 : 0;
        if (burst) {
          const amp = c.params.intensity;
          s.glitchRGB = Math.max(s.glitchRGB, 10 * amp);
          s.sliceShift += (E.seeded(step * 23 + c.i) - 0.5) * 22 * amp;
          if (E.seeded(step * 29 + c.i) > 0.88) s.alpha *= 0.35;
        }
      }
    },
    {
      id: 'sky-drop-bump', name: '天降挤飞替换', desc: '新字从天而降砸落，将原字撞飞出画并震动邻字',
      isReplace: true,
      apply(s, c) {
        if (!c.hasReplace) return;
        const start = 0.16, end = 0.88, hit = 0.28;
        const fs = c.fontSize;
        const amp = c.params.intensity;
        const el = c.params.elastic;
        const rawU = E.clamp01((c.holdP - start) / (end - start));

        if (c.char === c.altChar) {
          if (rawU >= hit && rawU < hit + 0.36) {
            const w = (rawU - hit) / 0.36;
            const recoil = Math.sin(w * Math.PI) * (1 - w * 0.4);
            s.dx -= recoil * fs * 0.26 * amp;
            s.dy -= recoil * fs * 0.16 * amp;
            s.rot -= recoil * 0.16 * amp;
            s.scaleX *= 1 - recoil * 0.1;
            s.scaleY *= 1 + recoil * 0.1;
          }
          return;
        }

        if (c.holdP <= start) return;
        if (c.holdP >= end) { s.char = c.altChar; return; }

        if (rawU < hit) {
          const d = rawU / hit;
          const fall = d * d;
          s.extraGlyphs = [{
            char: c.altChar, dx: 0, dy: -fs * 4.4 * (1 - fall),
            scaleX: E.lerp(0.84, 0.78, fall), scaleY: E.lerp(1.18, 1.32, fall),
            rot: 0, skewX: 0, alpha: E.clamp01(d * 4), blur: 0,
            clipBottom: null, clipLeft: null, glitchRGB: 0, sliceShift: 0
          }];
          if (d > 0.78) {
            const pre = (d - 0.78) / 0.22;
            s.scaleX *= 1 + pre * 0.15;
            s.scaleY *= 1 - pre * 0.15;
          }
        } else {
          const v = (rawU - hit) / (1 - hit);
          const bounce = E.easeOutElastic(Math.min(1, v * 1.45), 0.9 * el);
          s.char = c.altChar;
          s.scaleX *= E.lerp(1.42, 1, bounce);
          s.scaleY *= E.lerp(0.58, 1, bounce);
          s.dy += (1 - bounce) * fs * 0.18;

          const flyX = E.easeOutCubic(v) * fs * 4.2 * amp;
          const flyY = -Math.sin(Math.min(1, v * 1.15) * Math.PI) * fs * 1.25 + v * v * fs * 2.4;
          s.extraGlyphs = [{
            char: c.char, dx: flyX, dy: flyY,
            scaleX: E.lerp(0.68, 0.95, v), scaleY: E.lerp(1.28, 0.9, v),
            rot: v * Math.PI * 2.6 * amp, skewX: 0.25 * (1 - v),
            alpha: 1 - E.clamp01((v - 0.55) / 0.45), blur: 0,
            clipBottom: null, clipLeft: null, glitchRGB: 0, sliceShift: 0
          }];
        }
      }
    },
    {
      id: 'hormozi-pop', name: '逐字卡点放大', desc: '抖音/短视频爆款卡点逐字弹大强调',
      apply(s, c) {
        const rate = Math.max(0.4, c.params.speed) * 2.6;
        const pos = (c.t * rate) % Math.max(1, c.n);
        const dist = Math.abs(pos - c.i);
        const d = Math.min(dist, c.n - dist);
        if (d < 0.75) {
          const boost = Math.cos((d / 0.75) * (Math.PI / 2));
          const amp = 0.36 * c.params.intensity * c.params.elastic;
          s.scaleX *= 1 + boost * amp;
          s.scaleY *= 1 + boost * amp;
          s.dy -= boost * c.fontSize * 0.16 * c.params.intensity;
          s.rot += (c.i % 2 === 0 ? 1 : -1) * boost * 0.08;
        }
      }
    },
    {
      id: 'heartbeat-thump', name: '双拍心跳脉冲', desc: '模拟真实心脏咚-咚双拍律动缩放',
      apply(s, c) {
        const period = 1.15 / Math.max(0.3, c.params.speed);
        const ph = (c.t % period) / period;
        let beat = 0;
        if (ph < 0.14) beat = Math.sin((ph / 0.14) * Math.PI);
        else if (ph > 0.22 && ph < 0.34) beat = Math.sin(((ph - 0.22) / 0.12) * Math.PI) * 0.65;
        const sc = 1 + beat * 0.24 * c.params.intensity * c.params.elastic;
        s.scaleX *= sc;
        s.scaleY *= sc;
      }
    },
    {
      id: 'float-zero-g', name: '零重力失重漂浮', desc: '多频柔和失重悬浮与缓慢自转',
      apply(s, c) {
        const sp = c.params.speed;
        const amp = c.params.intensity;
        const ph = c.i * 1.37;
        s.dx += Math.sin(c.t * 1.4 * sp + ph) * c.fontSize * 0.14 * amp;
        s.dy += Math.cos(c.t * 1.9 * sp + ph * 1.3) * c.fontSize * 0.22 * amp;
        s.rot += Math.sin(c.t * 1.1 * sp + ph * 0.8) * 0.14 * amp;
      }
    },
    {
      id: 'neon-flicker', name: '霓虹电流频闪', desc: '赛博故障霓虹灯管明暗电流闪烁',
      apply(s, c) {
        const tick = Math.floor(c.t * 22 * c.params.speed);
        const r = E.seeded(tick * 13 + c.i * 5);
        if (r > 0.82) {
          s.alpha *= 0.22;
          s.blur += 3 * c.params.intensity;
        } else if (r > 0.72) {
          s.alpha *= 0.65;
        }
      }
    }
  ];
  return list;
})();
