/* Seva International Pvt. Ltd. — Theme JS (Online Store 2.0) */
(function () {
  'use strict';

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function showToast(msg) {
    var toast = qs('#SevaToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'SevaToast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toast.classList.remove('is-show'); }, 3200);
  }

  /* Sticky Header Shadow */
  var header = qs('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    }, { passive: true });
  }

  /* Search Overlay */
  var searchToggle = qs('[data-search-toggle]');
  var searchOverlay = qs('#HeaderSearchOverlay');
  if (searchToggle && searchOverlay) {
    searchToggle.addEventListener('click', function () {
      var open = searchOverlay.classList.toggle('is-open');
      if (open) {
        var input = qs('input[type="search"]', searchOverlay);
        if (input) setTimeout(function () { input.focus(); }, 60);
      }
    });
  }

  /* Mobile Drawer */
  var mobileDrawer = qs('#MobileDrawer');
  qsa('[data-mobile-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (mobileDrawer) mobileDrawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });
  qsa('[data-mobile-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (mobileDrawer) mobileDrawer.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });

  /* Hero Slider */
  qsa('[data-hero-slider]').forEach(function (slider) {
    var slides = qsa('.hero-slide', slider);
    var dots = qsa('.hero-dot', slider);
    var prevBtn = qs('[data-hero-prev]', slider);
    var nextBtn = qs('[data-hero-next]', slider);
    var idx = 0;
    var timer = null;
    var interval = parseInt(slider.getAttribute('data-autoplay-ms') || '6500', 10);

    if (slides.length <= 1) return;

    function go(nextIdx) {
      slides[idx].classList.remove('is-active');
      if (dots[idx]) dots[idx].classList.remove('is-active');
      idx = (nextIdx + slides.length) % slides.length;
      slides[idx].classList.add('is-active');
      if (dots[idx]) dots[idx].classList.add('is-active');
    }

    function start() {
      stop();
      if (slider.getAttribute('data-autoplay') === 'true') {
        timer = setInterval(function () { go(idx + 1); }, interval);
      }
    }
    function stop() { if (timer) clearInterval(timer); }

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { go(i); start(); });
    });
    if (prevBtn) prevBtn.addEventListener('click', function () { go(idx - 1); start(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { go(idx + 1); start(); });
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    start();
  });

  /* Featured Products Carousel */
  qsa('[data-carousel]').forEach(function (wrap) {
    var track = qs('[data-carousel-track]', wrap);
    var prev = qs('[data-carousel-prev]', wrap);
    var next = qs('[data-carousel-next]', wrap);
    if (!track) return;
    function step() {
      var card = qs('.carousel-slide', track);
      return card ? card.getBoundingClientRect().width + 24 : 320;
    }
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
  });

  /* Scroll Reveal */
  var reveals = qsa('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Product Detail Gallery & Quantity */
  qsa('[data-pdp-thumb]').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      var mainImg = qs('#PdpMainImage');
      if (mainImg) mainImg.src = thumb.getAttribute('data-full-src');
      qsa('[data-pdp-thumb]').forEach(function (t) { t.classList.remove('is-active'); });
      thumb.classList.add('is-active');
    });
  });

  qsa('[data-qty-minus], [data-qty-plus]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrap = btn.closest('.qty-control');
      var input = wrap ? qs('input', wrap) : null;
      if (!input) return;
      var val = parseInt(input.value || '1', 10);
      var delta = btn.hasAttribute('data-qty-plus') ? 1 : -1;
      input.value = Math.max(1, val + delta);
    });
  });

  /* Quote Modal (auto-populates Product Name & Division) */
  var quoteModal = qs('#QuoteModal');
  function openQuoteModal(productName, division) {
    if (!quoteModal) return;
    var prodInput = qs('#QuoteProductName', quoteModal);
    var divSelect = qs('#QuoteDivision', quoteModal);
    var headingSub = qs('#QuoteModalSubtitle', quoteModal);
    if (prodInput) prodInput.value = productName || '';
    if (divSelect && division) {
      var normalized = division.toLowerCase();
      if (normalized.indexOf('pharma') !== -1 || normalized.indexOf('medicine') !== -1) {
        divSelect.value = 'Pharmaceuticals - Medicines';
      } else if (normalized.indexOf('spice') !== -1 || normalized.indexOf('dry') !== -1 || normalized.indexOf('nut') !== -1) {
        divSelect.value = 'Dry Fruits & Spices';
      }
    }
    if (headingSub) {
      headingSub.textContent = productName
        ? 'Enquiring for: ' + productName
        : 'Connect with our international trade team for pricing, MOQ, and export documentation.';
    }
    quoteModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function closeQuoteModal() {
    if (!quoteModal) return;
    quoteModal.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-quote-trigger]');
    if (trigger) {
      e.preventDefault();
      openQuoteModal(
        trigger.getAttribute('data-product-name') || '',
        trigger.getAttribute('data-product-division') || ''
      );
      return;
    }
    if (e.target.closest('[data-quote-close]')) {
      closeQuoteModal();
    }
  });

  /* Cart Drawer + Shopify Cart API */
  var cartDrawer = qs('#CartDrawer');
  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    refreshCartDrawer();
  }
  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  qsa('[data-cart-open]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openCart();
    });
  });
  qsa('[data-cart-close]').forEach(function (btn) {
    btn.addEventListener('click', closeCart);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCart();
      closeQuoteModal();
      if (mobileDrawer) mobileDrawer.classList.remove('is-open');
      if (searchOverlay) searchOverlay.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });

  function formatMoney(cents) {
    var amount = (cents / 100).toFixed(2);
    var fmt = (window.SevaTheme && window.SevaTheme.moneyFormat) || '${{amount}}';
    return fmt.replace(/\{\{\s*amount.*?\}\}/, amount);
  }

  function updateCartCount(count) {
    qsa('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.classList.toggle('is-empty', count === 0);
    });
  }

  function refreshCartDrawer() {
    var body = qs('#CartDrawerItems');
    var subtotalEl = qs('#CartDrawerSubtotal');
    if (!body || !window.SevaTheme) return;
    fetch(window.SevaTheme.routes.cart_get_url)
      .then(function (r) { return r.json(); })
      .then(function (cart) {
        updateCartCount(cart.item_count || 0);
        if (subtotalEl) subtotalEl.textContent = formatMoney(cart.total_price || 0);
        if (!cart.items || cart.items.length === 0) {
          body.innerHTML = '<p style="text-align:center;color:var(--color-text-muted);padding:40px 0;">Your cart is currently empty.</p>';
          return;
        }
        var html = cart.items.map(function (item) {
          var img = item.image ? '<img src="' + item.image + '" alt="' + item.product_title.replace(/"/g, '&quot;') + '">' : '<div style="width:72px;height:72px;background:var(--color-grey);border-radius:6px;"></div>';
          return '<div class="cart-item">' + img +
            '<div><div class="cart-item__title">' + item.product_title + '</div>' +
            (item.variant_title ? '<div class="cart-item__meta">' + item.variant_title + '</div>' : '') +
            '<div class="cart-item__row">' +
            '<span>Qty: ' + item.quantity + '</span>' +
            '<strong>' + formatMoney(item.final_line_price) + '</strong>' +
            '<button type="button" class="btn btn--sm" style="padding:4px 8px;color:#991B1B;background:transparent;" data-cart-remove="' + item.key + '">Remove</button>' +
            '</div></div></div>';
        }).join('');
        body.innerHTML = html;
      })
      .catch(function () {});
  }

  document.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-cart-remove]');
    if (!rm || !window.SevaTheme) return;
    var key = rm.getAttribute('data-cart-remove');
    fetch(window.SevaTheme.routes.cart_change_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity: 0 })
    }).then(function () { refreshCartDrawer(); });
  });

  /* Intercept AJAX Add to Cart forms */
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-ajax-cart-form]');
    if (!form || !window.SevaTheme) return;
    e.preventDefault();
    var fd = new FormData(form);
    fetch(window.SevaTheme.routes.cart_add_url, {
      method: 'POST',
      body: fd
    })
      .then(function (r) {
        if (!r.ok) throw new Error('Unable to add item');
        return r.json();
      })
      .then(function () {
        showToast('Added to cart');
        openCart();
      })
      .catch(function () {
        showToast('Could not add item to cart. Please try again.');
      });
  });

  /* Quick filter buttons on division catalogues */
  qsa('[data-filter-group]').forEach(function (group) {
    var buttons = qsa('[data-filter-btn]', group);
    var targetId = group.getAttribute('data-filter-target');
    var grid = targetId ? qs('#' + targetId) : null;
    if (!grid) return;
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-filter-btn');
        buttons.forEach(function (b) { b.classList.remove('btn--navy'); b.classList.add('btn--outline'); });
        btn.classList.remove('btn--outline');
        btn.classList.add('btn--navy');
        qsa('[data-product-tags]', grid).forEach(function (card) {
          var tags = (card.getAttribute('data-product-tags') || '').toLowerCase();
          card.style.display = (val === 'all' || tags.indexOf(val.toLowerCase()) !== -1) ? '' : 'none';
        });
      });
    });
  });

  /* Pre-fill Business Enquiry form if URL has ?product=... */
  var params = new URLSearchParams(window.location.search);
  var urlProd = params.get('product');
  var urlDiv = params.get('division');
  if (urlProd && qs('#EnquiryProductName')) {
    qs('#EnquiryProductName').value = urlProd;
  }
  if (urlDiv && qs('#EnquiryDivision')) {
    qs('#EnquiryDivision').value = urlDiv;
  }
})();
