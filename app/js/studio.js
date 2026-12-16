(() => {
  const nav = document.getElementById('siteNav');
  const toggle = document.getElementById('navToggle');

  if (nav && toggle) {
    const closeNav = () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a') && nav.classList.contains('is-open')) {
        closeNav();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });
  }

  /* Scrollspy for in-page section links */
  const hashLinks = Array.from(document.querySelectorAll('.topbar__nav a[href^="#"]'));
  const observedSections = hashLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const linkById = new Map(hashLinks.map((link) => [link.getAttribute('href').slice(1), link]));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          hashLinks.forEach((link) => link.classList.remove('is-active'));
          const active = linkById.get(entry.target.id);
          if (active) active.classList.add('is-active');
        }
      },
      { rootMargin: '-40% 0px -52% 0px', threshold: 0 }
    );
    observedSections.forEach((section) => observer.observe(section));
  }

  /* Pause inline preview videos when scrolled out of view */
  const previewVideos = Array.from(document.querySelectorAll('[data-auto-pause]'));
  if ('IntersectionObserver' in window && previewVideos.length) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && !entry.target.paused) {
            entry.target.pause();
          }
        }
      },
      { threshold: 0.15 }
    );
    previewVideos.forEach((video) => videoObserver.observe(video));
  }

  /* Fullscreen Video Lightbox */
  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    const lbVideo = lightbox.querySelector('[data-lightbox-video]');
    const lbTitle = lightbox.querySelector('[data-lightbox-title]');
    const lbSubtitle = lightbox.querySelector('[data-lightbox-subtitle]');
    const lbClose = lightbox.querySelector('[data-lightbox-close]');
    let lastTrigger = null;

    const closeLightbox = () => {
      lbVideo.pause();
      lbVideo.removeAttribute('src');
      lbVideo.load();
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    };

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-video-src]');
      if (!trigger) return;
      lastTrigger = trigger;
      lbTitle.textContent = trigger.dataset.videoTitle || 'Vista previa';
      lbSubtitle.textContent = trigger.dataset.videoSubtitle || '';
      lbVideo.src = trigger.dataset.videoSrc;
      lbVideo.poster = trigger.dataset.videoPoster || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lbVideo.play().catch(() => {});
      lbClose.focus();
    });

    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  /* Print / Save CV as PDF */
  const printButtons = Array.from(document.querySelectorAll('[data-print-cv]'));
  for (const btn of printButtons) {
    btn.addEventListener('click', () => {
      window.print();
    });
  }
})();
