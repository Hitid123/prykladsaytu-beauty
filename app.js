/* ============ ПрикладСайту — інтерактив ============ */
(function () {
  'use strict';

  /* ---------- мобільне меню ---------- */
  var burger = document.getElementById('navBurger');
  var navMenu = document.getElementById('navMenu');
  if (burger && navMenu) {
    burger.addEventListener('click', function () {
      var open = navMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    navMenu.addEventListener('click', function (e) {
      if (e.target.closest('a') && !e.target.closest('#cartOpen')) {
        navMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- слайдери ---------- */
  function Slider(name) {
    var track = document.getElementById(name + 'Track');
    if (!track) return null;
    var mask = track.parentElement;
    var slides = Array.prototype.slice.call(track.children);
    var index = 0;

    function maxIndex() {
      var perView = Math.max(1, Math.round(mask.offsetWidth / slides[0].offsetWidth));
      return Math.max(0, slides.length - perView);
    }

    function render() {
      index = Math.min(Math.max(index, 0), maxIndex());
      track.style.transform = 'translateX(' + -(index * slides[0].offsetWidth) + 'px)';
      document.querySelectorAll('[data-slider="' + name + '"]').forEach(function (btn) {
        var dir = Number(btn.dataset.dir);
        btn.disabled = dir < 0 ? index === 0 : index >= maxIndex();
      });
    }

    document.querySelectorAll('[data-slider="' + name + '"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        index += Number(btn.dataset.dir);
        render();
      });
    });

    /* свайп на дотику */
    var startX = null;
    mask.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    mask.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) { index += dx < 0 ? 1 : -1; render(); }
      startX = null;
    });

    window.addEventListener('resize', render);
    render();
    return { render: render };
  }

  Slider('products');
  Slider('articles');

  /* ---------- кошик ---------- */
  var cart = [];
  var cartPanel = document.getElementById('cartPanel');
  var cartBackdrop = document.getElementById('cartBackdrop');
  var cartList = document.getElementById('cartList');
  var cartEmpty = document.getElementById('cartEmpty');
  var cartCount = document.getElementById('cartCount');
  var cartSubtotal = document.getElementById('cartSubtotal');

  function money(n) {
    return n.toFixed(2).replace('.', ',') + ' $';
  }

  function renderCart() {
    cartList.innerHTML = '';
    var total = 0, count = 0;

    cart.forEach(function (item, i) {
      total += item.price * item.qty;
      count += item.qty;

      var row = document.createElement('div');
      row.className = 'cart-item';

      var img = document.createElement('img');
      img.src = item.img;
      img.alt = '';
      row.appendChild(img);

      var info = document.createElement('div');
      info.className = 'cart-item-info';
      var nm = document.createElement('div');
      nm.className = 'cart-item-name';
      nm.textContent = item.name;
      var pr = document.createElement('div');
      pr.className = 'cart-item-price';
      pr.textContent = money(item.price);
      var rm = document.createElement('button');
      rm.className = 'remove';
      rm.type = 'button';
      rm.textContent = 'Видалити';
      rm.addEventListener('click', function () { cart.splice(i, 1); renderCart(); });
      info.appendChild(nm); info.appendChild(pr); info.appendChild(rm);
      row.appendChild(info);

      var qty = document.createElement('input');
      qty.className = 'cart-qty';
      qty.type = 'number';
      qty.min = '1';
      qty.value = String(item.qty);
      qty.setAttribute('aria-label', 'Кількість: ' + item.name);
      qty.addEventListener('change', function () {
        var v = parseInt(qty.value, 10);
        item.qty = isNaN(v) || v < 1 ? 1 : v;
        renderCart();
      });
      row.appendChild(qty);

      cartList.appendChild(row);
    });

    cartEmpty.hidden = cart.length > 0;
    cartCount.textContent = String(count);
    cartSubtotal.textContent = money(total);
  }

  function openCart() {
    cartPanel.hidden = false;
    cartBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    cartPanel.hidden = true;
    cartBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('cartOpen').addEventListener('click', function (e) {
    e.preventDefault();
    openCart();
  });
  document.getElementById('cartClose').addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);

  document.querySelectorAll('.add-to-cart').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.dataset.name;
      var price = parseFloat(btn.dataset.price);
      var img = btn.closest('.product-block').querySelector('.product-image').getAttribute('src');
      var existing = cart.filter(function (i) { return i.name === name; })[0];
      if (existing) existing.qty += 1;
      else cart.push({ name: name, price: price, qty: 1, img: img });

      var label = btn.textContent;
      btn.textContent = 'Додаємо…';
      setTimeout(function () {
        btn.textContent = label;
        renderCart();
        openCart();
      }, 350);
    });
  });

  document.getElementById('cartCheckout').addEventListener('click', function () {
    if (!cart.length) {
      alert('Кошик порожній. Додайте товар, щоб продовжити.');
      return;
    }
    alert('Це демонстраційний сайт — оформлення замовлення недоступне.');
  });

  renderCart();

  /* ---------- відео-лайтбокс ---------- */
  var lightbox = document.getElementById('lightbox');
  document.getElementById('videoSection').addEventListener('click', function () {
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  });
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!lightbox.hidden) closeLightbox();
    if (!cartPanel.hidden) closeCart();
  });

  /* ---------- форма ---------- */
  var form = document.getElementById('contactForm');
  var ok = document.getElementById('formSuccess');
  var err = document.getElementById('formError');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ok.hidden = true;
    err.hidden = true;
    if (!form.checkValidity()) {
      err.hidden = false;
      form.reportValidity();
      return;
    }
    ok.hidden = false;
    form.reset();
  });

  /* ---------- поява при скролі ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();
