(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('siteHeader');
  const logo = document.getElementById('mainLogo');
  const backTop = document.getElementById('backTop');
  const fixedWindows = Array.from(document.querySelectorAll('[data-fixed-window]'));

  function updateFixedWindows() {
    fixedWindows.forEach((windowEl) => {
      const layer = windowEl.querySelector('[data-fixed-window-layer]');
      if (!layer) return;

      const rect = windowEl.getBoundingClientRect();
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;
      const isVisible = rect.bottom > 0 && rect.top < viewportH && rect.right > 0 && rect.left < viewportW;

      if (!isVisible) {
        layer.style.clipPath = 'inset(0 100% 100% 0)';
        layer.style.webkitClipPath = 'inset(0 100% 100% 0)';
        return;
      }

      const top = Math.max(0, rect.top);
      const right = Math.max(0, viewportW - rect.right);
      const bottom = Math.max(0, viewportH - rect.bottom);
      const left = Math.max(0, rect.left);
      const clip = `inset(${top}px ${right}px ${bottom}px ${left}px round 10px)`;

      layer.style.clipPath = clip;
      layer.style.webkitClipPath = clip;
    });
  }

  function handleScroll() {
    const isFixed = window.scrollY > 5 && window.innerWidth > 992;
    header.classList.toggle('is-fixed', isFixed);
    logo.src = isFixed ? logo.dataset.dark : logo.dataset.light;
    backTop.style.display = window.scrollY > window.innerHeight / 2 ? 'grid' : 'none';
    updateFixedWindows();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleScroll);
  handleScroll();

  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  const sidebar = document.getElementById('sidebarPanel');
  const overlay = document.getElementById('sidebarOverlay');
  const openSidebar = document.getElementById('openSidebar');
  const closeSidebar = document.getElementById('closeSidebar');

  function showSidebar() {
    document.body.classList.add('sidebar-open');
    gsap.set([sidebar, overlay], { visibility: 'visible' });
    gsap.to(overlay, { opacity: 1, duration: .35, ease: 'power2.out' });
    gsap.to(sidebar, { x: '0%', duration: .45, ease: 'power3.out' });
  }

  function hideSidebar() {
    document.body.classList.remove('sidebar-open');
    gsap.to(overlay, { opacity: 0, duration: .3, ease: 'power2.in', onComplete: () => gsap.set(overlay, { visibility: 'hidden' }) });
    gsap.to(sidebar, { x: '100%', duration: .35, ease: 'power3.in', onComplete: () => gsap.set(sidebar, { visibility: 'hidden' }) });
  }

  openSidebar.addEventListener('click', showSidebar);
  closeSidebar.addEventListener('click', hideSidebar);
  overlay.addEventListener('click', hideSidebar);

  function createSlider(root, options = {}) {
    const slides = Array.from(root.querySelectorAll('[data-slide]'));
    const dotsWrap = root.querySelector('[data-dots]');
    const next = root.querySelector('[data-next]');
    const prev = root.querySelector('[data-prev]');
    const dotClass = options.smallDots ? 'dot small-dot' : 'dot';
    let index = 0;
    let timer;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerDown = false;

    slides.forEach((slide, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = dotClass;
      button.setAttribute('aria-label', `Go to slide ${i + 1}`);
      button.addEventListener('click', () => show(i, true));
      dotsWrap.appendChild(button);
    });

    const dots = Array.from(dotsWrap.children);

    function animateSlide(slide) {
      if (options.staticContent) return;

      const caption = slide.querySelector('[data-caption]');
      const button = slide.querySelector('[data-slide-button]');
      const eventCard = slide.querySelector('[data-event-card]');
      const avatar = slide.querySelector('[data-review-avatar]');
      const reviewCopy = slide.querySelector('[data-review-copy]');

      if (caption) gsap.fromTo(caption, { autoAlpha: 0, y: options.captionY || -35 }, { autoAlpha: 1, y: 0, duration: .75, ease: 'power3.out', delay: .15 });
      if (button) gsap.fromTo(button, { autoAlpha: 0, scale: .88 }, { autoAlpha: 1, scale: 1, duration: .55, ease: 'back.out(1.6)', delay: .75 });
      if (eventCard) gsap.fromTo(eventCard, { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: .75, ease: 'power3.out', delay: .15 });
      if (avatar) gsap.fromTo(avatar, { autoAlpha: 0, scale: .76 }, { autoAlpha: 1, scale: 1, duration: .55, ease: 'back.out(1.5)', delay: .15 });
      if (reviewCopy) gsap.fromTo(reviewCopy, { autoAlpha: 0, y: 35 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'power3.out', delay: .6 });
    }

    function show(nextIndex, userAction = false, directionOverride) {
      const old = slides[index];
      const current = slides[nextIndex];
      if (old === current) return;
      const isForwardWrap = index === slides.length - 1 && nextIndex === 0;
      const isBackwardWrap = index === 0 && nextIndex === slides.length - 1;
      const direction = directionOverride || (isForwardWrap ? 1 : isBackwardWrap ? -1 : nextIndex > index ? 1 : -1);
      const slideShift = options.slideShift ?? 8;
      dots[index].classList.remove('is-active');
      dots[nextIndex].classList.add('is-active');

      if (reduceMotion) {
        gsap.set(old, { autoAlpha: 0 });
        gsap.set(current, { autoAlpha: 1 });
      } else {
        gsap.killTweensOf([old, current]);
        gsap.to(old, {
          autoAlpha: 0,
          xPercent: -slideShift * direction,
          duration: options.fadeDuration || .65,
          ease: 'power2.inOut',
          onComplete: () => gsap.set(old, { xPercent: 0 })
        });
        gsap.fromTo(current, { autoAlpha: 0, xPercent: slideShift * direction }, {
          autoAlpha: 1,
          xPercent: 0,
          duration: options.fadeDuration || .65,
          ease: 'power2.inOut',
          onStart: () => animateSlide(current)
        });
      }
      index = nextIndex;
      if (userAction) restart();
    }

    function restart() {
      window.clearInterval(timer);
      timer = window.setInterval(() => show((index + 1) % slides.length), options.interval || 6000);
    }

    gsap.set(slides, { autoAlpha: 0 });
    gsap.set(slides[0], { autoAlpha: 1 });
    dots[0].classList.add('is-active');
    if (!reduceMotion) animateSlide(slides[0]);
    next.addEventListener('click', () => show((index + 1) % slides.length, true, 1));
    prev.addEventListener('click', () => show((index - 1 + slides.length) % slides.length, true, -1));
    root.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerDown = true;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
    });
    root.addEventListener('pointerup', (event) => {
      if (!pointerDown) return;
      pointerDown = false;
      const deltaX = event.clientX - pointerStartX;
      const deltaY = event.clientY - pointerStartY;
      if (Math.abs(deltaX) < 45 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
      if (deltaX < 0) {
        show((index + 1) % slides.length, true, 1);
      } else {
        show((index - 1 + slides.length) % slides.length, true, -1);
      }
    });
    root.addEventListener('pointercancel', () => {
      pointerDown = false;
    });
    restart();
  }

  createSlider(document.getElementById('heroSlider'), { interval: 6000, fadeDuration: .85, slideShift: 0, staticContent: true });
  createSlider(document.getElementById('eventSlider'), { interval: 6000, smallDots: true });
  createSlider(document.getElementById('reviewSlider'), { interval: 6000, smallDots: true, captionY: 35 });

  function setupReviewToggles() {
    document.querySelectorAll('[data-review-text]').forEach((wrap) => {
      const button = wrap.parentElement.querySelector('[data-review-toggle]');
      if (!button) return;

      const collapsedHeight = parseFloat(getComputedStyle(wrap).maxHeight);
      if (wrap.scrollHeight <= collapsedHeight + 4) {
        button.hidden = true;
        wrap.classList.add('is-expanded');
        gsap.set(wrap, { maxHeight: 'none' });
        return;
      }

      gsap.set(wrap, { maxHeight: collapsedHeight });
      button.addEventListener('pointerdown', (event) => event.stopPropagation());
      button.addEventListener('pointerup', (event) => event.stopPropagation());
      button.addEventListener('click', () => {
        const isExpanded = button.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
          const expandedHeight = wrap.scrollHeight;
          button.setAttribute('aria-expanded', 'false');
          button.innerHTML = 'Read more <i class="fa fa-angle-down" aria-hidden="true"></i>';
          wrap.classList.remove('is-expanded');
          gsap.killTweensOf(wrap);
          if (reduceMotion) {
            wrap.style.maxHeight = `${collapsedHeight}px`;
            return;
          }
          gsap.fromTo(wrap, { maxHeight: expandedHeight }, {
            maxHeight: collapsedHeight,
            duration: .3,
            ease: 'power2.inOut',
            onComplete: () => {
              if (button.getAttribute('aria-expanded') === 'false') {
                wrap.style.maxHeight = `${collapsedHeight}px`;
              }
            }
          });
          return;
        }

        button.setAttribute('aria-expanded', 'true');
        button.innerHTML = 'Show less <i class="fa fa-angle-up" aria-hidden="true"></i>';
        wrap.classList.add('is-expanded');
        gsap.killTweensOf(wrap);
        if (reduceMotion) {
          wrap.style.maxHeight = 'none';
          return;
        }
        wrap.style.maxHeight = `${collapsedHeight}px`;
        gsap.fromTo(wrap, { maxHeight: collapsedHeight }, {
          maxHeight: wrap.scrollHeight,
          duration: .36,
          ease: 'power2.out',
          onComplete: () => {
            if (button.getAttribute('aria-expanded') === 'true') {
              wrap.style.maxHeight = 'none';
            }
          }
        });
      });
    });
  }

  setupReviewToggles();

  const videoModal = document.getElementById('videoModal');
  const videoIframe = document.getElementById('videoIframe');
  const videoSrc = videoIframe.src;
  const openVideo = document.getElementById('openVideo');
  const closeVideo = document.getElementById('closeVideo');

  function showVideo() {
    document.body.classList.add('modal-open');
    videoIframe.src = `${videoSrc}&autoplay=1`;
    videoModal.classList.add('is-open');
    gsap.fromTo(videoModal, { autoAlpha: 0 }, { autoAlpha: 1, duration: .35, ease: 'power2.out' });
  }

  function hideVideo() {
    document.body.classList.remove('modal-open');
    gsap.to(videoModal, {
      autoAlpha: 0,
      duration: .25,
      ease: 'power2.in',
      onComplete: () => {
        videoModal.classList.remove('is-open');
        videoIframe.src = videoSrc;
      }
    });
  }

  openVideo.addEventListener('click', showVideo);
  closeVideo.addEventListener('click', hideVideo);
  videoModal.addEventListener('click', (event) => {
    if (event.target === videoModal) hideVideo();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      hideSidebar();
      if (videoModal.classList.contains('is-open')) hideVideo();
    }
  });

  if (!reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: .85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true
        }
      });
    });

    gsap.utils.toArray('.parallax-band:not(.fixed-window-bg)').forEach((el) => {
      gsap.to(el, {
        backgroundPosition: 'center 35%',
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }
})();
