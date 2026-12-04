/**
 * Curso Básico de Docker do Vlad
 * Orquestrador da travessia do navio porta-contêineres (direita → esquerda),
 * acompanhamento de câmera via SVG viewBox vetorial, atracação no porto e
 * zoom suave no Capitão Vladmir com balão de boas-vindas.
 */
(() => {
  const svg = document.getElementById('scene');
  const shipGroup = document.getElementById('ship-group');
  const shipWake = document.getElementById('ship-wake');
  const bowFoam = document.getElementById('bow-foam');
  const shipSmoke = document.getElementById('ship-smoke');
  const shipRadar = document.getElementById('ship-radar');
  const mooringLine = document.getElementById('mooring-line');
  const speechBubble = document.getElementById('speech-bubble');
  const vladHead = document.getElementById('vlad-head');
  const vladEyes = document.getElementById('vlad-eyes');

  const layerSkyFar = document.getElementById('layer-sky-far');
  const layerHorizon = document.getElementById('layer-horizon');
  const wavesBack = document.getElementById('waves-back');
  const wavesMid = document.getElementById('waves-mid');
  const wavesHighlight = document.getElementById('waves-highlight');
  const wavesFront = document.getElementById('waves-front');
  const lighthouseBeam = document.getElementById('lighthouse-beam');
  const craneTrolley = document.getElementById('crane-trolley');

  const statusPill = document.getElementById('status-pill');
  const statusLabel = document.getElementById('status-label');
  const welcomeCard = document.getElementById('welcome-card');
  const voyageFill = document.getElementById('voyage-fill');
  const voyageSteps = document.querySelectorAll('.voyage-step');
  const btnSkip = document.getElementById('btn-skip');
  const btnReplay = document.getElementById('btn-replay');
  const btnReplayCard = document.getElementById('btn-replay-card');

  // Constantes de mundo e cronograma (em segundos)
  const WORLD = {
    waterlineY: 585,
    shipStartX: 2760,
    shipApproachX: 1120,
    shipDockedX: 832,
    // Centro do Capitão Vladmir em coordenadas locais do navio
    captainLocalX: 458,
    captainLocalY: -134,
    // Enquadramento amplo durante navegação
    wideViewHeight: 680,
    wideCamY: 410,
  };

  const TIMING = {
    sailEnd: 5.8,    // 0.0s → 5.8s: navegação em alto-mar (direita → esquerda)
    dockEnd: 8.2,    // 5.8s → 8.2s: entrada no porto e atracação suave
    zoomEnd: 10.3,   // 8.2s → 10.3s: zoom na ponte de comando (Capitão Vladmir)
    bubbleAt: 10.35, // Balão "Curso Básico de Docker do Vlad"
    cardAt: 10.95,   // Card de boas-vindas aos alunos
  };

  let startTimestamp = null;
  let rafId = null;
  let currentStage = 'sail';
  let bubbleShown = false;
  let cardShown = false;

  // Funções de easing suaves
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeInOutQuint = (t) => (t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2);

  function setStatus(stage, text) {
    if (currentStage === stage) return;
    currentStage = stage;
    statusLabel.textContent = text;
    statusPill.classList.remove('is-docking', 'is-arrived');

    if (stage === 'dock') statusPill.classList.add('is-docking');
    if (stage === 'captain') statusPill.classList.add('is-arrived');

    voyageSteps.forEach((el) => {
      const step = el.dataset.step;
      el.classList.remove('is-active', 'is-done');
      if (stage === 'sail') {
        if (step === 'sail') el.classList.add('is-active');
      } else if (stage === 'dock') {
        if (step === 'sail') el.classList.add('is-done');
        if (step === 'dock') el.classList.add('is-active');
      } else {
        if (step === 'sail' || step === 'dock') el.classList.add('is-done');
        if (step === 'captain') el.classList.add('is-active');
      }
    });
  }

  /**
   * Calcula dimensões responsivas do viewBox no zoom final
   * garantindo que o Capitão Vladmir + Balão de fala fiquem sempre 100% visíveis
   * e sem sobreposição pelo card de boas-vindas (desktop ou mobile).
   */
  function getZoomTarget(aspect) {
    const captainWorldX = WORLD.shipDockedX + WORLD.captainLocalX; // 1290
    const captainWorldY = WORLD.waterlineY + WORLD.captainLocalY;  // 451

    // Área mínima necessária para Capitão + Balão: ~215w x 185h
    const isMobile = aspect < 0.9;
    let targetHeight = isMobile ? 350 : 210;
    let targetWidth = targetHeight * aspect;

    // Garante largura mínima suficiente em telas mais estreitas
    const minRequiredWidth = 220;
    if (targetWidth < minRequiredWidth) {
      targetWidth = minRequiredWidth;
      targetHeight = targetWidth / aspect;
    }

    // Em desktop, desloca ligeiramente o centro da câmera para a esquerda/baixo
    // para que o Capitão + Balão fiquem no quadrante centro-direita e o card
    // de boas-vindas no canto inferior esquerdo respire com folga.
    const camX = isMobile ? captainWorldX - 42 : captainWorldX - 68;
    const camY = isMobile ? captainWorldY + 14 : captainWorldY - 22;

    return { camX, camY, viewWidth: targetWidth, viewHeight: targetHeight };
  }

  function updateAmbientAnimations(elapsed, speedFactor) {
    // Ondas suaves em 3 profundidades
    const waveShiftBack = ((elapsed * 18) % 240) - 120;
    const waveShiftMid = ((elapsed * 32) % 260) - 130;
    const waveShiftFront = ((elapsed * 48) % 340) - 170;

    wavesBack.setAttribute('transform', `translate(${waveShiftBack.toFixed(2)}, 0)`);
    wavesMid.setAttribute('transform', `translate(${waveShiftMid.toFixed(2)}, 0)`);
    wavesHighlight.setAttribute('transform', `translate(${waveShiftMid.toFixed(2)}, 0)`);
    wavesFront.setAttribute('transform', `translate(${waveShiftFront.toFixed(2)}, 0)`);

    // Radar giratório na ponte
    const radarScaleX = Math.cos(elapsed * 2.8);
    shipRadar.setAttribute('transform', `translate(468.5, -214) scale(${radarScaleX.toFixed(3)}, 1)`);

    // Feixe de luz suave do farol do porto
    const beamOpacity = 0.055 + Math.sin(elapsed * 1.1) * 0.03;
    const beamTilt = Math.sin(elapsed * 0.55) * 3.5;
    lighthouseBeam.setAttribute('opacity', beamOpacity.toFixed(3));
    lighthouseBeam.setAttribute('transform', `rotate(${beamTilt.toFixed(2)} 0 14)`);

    // Movimento sutil do carrinho do guindaste aguardando o navio
    const trolleyX = 238 + Math.sin(elapsed * 0.6) * 14;
    craneTrolley.setAttribute('transform', `translate(${trolleyX.toFixed(2)}, 70)`);

    // Fumaça leve subindo da chaminé
    const puffs = shipSmoke.querySelectorAll('.smoke-puff');
    puffs.forEach((puff, idx) => {
      const cycle = (elapsed * (0.45 + speedFactor * 0.35) + idx * 0.33) % 1;
      const dx = 8 + cycle * (32 + speedFactor * 42);
      const dy = -6 - cycle * 38;
      const r = 7 + cycle * 12;
      const op = Math.sin(cycle * Math.PI) * (0.16 + speedFactor * 0.22);
      puff.setAttribute('cx', dx.toFixed(1));
      puff.setAttribute('cy', dy.toFixed(1));
      puff.setAttribute('r', r.toFixed(1));
      puff.setAttribute('opacity', op.toFixed(3));
    });

    // Piscar natural dos olhos do Capitão Vladmir (~a cada 4.2 segundos)
    const blinkPhase = elapsed % 4.2;
    const isBlinking = blinkPhase > 4.04 && blinkPhase < 4.18;
    vladEyes.setAttribute('transform', isBlinking ? 'translate(0, -9) scale(1, 0.12) translate(0, 9)' : '');

    // Leve movimento confiante da cabeça quando o balão aparece
    if (elapsed >= TIMING.bubbleAt) {
      const headSince = elapsed - TIMING.bubbleAt;
      const nod = Math.sin(headSince * 1.5) * 1.6 * Math.exp(-headSince * 0.35);
      vladHead.setAttribute('transform', `rotate(${nod.toFixed(2)} 0 14)`);
    } else {
      vladHead.setAttribute('transform', '');
    }
  }

  function renderFrame(timestamp) {
    if (startTimestamp === null) {
      startTimestamp = timestamp;
    }

    const elapsed = (timestamp - startTimestamp) / 1000;
    const rect = svg.getBoundingClientRect();
    const aspect = rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 16 / 9;

    // 1. Posição do navio (navegação direita → esquerda + atracação)
    let shipX = WORLD.shipDockedX;
    let speedFactor = 0;

    if (elapsed < TIMING.sailEnd) {
      const t = elapsed / TIMING.sailEnd;
      // Velocidade constante com leve suavização no final da etapa
      shipX = lerp(WORLD.shipStartX, WORLD.shipApproachX, t);
      speedFactor = 1;
      setStatus('sail', 'Navegando em alto-mar');
    } else if (elapsed < TIMING.dockEnd) {
      const t = easeOutCubic((elapsed - TIMING.sailEnd) / (TIMING.dockEnd - TIMING.sailEnd));
      shipX = lerp(WORLD.shipApproachX, WORLD.shipDockedX, t);
      speedFactor = 1 - t;
      setStatus('dock', 'Atracando no porto');
    } else {
      shipX = WORLD.shipDockedX;
      speedFactor = 0;
      setStatus('captain', 'Bem-vindos a bordo!');
    }

    // Balanço do navio no mar (mais suave quando atracado)
    const heaveAmp = 1.4 + speedFactor * 3.4;
    const tiltAmp = 0.25 + speedFactor * 0.75;
    const shipBobY = Math.sin(elapsed * 2.15) * heaveAmp;
    const shipTilt = Math.sin(elapsed * 1.65) * tiltAmp;

    shipGroup.setAttribute(
      'transform',
      `translate(${shipX.toFixed(2)}, ${(WORLD.waterlineY + shipBobY).toFixed(2)}) rotate(${shipTilt.toFixed(2)} 280 0)`
    );

    // Esteira / espuma na água proporcional à velocidade
    shipWake.setAttribute('opacity', (0.12 + speedFactor * 0.88).toFixed(3));
    const foamPulse = 0.92 + Math.sin(elapsed * 7) * 0.08;
    bowFoam.setAttribute('transform', `scale(${(0.35 + speedFactor * 0.65 * foamPulse).toFixed(3)}, 1)`);

    // Cabo de amarração no porto surge ao finalizar a atracação
    const mooringAlpha = elapsed > TIMING.dockEnd - 0.5
      ? clamp01((elapsed - (TIMING.dockEnd - 0.5)) / 0.5)
      : 0;
    mooringLine.setAttribute('opacity', mooringAlpha.toFixed(3));

    // 2. Câmera acompanhando o navio + zoom final no Capitão Vladmir
    const wideViewHeight = WORLD.wideViewHeight;
    const wideViewWidth = wideViewHeight * aspect;

    // Durante a travessia, a câmera acompanha o navio olhando ligeiramente à frente (esquerda)
    const followCamX = Math.max(wideViewWidth * 0.42, shipX + 165);
    const followCamY = WORLD.wideCamY;

    let camX = followCamX;
    let camY = followCamY;
    let viewWidth = wideViewWidth;
    let viewHeight = wideViewHeight;

    if (elapsed >= TIMING.dockEnd) {
      const zoomT = easeInOutQuint(clamp01((elapsed - TIMING.dockEnd) / (TIMING.zoomEnd - TIMING.dockEnd)));
      const zoomTarget = getZoomTarget(aspect);

      camX = lerp(followCamX, zoomTarget.camX, zoomT);
      camY = lerp(followCamY, zoomTarget.camY, zoomT);
      viewWidth = lerp(wideViewWidth, zoomTarget.viewWidth, zoomT);
      viewHeight = lerp(wideViewHeight, zoomTarget.viewHeight, zoomT);
    }

    const vbX = camX - viewWidth / 2;
    const vbY = camY - viewHeight / 2;
    svg.setAttribute('viewBox', `${vbX.toFixed(2)} ${vbY.toFixed(2)} ${viewWidth.toFixed(2)} ${viewHeight.toFixed(2)}`);

    // 3. Paralaxe sutil do céu e horizonte acompanhando a câmera
    const skyShift = (camX - 1800) * 0.42;
    const horizonShift = (camX - 1800) * 0.16;
    layerSkyFar.setAttribute('transform', `translate(${skyShift.toFixed(2)}, 0)`);
    layerHorizon.setAttribute('transform', `translate(${horizonShift.toFixed(2)}, 0)`);

    // 4. Barra de progresso da travessia
    const totalProgress = clamp01(elapsed / TIMING.zoomEnd) * 100;
    voyageFill.style.width = `${totalProgress.toFixed(1)}%`;

    // 5. Revelação do balão de fala e do card de boas-vindas
    if (!bubbleShown && elapsed >= TIMING.bubbleAt) {
      bubbleShown = true;
      speechBubble.classList.add('is-visible');
      btnSkip.classList.add('is-hidden');
    }

    if (!cardShown && elapsed >= TIMING.cardAt) {
      cardShown = true;
      welcomeCard.classList.add('is-visible');
    }

    // 6. Micro-animações ambientais contínuas
    updateAmbientAnimations(elapsed, speedFactor);

    rafId = requestAnimationFrame(renderFrame);
  }

  function startVoyage(jumpToEnd = false) {
    if (rafId !== null) cancelAnimationFrame(rafId);

    bubbleShown = false;
    cardShown = false;
    currentStage = '';

    speechBubble.classList.remove('is-visible');
    welcomeCard.classList.remove('is-visible');
    btnSkip.classList.remove('is-hidden');

    if (jumpToEnd) {
      startTimestamp = performance.now() - TIMING.cardAt * 1000;
    } else {
      startTimestamp = null;
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  // Controles de interface e atalho de teclado
  btnSkip.addEventListener('click', () => startVoyage(true));
  btnReplay.addEventListener('click', () => startVoyage(false));
  btnReplayCard.addEventListener('click', () => startVoyage(false));

  window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() === 'r' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      startVoyage(false);
    }
  });

  // Respeita preferência de movimento reduzido, mas mantém a opção de rever
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  startVoyage(prefersReducedMotion);
})();
