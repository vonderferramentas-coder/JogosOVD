/* Abertura: logo no topo. Nos jogos: nome centralizado, painel com o jogo, e embaixo o Alvin + QR/redes. */
(() => {
  const top = document.querySelector('.intro-top'); if (!top) return;
  const base = top.getAttribute('src').replace(/screens\/abertura_top\.png.*$/, '');
  const page = document.body.dataset.settingsPage;
  const cropped = page === 'home' || page === 'tap'; // menu e Toque: só o logo no topo
  const logo = document.createElement('img');
  logo.className = 'intro-logo' + (cropped ? ' small' : '');
  logo.src = base + 'screens/footer_logo_preto.png'; logo.alt = 'VONDER';
  top.insertAdjacentElement('afterend', logo);
  if (cropped) return;
  document.body.classList.add('intro-compact');
  const titles = { memory: ['JOGO DA', 'MEMÓRIA'], wordsearch: ['CAÇA-', 'PALAVRAS'], quiz: ['QUIZ', 'VONDER'], truefalse: ['VERDADEIRO', 'OU FALSO'], linkpairs: ['LIGUE OS', 'PARES'], category: ['BANCADA', 'ORGANIZADA'], stop: ['PAUSA', 'CERTA'] }[page];
  const parts = [];
  if (titles) {
    const h = document.createElement('div');
    h.className = 'intro-gametitle';
    h.innerHTML = `<b>${titles[0]}</b><span>${titles[1]}</span>`;
    parts.push(h);
  }
  const alvin = document.createElement('div');
  alvin.className = 'intro-alvin';
  alvin.style.backgroundImage = `url(${base}screens/alvin.png)`;
  parts.push(alvin);
  const f = document.createElement('div');
  f.className = 'intro-follow';
  f.innerHTML = `<p>SIGA A VONDER</p><div class="intro-qrwrap"><img class="intro-qr" src="${base}screens/qr_siga.png" alt="QR code"><img class="intro-qr-icon" src="${base}icons/social-instagram.svg" alt="Instagram"></div><span>@vonderferramentas</span>`;
  parts.push(f);
  logo.after(...parts);
})();
