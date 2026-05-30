/* ========================================
   TRIMIVI TRAVEL - Clean Production JS
   ======================================== */
var Trimivi = (function(){
  'use strict';

  var S = {
    lang: localStorage.getItem('trimivi-lang') || 'en',
    theme: localStorage.getItem('trimivi-theme') || 'light',
    translations: {},
    heroIndex: 0,
    heroTimer: null,
    waOpen: false
  };

  // === i18n ===
  function loadTranslations() {
    fetch('locales/' + S.lang + '.json')
      .then(function(r) { return r.json(); })
      .then(function(d) { S.translations = d; applyTranslations(); })
      .catch(function() {});
  }

  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function(el) {
      var v = getTranslation(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
      var v = getTranslation(el.getAttribute('data-i18n-placeholder'));
      if (v) el.placeholder = v;
    });
    document.documentElement.lang = S.lang;
    var btn = document.querySelector('.lang-btn-text');
    if (btn) btn.textContent = S.lang === 'zh' ? '中文' : S.lang.toUpperCase();
    document.querySelectorAll('.lang-option').forEach(function(o) {
      o.classList.toggle('active', o.dataset.lang === S.lang);
    });
  }

  function getTranslation(key) {
    var parts = key.split('.');
    var val = S.translations;
    for (var i = 0; i < parts.length; i++) {
      if (val && val[parts[i]] !== undefined) val = val[parts[i]];
      else return null;
    }
    return val;
  }

  // === Theme ===
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', S.theme);
    document.querySelectorAll('.theme-toggle i, .mobile-actions .theme-toggle i').forEach(function(i) {
      i.className = S.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    });
  }

  function toggleTheme() {
    S.theme = S.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('trimivi-theme', S.theme);
    applyTheme();
  }

  function setLang(lang) {
    S.lang = lang;
    localStorage.setItem('trimivi-lang', lang);
    S.translations = {};
    loadTranslations();
  }

  // === Navbar ===
  function initNavbar() {
    var nav = document.getElementById('navbar');
    if (!nav) return;
    window.addEventListener('scroll', function() {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
    nav.classList.toggle('scrolled', window.scrollY > 50);

    // Hamburger
    var hamburger = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobileMenu');
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', function() {
        mobileMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
        document.body.classList.toggle('no-scroll', mobileMenu.classList.contains('active'));
      });
      mobileMenu.querySelectorAll('.mobile-link').forEach(function(link) {
        link.addEventListener('click', function() {
          mobileMenu.classList.remove('active');
          hamburger.classList.remove('active');
          document.body.classList.remove('no-scroll');
        });
      });
    }
  }

  // === Lang Switcher ===
  function initLangSwitcher() {
    var btn = document.getElementById('langBtn');
    var dropdown = document.getElementById('langDropdown');
    if (!btn || !dropdown) return;
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      dropdown.classList.toggle('active');
    });
    dropdown.querySelectorAll('.lang-option').forEach(function(opt) {
      opt.addEventListener('click', function() {
        setLang(opt.dataset.lang);
        dropdown.classList.remove('active');
      });
    });
    document.addEventListener('click', function() { dropdown.classList.remove('active'); });
  }

  // === Hero Slider ===
  function initHeroSlider() {
    var slides = document.querySelectorAll('.hero-slide');
    var dots = document.querySelectorAll('.hero-dot');
    if (!slides.length) return;

    function goTo(index) {
      slides.forEach(function(s) { s.classList.remove('active'); });
      dots.forEach(function(d) { d.classList.remove('active'); });
      S.heroIndex = index % slides.length;
      slides[S.heroIndex].classList.add('active');
      if (dots[S.heroIndex]) dots[S.heroIndex].classList.add('active');
    }

    S.heroTimer = setInterval(function() { goTo(S.heroIndex + 1); }, 6000);
    dots.forEach(function(dot, i) {
      dot.addEventListener('click', function() {
        clearInterval(S.heroTimer);
        goTo(i);
        S.heroTimer = setInterval(function() { goTo(S.heroIndex + 1); }, 6000);
      });
    });
    goTo(0);
  }

  // === FAQ ===
  function initFAQ() {
    document.querySelectorAll('.faq-q').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var item = btn.closest('.faq-item');
        var answer = item.querySelector('.faq-a');
        var isOpen = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach(function(f) {
          f.classList.remove('active');
          f.querySelector('.faq-a').style.maxHeight = '0';
        });
        if (!isOpen) {
          item.classList.add('active');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    });
  }

  // === Counters ===
  function initCounters() {
    var counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function(c) { observer.observe(c); });
  }

  function animateCounter(el) {
    var target = parseInt(el.dataset.counter);
    var suffix = el.dataset.suffix || '';
    var start = performance.now();
    function update(now) {
      var progress = Math.min((now - start) / 2000, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // === Gallery Lightbox ===
  function initLightbox() {
    var items = document.querySelectorAll('.gallery-item');
    var lightbox = document.getElementById('lightbox');
    if (!lightbox || !items.length) return;
    var img = lightbox.querySelector('.lb-img');
    var images = [];
    var currentIndex = -1;

    items.forEach(function(item, i) {
      var itemImg = item.querySelector('img');
      if (itemImg) {
        images.push(itemImg.src);
        item.addEventListener('click', function() { openLB(i); });
      }
    });

    function openLB(i) {
      currentIndex = i;
      img.src = images[i];
      lightbox.classList.add('active');
      document.body.classList.add('no-scroll');
    }

    function closeLB() {
      lightbox.classList.remove('active');
      document.body.classList.remove('no-scroll');
      currentIndex = -1;
    }

    lightbox.querySelector('.lb-close').addEventListener('click', closeLB);
    lightbox.querySelector('.lb-prev').addEventListener('click', function() {
      if (!images.length) return;
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      img.src = images[currentIndex];
    });
    lightbox.querySelector('.lb-next').addEventListener('click', function() {
      if (!images.length) return;
      currentIndex = (currentIndex + 1) % images.length;
      img.src = images[currentIndex];
    });
    lightbox.addEventListener('click', function(e) { if (e.target === lightbox) closeLB(); });
    document.addEventListener('keydown', function(e) {
      if (currentIndex === -1) return;
      if (e.key === 'Escape') closeLB();
    });
  }

  // === WhatsApp Float ===
  function initWhatsApp() {
    var btn = document.querySelector('.float-wa-btn');
    var popup = document.getElementById('waPopup');
    if (!btn || !popup) return;
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      S.waOpen = !S.waOpen;
      popup.classList.toggle('active', S.waOpen);
    });
    document.addEventListener('click', function(e) {
      if (!popup.contains(e.target) && !btn.contains(e.target)) {
        S.waOpen = false;
        popup.classList.remove('active');
      }
    });
  }

  // === Back to Top ===
  function initBackToTop() {
    var btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', function() {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    btn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // === Smooth Scroll ===
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function(a) {
      a.addEventListener('click', function(e) {
        var href = this.getAttribute('href');
        if (href === '#') return;
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
        }
      });
    });
  }

  // === Newsletter ===
  function initNewsletter() {
    var form = document.getElementById('newsletterForm');
    if (!form) return;
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var input = form.querySelector('input');
      var btn = form.querySelector('button');
      if (input && input.value) {
        btn.textContent = 'Thank you! ✓';
        btn.style.background = '#057A55';
        input.value = '';
        setTimeout(function() {
          btn.textContent = 'Subscribe Now';
          btn.style.background = '';
        }, 3000);
      }
    });
  }

  // === Mobile Bottom Nav ===
  function initMobileNav() {
    var items = document.querySelectorAll('.mob-nav-item');
    var sections = document.querySelectorAll('section[id]');
    if (!items.length) return;
    window.addEventListener('scroll', function() {
      var scrollY = window.scrollY + 200;
      sections.forEach(function(sec) {
        var top = sec.offsetTop;
        var height = sec.offsetHeight;
        var id = sec.getAttribute('id');
        if (scrollY >= top && scrollY < top + height) {
          items.forEach(function(item) {
            item.classList.toggle('active', item.getAttribute('href') === '#' + id);
          });
        }
      });
    }, { passive: true });
  }

  // === Testimonials Swiper ===
  function initSwiper() {
    if (typeof Swiper === 'undefined') {
      setTimeout(initSwiper, 200);
      return;
    }
    new Swiper('.testimonial-swiper', {
      slidesPerView: 1,
      spaceBetween: 20,
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
      breakpoints: {
        768: { slidesPerView: 2, spaceBetween: 24 },
        1024: { slidesPerView: 3, spaceBetween: 24 }
      }
    });
  }

  // === Hide Loading Screen ===
  function hideLoadingScreen() {
    var ls = document.getElementById('loadingScreen');
    if (ls) {
      ls.classList.add('hidden');
      setTimeout(function() { ls.remove(); }, 500);
    }
  }

  // === INIT ===
  function init() {
    applyTheme();
    loadTranslations();
    initNavbar();
    initLangSwitcher();
    initHeroSlider();
    initFAQ();
    initCounters();
    initLightbox();
    initWhatsApp();
    initBackToTop();
    initSmoothScroll();
    initNewsletter();
    initMobileNav();
    initSwiper();
    hideLoadingScreen();
  }

  // Safety: force hide loading after 3s
  setTimeout(hideLoadingScreen, 3000);

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  return { toggleTheme: toggleTheme, setLang: setLang };
})();
