(() => {
  // 4 produtos cortados: a base fica parada e um pedaço de cada um gira em círculo.
  // Quando todos os pedaços voltam ao lugar, os produtos ficam inteiros: é a hora de parar.
  // x, y = centro do produto no palco; w ou h = tamanho (a outra medida segue a proporção da foto).
  const CENTER = { x: 200, y: 180 };
  const PRODUCTS = [
    { img: 'spray', x: 200, y: 66, h: 112, ratio: 319 / 1100 },
    { img: 'parafusadeira', x: 62, y: 180, h: 104, ratio: 955 / 1100 },
    { img: 'lavadora', x: 340, y: 180, h: 120, ratio: 643 / 1100 },
    { img: 'abafador', x: 200, y: 312, w: 96, ratio: 1100 / 1035 },
  ];
  const BASE_SPEED = 120, STEP_SPEED = 60, MAX_SPEED = 360; // graus por segundo
  const MAX_TRAVEL = 900;                                     // graus sem tocar = rodada perdida
  const PAUSE = 1500;                                         // tempo mostrando o resultado

  const $ = id => document.getElementById(id);
  const settings = () => window.VonderSettings.get();
  let round, hits, angle, speed, dir, travel, spinning, rafId, last, nextId, marks, pieces = [];

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${name}`));
  }

  function build() {
    const stage = $('stage');
    stage.innerHTML = ''; pieces = [];
    PRODUCTS.forEach(p => {
      const w = p.w || p.h * p.ratio, h = p.h || p.w / p.ratio;
      const left = p.x - w / 2, top = p.y - h / 2;
      const place = img => { img.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px;`; img.alt = ''; };
      const base = new Image(); base.src = `../assets/cards/cut/${p.img}_base.png`; place(base);
      const piece = new Image(); piece.src = `../assets/cards/cut/${p.img}_piece.png`; place(piece);
      piece.className = 'piece';
      piece.style.transformOrigin = `${CENTER.x - left}px ${CENTER.y - top}px`;
      const prod = document.createElement('div'); prod.className = 'prod';
      prod.append(base, piece); stage.append(prod); pieces.push(piece);
    });
  }

  const norm = a => ((a % 360) + 540) % 360 - 180; // (-180, 180]
  const paint = () => { pieces.forEach(p => { p.style.transform = `rotate(${angle}deg)`; }); };

  function drawDots() {
    const rounds = settings().stopRounds;
    $('dots').innerHTML = Array.from({ length: rounds }, (_, i) => `<i class="${marks[i] || ''}"></i>`).join('');
  }

  function startRound() {
    const rounds = settings().stopRounds;
    $('round-text').textContent = `Rodada ${round + 1}/${rounds}`;
    $('stage').className = 'stop-stage';
    $('verdict').className = 'stop-verdict';
    $('verdict').innerHTML = '&nbsp;';
    speed = Math.min(MAX_SPEED, BASE_SPEED + STEP_SPEED * round);
    dir = round % 2 ? -1 : 1;
    angle = dir * (90 + Math.random() * 180); // sempre começa longe da posição certa
    travel = 0; last = 0; spinning = true;
    pieces.forEach(p => { p.style.transition = 'none'; });
    $('btn-stop').disabled = false;
    paint();
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!spinning) return;
    if (last) {
      const step = speed * Math.min(0.05, (now - last) / 1000);
      angle += dir * step; travel += step;
      paint();
      if (travel > MAX_TRAVEL) return stop(true);
    }
    last = now;
    rafId = requestAnimationFrame(tick);
  }

  // Acertou (mesmo com um errinho dentro da margem): os pedaços encaixam na posição exata.
  function snap() {
    angle -= norm(angle);
    paint();
  }

  function stop(timedOut) {
    if (!spinning) return;
    spinning = false;
    cancelAnimationFrame(rafId);
    $('btn-stop').disabled = true;
    const tol = settings().stopTolerance;
    const err = timedOut ? 180 : Math.abs(norm(angle));
    const ok = err <= tol;
    const text = timedOut ? 'TEMPO!' : err <= tol / 2 ? 'ENCAIXOU!' : ok ? 'BOA!' : err <= tol * 2.5 ? 'QUASE!' : 'LONGE!';
    marks[round] = ok ? 'ok' : 'bad';
    if (ok) { hits++; snap(); }
    $('stage').className = `stop-stage ${ok ? 'ok' : 'bad'}`;
    $('verdict').className = `stop-verdict ${ok ? 'ok' : 'bad'}`;
    $('verdict').textContent = text;
    drawDots();
    VonderSound.play(ok ? 'right' : 'wrong');
    nextId = setTimeout(() => {
      round++;
      if (round < settings().stopRounds) return startRound();
      const needed = Math.min(settings().stopHits, settings().stopRounds);
      showScreen(hits >= needed ? 'win' : 'lose');
    }, PAUSE);
  }

  function startGame() {
    clearTimeout(nextId); cancelAnimationFrame(rafId);
    round = 0; hits = 0; marks = [];
    build(); drawDots();
    showScreen('game');
    $('btn-stop').disabled = true;
    nextId = setTimeout(startRound, 700);
  }

  $('btn-start').addEventListener('click', startGame);
  $('btn-stop').addEventListener('pointerdown', event => { event.preventDefault(); stop(false); });
  $('stage').addEventListener('pointerdown', () => stop(false));
  $('btn-finish-win').addEventListener('click', () => showScreen('intro'));
  $('btn-finish-lose').addEventListener('click', () => showScreen('intro'));
})();
