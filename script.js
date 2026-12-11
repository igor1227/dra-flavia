/**
 * Dra. Flávia Rossi — Interações da Landing Page
 * Menu responsivo de tópicos, lightbox da galeria e animações sutis de rolagem.
 */

(() => {
  'use strict';

  /* ========================================================================
     1. Menu responsivo de tópicos no topo
     ======================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (navToggle && mobileNav) {
    const closeMobileNav = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMobileNav();
        navToggle.focus();
      }
    });
  }

  /* ========================================================================
     2. Estrutura extensível da galeria + Lightbox acessível
     ======================================================================== */
  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const btnClose = document.getElementById('lightbox-close');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');

  /**
   * Lista opcional de imagens extras para expansão futura sem editar o HTML.
   * Exemplo: { src: 'https://...', alt: 'Descrição da imagem' }
   */
  const EXTRA_GALLERY_IMAGES = [];

  if (galleryGrid && EXTRA_GALLERY_IMAGES.length > 0) {
    EXTRA_GALLERY_IMAGES.forEach((item, offset) => {
      const existingCount = galleryGrid.querySelectorAll('[data-gallery-item]').length;
      const figure = document.createElement('figure');
      figure.className = 'gallery-item reveal is-visible';
      figure.setAttribute('data-gallery-item', '');

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'gallery-item__trigger';
      trigger.setAttribute(
        'aria-label',
        `Ampliar registro ${existingCount + offset + 1} da galeria`
      );

      const img = document.createElement('img');
      img.src = item.src;
      img.alt =
        item.alt ||
        `Registro fotográfico apresentado na galeria da Dra. Flávia Rossi (imagem ${
          existingCount + offset + 1
        })`;
      img.className = 'gallery-item__img';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';

      const zoom = document.createElement('span');
      zoom.className = 'gallery-item__zoom';
      zoom.setAttribute('aria-hidden', 'true');
      zoom.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>';

      trigger.appendChild(img);
      trigger.appendChild(zoom);
      figure.appendChild(trigger);
      galleryGrid.appendChild(figure);
    });
  }

  const galleryTriggers = Array.from(
    document.querySelectorAll('[data-gallery-item] .gallery-item__trigger')
  );

  const galleryItems = galleryTriggers
    .map((trigger) => {
      const img = trigger.querySelector('img');
      return img
        ? {
            trigger,
            src: img.getAttribute('src') || '',
            alt: img.getAttribute('alt') || '',
          }
        : null;
    })
    .filter(Boolean);

  let activeIndex = 0;
  let lastFocusedElement = null;
  let touchStartX = 0;

  function renderLightboxImage(index) {
    if (!galleryItems.length || !lightboxImg || !lightboxCounter) return;
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const current = galleryItems[activeIndex];
    lightboxImg.src = current.src;
    lightboxImg.alt = current.alt;
    lightboxCounter.textContent = `${activeIndex + 1} / ${galleryItems.length}`;
  }

  function openLightbox(index) {
    if (!lightbox || !galleryItems.length) return;
    lastFocusedElement = document.activeElement;
    renderLightboxImage(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (btnClose) {
      btnClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) {
      lightboxImg.src = '';
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  galleryItems.forEach((item, index) => {
    item.trigger.addEventListener('click', () => openLightbox(index));
  });

  if (btnClose) {
    btnClose.addEventListener('click', closeLightbox);
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', () => renderLightboxImage(activeIndex - 1));
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => renderLightboxImage(activeIndex + 1));
  }

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.hasAttribute('data-lightbox-close') || target === lightbox)
      ) {
        closeLightbox();
      }
    });

    lightbox.addEventListener(
      'touchstart',
      (event) => {
        if (event.touches.length === 1) {
          touchStartX = event.touches[0].clientX;
        }
      },
      { passive: true }
    );

    lightbox.addEventListener(
      'touchend',
      (event) => {
        if (event.changedTouches.length !== 1) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 48) {
          if (deltaX > 0) {
            renderLightboxImage(activeIndex - 1);
          } else {
            renderLightboxImage(activeIndex + 1);
          }
        }
      },
      { passive: true }
    );
  }

  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderLightboxImage(activeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderLightboxImage(activeIndex + 1);
    }
  });

  /* ========================================================================
     3. Animações suaves durante a rolagem (respeitando prefers-reduced-motion)
     ======================================================================== */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealAll() {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));

    window.setTimeout(() => {
      revealElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add('is-visible');
        }
      });
    }, 500);
  }
})();
