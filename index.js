/* ==========================================================================
   CYBERTRUCK STAGE INTERACTION ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // CUSTOM HERO VIDEO BOUNCE LOOP (FORWARD & REVERSE VIA REQUESTANIMATIONFRAME)
  // ==========================================================================
  const heroVideo = document.querySelector('.hero-video');
  let isReversing = false;
  let lastTime = null;

  if (heroVideo) {
    heroVideo.addEventListener('ended', () => {
      isReversing = true;
      lastTime = performance.now(); // Start tracking time exactly when the video ends
      heroVideo.pause(); 
    });

    function smoothReverseLoop(currentTime) {
      if (isReversing) {
        if (!lastTime) lastTime = currentTime;
        // Calculate exact time passed since the last frame (Delta Time)
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;

        // Subtract exact real-world time to keep it at a natural 1x speed
        heroVideo.currentTime -= deltaTime; 

        // Snap back to forward play when it reaches the beginning
        if (heroVideo.currentTime <= 0.05) {
          isReversing = false;
          heroVideo.currentTime = 0;
          heroVideo.play();
        }
      } else {
        lastTime = currentTime;
      }
      requestAnimationFrame(smoothReverseLoop);
    }

    // Initialize the loop
    requestAnimationFrame(smoothReverseLoop);
  }

  // ==========================================================================
  // 1. LENIS SMOOTH SCROLL INTEGRATION
  // ==========================================================================
  let lenis = null;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // heavy-mass deceleration
      lerp: 0.1,
      wheelMultiplier: 1,
      infinite: false,
      gestureOrientation: 'vertical'
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // ==========================================================================
  // 2. CUSTOM MAGNETIC CURSOR
  // ==========================================================================
  const cursor = document.getElementById('cyber-cursor');
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  const lerpFactor = 0.18; // smooth delay
  const magneticRadius = 50;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Animation loop for custom cursor positioning
  function updateCursor() {
    cursorX += (mouseX - cursorX) * lerpFactor;
    cursorY += (mouseY - cursorY) * lerpFactor;

    document.documentElement.style.setProperty('--cursor-x', `${cursorX}px`);
    document.documentElement.style.setProperty('--cursor-y', `${cursorY}px`);

    requestAnimationFrame(updateCursor);
  }
  
  if (!prefersReducedMotion) {
    updateCursor();
  } else {
    cursor.style.display = 'none';
  }

  // Bind hover states for interactive magnetic elements
  const interactiveTargets = document.querySelectorAll(
    '.btn-magnetic, .nav-link-item, .config-toggle-btn, .back-to-top-btn, .burger-menu-btn, .stats-action-btn, .mobile-link-item, .cta-primary, .cta-secondary'
  );

  interactiveTargets.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('expanded');
    });

    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('expanded');
      el.style.transform = ''; // reset translation
    });

    el.addEventListener('mousemove', (e) => {
      if (prefersReducedMotion) return;
      
      const rect = el.getBoundingClientRect();
      const elCenterX = rect.left + rect.width / 2;
      const elCenterY = rect.top + rect.height / 2;

      const dx = mouseX - elCenterX;
      const dy = mouseY - elCenterY;
      const distance = Math.hypot(dx, dy);

      if (distance < magneticRadius) {
        // Subtle center attraction pull
        const pullX = elCenterX + dx * 0.25;
        const pullY = elCenterY + dy * 0.25;
        cursorX += (pullX - cursorX) * 0.15;
        cursorY += (pullY - cursorY) * 0.15;

        // Visual metal physical slide (torque feedback)
        el.style.transform = `translate(${dx * 0.2}px, ${dy * 0.2}px)`;
      } else {
        el.style.transform = '';
      }
    });
  });

  // ==========================================================================
  // 3. LOADING SEQUENCE CONTROLLER
  // ==========================================================================
  const loader = document.getElementById('loader-overlay');
  const terminalSpan = document.querySelector('.terminal-text');
  const fullText = terminalSpan.getAttribute('data-text');
  let charIdx = 0;

  // Typewriter effect
  function typeText() {
    if (charIdx < fullText.length) {
      terminalSpan.textContent += fullText[charIdx++];
      setTimeout(typeText, 55);
    }
  }

  // Trigger typewriter logic
  setTimeout(typeText, 200);

  // Synchronized flash and enter slam transitions
  setTimeout(() => {
    loader.classList.add('flash'); // 100ms flash

    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.transform = 'scale(1.05)';
      loader.style.pointerEvents = 'none';

      // Slam hero items into place
      document.body.classList.add('site-loaded');
      revealHeroContent();
    }, 120);
  }, 2200);

  // ==========================================================================
  // 4. KINETIC TYPOGRAPHY (SPLITTEXT REVEAL)
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal-text');
  
  revealElements.forEach(el => {
    const text = el.textContent.trim();
    el.innerHTML = '';
    
    const words = text.split(' ');
    words.forEach((word, wordIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';

      Array.from(word).forEach(char => {
        const charSpan = document.createElement('span');
        charSpan.className = 'char-span';
        charSpan.textContent = char;
        wordSpan.appendChild(charSpan);
      });

      el.appendChild(wordSpan);
      if (wordIdx < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
      }
    });
  });

  function revealHeroContent() {
    const headline = document.querySelector('.hero-headline');
    const subheadContainer = document.querySelector('.hero-subhead-container');
    const ctaGroup = document.querySelector('.hero-cta-group');
    const firstStatColumn = document.querySelector('.stat-column');

    // 1. Stagger letters
    const chars = headline.querySelectorAll('.char-span');
    chars.forEach((char, idx) => {
      setTimeout(() => {
        char.classList.add('revealed');
      }, idx * 30);
    });

    // 2. Draw vertical connecting line
    setTimeout(() => {
      subheadContainer.classList.add('revealed');
      subheadContainer.style.opacity = '1';
      subheadContainer.style.transform = 'translateY(0)';
      subheadContainer.style.transition = 'opacity 1s var(--easing-machined), transform 1s var(--easing-machined)';
    }, chars.length * 30 + 150);

    // 3. Slide in CTA elements
    setTimeout(() => {
      ctaGroup.style.opacity = '1';
      ctaGroup.style.transform = 'translateY(0)';
      ctaGroup.style.transition = 'opacity 1s var(--easing-machined), transform 1s var(--easing-machined)';
      
      // Let the main window know the entrance animations have completed
      document.body.classList.add('animations-ready');
    }, chars.length * 30 + 350);
  }

  // ==========================================================================
  // 5. PARALLAX TORQUE SYSTEM
  // ==========================================================================
  window.addEventListener('scroll', () => {
    if (prefersReducedMotion) return;
    
    const scrolled = window.scrollY;
    const wireframe = document.querySelector('.hero-wireframe-overlay');
    if (wireframe) {
      const speed = parseFloat(wireframe.getAttribute('data-parallax-speed') || '1.5');
      // Moves faster than normal scroll, creating visual torque
      wireframe.style.transform = `translateY(${scrolled * (speed - 1)}px)`;
    }
  });

  // ==========================================================================
  // 6. SCROLL-TRIGGERED SECTION MORPHS
  // ==========================================================================
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('engaged');
      }
    });
  }, {
    rootMargin: '0px 0px -15% 0px' // triggers at 15% viewport bottom height
  });

  document.querySelectorAll('section').forEach(sec => {
    sectionObserver.observe(sec);
  });

  // ==========================================================================
  // 7. STATISTICS BAR COUNTER ENGINE
  // ==========================================================================
  const statsBar = document.querySelector('.stats-bar-section');
  
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        startStatsAnimation();
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  statsObserver.observe(statsBar);

  function startStatsAnimation() {
    // A. Count up numbers
    const statValues = document.querySelectorAll('.stat-value[data-target]');
    statValues.forEach(valEl => {
      const target = parseFloat(valEl.getAttribute('data-target'));
      const decimals = parseInt(valEl.getAttribute('data-decimals') || '0');
      const duration = 2000;
      const startTime = performance.now();

      function count(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Easing: MACHINED (cubic-bezier(0.16, 1, 0.3, 1))
        const ease = 1 - Math.pow(2, -10 * progress);
        const currentVal = ease * target;

        if (decimals > 0) {
          valEl.textContent = currentVal.toFixed(decimals);
        } else {
          if (target >= 1000) {
            valEl.textContent = Math.floor(currentVal).toLocaleString() + '+';
          } else {
            valEl.textContent = Math.floor(currentVal) + '+';
          }
        }

        if (progress < 1) {
          requestAnimationFrame(count);
        } else {
          // Lock final number
          if (decimals > 0) {
            valEl.textContent = target.toFixed(decimals);
          } else {
            valEl.textContent = target.toLocaleString() + '+';
          }
        }
      }
      requestAnimationFrame(count);
    });

    // B. Monospace typewriter label typing
    const typeLabel = document.querySelector('.terminal-type');
    const text = typeLabel.getAttribute('data-text');
    let idx = 0;
    typeLabel.textContent = '';

    function typeChar() {
      if (idx < text.length) {
        typeLabel.textContent += text[idx++];
        setTimeout(typeChar, 50);
      }
    }
    setTimeout(typeChar, 300);
  }

  // ==========================================================================
  // 8. EXOSKELETON SCROLL-LOCKED STAGE (REMOVED - SIMPLIFIED TO STATIC CSS GRID)
  // ==========================================================================

  // ==========================================================================
  // 9. UTILITY APERTURE MASK CONTROLLER
  // ==========================================================================
  const utilitySec = document.getElementById('utility');
  const maskContainer = document.querySelector('.aperture-mask-container');

  window.addEventListener('scroll', () => {
    const rect = utilitySec.getBoundingClientRect();
    const winHeight = window.innerHeight;

    if (rect.top < winHeight && rect.bottom > 0) {
      const totalDist = rect.height + winHeight;
      const currentLoc = winHeight - rect.top;
      const percent = Math.max(0, Math.min(1, currentLoc / totalDist));

      // Straightens the trapezoid cut from 10% skew back to 0% straight line
      const currentOffset = 10 - percent * 10;
      maskContainer.style.setProperty('--aperture-offset', `${currentOffset}%`);
    }
  });

  // ==========================================================================
  // 10. PERFORMANCE SPEC ROWS STAGGER Revealer
  // ==========================================================================
  const specsSection = document.querySelector('.specs-section');
  const specRows = document.querySelectorAll('.spec-row');

  const specsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        specRows.forEach((row, index) => {
          setTimeout(() => {
            row.classList.add('animate');
          }, index * 80);
        });
        specsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  specsObserver.observe(specsSection);

  // ==========================================================================
  // 11. CONFIGURATOR 3D INTERACTIVE CONTROLLER
  // ==========================================================================
  const configStage = document.querySelector('.config-truck-stage');
  const truckModel = document.querySelector('.config-truck-model-3d');
  
  let targetRotY = 0;
  let targetRotX = 0;
  let currentRotY = 0;
  let currentRotX = 0;
  const rotationLerp = 0.08;

  configStage.addEventListener('mousemove', (e) => {
    const rect = configStage.getBoundingClientRect();
    const stageCenterX = rect.left + rect.width / 2;
    const stageCenterY = rect.top + rect.height / 2;

    const dx = e.clientX - stageCenterX;
    const dy = e.clientY - stageCenterY;

    // Limits Y tilt to +-15 deg, X tilt to +-5 deg
    targetRotY = (dx / (rect.width / 2)) * 15;
    targetRotX = -(dy / (rect.height / 2)) * 5;
  });

  configStage.addEventListener('mouseleave', () => {
    targetRotY = 0;
    targetRotX = 0;
  });

  // Heavy, high-inertia interpolation render loop
  function loopModel3D() {
    if (!prefersReducedMotion) {
      currentRotY += (targetRotY - currentRotY) * rotationLerp;
      currentRotX += (targetRotX - currentRotX) * rotationLerp;
      truckModel.style.transform = `rotateY(${currentRotY}deg) rotateX(${currentRotX}deg)`;
    }
    requestAnimationFrame(loopModel3D);
  }
  loopModel3D();

  // Configurator Specifications configurations
  const specConfig = {
    cyberbeast: { range: 320, towing: 11000, accel: 2.6 },
    awd: { range: 340, towing: 11000, accel: 4.1 },
    rwd: { range: 250, towing: 7500, accel: 6.5 }
  };

  const toggles = document.querySelectorAll('.config-toggle-btn');
  const configSec = document.getElementById('order');
  const confRange = document.getElementById('conf-range');
  const confTowing = document.getElementById('conf-towing');
  const confAccel = document.getElementById('conf-acceleration');

  // Slot machine rolling number mechanism
  function rollSpecs(element, finalValue, isDecimal = false, suffix = '') {
    const startingValue = parseFloat(element.textContent.replace(/[^\d.]/g, '')) || 0;
    const duration = 850;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing: MACHINED (heavy deceleration)
      const ease = 1 - Math.pow(2, -8 * progress);
      const val = startingValue + (finalValue - startingValue) * ease;

      if (isDecimal) {
        element.textContent = val.toFixed(1) + suffix;
      } else {
        element.textContent = Math.floor(val).toLocaleString() + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        // Locked final value
        if (isDecimal) {
          element.textContent = finalValue.toFixed(1) + suffix;
        } else {
          element.textContent = finalValue.toLocaleString() + suffix;
        }
      }
    }
    requestAnimationFrame(update);
  }

  toggles.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;

      toggles.forEach(t => t.classList.remove('active'));
      btn.classList.add('active');

      const configType = btn.getAttribute('data-config');
      const specs = specConfig[configType];

      // A. Glitch White Flash (50ms)
      configSec.classList.add('glitch-flash');
      setTimeout(() => {
        configSec.classList.remove('glitch-flash');
      }, 100);

      // B. Roll specs slots
      rollSpecs(confRange, specs.range, false, '+');
      rollSpecs(confTowing, specs.towing, false, '+');
      rollSpecs(confAccel, specs.accel, true, '');
    });
  });

  // ==========================================================================
  // 12. NAVIGATION SCROLL CLASS & BACK TO TOP ACTIONS
  // ==========================================================================
  const navbar = document.querySelector('.nav-bar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Back to top TORQUE easing scroll
  const backToTopBtn = document.getElementById('back-to-top');
  backToTopBtn.addEventListener('click', () => {
    if (lenis) {
      // Fast start, slow end scroll
      lenis.scrollTo(0, {
        duration: 1.0,
        easing: (t) => t * t * t // cubic ease-in (TORQUE acceleration)
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  });

  // Mobile Menu Burger toggler
  const burgerBtn = document.querySelector('.burger-menu-btn');
  const mobileOverlay = document.getElementById('mobile-menu-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-link-item');

  burgerBtn.addEventListener('click', () => {
    const isOpen = mobileOverlay.classList.toggle('open');
    burgerBtn.classList.toggle('active'); // CSS rotate styling

    if (isOpen) {
      // 3D rotation staggers
      mobileLinks.forEach((link, idx) => {
        link.style.transitionDelay = `${idx * 0.08}s`;
        link.style.transform = 'rotateX(0deg)';
        link.style.opacity = '1';
      });
    } else {
      mobileLinks.forEach((link) => {
        link.style.transitionDelay = '0s';
        link.style.transform = 'rotateX(-90deg)';
        link.style.opacity = '0';
      });
    }
  });

  // Click closures
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileOverlay.classList.remove('open');
      burgerBtn.classList.remove('active');
      mobileLinks.forEach(l => {
        l.style.transform = 'rotateX(-90deg)';
        l.style.opacity = '0';
      });
    });
  });

  // Log order button submit behavior
  const orderBtn = document.getElementById('order-submit-btn');
  orderBtn.addEventListener('click', () => {
    alert("SYSTEM COMPILING ORDER PARAMETERS. CONFIGURATION LOCK SECURED.");
  });

});
