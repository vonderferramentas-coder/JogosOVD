(() => {
  const PRODUCTS = ['trena', 'parafusadeira', 'lavadora', 'spray', 'disco_corte', 'mochila', 'abafador', 'capacete', 'bota', 'soprador', 'chave_impacto', 'ventilador', 'cola_quente', 'detector', 'compressor', 'pulverizador'];
  const DANGER = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20zM12 10v4M12 17h.01"/></svg>';
  const RANKING_KEY = 'vonder-toque-ranking';
  const BLOCKED = ['CUS', 'CUU', 'PAU', 'PQP', 'FDP', 'VSF', 'TNC', 'KCT', 'PUT', 'FOD', 'SEX', 'ASS', 'FUK'];
  const NAME_TIMEOUT = 30000; // se a pessoa for embora, o totem não trava na tela das letras

  const $ = id => document.getElementById(id);
  const grid = $('grid');
  const timerPill = document.querySelector('.timer-pill');
  const slots = [...document.querySelectorAll('.slots span')];
  let score, record, endsAt, duration, tickId, spawnId, nameId, countId, name = '', playing = false;

  const random = list => list[Math.floor(Math.random() * list.length)];

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${id}`));
  }

  /* ---------- ranking (salvo neste totem) ---------- */
  function readRanking() {
    try { return JSON.parse(localStorage.getItem(RANKING_KEY)) || []; } catch (_) { return []; }
  }
  function renderRanking() {
    const list = readRanking();
    // sempre 5 linhas: as vagas livres convidam a jogar
    $('ranking').innerHTML = Array.from({ length: 5 }, (_, i) => {
      const r = list[i];
      return `<li class="${r ? '' : 'free'}"><span>${i + 1}º</span><span>${r ? r.name : '- - -'}</span><span>${r ? `${r.score} pts` : ''}</span></li>`;
    }).join('');
  }
  function entersRanking(points) {
    const list = readRanking();
    return points > 0 && (list.length < 5 || points > list[4].score);
  }

  /* ---------- jogo ---------- */
  for (let i = 0; i < 9; i++) {
    const hole = document.createElement('button');
    hole.type = 'button';
    hole.className = 'hole';
    hole.addEventListener('pointerdown', () => hit(hole));
    grid.append(hole);
  }

  function clearHole(hole) {
    clearTimeout(hole.hideId);
    hole.querySelector('.target')?.remove();
  }

  const SAFE_START = 3000; // ms sem cartão de perigo no começo

  function spawn() {
    if (!playing) return;
    const progress = Math.min(1, 1 - (endsAt - Date.now()) / duration); // 0 no começo, 1 no fim
    const free = [...grid.children].filter(h => !h.querySelector('.target'));
    if (free.length) {
      const hole = random(free);
      const roll = Math.random();
      // nos primeiros 3 s não há perigo (ainda não há pontos para perder) e ele cresce até o fim: 12% -> 35%
      const safe = duration * progress < SAFE_START;
      const type = roll < 0.1 ? 'alvin' : roll < 0.1 + 0.12 + 0.23 * progress && !safe ? 'danger' : 'product';
      const target = document.createElement('span');
      target.className = `target ${type}`;
      if (type === 'danger') target.innerHTML = DANGER;
      else if (type === 'alvin') target.innerHTML = '<img src="../assets/cards/alvin_premio.png" alt="Alvin"><i></i><i></i><i></i><i></i>';
      else target.innerHTML = `<img src="../assets/cards/${random(PRODUCTS)}.png" alt="">`;
      hole.append(target);
      // o Alvin passa como um raio: 0,55 s no começo e 0,4 s no fim
      const life = type === 'alvin' ? 550 - 150 * progress : 1400 - 500 * progress;
      hole.hideId = setTimeout(() => clearHole(hole), life);
    }
    spawnId = setTimeout(spawn, 800 - 380 * progress);
  }

  function hit(hole) {
    const target = hole.querySelector('.target');
    if (!playing || !target) return;
    const points = target.classList.contains('alvin') ? 5 : target.classList.contains('danger') ? -2 : 1;
    score = Math.max(0, score + points);
    VonderSound.play(points < 0 ? 'wrong' : points > 1 ? 'alvin' : 'tap');
    $('score').textContent = score;
    renderRecord();
    clearHole(hole);
    const float = document.createElement('span');
    float.className = `float${points < 0 ? ' bad' : ''}`;
    float.textContent = points > 0 ? `+${points}` : points;
    hole.append(float);
    setTimeout(() => float.remove(), 500);
  }

  // recorde = 1º lugar do ranking deste totem no começo da partida
  const isNewRecord = () => record > 0 && score > record;

  function renderRecord() {
    $('record').textContent = isNewRecord() ? 'NOVO RECORDE!' : record ? `Recorde: ${record}` : '';
    $('record').classList.toggle('beaten', isNewRecord());
  }

  // 3, 2, 1, VALENDO! antes de o relógio começar
  function countdown(steps, done) {
    const box = $('countdown');
    if (!steps.length) { box.hidden = true; return done(); }
    box.hidden = false;
    box.className = `countdown${steps[0].length > 1 ? ' go' : ''}`;
    box.innerHTML = `<span>${steps[0]}</span>`;
    countId = setTimeout(() => countdown(steps.slice(1), done), 750);
  }

  function tick() {
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    $('timer-text').textContent = `${String(left / 60 | 0).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    timerPill.classList.toggle('warning', left <= 5);
    if (left === 0) finish();
  }

  function stop() {
    playing = false;
    clearInterval(tickId);
    clearTimeout(spawnId);
    clearTimeout(countId);
    [...grid.children].forEach(clearHole);
  }

  function startGame() {
    stop();
    clearTimeout(nameId);
    score = 0;
    $('score').textContent = 0;
    record = readRanking()[0]?.score || 0;
    renderRecord();
    duration = window.VonderSettings.get().tapSeconds * 1000;
    endsAt = Date.now() + duration;
    timerPill.classList.remove('warning');
    $('timer-text').textContent = `${String(duration / 60000 | 0).padStart(2, '0')}:${String(duration / 1000 % 60).padStart(2, '0')}`;
    showScreen('game');
    countdown(['3', '2', '1', 'VALENDO!'], () => {
      endsAt = Date.now() + duration;
      playing = true;
      tick();
      spawn();
      tickId = setInterval(tick, 200);
    });
  }

  function finish() {
    stop();
    showTimeUp(afterGame);
  }

  function afterGame() {
    if (!entersRanking(score)) return showResult();
    name = '';
    $('name-score').textContent = `${score} pontos`;
    renderName();
    showScreen('name');
    waitName();
  }

  function showResult() {
    clearTimeout(nameId);
    const won = score >= window.VonderSettings.get().tapPrizeScore;
    const points = `${isNewRecord() ? 'NOVO RECORDE! ' : ''}Você fez ${score} ${score === 1 ? 'ponto' : 'pontos'}.`;
    $(won ? 'win-result-text' : 'lose-result-text').textContent = `${points}\n${won ? 'Obrigado por jogar!' : 'Não desista, tente novamente!'}`;
    showScreen(won ? 'win' : 'lose');
  }

  /* ---------- 3 letras ---------- */
  function waitName() {
    clearTimeout(nameId);
    nameId = setTimeout(showResult, NAME_TIMEOUT);
  }
  function renderName() {
    const blocked = BLOCKED.includes(name);
    slots.forEach((s, i) => { s.textContent = name[i] || ''; });
    $('name-help').textContent = blocked ? 'Escolha outras letras' : 'Digite 3 letras';
    $('btn-save').disabled = name.length < 3 || blocked;
  }
  function type(key) {
    if (key === 'erase') name = name.slice(0, -1);
    else if (name.length < 3) name += key;
    renderName();
    waitName();
  }
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'erase'].forEach(key => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = key === 'erase' ? 'APAGAR' : key;
    if (key === 'erase') button.className = 'erase';
    button.addEventListener('click', () => type(key));
    $('keys').append(button);
  });

  $('btn-save').addEventListener('click', () => {
    const list = [...readRanking(), { name, score }].sort((a, b) => b.score - a.score).slice(0, 5);
    localStorage.setItem(RANKING_KEY, JSON.stringify(list));
    renderRanking();
    showResult();
  });
  $('btn-skip').addEventListener('click', showResult);
  $('btn-start').addEventListener('click', startGame);
  $('btn-finish-win').addEventListener('click', () => showScreen('intro'));
  $('btn-finish-lose').addEventListener('click', () => showScreen('intro'));
  window.addEventListener('vonder-ranking-reset', renderRanking);
  renderRanking();
})();
