/* ==========================================================================
   RIYANKA SARKAR — CINEMATIC & DYNAMIC INTERACTION ENGINE
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     0. CINEMATIC SPLIT-CURTAIN PRELOADER
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    if (prefersReducedMotion) {
      preloader.classList.add('is-gone');
    } else {
      window.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
          preloader.classList.add('is-done');
          setTimeout(() => preloader.classList.add('is-gone'), 900);
        }, 780);
      });
    }
  }

  /* ------------------------------------------------------------------------
     1. TOAST NOTIFICATIONS (used by EmailJS module)
     ------------------------------------------------------------------------ */
  window.showToast = function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span></span>`;
    toast.querySelector('span').textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('is-leaving');
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    }, 4200);
  };

  /* ------------------------------------------------------------------------
     2. LIVE REAL-TIME CLOCK (IST)
     ------------------------------------------------------------------------ */
  const liveClock = document.getElementById('liveClock');
  const updateClock = () => {
    if (!liveClock) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date());
      liveClock.textContent = `${formatted} IST`;
    } catch {
      const d = new Date();
      liveClock.textContent = `${d.toTimeString().slice(0, 8)} IST`;
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     3. NAVBAR, SLIDING ACTIVE PILL, CHAPTER RAIL & MOBILE MENU
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navSlider = document.getElementById('navSlider');
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a'));
  const chapterDots = Array.from(document.querySelectorAll('.chapter-dot'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const moveNavSlider = (activeLink) => {
    if (!navSlider || !navMenu || !activeLink || window.innerWidth <= 768) return;
    const menuRect = navMenu.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    const x = linkRect.left - menuRect.left;
    navSlider.style.width = `${linkRect.width}px`;
    navSlider.style.transform = `translate3d(${x}px, 0, 0)`;
    navSlider.classList.add('ready');
  };

  const closeMenu = () => {
    navMenu?.classList.remove('show');
    menuToggle?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('show');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
      moveNavSlider(link);
    });
  });

  document.addEventListener('click', (e) => {
    if (navMenu?.classList.contains('show') && !navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
      closeMenu();
    }
  });

  /* ------------------------------------------------------------------------
     4. SCROLL CHOREOGRAPHY (Progress Beam, Parallax, Timeline, Marquee Velocity)
     ------------------------------------------------------------------------ */
  const scrollProgress = document.getElementById('scrollProgress');
  const bgParallax = document.getElementById('bgParallax');
  const timeline = document.getElementById('timeline');
  const timelineProgress = document.getElementById('timelineProgress');
  const marqueeTrack = document.querySelector('.marquee-track');
  const projectImages = Array.from(document.querySelectorAll('.project-img-wrap img'));

  let ticking = false;
  let lastScrollY = window.scrollY;
  let marqueeTimer = null;

  const updateScrollEffects = () => {
    const scrollY = window.scrollY;
    const scrollDelta = scrollY - lastScrollY;
    lastScrollY = scrollY;

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    // Navbar frosted transition
    navbar?.classList.toggle('scrolled', scrollY > 28);

    // Top beam
    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    // Subtle parallax on banner backdrop
    if (bgParallax && !prefersReducedMotion) {
      bgParallax.style.transform = `scale(1.08) translate3d(0, ${Math.min(scrollY * -0.06, 0)}px, 0)`;
    }

    // Scroll-velocity subtle skew on marquee band
    if (marqueeTrack && !prefersReducedMotion) {
      const skew = Math.max(-3.5, Math.min(3.5, scrollDelta * 0.08));
      marqueeTrack.parentElement.style.transform = `skewX(${(-skew * 0.6).toFixed(2)}deg)`;
      clearTimeout(marqueeTimer);
      marqueeTimer = setTimeout(() => {
        if (marqueeTrack.parentElement) marqueeTrack.parentElement.style.transform = 'skewX(0deg)';
      }, 140);
    }

    // Timeline spine fill
    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const viewCenter = window.innerHeight * 0.65;
      const ratio = (viewCenter - rect.top) / rect.height;
      const clamped = Math.min(Math.max(ratio, 0), 1);
      timelineProgress.style.transform = `scaleY(${clamped.toFixed(4)})`;
    }

    // Subtle depth parallax on project screenshots
    if (!prefersReducedMotion && window.innerWidth > 980) {
      for (const img of projectImages) {
        const parentRect = img.parentElement.getBoundingClientRect();
        if (parentRect.bottom > -60 && parentRect.top < window.innerHeight + 60) {
          const norm = (parentRect.top + parentRect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          img.style.transform = `translate3d(0, ${(norm * -12).toFixed(1)}px, 0) scale(1.02)`;
        }
      }
    }

    // Scroll spy active link + sliding pill + chapter dots
    let activeId = sections[0]?.id || 'Home';
    const spyLine = scrollY + window.innerHeight * 0.34;
    for (const sec of sections) {
      if (sec.offsetTop <= spyLine) {
        activeId = sec.id;
      }
    }

    let activeNavEl = null;
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', isActive);
      if (isActive) activeNavEl = link;
    });
    if (activeNavEl) moveNavSlider(activeNavEl);

    chapterDots.forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.section === activeId);
    });

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    },
    { passive: true }
  );

  // Position nav slider cleanly after layout & fonts load
  const syncSliders = () => {
    const activeNav = document.querySelector('.nav-menu a.active');
    if (activeNav) moveNavSlider(activeNav);
    const activeFilter = document.querySelector('.filter-btn.active');
    if (activeFilter) moveFilterSlider(activeFilter);
  };
  window.addEventListener('resize', syncSliders, { passive: true });
  window.addEventListener('load', () => {
    updateScrollEffects();
    syncSliders();
  });

  /* ------------------------------------------------------------------------
     5. INTERSECTION OBSERVER REVEALS + STAT COUNTERS
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealVisibleOrPassed = () => {
      const triggerY = window.innerHeight * 1.02;
      revealItems.forEach((el) => {
        if (!el.classList.contains('is-visible')) {
          const rect = el.getBoundingClientRect();
          if (rect.top < triggerY) {
            el.classList.add('is-visible');
          }
        }
      });
    };

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    revealVisibleOrPassed();
  }

  // Animated Counters
  const counters = document.querySelectorAll('.counter[data-target]');
  const animateCounter = (el) => {
    const target = Number(el.dataset.target);
    if (!Number.isFinite(target) || prefersReducedMotion) return;
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. CYBER-KINETIC TEXT SCRAMBLE ROLE CYCLER
     ------------------------------------------------------------------------ */
  const titleEl = document.getElementById('animatedTitle');
  const roles = ['Full Stack Developer', 'Frontend Developer', 'React Developer'];
  const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/_#*+';
  let roleIndex = 0;

  const scrambleTo = (el, nextText) => {
    let frame = 0;
    const totalFrames = 22;
    el.classList.add('is-scrambling');

    const step = () => {
      frame += 1;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * nextText.length);
      let output = '';

      for (let i = 0; i < nextText.length; i++) {
        const ch = nextText[i];
        if (ch === ' ') {
          output += ' ';
        } else if (i < revealedCount) {
          output += ch;
        } else {
          output += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        }
      }

      el.textContent = output;
      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        el.textContent = nextText;
        el.classList.remove('is-scrambling');
      }
    };
    requestAnimationFrame(step);
  };

  if (titleEl && !prefersReducedMotion) {
    setInterval(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      scrambleTo(titleEl, roles[roleIndex]);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     7. PRECISION CURSOR, SPOTLIGHT, 3D TILT & MAGNETIC BUTTONS (Desktop)
     ------------------------------------------------------------------------ */
  if (isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('has-pointer');
    const spotlight = document.getElementById('cursorSpotlight');
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    const cursorLabel = document.getElementById('cursorLabel');

    let sx = window.innerWidth / 2;
    let sy = window.innerHeight / 2;
    let rx = sx;
    let ry = sy;
    let tx = sx;
    let ty = sy;

    window.addEventListener(
      'mousemove',
      (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (cursorDot) {
          cursorDot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
        }
      },
      { passive: true }
    );

    const followPointer = () => {
      sx += (tx - sx) * 0.12;
      sy += (ty - sy) * 0.12;
      rx += (tx - rx) * 0.2;
      ry += (ty - ry) * 0.2;
      if (spotlight) {
        spotlight.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
      }
      if (cursorRing) {
        cursorRing.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(followPointer);
    };
    requestAnimationFrame(followPointer);

    // Interactive cursor state labels
    const bindCursorState = (selector, cls, label = '') => {
      document.querySelectorAll(selector).forEach((el) => {
        el.addEventListener('mouseenter', () => {
          cursorRing?.classList.add(cls);
          if (cursorLabel) cursorLabel.textContent = label;
        });
        el.addEventListener('mouseleave', () => {
          cursorRing?.classList.remove(cls);
          if (cursorLabel) cursorLabel.textContent = '';
        });
      });
    };
    bindCursorState('.project-media', 'is-active', 'VIEW');
    bindCursorState('a, button, .chapter-dot', 'is-link');

    // Per-card radial light sweep
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    // Hero Orbital Stage 3D Tilt + Depth Chips
    const heroTilt = document.getElementById('heroTilt');
    const orbitChips = Array.from(document.querySelectorAll('.orbit-chip'));
    if (heroTilt) {
      const heroSection = document.getElementById('Home');
      heroSection?.addEventListener('mousemove', (e) => {
        const rect = heroTilt.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
        const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 360));
        heroTilt.style.transform = `rotateY(${dx * 12}deg) rotateX(${-dy * 12}deg)`;
        orbitChips.forEach((chip, i) => {
          const factor = 6 + i * 3;
          chip.style.marginLeft = `${dx * factor}px`;
          chip.style.marginTop = `${dy * factor}px`;
        });
      });
      heroSection?.addEventListener('mouseleave', () => {
        heroTilt.style.transform = 'rotateY(0deg) rotateX(0deg)';
        orbitChips.forEach((chip) => {
          chip.style.marginLeft = '0px';
          chip.style.marginTop = '0px';
        });
      });
    }

    // Skill Card subtle 3D Tilt
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Magnetic Buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
        btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. PROJECT FILTER TABS WITH LIQUID SLIDING PILL
     ------------------------------------------------------------------------ */
  const filterWrap = document.getElementById('projectFilters');
  const filterSlider = document.getElementById('filterSlider');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  function moveFilterSlider(activeBtn) {
    if (!filterSlider || !filterWrap || !activeBtn || window.innerWidth <= 768) return;
    const wrapRect = filterWrap.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    filterSlider.style.width = `${btnRect.width}px`;
    filterSlider.style.height = `${btnRect.height}px`;
    filterSlider.style.top = `${btnRect.top - wrapRect.top}px`;
    filterSlider.style.transform = `translate3d(${btnRect.left - wrapRect.left}px, 0, 0)`;
    filterSlider.classList.add('ready');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
      moveFilterSlider(btn);

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        if (match) {
          card.classList.remove('is-hidden', 'is-filtered-in');
          card.classList.add('is-visible');
          void card.offsetWidth;
          card.classList.add('is-filtered-in');
        } else {
          card.classList.add('is-hidden');
          card.classList.remove('is-filtered-in');
        }
      });
    });
  });

  // Initial slider positioning
  requestAnimationFrame(() => {
    syncSliders();
  });

  /* ------------------------------------------------------------------------
     9. PROJECT SCREENSHOT LIGHTBOX
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxCloseBackdrop');

  const openLightbox = (src, caption) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Project preview';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    const trigger = () => openLightbox(el.dataset.lightbox, el.dataset.caption);
    el.addEventListener('click', trigger);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
      }
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox?.classList.contains('open')) {
      closeLightbox();
    }
  });

  /* ------------------------------------------------------------------------
     10. AMBIENT CONSTELLATION, EMBER STREAKS & CLICK SHOCKWAVE RIPPLES
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('cinema-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    const mouse = { x: -9999, y: -9999 };
    const ripples = [];
    const sparks = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (isFinePointer) {
      window.addEventListener(
        'mousemove',
        (e) => {
          mouse.x = e.clientX;
          mouse.y = e.clientY;
        },
        { passive: true }
      );
      window.addEventListener('mouseout', () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    const nodeCount = Math.min(54, Math.max(24, Math.floor(width / 28)));
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.9 + 0.9,
      color: i % 2 === 0 ? '255, 203, 97' : '34, 211, 238',
    }));

    const streaks = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: Math.random() * 38 + 20,
      speed: Math.random() * 0.65 + 0.28,
      alpha: Math.random() * 0.45 + 0.18,
      color: i % 2 === 0 ? '255, 190, 90' : '34, 211, 238',
    }));

    // Interactive click shockwave + sparks
    window.addEventListener('click', (e) => {
      if (e.target.closest('input, textarea')) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        alpha: 0.65,
        color: Math.random() > 0.5 ? '255, 203, 97' : '34, 211, 238',
      });
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
        const speed = Math.random() * 2.4 + 1.2;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.9,
          color: i % 2 === 0 ? '255, 203, 97' : '34, 211, 238',
        });
      }
      // Gently push nearby constellation nodes away from the ripple
      for (const n of nodes) {
        const dx = n.x - e.clientX;
        const dy = n.y - e.clientY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 190) {
          const force = (1 - dist / 190) * 1.4;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }
      }
    });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Rising vertical light streaks
      for (const s of streaks) {
        s.y -= s.speed;
        if (s.y + s.len < 0) {
          s.y = height + s.len;
          s.x = Math.random() * width;
        }
        const grad = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.len);
        grad.addColorStop(0, `rgba(${s.color}, ${s.alpha})`);
        grad.addColorStop(1, `rgba(${s.color}, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x, s.y + s.len);
        ctx.stroke();
      }

      // Click shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 4.2;
        r.alpha *= 0.94;
        if (r.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${r.color}, ${r.alpha})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Click sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha *= 0.92;
        if (p.alpha < 0.03) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Constellation nodes & connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        // Gentle velocity damping back toward ambient cruise
        const speed = Math.hypot(a.vx, a.vy);
        if (speed > 0.45) {
          a.vx *= 0.985;
          a.vy *= 0.985;
        }

        if (a.x < -20) a.x = width + 20;
        if (a.x > width + 20) a.x = -20;
        if (a.y < -20) a.y = height + 20;
        if (a.y > height + 20) a.y = -20;

        // Soft line to mouse
        const mdx = mouse.x - a.x;
        const mdy = mouse.y - a.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < 175) {
          ctx.strokeStyle = `rgba(${a.color}, ${(1 - mDist / 175) * 0.3})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Links between nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(${a.color}, ${(1 - dist / 140) * 0.15})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = `rgba(${a.color}, 0.78)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }
})();
