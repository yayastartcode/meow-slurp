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

  // 3. Segmented tablist for Suplai Ritel & Meterai
  const supplyTabs = Array.from(document.querySelectorAll('[data-supply-tab]'));
  const supplyPanels = Array.from(document.querySelectorAll('[data-supply-panel]'));

  const activateSupplyTab = (targetKey) => {
    supplyTabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-supply-tab') === targetKey;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    supplyPanels.forEach((panel) => {
      const isMatch = panel.getAttribute('data-supply-panel') === targetKey;
      panel.hidden = !isMatch;
    });
  };

  if (supplyTabs.length > 0) {
    supplyTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateSupplyTab(tab.getAttribute('data-supply-tab'));
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % supplyTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + supplyTabs.length) % supplyTabs.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = supplyTabs[nextIndex];
          activateSupplyTab(nextTab.getAttribute('data-supply-tab'));
          nextTab.focus();
        }
      });
    });
  }

  // 4. Service category segmented filter
  const serviceFilterTabs = Array.from(document.querySelectorAll('[data-service-filter]'));
  const serviceItems = Array.from(document.querySelectorAll('[data-service-category]'));

  const applyServiceFilter = (category) => {
    serviceFilterTabs.forEach((tab) => {
      const isSelected = tab.getAttribute('data-service-filter') === category;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    serviceItems.forEach((item) => {
      const itemCategory = item.getAttribute('data-service-category');
      const shouldShow = category === 'semua' || itemCategory === category;
      item.hidden = !shouldShow;
    });
  };

  if (serviceFilterTabs.length > 0) {
    serviceFilterTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        applyServiceFilter(tab.getAttribute('data-service-filter'));
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % serviceFilterTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + serviceFilterTabs.length) % serviceFilterTabs.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const nextTab = serviceFilterTabs[nextIndex];
          applyServiceFilter(nextTab.getAttribute('data-service-filter'));
          nextTab.focus();
        }
      });
    });
  }

  // 5. Interactive B2B Service Planner
  const plannerNeed = document.getElementById('planner-need');
  const plannerScope = document.getElementById('planner-scope');
  const plannerModeEl = document.getElementById('planner-mode');
  const plannerDocsEl = document.getElementById('planner-docs');
  const plannerActionLink = document.getElementById('planner-action');

  const plannerMatrix = {
    petfood: {
      domestik: {
        mode: 'Kargo darat (CDD, Fuso, Tronton), pergudangan konsolidasi, dan pengantaran terjadwal ke Distribution Center ritel modern.',
        docs: 'Dokumen penawaran B2B, data SKU dan barcode karton induk, serta jadwal Purchase Order menuju pusat distribusi seperti PT Sumber Alfaria Trijaya Tbk.',
        topic: 'Suplai makanan kucing dan ritel modern'
      },
      internasional: {
        mode: 'Kargo laut kontainer atau kargo udara internasional dilanjutkan pergudangan domestik sebelum distribusi ritel.',
        docs: 'Dokumen kepabeanan melalui fasilitas Angka Pengenal Importir (API), manifest barang, dan jadwal serah terima gudang.',
        topic: 'Suplai makanan kucing dan ritel modern'
      }
    },
    meterai: {
      domestik: {
        mode: 'Pengadaan resmi benda pos meterai dan pengiriman terverifikasi ke kantor pusat ritel, notaris, pengacara, dan instansi.',
        docs: 'Surat pemesanan korporat, berita acara serah terima resmi, dan layanan kurir dokumen berkeamanan tinggi.',
        topic: 'Pengadaan dan pengiriman meterai resmi'
      },
      internasional: {
        mode: 'Pengiriman dokumen legal dan korespondensi korporat prioritas melalui jalur kargo udara internasional.',
        docs: 'Airway bill (AWB), daftar isi dokumen resmi, dan konfirmasi penerima tujuan luar negeri.',
        topic: 'Pengadaan dan pengiriman meterai resmi'
      }
    },
    kargo: {
      domestik: {
        mode: 'Kombinasi kargo udara domestik, kapal PELNI atau kontainer laut, serta sewa truk CDD, Fuso, dan Tronton.',
        docs: 'Packing list, detail berat dan dimensi muatan, serta alamat muat dan bongkar door-to-door.',
        topic: 'Kargo udara, laut, dan darat'
      },
      internasional: {
        mode: 'Kargo udara internasional (Airline Cargo) dan kargo laut kontainer atau curah (Sea Cargo).',
        docs: 'Invoice komersial, packing list, serta kelengkapan administrasi ekspor atau impor kepabeanan.',
        topic: 'Kargo udara, laut, dan darat'
      }
    },
    gudang: {
      domestik: {
        mode: 'Penyimpanan pergudangan aman berkapasitas besar yang terintegrasi dengan armada van dan pengantaran door-to-door.',
        docs: 'Daftar inventaris barang, rencana frekuensi keluar masuk stok, dan area distribusi tujuan.',
        topic: 'Pergudangan dan distribusi korporat'
      },
      internasional: {
        mode: 'Konsolidasi muatan di fasilitas pergudangan sebelum diberangkatkan melalui kargo laut atau udara internasional.',
        docs: 'Rincian volume palet atau karton, estimasi masa simpan, dan tujuan pengiriman lintas negara.',
        topic: 'Pergudangan dan distribusi korporat'
      }
    }
  };

  const updatePlanner = () => {
    if (!plannerNeed || !plannerScope || !plannerModeEl || !plannerDocsEl) return;
    const needKey = plannerNeed.value;
    const scopeKey = plannerScope.value;
    const entry = plannerMatrix[needKey] && plannerMatrix[needKey][scopeKey];
    if (!entry) return;

    plannerModeEl.textContent = entry.mode;
    plannerDocsEl.textContent = entry.docs;
    if (plannerActionLink) {
      plannerActionLink.setAttribute('data-prefill-topic', entry.topic);
    }
  };

  if (plannerNeed && plannerScope) {
    plannerNeed.addEventListener('change', updatePlanner);
    plannerScope.addEventListener('change', updatePlanner);
    updatePlanner();
  }

  // 6. Smooth topic prefill from CTAs into #kontak form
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

  // 7. B2B Inquiry Form handling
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
        formError.textContent = 'Mohon lengkapi nama lengkap, nama perusahaan, kontak aktif, dan rincian kebutuhan Anda.';
        formError.hidden = false;
        formFeedback.hidden = true;
        return;
      }

      formError.hidden = true;

      const summaryText = [
        'Halo Tim Operasional PT Mitra Daun Sentosa,',
        `Nama: ${fullName}`,
        `Perusahaan / Institusi: ${company}`,
        `Kontak: ${contact}`,
        `Topik Kebutuhan: ${topic}`,
        `Rincian: ${message}`
      ].join('\n');

      if (waLink) {
        waLink.href = `https://wa.me/6281373972696?text=${encodeURIComponent(summaryText)}`;
      }
      if (mailLink) {
        const subject = `Permintaan Kerja Sama (${topic}) dari ${company}`;
        mailLink.href = `mailto:pt.mitra.daun.sentosa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
      }

      formFeedback.hidden = false;
    });
  }

  // 8. Progressive scroll reveal (keeps elements visible by default if reduced motion or unsupported)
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
