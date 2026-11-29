(() => {
  const nxIntro = document.getElementById('nx-intro');
  const hero = document.getElementById('top');
  const rig = document.getElementById('badge-rig');
  const clip = document.getElementById('badge-clip');
  const card = document.getElementById('id-card');
  const lanyardLeft = document.getElementById('lanyard-left');
  const lanyardRight = document.getElementById('lanyard-right');
  const lanyardShadowLeft = document.getElementById('lanyard-shadow-left');
  const lanyardShadowRight = document.getElementById('lanyard-shadow-right');
  const floatingNav = document.getElementById('floating-nav');
  const copyBtn = document.getElementById('copy-linkedin-btn');
  const copyStatus = document.getElementById('copy-status');
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeButtons = document.querySelectorAll('[data-theme-toggle]');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===========================
  // DARK / LIGHT THEME HELPERS
  // ===========================
  const getSystemScheme = () =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const getStoredScheme = () => {
    try {
      const val = localStorage.getItem('color-scheme');
      return val === 'light' || val === 'dark' ? val : null;
    } catch {
      return null;
    }
  };

  const setStatusBarColor = (hex) => {
    const themeMeta = document.getElementById('theme-color-meta');
    if (themeMeta) {
      themeMeta.setAttribute('content', hex);
    }
  };

  const applyThemeMeta = (scheme) => {
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute('content', scheme ?? 'light dark');
    }
    const resolved = scheme === 'light' || scheme === 'dark' ? scheme : getSystemScheme();
    setStatusBarColor(resolved === 'dark' ? '#0b0e17' : '#eff2f8');
  };

  // ===========================
  // NETFLIX-STYLE INTRO DISMISS (ONCE PER SESSION + REPLAY)
  // ===========================
  const replayBtn = document.getElementById('replay-intro-btn');
  let introTimer = null;

  const playIntro = () => {
    if (!nxIntro) return;
    clearTimeout(introTimer);
    setStatusBarColor('#05070e');
    document.body.classList.add('intro-active');
    nxIntro.classList.remove('is-done');
    // Restart CSS animations cleanly
    nxIntro.querySelectorAll('.nx-mark, .nx-letter, .nx-sub, .nx-ribbons').forEach((el) => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    });
    introTimer = setTimeout(() => {
      document.body.classList.remove('intro-active');
      nxIntro.classList.add('is-done');
      applyThemeMeta(getStoredScheme());
    }, 1750);
  };

  if (nxIntro) {
    let seen = false;
    try {
      seen = sessionStorage.getItem('avis_port_intro_seen') === '1';
      sessionStorage.setItem('avis_port_intro_seen', '1');
    } catch {}

    if (prefersReducedMotion || seen || document.referrer.includes('resume.html')) {
      document.body.classList.remove('intro-active');
      nxIntro.classList.add('is-done');
      applyThemeMeta(getStoredScheme());
    } else {
      setStatusBarColor('#05070e');
      introTimer = setTimeout(() => {
        document.body.classList.remove('intro-active');
        nxIntro.classList.add('is-done');
        applyThemeMeta(getStoredScheme());
      }, 1750);
    }

    nxIntro.addEventListener('click', () => {
      clearTimeout(introTimer);
      document.body.classList.remove('intro-active');
      nxIntro.classList.add('is-done');
      applyThemeMeta(getStoredScheme());
    });
  } else {
    document.body.classList.remove('intro-active');
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      playIntro();
    });
  }

  // ===========================
  // DARK / LIGHT THEME TOGGLE
  // ===========================
  if (!nxIntro || nxIntro.classList.contains('is-done')) {
    applyThemeMeta(getStoredScheme());
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const currentRendered = getStoredScheme() ?? getSystemScheme();
      const target = currentRendered === 'dark' ? 'light' : 'dark';
      const system = getSystemScheme();

      try {
        if (target === system) {
          localStorage.removeItem('color-scheme');
          applyThemeMeta('light dark');
        } else {
          localStorage.setItem('color-scheme', target);
          applyThemeMeta(target);
        }
      } catch {
        applyThemeMeta(target);
      }
    });
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      applyThemeMeta(e.newValue);
    }
  });

  // ===========================
  // PENDULUM + SPRING PHYSICS
  // ===========================
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let targetX = 0;
  let targetY = 0;
  let isDragging = false;
  let hasDragged = false;
  let startPointerX = 0;
  let startPointerY = 0;
  const startTime = performance.now();

  const updateLanyard = () => {
    if (!hero || !clip || !lanyardLeft || !lanyardRight) return;
    const heroRect = hero.getBoundingClientRect();
    const clipRect = clip.getBoundingClientRect();
    const anchorX = heroRect.width / 2;
    const endX = clipRect.left - heroRect.left + clipRect.width / 2;
    const endY = Math.max(20, clipRect.top - heroRect.top + 6);
    const ctrlY = endY * 0.52;
    const ctrlX = (anchorX + endX) / 2;

    const leftPath = `M ${anchorX - 28} -12 Q ${ctrlX - 10} ${ctrlY} ${endX - 3} ${endY}`;
    const rightPath = `M ${anchorX + 28} -12 Q ${ctrlX + 10} ${ctrlY} ${endX + 3} ${endY}`;

    lanyardLeft.setAttribute('d', leftPath);
    lanyardRight.setAttribute('d', rightPath);
    if (lanyardShadowLeft && lanyardShadowRight) {
      lanyardShadowLeft.setAttribute('d', leftPath);
      lanyardShadowRight.setAttribute('d', rightPath);
    }
  };

  const animate = (now) => {
    const t = (now - startTime) * 0.001;

    if (!isDragging) {
      const swingX = prefersReducedMotion ? 0 : Math.sin(t * 1.45) * 18;
      const swingY = prefersReducedMotion ? 0 : Math.abs(Math.cos(t * 1.45)) * -4;
      const springK = 0.08;
      const damping = 0.86;

      vx = (vx + (targetX + swingX - x) * springK) * damping;
      vy = (vy + (targetY + swingY - y) * springK) * damping;
      x += vx;
      y += vy;
    }

    const tiltDeg = Math.max(-20, Math.min(20, x * 0.24 + vx * 0.4));
    if (rig) {
      rig.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      rig.style.rotate = `${tiltDeg.toFixed(2)}deg`;
    }

    if (card && !prefersReducedMotion) {
      const glareX = 50 + x * 1.1;
      const glareY = 30 + y * 0.6;
      card.style.setProperty('--glare-x', `${Math.max(10, Math.min(90, glareX)).toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${Math.max(10, Math.min(90, glareY)).toFixed(1)}%`);
    }

    updateLanyard();
    requestAnimationFrame(animate);
  };

  if (rig && card) {
    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a')) return;
      isDragging = true;
      hasDragged = false;
      startPointerX = e.clientX - x;
      startPointerY = e.clientY - y;
      card.setPointerCapture(e.pointerId);
    });

    card.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const nextX = Math.max(-160, Math.min(160, e.clientX - startPointerX));
      const nextY = Math.max(-50, Math.min(100, e.clientY - startPointerY));
      if (Math.hypot(nextX - x, nextY - y) > 4) {
        hasDragged = true;
      }
      vx = (nextX - x) * 0.45;
      vy = (nextY - y) * 0.45;
      x = nextX;
      y = nextY;
    });

    const releaseDrag = () => {
      isDragging = false;
      targetX = 0;
      targetY = 0;
    };

    card.addEventListener('pointerup', releaseDrag);
    card.addEventListener('pointercancel', releaseDrag);

    const flipButtons = card.querySelectorAll('[data-flip-badge]');
    const toggleFlip = () => {
      const flipped = card.classList.toggle('is-flipped');
      flipButtons.forEach((b) => b.setAttribute('aria-pressed', String(flipped)));
    };

    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      if (hasDragged) {
        hasDragged = false;
        return;
      }
      toggleFlip();
    });

    requestAnimationFrame(animate);
  }

  // ===========================
  // GANTAVYA WORKFLOW TABS
  // ===========================
  const wfData = {
    citizen: {
      badge: 'Citizen PWA & Rewards',
      desc: 'AI Vision photo reporting, 8-language voice assistant, scannable transit pass wallet & +50 civic points per verified report.'
    },
    admin: {
      badge: 'Admin SLA Command Deck',
      desc: 'Executive SLA dashboard, live GIS incident heatmap, department filters & smart workload-balanced worker dispatch.'
    },
    worker: {
      badge: 'Field Worker Cockpit',
      desc: 'Turn-by-turn GPS route navigation, assigned work orders & SHA-256 verified "After" photo resolution proof.'
    }
  };

  const wfTabs = document.querySelectorAll('.wf-tab');
  const wfPanel = document.getElementById('wf-panel');

  wfTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.getAttribute('data-wf');
      const info = wfData[key];
      if (!info || !wfPanel) return;

      wfTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      wfPanel.querySelector('.wf-badge').textContent = info.badge;
      wfPanel.querySelector('.wf-desc').textContent = info.desc;
    });
  });

  // ===========================
  // ON-DEMAND PROOF DIALOG
  // ===========================
  const proofDialog = document.getElementById('proof-dialog');
  const proofTitle = document.getElementById('proof-dialog-title');
  const proofGrid = document.getElementById('proof-dialog-grid');
  const proofCloseBtn = document.getElementById('proof-close-btn');

  const proofData = {
    sih: {
      title: 'Smart India Hackathon (SIH 2026) — Internal Hackathon',
      items: [
        {
          src: 'assets/sih-team.jpg',
          alt: 'Anand Kumar and team presenting Smart India Hackathon 2026 deck at Amity University Gwalior'
        },
        {
          src: 'assets/sih-hackathon.jpg',
          alt: 'Team collaborating during the Smart India Hackathon 2026 Internal Hackathon hall at Amity University'
        }
      ]
    },
    startup: {
      title: "Startup Flight '25 — Top 100 Certificates",
      items: [
        {
          src: 'assets/startup-flight-top100.jpg',
          alt: 'Startup Flight 2025 Certificate of Achievement — Top 100 Teams awarded to Anand Kumar'
        },
        {
          src: 'assets/startup-flight-participation.jpg',
          alt: 'Startup Flight 2025 Certificate of Participation awarded to Anand Kumar'
        }
      ]
    }
  };

  if (proofDialog && proofTitle && proofGrid) {
    document.querySelectorAll('[data-proof]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = proofData[btn.getAttribute('data-proof')];
        if (!entry) return;
        proofTitle.textContent = entry.title;
        proofGrid.innerHTML = '';
        entry.items.forEach((item) => {
          const fig = document.createElement('figure');
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.alt;
          fig.appendChild(img);
          proofGrid.appendChild(fig);
        });
        proofDialog.showModal();
      });
    });

    if (proofCloseBtn) {
      proofCloseBtn.addEventListener('click', () => proofDialog.close());
    }

    proofDialog.addEventListener('click', (e) => {
      if (e.target === proofDialog) {
        proofDialog.close();
      }
    });
  }

  // ===========================
  // COPY LINKEDIN URL
  // ===========================
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const url = 'https://www.linkedin.com/in/anand-kumar-cse/';
      try {
        await navigator.clipboard.writeText(url);
        copyBtn.textContent = 'Copied LinkedIn URL!';
        copyStatus.textContent = 'LinkedIn profile URL copied to clipboard.';
        setTimeout(() => {
          copyBtn.textContent = 'Copy LinkedIn URL';
        }, 2500);
      } catch {
        copyStatus.textContent = `LinkedIn URL: ${url}`;
      }
    });
  }
})();
