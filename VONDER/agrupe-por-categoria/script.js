(() => {
  // [foto em ../assets/cards/<img>.png, nome]. Cada produto cabe em uma categoria só.
  const CATEGORIES = [
    { name: 'Segurança (EPI)', icon: '<path d="M2.5 18.5h19M4.5 18.5v-2.5a7.5 7.5 0 0 1 15 0v2.5M9.5 8.8v9.7M14.5 8.8v9.7M2.5 18.5v1.5M21.5 18.5v1.5"/>', items: [['capacete', 'Capacete de segurança'], ['oculos', 'Óculos de segurança'], ['abafador', 'Abafador de ruídos'], ['respirador', 'Respirador PFF2'], ['bota', 'Bota de PVC']] },
    { name: 'Jardim e agro', icon: '<path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM4 21c3-6 7-9 11-11"/>', items: [['tesoura_poda', 'Tesoura de poda a bateria'], ['aparador', 'Aparador de grama'], ['pulverizador', 'Pulverizador costal'], ['aspersor', 'Aspersor oscilante'], ['esguicho', 'Esguicho de jardim']] },
    { name: 'Medição e teste', icon: '<path d="M3 16 16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2"/>', items: [['trena', 'Trena'], ['nivel', 'Nível de alumínio'], ['detector', 'Detector de tensão']] },
    { name: 'Oficina e reparos', icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', items: [['parafusadeira', 'Parafusadeira'], ['chave_impacto', 'Chave de impacto'], ['soprador', 'Soprador térmico'], ['cola_quente', 'Pistola de cola quente'], ['jogo_ferramentas', 'Jogo de ferramentas'], ['disco_corte', 'Disco de corte'], ['spray', 'Lubrificante spray']] },
    { name: 'Limpeza', icon: '<path d="M10 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM18 3v5M15.5 5.5h5M18.5 17v4M16.5 19h4"/>', items: [['lavadora', 'Lavadora de alta pressão'], ['aspirador', 'Aspirador de pó'], ['esfregao', 'Esfregão'], ['lixeira', 'Lixeira com pedal']] },
  ];

  const PENALTY = 3;   // segundos perdidos a cada erro, para não valer o chute
  const REVEAL = 3500; // tempo mostrando o lugar certo antes da tela de derrota

  const $ = id => document.getElementById(id);
  const item = $('item');
  const timerPill = document.querySelector('.timer-pill');
  let queue = [], index = 0, secondsLeft, timerId, endId, drag = null, playing = false;

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${name}`));
  }

  // Sorteia as categorias e os produtos: pelo menos 1 por categoria, o resto ao acaso.
  function pickRound(categoryCount, total) {
    let cats;
    do cats = shuffle(CATEGORIES).slice(0, categoryCount);
    while (cats.reduce((sum, c) => sum + c.items.length, 0) < total);

    const pools = cats.map(c => VonderPool.order('category', c.items, item => item[0]).map(([img, name]) => ({ img, name, category: c.name })));
    const first = pools.map(pool => pool.shift());
    const rest = VonderPool.order('category', pools.flat(), item => item.img).slice(0, total - first.length);
    VonderPool.mark('category', [...first, ...rest].map(item => item.img));
    return { cats, items: shuffle([...first, ...rest]) };
  }

  function buildBoxes(cats) {
    $('boxes').classList.toggle('four', cats.length > 3);
    $('boxes').replaceChildren(...cats.map(c => {
      const box = document.createElement('button');
      box.type = 'button';
      box.className = 'box';
      box.dataset.category = c.name;
      box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${c.icon}</svg><span>${c.name}</span><div class="placed"></div>`;
      box.addEventListener('click', () => classify(box));
      return box;
    }));
  }

  function showItem() {
    const current = queue[index];
    $('progress').textContent = `Produto ${index + 1} de ${queue.length}`;
    $('item-img').src = `../assets/cards/${current.img}.png`;
    $('item-name').textContent = current.name;
    item.classList.remove('back', 'enter');
    item.style.transform = '';
    item.style.visibility = '';
    void item.offsetWidth; // reinicia a animação de entrada
    item.classList.add('enter');
  }

  function flash(box, name) {
    box.classList.add(name);
    setTimeout(() => box.classList.remove(name), 450);
  }

  function goBack() {
    item.classList.remove('enter');
    item.classList.add('back');
    item.style.transform = '';
  }

  function classify(box) {
    if (!playing) return;
    const current = queue[index];
    if (box.dataset.category !== current.category) {
      flash(box, 'wrong');
      VonderSound.play('wrong');
      goBack();
      penalize();
      return;
    }
    flash(box, 'right');
    VonderSound.play('right');
    place(box, current);

    if (++index < queue.length) return showItem();
    playing = false;
    clearInterval(timerId);
    item.style.visibility = 'hidden';
    endId = setTimeout(() => showScreen('win'), 900);
  }

  function place(box, product) {
    const thumb = document.createElement('img');
    thumb.src = `../assets/cards/${product.img}.png`;
    thumb.alt = product.name;
    box.querySelector('.placed').append(thumb);
  }

  function penalize() {
    secondsLeft = Math.max(0, secondsLeft - PENALTY);
    const float = document.createElement('span');
    float.className = 'penalty';
    float.textContent = `-${PENALTY}s`;
    timerPill.after(float);
    setTimeout(() => float.remove(), 900);
    updateTimerText();
    if (secondsLeft <= 10) timerPill.classList.add('warning');
    if (secondsLeft <= 0) timeUp();
  }

  function timeUp() {
    clearInterval(timerId);
    playing = false;
    drag = null;
    markOver(null);
    goBack();
    showTimeUp(showAnswer);
  }

  // acende a caixa certa do produto que ficou faltando
  function showAnswer() {
    const current = queue[index];
    const box = [...document.querySelectorAll('.box')].find(b => b.dataset.category === current.category);
    box.classList.add('answer');
    place(box, current);
    $('hint').innerHTML = `O lugar certo era <b>${current.category}</b>`;
    endId = setTimeout(() => showScreen('lose'), REVEAL);
  }

  const boxAt = e => document.elementsFromPoint(e.clientX, e.clientY).map(el => el.closest('.box')).find(Boolean);
  const markOver = box => document.querySelectorAll('.box').forEach(b => b.classList.toggle('over', b === box));

  item.addEventListener('pointerdown', e => {
    if (!playing) return;
    e.preventDefault();
    // o totem aplica zoom na tela; converte o movimento do dedo para a escala do jogo
    const scale = item.getBoundingClientRect().width / item.offsetWidth;
    drag = { x: e.clientX, y: e.clientY, scale };
    item.classList.remove('back', 'enter');
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    item.style.transform = `translate(${(e.clientX - drag.x) / drag.scale}px, ${(e.clientY - drag.y) / drag.scale}px) scale(.7)`;
    markOver(boxAt(e));
  });
  window.addEventListener('pointerup', e => {
    if (!drag) return;
    drag = null;
    markOver(null);
    const box = boxAt(e);
    if (box) classify(box); else goBack();
  });
  window.addEventListener('pointercancel', () => { drag = null; markOver(null); goBack(); });

  function updateTimerText() {
    const t = Math.max(secondsLeft, 0);
    $('timer-text').textContent = `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  }

  function startGame() {
    clearInterval(timerId);
    clearTimeout(endId);
    const settings = window.VonderSettings.get();
    const round = pickRound(settings.categoryCount, settings.categoryItems);
    queue = round.items;
    index = 0;
    drag = null;
    playing = true;
    secondsLeft = settings.categorySeconds;
    timerPill.classList.remove('warning');
    updateTimerText();
    buildBoxes(round.cats);
    $('hint').textContent = 'Arraste o produto até a categoria, ou toque nela';
    showScreen('game');
    showItem();
    timerId = setInterval(() => {
      secondsLeft--;
      updateTimerText();
      if (secondsLeft <= 10) timerPill.classList.add('warning');
      if (secondsLeft <= 0) timeUp();
    }, 1000);
  }

  $('btn-start').addEventListener('click', startGame);
  $('btn-finish-win').addEventListener('click', () => showScreen('intro'));
  $('btn-finish-lose').addEventListener('click', () => showScreen('intro'));
})();
