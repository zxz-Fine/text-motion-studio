// Deterministic easing curves & animation math helpers
window.TextAnim = window.TextAnim || {};

window.TextAnim.Easings = (() => {
  const PI = Math.PI;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;

  const seeded = (seed) => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const easeInExpo = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10));

  const easeOutBack = (t, s = 1.70158) => {
    const c3 = s + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };

  const easeInBack = (t, s = 1.70158) => {
    const c3 = s + 1;
    return c3 * t * t * t - s * t * t;
  };

  const easeOutElastic = (t, amp = 1) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c4 = (2 * PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) * amp + 1;
  };

  const easeInElastic = (t, amp = 1) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c4 = (2 * PI) / 3;
    return -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * c4) * amp;
  };

  const easeOutBounce = (t) => {
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  };

  // Compute staggered local progress [0..1] for character i of n
  const staggerProgress = (t, i, n, staggerRatio) => {
    if (n <= 1 || staggerRatio <= 0) return clamp01(t);
    const totalDelay = Math.min(0.75, staggerRatio);
    const charDur = 1 - totalDelay;
    const start = (i / (n - 1)) * totalDelay;
    return clamp01((t - start) / charDur);
  };

  return {
    clamp01, lerp, seeded, staggerProgress,
    easeOutCubic, easeInCubic, easeInOutCubic,
    easeOutExpo, easeInExpo,
    easeOutBack, easeInBack,
    easeOutElastic, easeInElastic, easeOutBounce
  };
})();
