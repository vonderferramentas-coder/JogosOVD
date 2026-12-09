(() => {
  // [afirmação, é verdadeira?, explicação, foto em ../assets/cards/<foto>.png]
  const POOL = [
    ['Quanto mais força você faz na furadeira, melhor fica o furo.', false, 'Força em excesso esquenta a broca, sobrecarrega o motor e piora o acabamento.', 'parafusadeira'],
    ['A função de impacto da furadeira deve ficar ligada para furar madeira e metal.', false, 'O impacto é para alvenaria e concreto. Em madeira e metal, use só a rotação.', 'furadeira_impacto'],
    ['Existem brocas específicas para madeira, metal e concreto.', true, 'Cada material pede uma ponta diferente. A broca certa fura melhor e dura mais.', 'brocas'],
    ['O disco de corte também pode ser usado para desbastar.', false, 'Ele é feito para esforço na borda. Desbastar com a lateral pode quebrar o disco.', 'disco_desbaste'],
    ['Disco de corte tem prazo de validade.', true, 'A resina do disco envelhece. Confira a validade antes de usar.', 'disco_corte'],
    ['Qualquer disco serve na esmerilhadeira, desde que encaixe no eixo.', false, 'Confira o diâmetro, a rotação máxima e o material indicado no disco.', 'disco_diamantado'],
    ['Tirar a capa de proteção da esmerilhadeira é seguro para quem tem prática.', false, 'A capa protege contra faíscas e estilhaços. Nunca remova, com ou sem experiência.', 'esmerilhadeira'],
    ['Antes de trocar um disco ou lâmina, é preciso tirar a ferramenta da tomada ou remover a bateria.', true, 'Assim não há risco de a ferramenta ligar durante a troca.', 'serra_circular'],
    ['Usar luvas é sempre mais seguro, inclusive na furadeira de bancada.', false, 'A luva pode ser puxada pela parte que gira e levar a mão junto.', 'furadeira_bancada'],
    ['Óculos de grau substituem os óculos de segurança.', false, 'Eles não protegem como um EPI contra partículas e impactos.', 'oculos'],
    ['Ferramentas muito ruidosas pedem protetor auditivo.', true, 'O dano à audição é cumulativo, mesmo em trabalhos rápidos e repetidos.', 'abafador'],
    ['Chave de fenda pode ser usada como talhadeira ou alavanca.', false, 'A haste e a ponta podem quebrar. Use a ferramenta feita para a tarefa.', 'chave_fenda'],
    ['Qualquer chave cruzada serve em qualquer parafuso de fenda cruzada.', false, 'Há tamanhos e padrões diferentes. A ponta errada espana o parafuso.', 'chave_phillips'],
    ['Encaixar um tubo no cabo da chave é um jeito seguro de ganhar força.', false, 'O excesso de torque pode quebrar a chave ou o parafuso e causar acidentes.', 'chave_combinada'],
    ['O torquímetro é a ferramenta ideal para soltar parafusos emperrados.', false, 'Ele é um instrumento de precisão, feito para aplicar o aperto certo.', 'torquimetro'],
    ['O ganchinho na ponta da trena tem uma folga proposital.', true, 'A folga compensa a espessura do gancho em medidas internas e externas.', 'trena'],
    ['O nível de bolha pode conferir tanto a horizontal quanto a vertical.', true, 'Muitos modelos têm bolhas para as duas posições.', 'nivel'],
    ['O martelo de borracha ajuda a ajustar peças com menos risco de marcar a superfície.', true, 'A borracha amortece o golpe.', 'martelo_borracha'],
    ['A serra tico-tico permite fazer cortes curvos.', true, 'A lâmina estreita com movimento de vai e vem acompanha curvas.', 'tico_tico'],
    ['Bateria de íons de lítio precisa descarregar até o fim antes de recarregar.', false, 'Ela não tem "efeito memória". Descarregar por completo pode até reduzir a vida útil.', 'bateria'],
    ['Qualquer alicate com cabo emborrachado protege contra choque elétrico.', false, 'Só ferramentas com isolação certificada (1000 V) protegem. O cabo comum é para conforto.', 'alicate_universal'],
    ['A lavadora de alta pressão pode funcionar sem água sem nenhum problema.', false, 'Sem água, a bomba pode ser danificada.', 'lavadora'],
    ['O jato da lavadora de alta pressão pode ser usado para limpar a roupa no corpo.', false, 'A pressão pode ferir a pele. Nunca aponte o jato para pessoas ou animais.', 'lanca_lavadora'],
    ['Lubrificante em spray pode ser aplicado perto de chamas e faíscas.', false, 'Aerossóis podem ser inflamáveis. Leia o rótulo e fique longe do fogo.', 'silicone_spray'],
    ['O primeiro produto da VONDER foi um lubrificante em spray.', true, 'Foi o VONDER LUB.', 'spray'],
    ['O capacete de segurança dura para sempre, se não estiver rachado.', false, 'O material envelhece com o sol e o uso. Respeite o prazo do fabricante.', 'capacete'],
    ['O respirador PFF2 protege contra poeiras, mas não substitui o filtro químico contra gases.', true, 'Para gases e vapores é preciso um respirador com o filtro adequado.', 'respirador'],
  ];

  const $ = id => document.getElementById(id);
  const buttons = [...document.querySelectorAll('.tf-btn')];
  const settings = () => window.VonderSettings.get();
  let round = [], results = [], current = 0, hits = 0;

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Metade verdadeiras, metade falsas: responder sempre igual não vence.
  function pickRound(total) {
    const trues = total % 2 ? Math.floor(total / 2) + Math.round(Math.random()) : total / 2;
    const picked = [
      ...VonderPool.order('tf-true', POOL.filter(q => q[1]), q => q[0]).slice(0, trues),
      ...VonderPool.order('tf-false', POOL.filter(q => !q[1]), q => q[0]).slice(0, total - trues),
    ];
    VonderPool.mark('tf-true', picked.filter(q => q[1]).map(q => q[0]));
    VonderPool.mark('tf-false', picked.filter(q => !q[1]).map(q => q[0]));
    return shuffle(picked);
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${name}`));
  }

  function renderQuestion() {
    renderDots();
    $('question-img').src = `../assets/cards/${round[current][3]}.png`;
    $('question-text').textContent = round[current][0];
    $('feedback').classList.remove('show', 'miss');
    buttons.forEach(b => { b.disabled = false; b.classList.remove('chosen'); });
  }

  // uma bolinha por afirmação: verde acertou, vermelha errou, contorno amarelo na atual
  function renderDots() {
    $('dots').replaceChildren(...round.map((_, i) => {
      const dot = document.createElement('i');
      if (i < results.length) dot.className = results[i] ? 'hit' : 'miss';
      else if (i === current) dot.className = 'now';
      return dot;
    }));
    $('dots').setAttribute('aria-label', `Afirmação ${current + 1} de ${round.length}`);
  }

  function answer(button) {
    const [, truth, why] = round[current];
    const right = (button.dataset.answer === 'true') === truth;
    if (right) hits++;
    VonderSound.play(right ? 'right' : 'wrong');
    results.push(right);
    renderDots();
    buttons.forEach(b => { b.disabled = true; });
    button.classList.add('chosen');
    $('feedback-title').textContent = `${right ? 'ACERTOU!' : 'ERROU!'} É ${truth ? 'VERDADE' : 'MITO'}.`;
    $('feedback-text').textContent = why;
    $('btn-next').textContent = current + 1 < round.length ? 'Próxima' : 'Ver resultado';
    $('feedback').classList.add('show');
    $('feedback').classList.toggle('miss', !right);
  }

  function next() {
    if (++current < round.length) return renderQuestion();
    const won = (hits / round.length) * 100 >= settings().trueFalsePassingPercentage;
    $(won ? 'win-result-text' : 'lose-result-text').textContent = won
      ? `Você acertou ${hits} de ${round.length} afirmações.
Obrigado por jogar!`
      : `Você acertou ${hits} de ${round.length} afirmações.
Não desista, tente novamente!`;
    showScreen(won ? 'win' : 'lose');
  }

  buttons.forEach(b => b.addEventListener('click', () => answer(b)));
  $('btn-next').addEventListener('click', next);
  $('btn-start').addEventListener('click', () => {
    round = pickRound(settings().trueFalseQuestions);
    current = hits = 0;
    results = [];
    renderQuestion();
    showScreen('game');
  });
  $('btn-finish-win').addEventListener('click', () => showScreen('intro'));
  $('btn-finish-lose').addEventListener('click', () => showScreen('intro'));
})();
