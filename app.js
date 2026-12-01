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
  const simulationState = document.getElementById('simulation-state');
  const autoplayButton = document.getElementById('autoplay-toggle');
  const autoplayInterval = document.getElementById('autoplay-interval');
  const autoplayControls = document.querySelector('.autoplay-controls');
  const autoplayProgress = document.getElementById('autoplay-progress');
  let current = 0;
  const simulationChannel = 'A';
  let simulationTimers = [];
  let running = false;
  let autoplayEnabled = true;
  let autoplayTimeout = null;
  let autoplayAnimation = null;
  let autoplayRemaining = Number(autoplayInterval.value);
  let autoplayDeadline = 0;
  let printing = false;

  function suspendAutoplay() {
    if (autoplayTimeout !== null) {
      clearTimeout(autoplayTimeout);
      autoplayTimeout = null;
      autoplayRemaining = Math.max(0, autoplayDeadline - performance.now());
    }
    autoplayAnimation?.pause();
  }

  function scheduleAutoplay(reset = false) {
    suspendAutoplay();
    const duration = Number(autoplayInterval.value);
    if (reset) {
      autoplayRemaining = duration;
      autoplayAnimation?.cancel();
      autoplayAnimation = null;
      autoplayProgress.style.transform = 'scaleX(0)';
    }
    const blocked = document.hidden || drawingDialog.open || running || printing;
    autoplayControls.dataset.state = !autoplayEnabled ? 'paused' : blocked ? 'waiting' : 'playing';
    autoplayButton.querySelector('span').textContent = autoplayEnabled ? 'Pausar' : 'Continuar';
    autoplayButton.querySelector('use').setAttribute('href', autoplayEnabled ? '#i-pause' : '#i-play');
    autoplayButton.setAttribute('aria-label', autoplayEnabled ? 'Pausar passagem automática' : 'Retomar passagem automática');
    autoplayButton.title = autoplayEnabled ? 'Pausar a apresentação automática' : 'Continuar a apresentação automática';
    if (!autoplayEnabled || blocked) return;
    if (autoplayRemaining <= 0) autoplayRemaining = duration;
    const fraction = Math.max(0, Math.min(1, 1 - autoplayRemaining / duration));
    autoplayAnimation?.cancel();
    autoplayAnimation = autoplayProgress.animate([{ transform: `scaleX(${fraction})` }, { transform: 'scaleX(1)' }], { duration: autoplayRemaining, fill: 'forwards', easing: 'linear' });
    autoplayDeadline = performance.now() + autoplayRemaining;
    autoplayTimeout = setTimeout(() => {
      autoplayTimeout = null;
      autoplayRemaining = 0;
      goTo((current + 1) % slides.length);
    }, autoplayRemaining);
  }

  function stopSimulation() {
    simulationTimers.forEach(clearTimeout);
    simulationTimers = [];
    running = false;
    simulationPanel.classList.remove('dispensing');
    sequenceSteps.forEach(step => step.classList.remove('running', 'completed'));
    simulateButton.disabled = false;
    simulateButton.innerHTML = '<svg class="icon"><use href="#i-play"/></svg>Simular dispensação';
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
    scheduleAutoplay(true);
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
  autoplayButton.addEventListener('click', () => {
    autoplayEnabled = !autoplayEnabled;
    scheduleAutoplay();
  });
  autoplayInterval.addEventListener('change', () => scheduleAutoplay(true));
  document.addEventListener('visibilitychange', () => scheduleAutoplay());
  window.addEventListener('beforeprint', () => { printing = true; scheduleAutoplay(); });
  window.addEventListener('afterprint', () => { printing = false; scheduleAutoplay(); });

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
    if (active) scheduleAutoplay(true);
  });

  function showDiagram(electronic = false) {
    drawingDialog.querySelector('img').src = electronic ? 'assets/control-diagram.svg' : 'assets/dispenser-blueprint.svg';
    drawingDialog.querySelector('img').alt = electronic ? 'Arquitetura ampliada: pedido pelo celular e QR Code, rede Wi-Fi, ESP32 e dois microservos SG90' : 'Desenho técnico ampliado: ESP32 na face externa traseira da madeira, conectado aos dois servos; reservatórios de PVC, funis e base, sem escala';
    document.getElementById('dialog-title').textContent = electronic ? 'DOSE / ARQUITETURA ELETRÔNICA' : 'DOSE / DESENHO TÉCNICO';
    drawingDialog.querySelector('p').textContent = electronic ? 'Celular / QR Code → Wi-Fi → ESP32 → SG90 escolhido · diagrama funcional ilustrativo' : 'ESP32 fixado na face externa traseira da madeira · ligações aos dois servos · montagem prevista, sem escala';
    drawingDialog.showModal();
    scheduleAutoplay();
  }
  document.getElementById('expand-drawing').addEventListener('click', () => showDiagram());
  document.getElementById('expand-electronics').addEventListener('click', () => showDiagram(true));
  document.getElementById('close-drawing').addEventListener('click', () => drawingDialog.close());
  drawingDialog.addEventListener('close', () => scheduleAutoplay());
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

  simulateButton.addEventListener('click', () => {
    if (running) return;
    stopSimulation();
    running = true;
    scheduleAutoplay();
    simulateButton.disabled = true;
    simulateButton.innerHTML = '<svg class="icon"><use href="#i-servo"/></svg>Ciclo em andamento';
    const states = [`QR Code lido · doce ${simulationChannel} escolhido`, 'Pedido enviado via Wi-Fi', `ESP32 acionando SG90 ${simulationChannel}`, 'Saída aberta · dispensando'];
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
      simulationState.textContent = `Ciclo concluído · saída ${simulationChannel} fechada`;
      simulateButton.disabled = false;
      simulateButton.innerHTML = '<svg class="icon"><use href="#i-repeat"/></svg>Simular novamente';
      simulationTimers = [];
      scheduleAutoplay(true);
    }, 4500));
  });

  readHash();
})();
