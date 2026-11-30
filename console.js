 (() => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    async function waitUntil(condFn, timeout = 8000, interval = 250) {
      const start = Date.now();
      while (Date.now() - start < timeout) {
        const result = await condFn();
        if (result) return result;
        await sleep(interval);
      }
      return null;
    }

   function findAdvanceButton() {
    // 1) botões/links com texto padrão
    const textual = [...document.querySelectorAll('button, a')].find(el => {
      const text = el.innerText?.trim().toLowerCase() || '';
      return ['avançar', 'proximo', 'próximo'].some(key => text.includes(key)) && !
  el.disabled;
    });
    if (textual) return textual;

    // 2) botões com classes específicas (provas, testes) que usam só ícone
    const classSelectors = ['.exam-next', '.test-next', '.course-next', '.activity-next'];
    for (const selector of classSelectors) {
      const btn = document.querySelector(`${selector}:not([disabled])`);
      if (btn) return btn;
    }
    return null;
  }

    async function handleVideo() {
      const video = document.querySelector('video');
      if (!video) return false;

      try {
        await video.play().catch(() => {});
        // a duração só existe depois que o vídeo carrega; sem isso dá "non-finite"
        const pronto = await waitUntil(() => Number.isFinite(video.duration) && video.duration > 0, 10000);
        if (!pronto) { console.log('⏳ Vídeo ainda carregando; tento de novo.'); setTimeout(autoProgress, 2000); return true; }
        video.currentTime = Math.max(video.duration - 0.2, 0);
        video.dispatchEvent(new Event('timeupdate'));
        video.dispatchEvent(new Event('ended'));
        await waitUntil(() => video.ended || video.currentTime >= video.duration -
  0.1, 3000);
      } catch (err) {
        console.warn('Não consegui finalizar o vídeo automaticamente:', err);
      }

      const advanceBtn = findAdvanceButton();
      if (advanceBtn) advanceBtn.click();
      return true;
    }

    async function handleSlides() {
      const nextBtn = [...document.querySelectorAll('button')]
        .find(b => b.innerText?.trim().toLowerCase() === 'next page');
      if (!nextBtn) return false;

      for (let safety = 0; safety < 40; safety++) {
        if (nextBtn.disabled) break;
        nextBtn.click();
        await sleep(200);
      }

      const advanceBtn = await waitUntil(() => findAdvanceButton(), 5000, 250);
      if (advanceBtn) advanceBtn.click();
      else console.warn('Slide concluído, mas o botão Avançar não habilitou a tempo.');
      return true;
    }

    function detectQuiz() {
      const radios = document.querySelectorAll('input[type="radio"]');
      const responderBtn = [...document.querySelectorAll('button')]
        .find(b => b.innerText?.trim().toLowerCase().includes('responder'));
      return radios.length > 0 && responderBtn;
    }

    // Página da lista do curso (#/cursos): não há vídeo nem "Avançar"; é preciso abrir a
    // primeira etapa liberada (botão .step-action: ASSISTIR, LER, FAZER...).
    let lastStepClick = 0;
    function handleCourseList() {
      const ignorar = ['bloqueado', 'conclu', 'rever', 'revisar', 'refazer'];
      const btn = [...document.querySelectorAll('button.step-action:not([disabled])')].find(b => {
        const text = b.innerText?.trim().toLowerCase() || '';
        return b.offsetParent && text && !ignorar.some(k => text.includes(k));
      });
      if (!btn) return false;
      if (Date.now() - lastStepClick < 3000) return true; // evita cliques repetidos enquanto a etapa abre
      lastStepClick = Date.now();
      console.log('▶️ Abrindo a etapa:', btn.innerText.trim());
      btn.click();
      return true;
    }

    let running = false;

    async function autoProgress() {
      if (running) return;
      running = true;
      try {
        if (detectQuiz()) {
          console.log('📝 Questionário detectado: responda manualmente e clique em   "RESPONDER".');
          return;
        }
        if (await handleVideo()) return;
        if (await handleSlides()) return;

        const advanceBtn = findAdvanceButton();
        if (advanceBtn) advanceBtn.click();
        else if (handleCourseList()) return;
        else console.warn('Nenhuma ação automática identificada nesta página.');
      } finally {
        running = false;
      }
    }

    const container = document.querySelector('main') || document.body;
    autoProgress();

    const observer = new MutationObserver(() => autoProgress());
    observer.observe(container, { childList: true, subtree: true });

    if (window.courseAutoObserver) window.courseAutoObserver.disconnect(); // não deixa duas cópias rodando
    window.courseAutoObserver = observer;
  })();

  //courseAutoObserver.disconnect()