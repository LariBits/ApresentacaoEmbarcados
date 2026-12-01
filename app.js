(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  const chapters = [...document.querySelectorAll('.chapter')];
  const titles = chapters.map(chapter => chapter.textContent.replace(/^\s*\d+\s*/, '').trim());
  const operationIndex = slides.findIndex(slide => slide.id === 'funcionamento');
  document.getElementById('total-slides').textContent = String(slides.length).padStart(2, '0');
  const viewport = document.getElementById('slide-viewport');
  const previous = document.getElementById('previous-slide');
  const next = document.getElementById('next-slide');
  const presentation = document.getElementById('presentation');
  const fullscreenButton = document.getElementById('fullscreen-button');
  const drawingDialog = document.getElementById('drawing-dialog');
  const simulateButton = document.getElementById('simulate-button');
  const simulationPanel = document.querySelector('.simulation-panel');
  const sequenceSteps = [...document.querySelectorAll('.sequence-step')];
  const channelButtons = [...document.querySelectorAll('[data-channel]')];
  const simulationState = document.getElementById('simulation-state');
  let current = 0;
  let selectedChannel = 'A';
  let simulationTimers = [];
  let running = false;

  function stopSimulation() {
    simulationTimers.forEach(clearTimeout);
    simulationTimers = [];
    running = false;
    simulationPanel.classList.remove('dispensing');
    sequenceSteps.forEach(step => step.classList.remove('running', 'completed'));
    simulateButton.disabled = false;
    simulateButton.innerHTML = '<svg class="icon"><use href="#i-play"/></svg>Simular dispensação';
    channelButtons.forEach(button => { button.disabled = false; });
    simulationState.textContent = 'Aguardando comando';
  }

  function goTo(index, updateUrl = true) {
    const target = Math.max(0, Math.min(slides.length - 1, index));
    const leaving = slides[current];
    // Move focus out of the slide that is about to become hidden.
    if (target !== current && leaving.contains(document.activeElement)) chapters[target].focus({ preventScroll: true });
    if (current === operationIndex && target !== operationIndex) stopSimulation();
    current = target;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      slide.classList.toggle('active', i === current);
      slide.inert = i !== current;
    });
    chapters.forEach((chapter, i) => {
      chapter.classList.toggle('active', i === current);
      if (i === current) chapter.setAttribute('aria-current', 'step');
      else chapter.removeAttribute('aria-current');
    });
    previous.disabled = current === 0;
    const isLast = current === slides.length - 1;
    next.querySelector('span').textContent = isLast ? 'Reiniciar' : 'Próximo';
    next.querySelector('use').setAttribute('href', isLast ? '#i-repeat' : '#i-arrow');
    next.setAttribute('aria-label', isLast ? 'Reiniciar apresentação' : 'Próximo slide');
    document.getElementById('current-slide').textContent = String(current + 1).padStart(2, '0');
    document.getElementById('current-title').textContent = titles[current];
    document.getElementById('deck-progress').style.width = `${((current + 1) / slides.length) * 100}%`;
    document.getElementById('slide-announcement').textContent = `Slide ${current + 1} de ${slides.length}: ${titles[current]}`;
    viewport.scrollTop = 0;
    const nav = chapters[current].parentElement;
    nav.scrollTo({ left: chapters[current].offsetLeft - nav.offsetLeft - (nav.clientWidth - chapters[current].clientWidth) / 2, behavior: 'smooth' });
    if (updateUrl) {
      try { history.replaceState(null, '', `#${slides[current].id}`); } catch { /* The carousel also works in restricted file previews. */ }
    }
  }

  function readHash() {
    const index = slides.findIndex(slide => `#${slide.id}` === window.location.hash);
    goTo(index >= 0 ? index : 0, false);
  }

  chapters.forEach(chapter => chapter.addEventListener('click', () => goTo(Number(chapter.dataset.slide))));
  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => goTo(Number(button.dataset.go))));
  previous.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current === slides.length - 1 ? 0 : current + 1));
  document.querySelector('.brand').addEventListener('click', event => { event.preventDefault(); goTo(0); });
  window.addEventListener('hashchange', readHash);

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (presentation.requestFullscreen) {
      try { await presentation.requestFullscreen(); }
      catch { fullscreenButton.title = 'Tela cheia indisponível neste navegador. Use F11.'; }
    } else { fullscreenButton.title = 'Use a função de tela cheia do seu navegador.'; }
  }
  fullscreenButton.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement);
    presentation.classList.toggle('is-presenting', active);
    fullscreenButton.querySelector('span').textContent = active ? 'Sair da tela cheia' : 'Apresentar';
    fullscreenButton.setAttribute('aria-label', active ? 'Sair da tela cheia' : 'Apresentar em tela cheia');
  });

  function showDiagram(electronic = false) {
    drawingDialog.querySelector('img').src = electronic ? 'assets/control-diagram.svg' : 'assets/dispenser-blueprint.svg';
    drawingDialog.querySelector('img').alt = electronic ? 'Arquitetura ampliada: pedido pelo celular e QR Code, rede Wi-Fi, ESP32 e dois microservos SG90' : 'Desenho técnico ampliado: reservatórios de PVC, funis, servos e estrutura de madeira, sem escala';
    document.getElementById('dialog-title').textContent = electronic ? 'DOSE / ARQUITETURA ELETRÔNICA' : 'DOSE / DESENHO TÉCNICO';
    drawingDialog.querySelector('p').textContent = electronic ? 'Celular / QR Code → Wi-Fi → ESP32 → SG90 escolhido · diagrama funcional ilustrativo' : 'PVC + 2 funis + madeira + 5 parafusos · cotas simbólicas · medidas físicas a confirmar';
    drawingDialog.showModal();
  }
  document.getElementById('expand-drawing').addEventListener('click', () => showDiagram());
  document.getElementById('expand-electronics').addEventListener('click', () => showDiagram(true));
  document.getElementById('close-drawing').addEventListener('click', () => drawingDialog.close());
  drawingDialog.addEventListener('click', event => {
    const bounds = drawingDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) drawingDialog.close();
  });
  document.addEventListener('keydown', event => {
    if (drawingDialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable) return;
    if ((event.key === ' ' || event.key === 'Enter') && event.target.closest('button,a')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); goTo(current + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); goTo(current - 1); }
    else if (event.key === 'Home') { event.preventDefault(); goTo(0); }
    else if (event.key === 'End') { event.preventDefault(); goTo(slides.length - 1); }
    else if (event.key.toLowerCase() === 'f') { event.preventDefault(); toggleFullscreen(); }
  });

  let touchStart = null;
  viewport.addEventListener('touchstart', event => {
    if (event.touches.length !== 1 || event.target.closest('button,a')) { touchStart = null; return; }
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });
  viewport.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const deltaX = event.changedTouches[0].clientX - touchStart.x;
    const deltaY = event.changedTouches[0].clientY - touchStart.y;
    if (Math.abs(deltaX) > 65 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) goTo(current + (deltaX < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  viewport.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

  channelButtons.forEach(button => button.addEventListener('click', () => {
    if (running) return;
    selectedChannel = button.dataset.channel;
    channelButtons.forEach(item => {
      item.classList.toggle('selected', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    document.getElementById('servo-label').textContent = selectedChannel;
  }));
  simulateButton.addEventListener('click', () => {
    if (running) return;
    stopSimulation();
    running = true;
    simulateButton.disabled = true;
    simulateButton.innerHTML = '<svg class="icon"><use href="#i-servo"/></svg>Ciclo em andamento';
    channelButtons.forEach(button => { button.disabled = true; });
    const states = [`QR Code lido · doce ${selectedChannel} escolhido`, 'Pedido enviado via Wi-Fi', `ESP32 acionando SG90 ${selectedChannel}`, 'Saída aberta · dispensando'];
    function stage(index) {
      sequenceSteps.forEach((step, i) => {
        step.classList.toggle('running', i === index);
        step.classList.toggle('completed', i < index);
      });
      simulationState.textContent = states[index];
      simulationPanel.classList.toggle('dispensing', index === 3);
    }
    stage(0);
    [1, 2, 3].forEach(index => simulationTimers.push(setTimeout(() => stage(index), index * 1100)));
    simulationTimers.push(setTimeout(() => {
      running = false;
      simulationPanel.classList.remove('dispensing');
      sequenceSteps.forEach(step => { step.classList.remove('running'); step.classList.add('completed'); });
      simulationState.textContent = `Ciclo concluído · saída ${selectedChannel} fechada`;
      simulateButton.disabled = false;
      simulateButton.innerHTML = '<svg class="icon"><use href="#i-repeat"/></svg>Simular novamente';
      channelButtons.forEach(button => { button.disabled = false; });
      simulationTimers = [];
    }, 4500));
  });

  readHash();
})();
