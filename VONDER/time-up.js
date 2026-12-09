// Aviso de fim de tempo, igual em todos os jogos. Cobre a tela e bloqueia toques até sumir.
window.showTimeUp = done => {
  const box = document.createElement('div');
  box.className = 'time-up';
  box.innerHTML = '<span>ACABOU<br>O TEMPO!</span>';
  document.querySelector('.app-frame').append(box);
  window.VonderSound?.play('timeup');
  setTimeout(() => { box.remove(); done(); }, 2000);
};
