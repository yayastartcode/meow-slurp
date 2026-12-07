document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const menuOpenIcon = document.getElementById('menu-icon-open');
  const menuCloseIcon = document.getElementById('menu-icon-close');

  // 1. Scroll-aware navigation state
  const updateHeaderState = () => {
    if (!header) return;
    if (window.scrollY > 48) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 2. Accessible mobile drawer toggle
  const setDrawerOpen = (isOpen) => {
    if (!menuBtn || !mobileDrawer) return;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.hidden = !isOpen;
    if (menuOpenIcon && menuCloseIcon) {
      menuOpenIcon.classList.toggle('hidden', isOpen);
      menuCloseIcon.classList.toggle('hidden', !isOpen);
    }
  };

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const currentlyOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 3. Product category + life-stage filter in #produk
  const productFilterTabs = Array.from(document.querySelectorAll('[data-product-filter]'));
  const stageFilterSelect = document.getElementById('stage-filter');
  const productCards = Array.from(document.querySelectorAll('.product-card'));
  const productEmpty = document.getElementById('product-empty');
  const resetProductFiltersBtn = document.getElementById('reset-product-filters');

  let activeCategory = 'semua';

  const renderProductGrid = () => {
    const selectedStage = stageFilterSelect ? stageFilterSelect.value : 'semua';
    let visibleCount = 0;

    productCards.forEach((card) => {
      const cat = card.getAttribute('data-category');
      const stage = card.getAttribute('data-stage');
      const matchesCat = activeCategory === 'semua' || cat === activeCategory;
      const matchesStage = selectedStage === 'semua' || stage === selectedStage;
      const show = matchesCat && matchesStage;

      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (productEmpty) {
      productEmpty.hidden = visibleCount > 0;
    }
  };

  const setActiveCategory = (categoryKey) => {
    activeCategory = categoryKey;
    productFilterTabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-product-filter') === categoryKey;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });
    renderProductGrid();
  };

  if (productFilterTabs.length > 0) {
    productFilterTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        setActiveCategory(tab.getAttribute('data-product-filter'));
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % productFilterTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + productFilterTabs.length) % productFilterTabs.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = productFilterTabs[nextIndex];
          setActiveCategory(nextTab.getAttribute('data-product-filter'));
          nextTab.focus();
        }
      });
    });
  }

  if (stageFilterSelect) {
    stageFilterSelect.addEventListener('change', renderProductGrid);
  }

  if (resetProductFiltersBtn) {
    resetProductFiltersBtn.addEventListener('click', () => {
      if (stageFilterSelect) stageFilterSelect.value = 'semua';
      setActiveCategory('semua');
    });
  }

  // 4. Life-stage nutrition segmented tablist in #nutrisi
  const stageTabs = Array.from(document.querySelectorAll('[data-stage-tab]'));
  const stagePanels = Array.from(document.querySelectorAll('[data-stage-panel]'));

  const activateStageTab = (targetKey) => {
    stageTabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-stage-tab') === targetKey;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    stagePanels.forEach((panel) => {
      const isMatch = panel.getAttribute('data-stage-panel') === targetKey;
      panel.hidden = !isMatch;
    });
  };

  if (stageTabs.length > 0) {
    stageTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateStageTab(tab.getAttribute('data-stage-tab'));
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % stageTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + stageTabs.length) % stageTabs.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = stageTabs[nextIndex];
          activateStageTab(nextTab.getAttribute('data-stage-tab'));
          nextTab.focus();
        }
      });
    });
  }

  // 5. Daily Feeding Guide Calculator
  const calcWeight = document.getElementById('calc-weight');
  const calcLifestyle = document.getElementById('calc-lifestyle');
  const calcDryEl = document.getElementById('calc-dry');
  const calcWetEl = document.getElementById('calc-wet');
  const calcTreatEl = document.getElementById('calc-treat');

  const feedingMatrix = {
    ringan: {
      indoor: { dry: '35 g', wet: '1 pouch', treat: '1 stik' },
      aktif: { dry: '45 g', wet: '1 pouch', treat: '1 stik' }
    },
    sedang: {
      indoor: { dry: '50 g', wet: '1 pouch', treat: '1 sampai 2 stik' },
      aktif: { dry: '65 g', wet: '1,5 pouch', treat: '2 stik' }
    },
    besar: {
      indoor: { dry: '70 g', wet: '1,5 pouch', treat: '2 stik' },
      aktif: { dry: '85 g', wet: '2 pouch', treat: '2 stik' }
    }
  };

  const updateFeedingGuide = () => {
    if (!calcWeight || !calcLifestyle || !calcDryEl || !calcWetEl || !calcTreatEl) return;
    const w = calcWeight.value;
    const l = calcLifestyle.value;
    const data = feedingMatrix[w] && feedingMatrix[w][l];
    if (!data) return;

    calcDryEl.textContent = data.dry;
    calcWetEl.textContent = data.wet;
    calcTreatEl.textContent = data.treat;
  };

  if (calcWeight && calcLifestyle) {
    calcWeight.addEventListener('change', updateFeedingGuide);
    calcLifestyle.addEventListener('change', updateFeedingGuide);
    updateFeedingGuide();
  }

  // 6. Smooth topic prefill into #kontak form
  const topicSelect = document.getElementById('topic');
  const nameInput = document.getElementById('full-name');

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-prefill-topic]');
    if (!trigger || !topicSelect) return;

    const desiredTopic = trigger.getAttribute('data-prefill-topic');
    if (desiredTopic) {
      const hasOption = Array.from(topicSelect.options).some((opt) => opt.value === desiredTopic);
      if (hasOption) {
        topicSelect.value = desiredTopic;
      }
    }

    if (trigger.getAttribute('href') === '#kontak') {
      const targetSection = document.getElementById('kontak');
      if (targetSection) {
        event.preventDefault();
        targetSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          if (nameInput) nameInput.focus({ preventScroll: true });
        }, 420);
      }
    }
  });

  // 7. Contact & Partnership Form validation
  const inquiryForm = document.getElementById('inquiry-form');
  const formFeedback = document.getElementById('form-feedback');
  const formError = document.getElementById('form-error');
  const waLink = document.getElementById('feedback-wa-link');
  const mailLink = document.getElementById('feedback-mail-link');

  if (inquiryForm && formFeedback && formError) {
    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const fullName = document.getElementById('full-name').value.trim();
      const company = document.getElementById('company-name').value.trim();
      const contact = document.getElementById('contact-info').value.trim();
      const topic = document.getElementById('topic').value.trim();
      const message = document.getElementById('message').value.trim();

      if (!fullName || !company || !contact || !message) {
        formError.textContent = 'Mohon lengkapi nama lengkap, toko atau nama pribadi, kontak aktif, dan pesan Anda.';
        formError.hidden = false;
        formFeedback.hidden = true;
        return;
      }

      formError.hidden = true;

      const summaryText = [
        'Halo Tim Meow Slurp (PT Mitra Daun Sentosa),',
        `Nama: ${fullName}`,
        `Toko / Perusahaan / Pribadi: ${company}`,
        `Kontak: ${contact}`,
        `Kategori: ${topic}`,
        `Pesan: ${message}`
      ].join('\n');

      if (waLink) {
        waLink.href = `https://wa.me/6281373972696?text=${encodeURIComponent(summaryText)}`;
      }
      if (mailLink) {
        const subject = `Meow Slurp (${topic}) dari ${fullName}`;
        mailLink.href = `mailto:pt.mitra.daun.sentosa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
      }

      formFeedback.hidden = false;
    });
  }

  // 8. Progressive scroll reveal
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = Array.from(document.querySelectorAll('.js-reveal'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealTargets.length > 0) {
    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });
  }
});
