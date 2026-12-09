(() => {
  const STORAGE_KEY = 'vonder-game-settings';
  const defaults = { memoryEnabled:true, wordSearchEnabled:true, quizEnabled:true, inactivitySeconds:180, memorySeconds:30, memoryPreparationSeconds:5, wordSearchSeconds:60, quizQuestions:3, quizPassingPercentage:100, trueFalseEnabled:true, trueFalseQuestions:5, trueFalsePassingPercentage:100, linkPairsEnabled:true, linkPairsSeconds:30, categoryEnabled:true, categoryCount:3, categoryItems:9, categorySeconds:30, tapEnabled:true, stopEnabled:true, stopRounds:3, stopHits:2, stopTolerance:6, tapSeconds:20, tapPrizeScore:15, soundEnabled:true, dataEnabled:false, dataName:true, dataEmail:true, dataPhone:false, dataTiming:'start' };
  const page = document.body.dataset.settingsPage || 'home';
  const get = () => { try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }; } catch (_) { return { ...defaults }; } };
  const save = settings => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return get();
  };
  window.VonderSettings = { get, defaults };
  const introTop = document.querySelector('.intro-top'); if (!introTop) return;
  const trigger = document.createElement('button'); trigger.className = 'mascot-settings-trigger'; trigger.type = 'button'; trigger.setAttribute('aria-label', 'Abrir configurações'); introTop.insertAdjacentElement('afterend', trigger);
  const modal = document.createElement('div');
  modal.className = 'settings-modal';
  document.querySelector('.app-frame').appendChild(modal);
  let draft = get();
  const gameCards = [['memoryEnabled', 'Jogo da Memória', 'Encontre todos os pares e vença o tempo.'], ['wordSearchEnabled', 'Caça-Palavras', 'Ache as palavras escondidas na grade.'], ['quizEnabled', 'Quiz VONDER', 'Responda 3 perguntas sobre a marca.'], ['trueFalseEnabled', 'Verdadeiro ou Falso', 'Desvende mitos sobre ferramentas.'], ['linkPairsEnabled', 'Ligue os Pares', 'Conecte cada produto ao seu par.'], ['categoryEnabled', 'Bancada Organizada', 'Coloque cada produto no grupo certo.'], ['stopEnabled', 'Pausa Certa', 'Pare o giro no momento exato.'], ['tapEnabled', 'Toque Relâmpago', 'Acerte o máximo de alvos.']];
  const subtitles = { memory:'Ajustes do Jogo da Memória', wordsearch:'Ajustes do Caça-Palavras', quiz:'Ajustes do Quiz', truefalse:'Ajustes do Verdadeiro ou Falso', linkpairs:'Ajustes do Ligue os Pares', category:'Ajustes do Bancada Organizada', tap:'Ajustes do Toque Relâmpago', stop:'Ajustes do Pausa Certa' };
  const range = (key, label, min, max, step, help = '') => `<div class="settings-control"><label>${label}<output class="settings-value" data-output="${key}"></output></label><input type="range" data-setting="${key}" min="${min}" max="${max}" step="${step}">${help ? `<p class="settings-help">${help}</p>` : ''}</div>`;
  const inactivity = () => range('inactivitySeconds', 'Tempo de inatividade', 30, 300, 30, 'Sem nenhum toque nesse tempo, o totem exibe o vídeo de atração. Vale para todos os jogos do totem.');
  const switchRow = (key, title, description, compact = false) => `<div class="settings-game${compact ? ' compact' : ''}"><div class="settings-game-copy"><strong>${title}</strong>${description ? `<small>${description}</small>` : ''}</div><button type="button" class="settings-switch" data-switch="${key}" aria-label="${title}"></button></div>`;
  const dataRows = () => switchRow('dataEnabled', 'Coletar dados dos visitantes', 'Pede o cadastro antes de jogar.') +
    `<div class="settings-sub"${draft.dataEnabled ? '' : ' hidden'}><p class="settings-help">O que solicitar:</p>${switchRow('dataName', 'Nome', '', true)}${switchRow('dataEmail', 'E-mail', '', true)}${switchRow('dataPhone', 'Telefone', '', true)}<p class="settings-help settings-leads-count"></p><button type="button" class="settings-export">BAIXAR CADASTROS (CSV)</button><button type="button" class="settings-reset settings-leads-reset">APAGAR CADASTROS</button></div>` +
    `<div class="settings-when"${draft.dataEnabled ? '' : ' hidden'}><p class="settings-help">Quando pedir os dados:</p><div class="settings-choice"><button type="button" data-choice="dataTiming" data-value="start">AO INICIAR O JOGO</button><button type="button" data-choice="dataTiming" data-value="end">AO FINAL DO JOGO</button></div></div>`;
  const leadsCount = () => { const total = window.VonderVisitor?.count() || 0; return total === 1 ? '1 cadastro guardado neste totem.' : `${total} cadastros guardados neste totem.`; };
  function render() {
    const body = page === 'home' ? `<p class="settings-subtitle">Selecione os jogos liberados para o público.</p><div class="settings-games">${gameCards.map(([key,title,description]) => `<div class="settings-game"><div class="settings-game-copy"><strong>${title}</strong><small>${description}</small></div><button type="button" class="settings-switch" data-switch="${key}" aria-label="Liberar ${title}"></button></div>`).join('')}</div><div class="settings-divider"></div><div class="settings-games"><div class="settings-game"><div class="settings-game-copy"><strong>Sons dos jogos</strong><small>Efeitos de acerto, erro e fim de jogo.</small></div><button type="button" class="settings-switch" data-switch="soundEnabled" aria-label="Ligar sons dos jogos"></button></div>${dataRows()}</div><div class="settings-divider"></div>${inactivity()}<a class="settings-swap" href="../index.html?trocar=1">TROCAR EMPRESA</a>` : `<p class="settings-subtitle">${subtitles[page]}</p>${page === 'memory' ? range('memorySeconds', 'Tempo de jogo', 15, 120, 5) + range('memoryPreparationSeconds', 'Tempo de preparação', 0, 20, 1, 'As cartas ficam viradas para cima nesse tempo, antes do jogo começar.') : ''}${page === 'wordsearch' ? range('wordSearchSeconds', 'Tempo de jogo', 30, 180, 10) : ''}${page === 'linkpairs' ? range('linkPairsSeconds', 'Tempo de jogo', 15, 120, 5) : ''}${page === 'category' ? range('categoryCount', 'Número de categorias', 2, 4, 1) + range('categoryItems', 'Número de produtos', 4, 12, 1) + range('categorySeconds', 'Tempo de jogo', 15, 120, 5) : ''}${page === 'stop' ? range('stopRounds', 'Número de rodadas', 1, 5, 1) + range('stopHits', 'Rodadas certas para ganhar', 1, 5, 1) + range('stopTolerance', 'Margem de acerto', 2, 15, 1, 'Quanto maior a margem, mais fácil de acertar.') : ''}${page === 'tap' ? range('tapSeconds', 'Tempo de jogo', 10, 60, 5) + range('tapPrizeScore', 'Pontos para ganhar o brinde', 5, 40, 1) + '<button type="button" class="settings-reset">ZERAR RANKING</button>' : ''}${page === 'quiz' ? range('quizQuestions', 'Número de perguntas', 1, 10, 1) + range('quizPassingPercentage', 'Percentual mínimo para ganhar o prêmio', 0, 100, 5, 'Percentual de acertos necessário para receber o brinde.') + '<p class="settings-help settings-passing-count" id="quiz-passing-count"></p>' : ''}${page === 'truefalse' ? range('trueFalseQuestions', 'Número de afirmações', 1, 10, 1) + range('trueFalsePassingPercentage', 'Percentual mínimo para ganhar o prêmio', 0, 100, 5, 'Percentual de acertos necessário para receber o brinde.') + '<p class="settings-help settings-passing-count" id="quiz-passing-count"></p>' : ''}${inactivity()}`;
    modal.innerHTML = `<div class="settings-dialog" role="dialog" aria-modal="true"><h2 class="settings-title">CONFIGURAÇÕES</h2>${body}<div class="settings-actions"><button class="settings-cancel" type="button">CANCELAR</button><button class="settings-save" type="button">SALVAR</button></div></div>`;
    modal.querySelectorAll('[data-switch]').forEach(button => button.classList.toggle('is-on', draft[button.dataset.switch])); modal.querySelectorAll('[data-choice]').forEach(button => button.classList.toggle('is-on', draft[button.dataset.choice] === button.dataset.value)); modal.querySelectorAll('[data-setting]').forEach(input => { input.value = draft[input.dataset.setting]; paintRange(input); }); updateQuizPassingCount(); const leadsText = modal.querySelector('.settings-leads-count'); if (leadsText) leadsText.textContent = leadsCount();
  }
  function format(key, value) { if (key === 'inactivitySeconds') return `${value}s (${value / 60} min)`; if (key.endsWith('Questions') || key === 'categoryCount' || key === 'categoryItems' || key === 'tapPrizeScore' || key === 'stopRounds' || key === 'stopHits') return value; if (key === 'stopTolerance') return `${value}°`; if (key.endsWith('PassingPercentage')) return `${value}%`; return `${value}s`; }
  function paintRange(input) { const pct = ((input.value - input.min) / (input.max - input.min)) * 100; input.style.setProperty('--slider-progress', `${pct}%`); modal.querySelector(`[data-output="${input.dataset.setting}"]`).textContent = format(input.dataset.setting, input.value); }
  function updateQuizPassingCount() {
    const count = modal.querySelector('#quiz-passing-count');
    if (!count) return;
    const prefix = page === 'truefalse' ? 'trueFalse' : 'quiz';
    const total = draft[`${prefix}Questions`];
    const noun = page === 'truefalse' ? ['afirmação', 'afirmações'] : ['pergunta', 'perguntas'];
    const required = Math.ceil(total * draft[`${prefix}PassingPercentage`] / 100);
    count.textContent = `Você precisa acertar ${required} de ${total} ${noun[total === 1 ? 0 : 1]}.`;
  }
  function applyHomeVisibility() {
    const settings = get();
    document.querySelectorAll('.game-card').forEach(card => {
      const enabled = Boolean(settings[card.dataset.game]);
      card.hidden = !enabled;
      card.classList.toggle('is-game-disabled', !enabled);
      card.setAttribute('aria-hidden', String(!enabled));
    });
  }

  function applyConfiguredCopy() {
    const settings = get();
    const memoryRule = document.getElementById('memory-time-rule');
    const wordSearchRule = document.getElementById('word-search-time-rule');
    const quizRule = document.getElementById('quiz-count-rule');
    const quizPrizeRule = document.getElementById('quiz-prize-rule');
    const homeQuizDescription = document.querySelector('.game-card[data-game="quizEnabled"] .game-desc');
    if (memoryRule) memoryRule.innerHTML = `<span class="rule-icon ic ic-time"></span> Você terá ${settings.memorySeconds} segundos para encontrar os pares.`;
    if (wordSearchRule) wordSearchRule.innerHTML = `<span class="rule-icon ic ic-time"></span> Você terá ${settings.wordSearchSeconds} segundos para caçar!`;
    if (quizRule) quizRule.innerHTML = `<span class="rule-icon ic ic-help"></span> Responda ${settings.quizQuestions} perguntas sobre ferramentas.`;
    if (quizPrizeRule) quizPrizeRule.innerHTML = `<span class="rule-icon ic ic-trophy"></span> Acerte ${settings.quizPassingPercentage}% para garantir o brinde!`;
    if (homeQuizDescription) homeQuizDescription.textContent = `Responda ${settings.quizQuestions} perguntas sobre a marca.`;
    const linkRule = document.getElementById('link-time-rule');
    if (linkRule) linkRule.innerHTML = `<span class="rule-icon ic ic-time"></span> Você terá ${settings.linkPairsSeconds} segundos para ligar os pares.`;
    const catCountRule = document.getElementById('category-count-rule');
    const catTimeRule = document.getElementById('category-time-rule');
    if (catCountRule) catCountRule.innerHTML = `<span class="rule-icon ic ic-trophy"></span> Classifique os ${settings.categoryItems} produtos para vencer.`;
    if (catTimeRule) catTimeRule.innerHTML = `<span class="rule-icon ic ic-time"></span> Você terá ${settings.categorySeconds} segundos.`;
    const stopRule = document.getElementById('stop-win-rule');
    if (stopRule) stopRule.innerHTML = `<span class="rule-icon ic ic-trophy"></span> Acerte ${Math.min(settings.stopHits, settings.stopRounds)} de ${settings.stopRounds} rodadas para ganhar.`;
    const tapTimeRule = document.getElementById('tap-time-rule');
    const tapPrizeRule = document.getElementById('tap-prize-rule');
    if (tapTimeRule) tapTimeRule.innerHTML = `<span class="rule-icon ic ic-time"></span> Você terá ${settings.tapSeconds} segundos.`;
    if (tapPrizeRule) tapPrizeRule.innerHTML = `<span class="rule-icon ic ic-trophy"></span> Faça ${settings.tapPrizeScore} pontos para garantir o brinde!`;
    const tfRule = document.getElementById('tf-count-rule');
    const tfPrizeRule = document.getElementById('tf-prize-rule');
    if (tfRule) tfRule.innerHTML = `<span class="rule-icon ic ic-help"></span> Julgue ${settings.trueFalseQuestions} ${settings.trueFalseQuestions === 1 ? 'afirmação' : 'afirmações'}.`;
    if (tfPrizeRule) tfPrizeRule.innerHTML = `<span class="rule-icon ic ic-trophy"></span> Acerte ${settings.trueFalsePassingPercentage}% para garantir o brinde!`;
  }
  trigger.addEventListener('click', () => { draft = get(); render(); modal.classList.add('open'); });
  window.VonderSettings.open = () => trigger.click(); // as telas de cadastro abrem as configurações pelo logo
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.classList.remove('open');
    const sw = event.target.closest('[data-switch]');
    if (sw) {
      draft[sw.dataset.switch] = !draft[sw.dataset.switch];
      sw.classList.toggle('is-on', draft[sw.dataset.switch]);
      const sub = modal.querySelector('.settings-sub');
      if (sub) sub.hidden = !draft.dataEnabled;
      const whenBox = modal.querySelector('.settings-when');
      if (whenBox) whenBox.hidden = !draft.dataEnabled;
    }
    const choice = event.target.closest('[data-choice]');
    if (choice) {
      draft[choice.dataset.choice] = choice.dataset.value;
      modal.querySelectorAll(`[data-choice="${choice.dataset.choice}"]`).forEach(button => button.classList.toggle('is-on', button === choice));
    }
    const exportButton = event.target.closest('.settings-export');
    if (exportButton) {
      exportButton.textContent = window.VonderVisitor?.exportCsv() ? 'ARQUIVO GERADO' : 'NENHUM CADASTRO AINDA';
      setTimeout(() => { exportButton.textContent = 'BAIXAR CADASTROS (CSV)'; }, 2500);
    }
    const leadsReset = event.target.closest('.settings-leads-reset');
    if (leadsReset) {
      // dois toques, para não apagar os cadastros sem querer
      if (!leadsReset.dataset.confirm) { leadsReset.dataset.confirm = '1'; leadsReset.textContent = 'TOQUE DE NOVO PARA CONFIRMAR'; }
      else {
        window.VonderVisitor?.clearLeads();
        leadsReset.dataset.confirm = '';
        leadsReset.textContent = 'APAGAR CADASTROS';
        modal.querySelector('.settings-leads-count').textContent = leadsCount();
      }
    }
    const reset = event.target.closest('.settings-reset:not(.settings-leads-reset)');
    if (reset) {
      // pede um segundo toque para não apagar o ranking sem querer
      if (!reset.dataset.confirm) { reset.dataset.confirm = '1'; reset.textContent = 'TOQUE DE NOVO PARA CONFIRMAR'; }
      else { localStorage.removeItem('vonder-toque-ranking'); reset.textContent = 'RANKING ZERADO'; window.dispatchEvent(new CustomEvent('vonder-ranking-reset')); }
    }
    if (event.target.closest('.settings-cancel')) modal.classList.remove('open');
    if (event.target.closest('.settings-save')) {
      save(draft);
      modal.classList.remove('open');
      applyHomeVisibility();
      applyConfiguredCopy();
      window.dispatchEvent(new CustomEvent('vonder-settings-saved', { detail: get() }));
    }
  });
  modal.addEventListener('input', event => {
    if (event.target.matches('[data-setting]')) {
      draft[event.target.dataset.setting] = Number(event.target.value);
      paintRange(event.target);
      updateQuizPassingCount();
    }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') modal.classList.remove('open'); });
  applyHomeVisibility();
  applyConfiguredCopy();
})();
