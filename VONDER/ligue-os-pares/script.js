(() => {
  // Para incluir um produto: foto em ../assets/cards/<img>.png e uma linha aqui.
  const PRODUCTS = [
    { img: 'lavadora', name: 'Lavadora de alta pressão', problem: 'Quintal encardido', benefit: 'Limpa com a força do jato' },
    { img: 'spray', name: 'Lubrificante spray', problem: 'Parafuso emperrado', benefit: 'Ajuda a soltar e protege' },
    { img: 'trena', name: 'Trena', problem: 'Preciso medir a parede', benefit: 'Medida rápida e precisa' },
    { img: 'disco_corte', name: 'Disco de corte', problem: 'Cortar um vergalhão', benefit: 'Corte rápido em metal' },
    { img: 'parafusadeira', name: 'Parafusadeira', problem: 'Apertar muitos parafusos', benefit: 'Aperta sem cansar a mão' },
    { img: 'mochila', name: 'Mochila de ferramentas', problem: 'Levar as ferramentas até a obra', benefit: 'Tudo organizado nas costas' },
    { img: 'banqueta', name: 'Banqueta dobrável', problem: 'Alcançar a prateleira alta', benefit: 'Dobra e guarda em qualquer canto' },
    { img: 'abafador', name: 'Abafador de ruídos', problem: 'Barulho alto na obra', benefit: 'Protege a audição' },
    { img: 'tesoura_poda', name: 'Tesoura de poda a bateria', problem: 'Podar os galhos do jardim', benefit: 'Poda galhos sem esforço' },
    { img: 'compressor', name: 'Compressor de ar automotivo', problem: 'Pneu do carro murcho', benefit: 'Enche o pneu onde você estiver' },
    { img: 'airless', name: 'Máquina de pintura airless', problem: 'Pintar uma área grande', benefit: 'Pintura rápida e uniforme' },
    { img: 'aspirador', name: 'Aspirador de pó vertical', problem: 'Poeira no chão da sala', benefit: 'Aspira o pó sem precisar abaixar' },
    { img: 'soprador', name: 'Soprador térmico', problem: 'Remover tinta velha', benefit: 'Ar quente para remover tinta' },
    { img: 'pulverizador', name: 'Pulverizador costal', problem: 'Pulverizar a plantação', benefit: 'Leva 20 litros nas costas' },
    { img: 'jogo_ferramentas', name: 'Jogo de ferramentas 110 peças', problem: 'Fazer consertos em casa', benefit: '110 peças em uma maleta' },
    { img: 'bota', name: 'Bota de PVC', problem: 'Andar na água e na lama', benefit: 'Mantém os pés secos' },
    { img: 'nivel', name: 'Nível de alumínio', problem: 'Prateleira torta', benefit: 'Confere se está alinhado' },
    { img: 'oculos', name: 'Óculos de segurança', problem: 'Lascas voando nos olhos', benefit: 'Protege a visão' },
    { img: 'capacete', name: 'Capacete de segurança', problem: 'Risco de algo cair na cabeça', benefit: 'Protege a cabeça' },
    { img: 'carrinho', name: 'Carrinho de mão', problem: 'Transportar areia e cimento', benefit: 'Leva peso com menos esforço' },
    { img: 'cola_quente', name: 'Pistola de cola quente', problem: 'Colar um enfeite solto', benefit: 'Cola rápido na hora' },
    { img: 'respirador', name: 'Respirador PFF2', problem: 'Respirar em local empoeirado', benefit: 'Filtra o ar que você respira' },
    { img: 'aparador', name: 'Aparador de grama', problem: 'Grama alta no jardim', benefit: 'Apara a grama com facilidade' },
    { img: 'detector', name: 'Detector de tensão', problem: 'Esse fio está energizado?', benefit: 'Avisa se há tensão no fio' },
    { img: 'chave_impacto', name: 'Chave de impacto a bateria', problem: 'Soltar a porca da roda', benefit: 'Força para soltar porcas' },
    { img: 'ventilador', name: 'Ventilador a bateria', problem: 'Calor onde não tem tomada', benefit: 'Refresca em qualquer lugar' },
  ];
  const PAIRS = 4;
  const PENALTY = 3;   // segundos perdidos a cada erro, para não valer o chute
  const REVEAL = 3500; // tempo mostrando as respostas antes da tela de derrota

  const $ = id => document.getElementById(id);
  const board = $('board');
  const svg = $('cables');
  const timerPill = document.querySelector('.timer-pill');
  let secondsLeft, timerId, endId, demoId, found, active = null, playing = false;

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

  function makeItem(product, content, isProduct) {
    const el = document.createElement('div');
    el.className = `link-item${isProduct ? ' product' : ''}`;
    el.dataset.key = product.img;
    el.innerHTML = isProduct ? `<img src="../assets/cards/${product.img}.png" alt="">${content}` : content;
    return el;
  }

  function buildBoard() {
    const byProblem = Math.random() < 0.5; // o texto é o problema resolvido ou o benefício
    const chosen = VonderPool.order('ligue', PRODUCTS, p => p.img).slice(0, PAIRS);
    VonderPool.mark('ligue', chosen.map(p => p.img));
    let right = shuffle(chosen);
    while (right.every((p, i) => p === chosen[i])) right = shuffle(chosen);

    // Fotos sempre à esquerda; textos à direita.
    $('title-left').textContent = 'PRODUTO';
    $('title-right').textContent = byProblem ? 'PROBLEMA' : 'BENEFÍCIO';
    $('col-left').replaceChildren(...chosen.map(p => makeItem(p, p.name, true)));
    $('col-right').replaceChildren(...right.map(p => makeItem(p, byProblem ? p.problem : p.benefit, false)));
    svg.replaceChildren();
  }

  // Posições em pixels do próprio tabuleiro (não mudam com o zoom do totem).
  function anchor(el) {
    // offsetLeft/offsetTop já são relativos ao tabuleiro.
    const x = el.parentElement.id === 'col-left' ? el.offsetLeft + el.offsetWidth : el.offsetLeft;
    return { x, y: el.offsetTop + el.offsetHeight / 2 };
  }

  function pointer(event) {
    const box = board.getBoundingClientRect();
    const scale = box.width / board.offsetWidth;
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function newCable() {
    const g = svgEl('g', { class: 'cable' });
    g.append(svgEl('path', { class: 'shadow' }), svgEl('path', { class: 'wire' }), svgEl('rect', { class: 'plug', x: -14, y: -9, width: 20, height: 18, rx: 4 }));
    svg.append(g);
    return g;
  }

  // O cabo sempre sai da esquerda; `to` é a ponta com o plugue.
  function drawCable(g, from, to) {
    const bend = Math.max(40, Math.abs(to.x - from.x) / 2);
    const d = `M ${from.x} ${from.y} C ${from.x + bend} ${from.y + 30}, ${to.x - bend} ${to.y + 30}, ${to.x} ${to.y}`;
    g.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    g.querySelector('.plug').setAttribute('transform', `translate(${to.x} ${to.y})`);
  }

  function spark({ x, y }) {
    const el = svgEl('path', { class: 'spark', d: `M ${x} ${y - 24} v 10 M ${x} ${y + 14} v 10 M ${x - 24} ${y} h 10 M ${x + 14} ${y} h 10 M ${x - 17} ${y - 17} l 7 7 M ${x + 10} ${y + 10} l 7 7 M ${x + 17} ${y - 17} l -7 7 M ${x - 10} ${y + 10} l -7 7` });
    svg.append(el);
    setTimeout(() => el.remove(), 500);
  }

  const itemAt = event => {
    const el = document.elementFromPoint(event.clientX, event.clientY)?.closest('.link-item');
    return el && !el.classList.contains('done') ? el : null;
  };
  const sameSide = (a, b) => a.parentElement === b.parentElement;

  function clearActive() {
    active?.item.classList.remove('selected');
    active?.cable?.remove();
    active = null;
  }

  function connect(a, b) {
    const [left, right] = a.parentElement.id === 'col-left' ? [a, b] : [b, a];
    const cable = active.cable || newCable();
    active.cable = null;
    clearActive();
    drawCable(cable, anchor(left), anchor(right));

    if (left.dataset.key !== right.dataset.key) {
      [cable, left, right].forEach(el => el.classList.add('wrong'));
      setTimeout(() => { cable.remove(); left.classList.remove('wrong'); right.classList.remove('wrong'); }, 600);
      VonderSound.play('wrong');
      penalize();
      return;
    }
    VonderSound.play('right');
    [cable, left, right].forEach(el => el.classList.add('done'));
    spark(anchor(right));
    if (++found === PAIRS) {
      playing = false;
      clearInterval(timerId);
      endId = setTimeout(() => showScreen('win'), 1100);
    }
  }

  function renderTime() {
    updateTimerText();
    timerPill.classList.toggle('warning', secondsLeft <= 10);
    if (secondsLeft <= 0) timeUp();
  }

  function penalize() {
    secondsLeft = Math.max(0, secondsLeft - PENALTY);
    const float = document.createElement('span');
    float.className = 'penalty';
    float.textContent = `-${PENALTY}s`;
    timerPill.after(float);
    setTimeout(() => float.remove(), 900);
    renderTime();
  }

  // Acabou o tempo: mostra as ligações certas antes da tela de derrota.
  function timeUp() {
    playing = false;
    clearInterval(timerId);
    stopDemo();
    clearActive();
    svg.querySelectorAll('.cable.wrong').forEach(c => c.remove());
    document.querySelectorAll('.link-item.wrong').forEach(el => el.classList.remove('wrong'));
    showTimeUp(showAnswers);
  }

  function showAnswers() {
    $('hint').textContent = 'Veja as respostas';
    $('hint').classList.add('over');
    document.querySelectorAll('#col-left .link-item:not(.done)').forEach(left => {
      const right = document.querySelector(`#col-right [data-key="${left.dataset.key}"]`);
      const cable = newCable();
      drawCable(cable, anchor(left), anchor(right));
      [cable, left, right].forEach(el => el.classList.add('answer'));
    });
    endId = setTimeout(() => showScreen('lose'), REVEAL);
  }

  // Mãozinha puxando um cabo até o meio do caminho (sem apontar a resposta).
  function startDemo() {
    const from = anchor($('col-left').children[1]);
    const end = { x: $('col-right').children[0].offsetLeft - 30, y: board.offsetHeight / 2 };
    const cable = newCable();
    cable.classList.add('demo');
    const start = performance.now();
    const frame = now => {
      const t = Math.min(1, ((now - start) % 1700) / 1200);
      const ease = t * t * (3 - 2 * t);
      const to = { x: from.x + (end.x - from.x) * ease, y: from.y + (end.y - from.y) * ease };
      drawCable(cable, from, to);
      $('hand').style.transform = `translate(${to.x}px, ${to.y}px)`;
      demoId = requestAnimationFrame(frame);
    };
    $('hand').hidden = false;
    frame(start);
  }

  function stopDemo() {
    cancelAnimationFrame(demoId);
    svg.querySelector('.cable.demo')?.remove();
    $('hand').hidden = true;
  }

  // Vale arrastar de um lado ao outro, ou tocar em um item e depois no par.
  board.addEventListener('pointerdown', event => {
    const item = itemAt(event);
    if (!playing) return;
    stopDemo(); // no primeiro toque a demonstração some
    if (!item) return;
    event.preventDefault();
    if (active && !sameSide(active.item, item)) return connect(active.item, item);
    clearActive();
    item.classList.add('selected');
    active = { item, cable: null, dragging: true };
  });

  window.addEventListener('pointermove', event => {
    if (!active?.dragging) return;
    const from = anchor(active.item);
    const to = pointer(event);
    active.cable ||= newCable();
    const fromLeft = active.item.parentElement.id === 'col-left';
    drawCable(active.cable, fromLeft ? from : to, fromLeft ? to : from);
  });

  window.addEventListener('pointerup', event => {
    if (!active?.dragging) return;
    active.dragging = false;
    const target = itemAt(event);
    if (target && !sameSide(active.item, target)) return connect(active.item, target);
    if (target !== active.item) return clearActive();
    active.cable?.remove(); // foi só um toque: o item fica selecionado
    active.cable = null;
  });
  window.addEventListener('pointercancel', clearActive);

  function updateTimerText() {
    const t = Math.max(secondsLeft, 0);
    $('timer-text').textContent = `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  }

  function startGame() {
    clearInterval(timerId);
    clearTimeout(endId);
    stopDemo();
    clearActive();
    found = 0;
    playing = true;
    secondsLeft = window.VonderSettings.get().linkPairsSeconds;
    $('hint').textContent = 'Arraste o cabo até a tomada certa';
    $('hint').classList.remove('over');
    showScreen('game');
    buildBoard();
    renderTime();
    startDemo();
    timerId = setInterval(() => {
      secondsLeft--;
      renderTime();
    }, 1000);
  }

  $('btn-start').addEventListener('click', startGame);
  $('btn-finish-win').addEventListener('click', () => showScreen('intro'));
  $('btn-finish-lose').addEventListener('click', () => showScreen('intro'));
})();
