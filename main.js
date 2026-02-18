document.addEventListener('DOMContentLoaded', () => {


  const navbar = document.getElementById('navbar');

  const handleNavbarScroll = () => {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll(); 

  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile menu 
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  // IClose mobile menu on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', false);
    }
  });


  /* ------------------------------------------------
      SMOOTH SCROLL FOR NAV LINKS
     Offsets scroll position to account for fixed
     navbar height (72px)
  ------------------------------------------------ */
  const NAV_HEIGHT = 72;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });



  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a');

  const highlightNav = () => {
    let current = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop - NAV_HEIGHT - 40;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', highlightNav, { passive: true });


  /* ------------------------------------------------
      SCROLL REVEAL ANIMATIONS
     Uses IntersectionObserver to add .visible class
     to elements with .reveal when they enter viewport
  ------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target); // Animate once only
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback for old browsers — just show everything
    revealElements.forEach(el => el.classList.add('visible'));
  }


  /* ------------------------------------------------
     COUNTER ANIMATIONS
     Animates [data-count] numbers in hero stats
     from 0 up to their target value
  ------------------------------------------------ */
  const counters = document.querySelectorAll('[data-count]');
  let countersStarted = false;

  const animateCounter = (el) => {
    const target   = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1800; // ms
    const start    = performance.now();

    const step = (timestamp) => {
      const elapsed  = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };

    requestAnimationFrame(step);
  };

  // Trigger counters when hero stats come into view
  const heroStats = document.querySelector('.hero-stats');

  if (heroStats && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !countersStarted) {
          countersStarted = true;
          counters.forEach(counter => animateCounter(counter));
          counterObserver.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    counterObserver.observe(heroStats);
  } else {
    // Fallback — just show the final numbers immediately
    counters.forEach(el => {
      el.textContent = el.getAttribute('data-count');
    });
  }


  /* ------------------------------------------------
     QUOTE FORM SUBMISSION HANDLER
  ------------------------------------------------ */
  const quoteForm    = document.getElementById('quoteForm');
  const formSuccess  = document.getElementById('formSuccess');

  if (quoteForm) {
    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Clear previous errors
      quoteForm.querySelectorAll('.field-error').forEach(el => el.remove());
      quoteForm.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

      // Validate fields
      const name    = quoteForm.querySelector('#name');
      const phone   = quoteForm.querySelector('#phone');
      const service = quoteForm.querySelector('#service');
      let isValid   = true;

      const showError = (field, message) => {
        field.classList.add('error');
        const err = document.createElement('span');
        err.className   = 'field-error';
        err.textContent = message;
        field.parentNode.appendChild(err);
        isValid = false;
      };

      if (!name.value.trim()) {
        showError(name, 'Please enter your name.');
      }

      if (!phone.value.trim()) {
        showError(phone, 'Please enter your phone number.');
      } else if (!/^\+?[\d\s\-().]{7,}$/.test(phone.value.trim())) {
        showError(phone, 'Please enter a valid phone number.');
      }

      if (!service.value) {
        showError(service, 'Please select a service.');
      }

      if (!isValid) return;

      // Show loading state on submit button
      const submitBtn = quoteForm.querySelector('.btn-submit');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled    = true;

      // --- Replace this with your real form API call ---
      await new Promise(resolve => setTimeout(resolve, 1200));
      // -------------------------------------------------

      // Show success state
      quoteForm.style.display   = 'none';
      formSuccess.style.display = 'block';

      // Reset form in background for reuse
      quoteForm.reset();
      submitBtn.textContent = originalText;
      submitBtn.disabled    = false;
    });
  }


  /* ------------------------------------------------
     FLOATING CALL BUTTON — SHOW/HIDE
  ------------------------------------------------ */
  const floatingBtn   = document.querySelector('.floating-call-btn');
  const contactSection = document.getElementById('contact');

  if (floatingBtn && contactSection && 'IntersectionObserver' in window) {
    const floatObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          floatingBtn.style.opacity   = entry.isIntersecting ? '0' : '1';
          floatingBtn.style.pointerEvents = entry.isIntersecting ? 'none' : 'auto';
        });
      },
      { threshold: 0.3 }
    );

    floatObserver.observe(contactSection);
  }


  /* ------------------------------------------------
     SERVICE CARD ENTRANCE STAGGER
  ------------------------------------------------ */
  const serviceCards = document.querySelectorAll('.service-card');

  serviceCards.forEach((card, index) => {
    card.classList.add('reveal');
    card.classList.add(`reveal-delay-${(index % 3) + 1}`);
  });

  // Also stagger review cards
  document.querySelectorAll('.review-card').forEach((card, index) => {
    card.classList.add('reveal');
    card.classList.add(`reveal-delay-${index + 1}`);
  });

  // And pricing cards
  document.querySelectorAll('.pricing-card').forEach((card, index) => {
    card.classList.add('reveal');
    card.classList.add(`reveal-delay-${index + 1}`);
  });

  // Re-observe newly added reveal elements
  if ('IntersectionObserver' in window) {
    const newRevealEls = document.querySelectorAll('.reveal:not(.visible)');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    newRevealEls.forEach(el => observer.observe(el));
  }


}); // End DOMContentLoaded


/* ------------------------------------------------
   FORM ERROR STYLES (injected into <head>)
------------------------------------------------ */
(function injectFormErrorStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .form-group input.error,
    .form-group select.error,
    .form-group textarea.error {
      border-color: #EF4444;
      background: #FEF2F2;
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.12);
    }
    .field-error {
      font-size: 0.73rem;
      color: #EF4444;
      font-weight: 500;
      margin-top: 2px;
    }
    .nav-links a.active {
      color: #F5A623;
    }
    .nav-links a.active::after {
      width: 100%;
    }
  `;
  document.head.appendChild(style);
})();