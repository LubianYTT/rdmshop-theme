(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  function hexToRgb(hex) {
    const clean = String(hex || '').trim().replace('#', '');
    if (clean.length === 3) {
      return {
        r: parseInt(clean[0] + clean[0], 16) || 118,
        g: parseInt(clean[1] + clean[1], 16) || 255,
        b: parseInt(clean[2] + clean[2], 16) || 3,
      };
    }
    if (clean.length >= 6) {
      return {
        r: parseInt(clean.slice(0, 2), 16) || 118,
        g: parseInt(clean.slice(2, 4), 16) || 255,
        b: parseInt(clean.slice(4, 6), 16) || 3,
      };
    }
    return { r: 118, g: 255, b: 3 };
  }

  /* ========================================================================
   * 1. Ambient Bioluminescent Lime Particle Field
   * ====================================================================== */
  function initAmbientCanvas() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas || canvas.dataset.enabled === 'false' || prefersReducedMotion) {
      if (canvas) canvas.style.display = 'none';
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--color-price') || '#76ff03';
    const { r, g, b } = hexToRgb(accentHex);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;

    function createParticles() {
      const count = width < 768 ? 18 : 34;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.2 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.15 - Math.random() * 0.35,
        alpha: 0.16 + Math.random() * 0.42,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.015 + Math.random() * 0.02,
      }));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += p.pulseSpeed;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const a = Math.max(0.06, p.alpha + Math.sin(p.pulse) * 0.12);
        const glowRadius = p.radius * 5;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    rafId = window.requestAnimationFrame(tick);
  }

  /* ========================================================================
   * 2. Sticky Header Scroll & Mobile Drawer
   * ====================================================================== */
  function initNavigation() {
    const header = document.getElementById('site-header');
    if (header) {
      const updateHeader = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      };
      window.addEventListener('scroll', updateHeader, { passive: true });
      updateHeader();
    }

    const toggleBtn = document.querySelector('[data-mobile-nav-toggle]');
    const mobilePanel = document.getElementById('mobile-nav-panel');
    if (toggleBtn && mobilePanel) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = !mobilePanel.hidden;
        mobilePanel.hidden = isOpen;
        toggleBtn.setAttribute('aria-expanded', String(!isOpen));
      });

      mobilePanel.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobilePanel.hidden = true;
          toggleBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  /* ========================================================================
   * 3. Spotlight Sheen & Restrained 3D Tilt
   * ====================================================================== */
  function initSpotlightsAndTilt() {
    if (!hasFinePointer) return;

    document.querySelectorAll('.spotlight-surface').forEach((surface) => {
      surface.addEventListener('mousemove', (e) => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        surface.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    if (prefersReducedMotion) return;

    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      let frameId = null;
      card.addEventListener('mousemove', (e) => {
        if (frameId) return;
        frameId = window.requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const dx = (e.clientX - rect.left) / rect.width - 0.5;
          const dy = (e.clientY - rect.top) / rect.height - 0.5;
          const rx = (-dy * 5).toFixed(2);
          const ry = (dx * 5).toFixed(2);
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
          frameId = null;
        });
      });

      card.addEventListener('mouseleave', () => {
        if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = null;
        }
        card.style.transform = '';
      });
    });
  }

  /* ========================================================================
   * 4. Hero Subhead Typewriter (Single-Pass Crisp Reveal)
   * ====================================================================== */
  function initTypewriter() {
    if (prefersReducedMotion) return;
    const container = document.querySelector('[data-typewriter-text]');
    if (!container) return;

    const fullText = container.dataset.typewriterText || '';
    const output = container.querySelector('[data-typewriter-output]');
    if (!output || fullText.length === 0) return;

    output.textContent = '';
    let idx = 0;
    const stepMs = fullText.length > 90 ? 14 : 22;

    const timer = window.setInterval(() => {
      idx += 1;
      output.textContent = fullText.slice(0, idx);
      if (idx >= fullText.length) {
        window.clearInterval(timer);
      }
    }, stepMs);
  }

  /* ========================================================================
   * 5. Catalog Filtering (Category Pills + Inline Search + Native Dropdown)
   * ====================================================================== */
  function initCatalogFiltering() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const productItems = Array.from(grid.querySelectorAll('li[data-category-product]'));
    const categoryPills = Array.from(document.querySelectorAll('[data-category-pill]'));
    const heroSearch = document.getElementById('hero-product-search');
    const inlineSearch = document.getElementById('catalog-inline-search');
    const countBadge = document.getElementById('catalog-count-badge');
    const emptyState = document.getElementById('category-empty');
    const emptyLabel = document.getElementById('empty-filter-label');
    const resetBtn = document.getElementById('reset-catalog-filters');
    const dropdownSelect = document.querySelector('nz-categories-dropdown select');

    const urlParams = new URLSearchParams(window.location.search);
    let activeCategory = urlParams.get('category') || '';
    let searchQuery = (urlParams.get('q') || '').trim();

    if (heroSearch && searchQuery) heroSearch.value = searchQuery;
    if (inlineSearch && searchQuery) inlineSearch.value = searchQuery;

    function getActiveCategoryProductSet() {
      if (!activeCategory) return null;
      const pill = categoryPills.find((p) => p.dataset.categoryPill === activeCategory);
      if (!pill || !pill.dataset.categoryIds) return new Set();
      return new Set(pill.dataset.categoryIds.split(',').filter(Boolean));
    }

    function applyFilters(syncUrl = true) {
      const allowedIds = getActiveCategoryProductSet();
      const q = searchQuery.toLowerCase();
      let visibleCount = 0;

      for (const li of productItems) {
        const pid = li.dataset.categoryProduct;
        const card = li.querySelector('[data-product-card]');
        const name = (card?.dataset.productName || '').toLowerCase();
        const desc = (card?.dataset.productDesc || '').toLowerCase();

        const matchesCategory = allowedIds === null || allowedIds.has(pid);
        const matchesSearch = !q || name.includes(q) || desc.includes(q);
        const visible = matchesCategory && matchesSearch;

        li.hidden = !visible;
        if (visible) visibleCount += 1;
      }

      if (countBadge) {
        countBadge.textContent = String(visibleCount);
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }

      if (emptyLabel) {
        if (searchQuery && activeCategory) {
          emptyLabel.textContent = `"${searchQuery}" in ${activeCategory}`;
        } else if (searchQuery) {
          emptyLabel.textContent = `"${searchQuery}"`;
        } else if (activeCategory) {
          const activePill = categoryPills.find((p) => p.dataset.categoryPill === activeCategory);
          emptyLabel.textContent = activePill ? activePill.textContent.trim() : activeCategory;
        } else {
          emptyLabel.textContent = 'your filter';
        }
      }

      categoryPills.forEach((pill) => {
        pill.dataset.active = pill.dataset.categoryPill === activeCategory ? 'true' : 'false';
      });

      if (dropdownSelect && dropdownSelect.value !== activeCategory) {
        const hasOption = Array.from(dropdownSelect.options).some((o) => o.value === activeCategory);
        if (hasOption) dropdownSelect.value = activeCategory;
      }

      if (syncUrl) {
        const nextUrl = new URL(window.location.href);
        if (activeCategory) nextUrl.searchParams.set('category', activeCategory);
        else nextUrl.searchParams.delete('category');

        if (searchQuery) nextUrl.searchParams.set('q', searchQuery);
        else nextUrl.searchParams.delete('q');

        window.history.replaceState({}, '', `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
      }
    }

    categoryPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeCategory = pill.dataset.categoryPill || '';
        applyFilters(true);
      });
    });

    if (dropdownSelect) {
      dropdownSelect.addEventListener('change', (e) => {
        e.stopPropagation();
        activeCategory = dropdownSelect.value || '';
        applyFilters(true);
      });
    }

    function onSearchInput(source, other) {
      searchQuery = source.value.trim();
      if (other && other.value !== source.value) {
        other.value = source.value;
      }
      applyFilters(true);
    }

    if (heroSearch) {
      heroSearch.addEventListener('input', () => onSearchInput(heroSearch, inlineSearch));
      heroSearch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const section = document.getElementById('products');
          if (section) section.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    if (inlineSearch) {
      inlineSearch.addEventListener('input', () => onSearchInput(inlineSearch, heroSearch));
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = '';
        searchQuery = '';
        if (heroSearch) heroSearch.value = '';
        if (inlineSearch) inlineSearch.value = '';
        applyFilters(true);
      });
    }

    if (searchQuery || activeCategory) {
      applyFilters(false);
      if (searchQuery) {
        const section = document.getElementById('products');
        if (section) {
          window.setTimeout(() => section.scrollIntoView({ behavior: 'smooth' }), 150);
        }
      }
    }
  }

  /* ========================================================================
   * 6. Global Search Modal (Ctrl+K / Cmd+K / '/')
   * ====================================================================== */
  function initSearchModal() {
    const modal = document.getElementById('search-modal');
    const dialog = document.getElementById('search-modal-dialog');
    const input = document.getElementById('search-modal-input');
    const empty = document.getElementById('search-modal-empty');
    if (!modal || !input) return;

    const items = Array.from(modal.querySelectorAll('[data-search-item]'));

    function openModal() {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => input.focus(), 20);
      filterModal();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
    }

    function filterModal() {
      if (items.length === 0) return;
      const q = input.value.trim().toLowerCase();
      let shown = 0;

      for (const item of items) {
        const title = item.dataset.searchTitle || '';
        const match = !q || title.includes(q);
        item.hidden = !match;
        if (match) shown += 1;
      }

      if (empty) empty.hidden = shown > 0;
    }

    document.querySelectorAll('[data-search-open]').forEach((btn) => {
      btn.addEventListener('click', openModal);
    });
    document.querySelectorAll('[data-search-close]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', (e) => {
      if (dialog && !dialog.contains(e.target)) {
        closeModal();
      }
    });

    input.addEventListener('input', filterModal);

    document.addEventListener('keydown', (e) => {
      const target = e.target;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.hidden) openModal();
        else closeModal();
        return;
      }

      if (!isTyping && e.key === '/' && modal.hidden) {
        e.preventDefault();
        openModal();
        return;
      }

      if (e.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region || !message) return;

    const toast = document.createElement('div');
    toast.className = 'rdm-toast pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-price/45 bg-panel/95 px-4 py-3 text-xs font-semibold text-white shadow-[0_14px_38px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl';
    toast.innerHTML = '<span class="beacon-dot shrink-0"></span>';

    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    region.appendChild(toast);
    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      window.setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  function initScrollReveal() {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'));
    if (nodes.length === 0 || prefersReducedMotion || !('IntersectionObserver' in window)) return;

    nodes.forEach((n) => n.classList.add('reveal-pending'));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('reveal-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    nodes.forEach((n) => io.observe(n));
  }

  /* ========================================================================
   * 7. Promo Code Copy, FAQ Accordion, Promo Popup, Scroll-to-Top
   * ====================================================================== */
  function initInteractions() {
    document.querySelectorAll('[data-copy-code]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = btn.dataset.copyCode;
        const label = btn.querySelector('[data-copy-label]');
        if (!code) return;

        try {
          await navigator.clipboard.writeText(code);
        } catch {
          const ta = document.createElement('textarea');
          ta.value = code;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }

        showToast(`Copied promo code "${code}" to clipboard`);
        if (label) {
          const orig = label.textContent;
          label.textContent = 'Copied!';
          window.setTimeout(() => {
            label.textContent = orig;
          }, 1800);
        }
      });
    });

    document.querySelectorAll('[data-faq-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.faq-item');
        if (!item) return;
        const nextOpen = item.dataset.open !== 'true';
        item.dataset.open = nextOpen ? 'true' : 'false';
        trigger.setAttribute('aria-expanded', String(nextOpen));
      });
    });

    const popup = document.getElementById('promo-popup');
    if (popup) {
      const storageKey = 'nz_promo_popup_dismissed';
      const closePopup = () => {
        popup.hidden = true;
        try {
          sessionStorage.setItem(storageKey, '1');
        } catch {}
      };

      let dismissed = false;
      try {
        dismissed = sessionStorage.getItem(storageKey) === '1';
      } catch {}

      if (!dismissed) {
        window.setTimeout(() => {
          popup.hidden = false;
        }, 1200);
      }

      popup.querySelectorAll('[data-popup-close]').forEach((el) => {
        el.addEventListener('click', closePopup);
      });

      popup.addEventListener('click', (e) => {
        if (e.target === popup) closePopup();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !popup.hidden) closePopup();
      });
    }

    const scrollBtn = document.getElementById('scroll-to-top-btn');
    if (scrollBtn) {
      const toggleScrollBtn = () => {
        scrollBtn.classList.toggle('is-visible', window.scrollY > 360);
      };
      window.addEventListener('scroll', toggleScrollBtn, { passive: true });
      toggleScrollBtn();

      scrollBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* ========================================================================
   * 8. Product Page Quantity Stepper & Multi-Quantity Cart / Buy-Now Bridge
   * ====================================================================== */
  function initProductQuantity() {
    const actionsRoot = document.querySelector('[data-product-actions]');
    if (!actionsRoot) return;

    const qtyInput = document.getElementById('product-qty-input');
    const decBtn = document.getElementById('qty-decrease');
    const incBtn = document.getElementById('qty-increase');
    const subtotalEl = document.getElementById('product-subtotal-display');
    const addToCartBtn = actionsRoot.querySelector('[data-add-to-cart]');
    const buyNowBtn = actionsRoot.querySelector('[data-buy-now]');

    if (!qtyInput) return;

    const currency = actionsRoot.dataset.currency || 'USD';
    const productName = actionsRoot.dataset.productName || '';
    const imageUrl = actionsRoot.dataset.imageUrl || '';

    function getCurrencyDecimals(iso) {
      try {
        const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency: iso });
        return fmt.resolvedOptions().maximumFractionDigits ?? 2;
      } catch {
        return 2;
      }
    }

    const decimals = getCurrencyDecimals(currency);
    const divisor = Math.pow(10, decimals);

    function formatMoney(minorUnits) {
      const amount = Number(minorUnits) / divisor;
      try {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency,
        }).format(amount);
      } catch {
        return `${amount.toFixed(decimals)} ${currency}`;
      }
    }

    function getActiveVariantEl() {
      const checked = actionsRoot.querySelector('input[type="radio"]:checked');
      if (checked) return checked.closest('[data-variant-id]');
      return actionsRoot.querySelector('[data-variant-id]');
    }

    function getQty() {
      const raw = parseInt(qtyInput.value, 10);
      if (Number.isNaN(raw) || raw < 1) return 1;
      if (raw > 10000) return 10000;
      return raw;
    }

    function syncDisplay() {
      const qty = getQty();
      if (String(qty) !== qtyInput.value) qtyInput.value = String(qty);
      if (decBtn) decBtn.disabled = qty <= 1;

      const variantEl = getActiveVariantEl();
      if (variantEl && subtotalEl) {
        const unitMinor = Number(variantEl.dataset.priceMinorUnits || 0);
        if (!Number.isNaN(unitMinor) && unitMinor > 0) {
          subtotalEl.textContent = formatMoney(unitMinor * qty);
        } else if (variantEl.dataset.variantPrice) {
          subtotalEl.textContent = variantEl.dataset.variantPrice;
        }
      }
    }

    if (decBtn) {
      decBtn.addEventListener('click', () => {
        qtyInput.value = String(Math.max(1, getQty() - 1));
        syncDisplay();
      });
    }

    if (incBtn) {
      incBtn.addEventListener('click', () => {
        qtyInput.value = String(Math.min(10000, getQty() + 1));
        syncDisplay();
      });
    }

    qtyInput.addEventListener('input', syncDisplay);
    qtyInput.addEventListener('blur', syncDisplay);

    actionsRoot.addEventListener('change', () => {
      window.setTimeout(syncDisplay, 10);
    });

    if (addToCartBtn) {
      addToCartBtn.addEventListener(
        'click',
        (e) => {
          const qty = getQty();
          if (qty <= 1 || addToCartBtn.disabled) return;

          const variantEl = getActiveVariantEl();
          if (!variantEl) return;
          if (variantEl.dataset.availability === 'sold_out') return;

          e.preventDefault();
          e.stopImmediatePropagation();

          window.dispatchEvent(
            new CustomEvent('nz:cart-add', {
              detail: {
                variantId: variantEl.dataset.variantId,
                productName,
                variantName: variantEl.dataset.variantName || '',
                pricePerUnit: {
                  amountMinorUnits: String(variantEl.dataset.priceMinorUnits || '0'),
                  currency,
                },
                imageUrl,
                quantity: qty,
              },
            })
          );
        },
        { capture: true }
      );
    }

    if (buyNowBtn) {
      buyNowBtn.addEventListener(
        'click',
        (e) => {
          const qty = getQty();
          if (qty <= 1 || buyNowBtn.disabled) return;

          const variantEl = getActiveVariantEl();
          if (!variantEl || !variantEl.dataset.variantId) return;
          if (variantEl.dataset.availability === 'sold_out') return;

          e.preventDefault();
          e.stopImmediatePropagation();

          const targetUrl = `/checkout?variant=${encodeURIComponent(variantEl.dataset.variantId)}&quantity=${qty}`;
          window.location.assign(targetUrl);
        },
        { capture: true }
      );
    }

    syncDisplay();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initAmbientCanvas();
    initNavigation();
    initScrollReveal();
    initSpotlightsAndTilt();
    initTypewriter();
    initCatalogFiltering();
    initSearchModal();
    initInteractions();
    initProductQuantity();
  });
})();
