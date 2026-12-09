// Cadastro do visitante dentro de cada jogo: nome, e-mail, telefone e QR code "Siga a VONDER".
// Aparece ao tocar em "Vamos jogar!" (início) ou em "Finalizar" (final), conforme as configurações.
(() => {
  const V = window.VonderVisitor;
  const frame = document.querySelector('.app-frame');
  const startButton = document.getElementById('btn-start');
  if (!V || !frame || !startButton) return;

  const settings = () => window.VonderSettings.get();
  const when = () => settings().dataTiming === 'end' ? 'end' : 'start';
  const ACCENTS = { '´': '\u0301', '`': '\u0300', '^': '\u0302', '~': '\u0303' };
  const phoneText = d => !d ? '' : d.length < 3 ? `(${d}` : d.length < 8 ? `(${d.slice(0, 2)}) ${d.slice(2)}`
    : d.length < 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  const FIELDS = [
    { key: 'nome', setting: 'dataName', label: 'Nome', hint: 'Digite seu nome', kind: 'alpha', max: 40, ok: v => v.replace(/[^\p{L}]/gu, '').length >= 2 },
    { key: 'email', setting: 'dataEmail', label: 'E-mail', hint: 'Digite seu e-mail', kind: 'email', max: 60, ok: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) },
    { key: 'telefone', setting: 'dataPhone', label: 'Telefone com DDD', hint: '(00) 00000-0000', kind: 'phone', max: 11, ok: v => v.length >= 10 },
  ];
  const L = text => [...text];
  const LAYOUTS = {
    alpha: [L('QWERTYUIOP'), L('ASDFGHJKLÇ'), [...L('ZXCVBNM'), 'BACK'], ['´', '`', '^', '~', 'SPACE']],
    email: [['@gmail.com', '@hotmail.com', '@outlook.com', '.com.br'], L('1234567890'), L('QWERTYUIOP'), [...L('ASDFGHJKL'), 'BACK'], L('ZXCVBNM@.-_')],
    phone: [L('123'), L('456'), L('789'), ['', '0', 'BACK']],
  };

  // ---- as duas telas, por cima do jogo ----
  const holder = document.createElement('div');
  holder.innerHTML = `
    <section id="gate-lead" class="gate-screen">
      <button class="gate-logo" type="button" aria-label="Configurações"><img src="../assets/screens/footer_logo_preto.png" alt="VONDER"></button>
      <h1 class="gate-title"></h1>
      <div class="lead-fields"></div>
      <button class="lead-consent" type="button"><span class="box"></span><span>Autorizo o compartilhamento dos meus dados pessoais com a empresa VONDER, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</span></button>
      <button class="lead-btn" type="button" disabled>CONTINUAR</button>
      <div class="osk"></div>
    </section>`;
  const lead = holder.querySelector('#gate-lead');
  frame.append(lead);

  const fieldsEl = lead.querySelector('.lead-fields');
  const keysEl = lead.querySelector('.osk');
  const consentEl = lead.querySelector('.lead-consent');
  const submitEl = lead.querySelector('.lead-btn');

  let fields = [], values = {}, current = 0, consent = false, accent = '', touched = new Set();
  let leadId = null, lastResult = null, idleId = null, afterGate = null;

  const shown = f => f.kind === 'phone' ? phoneText(values[f.key] || '') : values[f.key] || '';

  function renderFields() {
    fieldsEl.replaceChildren(...fields.map((f, i) => {
      const el = document.createElement('div');
      el.className = 'lead-field';
      el.innerHTML = `<span class="lead-label">${f.label}</span><span class="lead-value"></span>`;
      el.addEventListener('pointerdown', event => { event.preventDefault(); setActive(i); });
      f.el = el;
      return el;
    }));
  }

  function refresh() {
    fields.forEach((f, i) => {
      const text = shown(f);
      const value = f.el.querySelector('.lead-value');
      value.textContent = text || f.hint;
      value.classList.toggle('empty', !text);
      f.el.classList.toggle('active', i === current);
      f.el.classList.toggle('invalid', touched.has(f.key) && Boolean(values[f.key]) && !f.ok(values[f.key]));
    });
    consentEl.classList.toggle('on', consent);
    submitEl.disabled = !(consent && fields.every(f => f.ok(values[f.key] || '')));
  }

  function renderKeys() {
    const f = fields[current];
    keysEl.className = `osk ${f.kind}`;
    keysEl.replaceChildren(...LAYOUTS[f.kind].map(keys => {
      const rowEl = document.createElement('div');
      rowEl.className = 'osk-row';
      rowEl.append(...keys.map(key => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'osk-key';
        button.dataset.key = key;
        button.textContent = key === 'BACK' ? '⌫' : key === 'SPACE' ? 'espaço' : key;
        if (key === 'BACK') button.classList.add('wide');
        if (key === 'SPACE') button.classList.add('space');
        if (key.length > 3 && key !== 'BACK' && key !== 'SPACE') button.classList.add('chip');
        if (ACCENTS[key]) button.classList.toggle('on', accent === key);
        if (!key) button.classList.add('blank');
        return button;
      }));
      return rowEl;
    }));
  }

  function setActive(i) {
    touched.add(fields[current].key);
    current = i;
    accent = '';
    renderKeys();
    refresh();
  }

  function press(key) {
    const f = fields[current];
    let v = values[f.key] || '';
    if (key === 'BACK') { v = v.slice(0, -1); accent = ''; }
    else if (f.kind === 'phone') { v += key; }
    else if (f.kind === 'email') {
      if (key.startsWith('@')) { const at = v.indexOf('@'); v = (at >= 0 ? v.slice(0, at) : v) + key; }
      else v += key.toLowerCase();
    } else if (ACCENTS[key]) { accent = accent === key ? '' : key; renderKeys(); return; }
    else if (key === 'SPACE') { if (v && !v.endsWith(' ')) v += ' '; accent = ''; }
    else {
      // primeira letra de cada nome em maiúscula, o resto em minúscula
      let ch = !v || v.endsWith(' ') ? key.toUpperCase() : key.toLowerCase();
      if (accent && /[aeiou]/i.test(ch)) ch = (ch + ACCENTS[accent]).normalize('NFC');
      accent = '';
      v += ch;
    }
    values[f.key] = v.slice(0, f.max);
    if (f.kind === 'alpha') renderKeys();
    refresh();
  }

  keysEl.addEventListener('pointerdown', event => {
    const button = event.target.closest('.osk-key');
    if (!button || button.classList.contains('blank')) return;
    event.preventDefault();
    press(button.dataset.key);
  });
  consentEl.addEventListener('click', () => { consent = !consent; refresh(); });
  // o acesso às configurações continua tocando no logo, também nestas telas
  holder.querySelectorAll('.gate-logo').forEach(logo => logo.addEventListener('click', () => window.VonderSettings.open?.()));

  // ---- fluxo: dados -> QR code -> segue o jogo ----
  const hide = () => { lead.classList.remove('open'); clearTimeout(idleId); };
  // sem toques pelo tempo de inatividade, a tela fecha e os dados digitados somem
  const armIdle = () => { clearTimeout(idleId); idleId = setTimeout(hide, settings().inactivitySeconds * 1000); };
  frame.addEventListener('pointerdown', () => { if (lead.classList.contains('open')) armIdle(); }, true);

  function finish() { hide(); const done = afterGate; afterGate = null; done?.(); }

  function showLead() {
    fields = FIELDS.filter(f => settings()[f.setting]);
    values = {}; current = 0; consent = false; accent = ''; touched = new Set();
    lead.querySelector('.gate-title').textContent = when() === 'end' ? 'ÚLTIMO PASSO!' : 'VAMOS COMEÇAR!';
    renderFields();
    renderKeys();
    refresh();
    lead.classList.add('open');
    armIdle();
  }

  submitEl.addEventListener('click', () => {
    if (submitEl.disabled) return;
    leadId = Date.now();
    V.addLead({
      id: leadId,
      quando: new Date().toISOString(),
      nome: (values.nome || '').replace(/\s+/g, ' ').trim(),
      email: (values.email || '').trim(),
      telefone: values.telefone ? phoneText(values.telefone) : '',
      consentimento: true,
      jogos: lastResult ? [`${V.gameName()}: ${lastResult}`] : [], // no final do jogo o resultado já saiu
    });
    finish();
  });

  function run(done) {
    afterGate = done;
    leadId = null;
    V.collects() ? showLead() : finish();
  }

  // Intercepta o botão: abre o cadastro e, ao terminar, repete o toque para o jogo seguir.
  let bypass = false;
  function guard(button, moment) {
    button.addEventListener('click', event => {
      if (bypass || !V.flowEnabled() || when() !== moment) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      run(() => { bypass = true; button.click(); bypass = false; });
    }, true);
  }
  guard(startButton, 'start');
  ['btn-finish-win', 'btn-finish-lose'].forEach(id => { const button = document.getElementById(id); if (button) guard(button, 'end'); });

  // Guarda o resultado de cada partida (ganhou ou perdeu) junto do cadastro.
  // a cada nova partida zera o resultado (e, no modo "final", também o cadastro da partida anterior)
  startButton.addEventListener('click', () => { lastResult = null; if (when() === 'end') leadId = null; }, true);
  [['screen-win', 'ganhou'], ['screen-lose', 'perdeu']].forEach(([id, result]) => {
    const screen = document.getElementById(id);
    if (!screen) return;
    let was = screen.classList.contains('active');
    new MutationObserver(() => {
      const now = screen.classList.contains('active');
      if (now && !was) {
        lastResult = result;
        if (leadId) V.addResult(leadId, `${V.gameName()}: ${result}`);
      }
      was = now;
    }).observe(screen, { attributes: true, attributeFilter: ['class'] });
  });
})();
