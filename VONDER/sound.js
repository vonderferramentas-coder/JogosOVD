// Sons dos jogos, gerados no próprio navegador (sem arquivos). Liga e desliga nas configurações.
window.VonderSound = (() => {
  let ctx;
  const enabled = () => window.VonderSettings?.get().soundEnabled !== false;
  // [frequência em Hz, início em s, duração em s, onda, volume]
  const SOUNDS = {
    right: [[660, 0, .09, 'sine', .22], [880, .09, .18, 'sine', .22]],
    wrong: [[200, 0, .16, 'sawtooth', .14], [150, .13, .26, 'sawtooth', .14]],
    miss: [[240, 0, .1, 'triangle', .12]],
    tap: [[760, 0, .06, 'sine', .16]],
    alvin: [[784, 0, .07, 'sine', .22], [988, .07, .07, 'sine', .22], [1319, .14, .2, 'sine', .22]],
    timeup: [[880, 0, .12, 'square', .1], [880, .2, .12, 'square', .1], [587, .4, .45, 'square', .1]],
    win: [[523, 0, .13, 'sine', .22], [659, .13, .13, 'sine', .22], [784, .26, .13, 'sine', .22], [1047, .39, .4, 'sine', .22]],
    lose: [[392, 0, .22, 'triangle', .2], [330, .22, .22, 'triangle', .2], [262, .44, .45, 'triangle', .2]],
  };
  function context() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (_) { ctx = null; }
    return ctx;
  }
  function play(name) {
    const notes = SOUNDS[name];
    if (!notes || !enabled() || !context()) return;
    const now = ctx.currentTime;
    notes.forEach(([freq, start, length, type, volume]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(volume, now + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + length + 0.02);
    });
  }
  // O navegador só libera o som depois do primeiro toque.
  addEventListener('pointerdown', context, { once: true });
  // Toca sozinho quando aparece a tela de vitória ou de derrota, em qualquer jogo.
  addEventListener('DOMContentLoaded', () => {
    const was = new Map();
    const screens = document.querySelectorAll('#screen-win, #screen-lose');
    screens.forEach(screen => {
      was.set(screen, screen.classList.contains('active'));
      new MutationObserver(() => {
        const now = screen.classList.contains('active');
        if (now && !was.get(screen)) play(screen.id === 'screen-win' ? 'win' : 'lose');
        was.set(screen, now);
      }).observe(screen, { attributes: true, attributeFilter: ['class'] });
    });
  });
  return { play };
})();
