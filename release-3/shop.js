/* Acme Shop: a demo shop for test demos. Everything stays in this browser: nothing is sold or sent anywhere. */
(function () {
  var RELEASE = document.documentElement.getAttribute('data-release') || '1';
  var ACCOUNT = { email: 'dana@acme-shop.test', password: 'shop-demo-1', name: 'Dana' };
  var PRODUCTS = [
    { id: 'desk-lamp', name: 'Desk lamp', price: 39, color: '#f3c969' },
    { id: 'notebook', name: 'Notebook', price: 12, color: '#8fb8de' },
    { id: 'water-bottle', name: 'Water bottle', price: 18, color: '#9ad0b5' },
    { id: 'backpack', name: 'Backpack', price: 64, color: '#d7a6c4' },
    { id: 'headphones', name: 'Headphones', price: 89, color: '#b9b4e6' },
    { id: 'coffee-mug', name: 'Coffee mug', price: 14, color: '#f0a98b' }
  ];
  var ORDERS = [
    { id: '1042', date: '14 Dec 2026', total: 51, status: 'Shipped' },
    { id: '1017', date: '2 Dec 2026', total: 89, status: 'Delivered' }
  ];
  var $ = function (s) { return document.querySelector(s); };
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var user = function () { return read('shop.user', null); };
  var cart = function () { return read('shop.cart', []); };
  var money = function (n) { return '$' + n.toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var product = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var count = function () { return cart().reduce(function (n, i) { return n + i.qty; }, 0); };
  var total = function () { return cart().reduce(function (n, i) { return n + i.qty * i.price; }, 0); };
  function add(item) {
    var c = cart(); var hit = c.filter(function (i) { return i.id === item.id; })[0];
    if (hit) hit.qty += 1; else c.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
    write('shop.cart', c); header();
  }
  var page = document.body.getAttribute('data-page');

  function header() {
    var u = user(); var link = function (href, text, key) {
      return '<a href="' + href + '"' + (page === key ? ' aria-current="page"' : '') + '>' + text + '</a>';
    };
    $('#top').innerHTML = '<div class="top-in"><a class="logo" href="index.html">Acme Shop</a>' +
      '<nav aria-label="Main">' + link('index.html', 'Products', 'home') + link('gift-card.html', 'Gift cards', 'gift') +
      link('track.html', 'Track order', 'track') + '</nav><div class="top-right">' +
      link('cart.html', 'Cart (' + count() + ')', 'cart') +
      (u ? link('account.html', 'My account', 'account') : link('login.html', 'Sign in', 'login')) + '</div></div>';
    $('#foot').innerHTML = '<div class="foot-in"><span>Acme Shop is a demo shop for test demos. Nothing is sold, and nothing you type leaves this browser.</span><span>Release ' + RELEASE + '</span></div>';
  }
  header();

  var init = {
    home: function () {
      $('#products').innerHTML = PRODUCTS.map(function (p) {
        return '<article class="card product"><div class="swatch" style="background:' + p.color + '"></div>' +
          '<h2><a href="product.html?id=' + p.id + '">' + p.name + '</a></h2><p class="price">' + money(p.price) + '</p>' +
          '<button class="btn plain" type="button" data-add="' + p.id + '" aria-label="Add ' + p.name + ' to cart">Add to cart</button></article>';
      }).join('');
      $('#products').addEventListener('click', function (e) {
        var id = e.target.getAttribute && e.target.getAttribute('data-add'); if (!id) return;
        add(product(id)); var m = $('#added'); m.textContent = product(id).name + ' added to your cart'; m.hidden = false;
      });
    },
    product: function () {
      var p = product(new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
      document.title = p.name + ' · Acme Shop';
      $('#p-name').textContent = p.name; $('#p-price').textContent = money(p.price); $('#p-swatch').style.background = p.color;
      $('#p-add').addEventListener('click', function () { add(p); var m = $('#added'); m.textContent = p.name + ' added to your cart'; m.hidden = false; });
    },
    cart: function () {
      var draw = function () {
        var c = cart(); $('#empty').hidden = c.length > 0; $('#full').hidden = c.length === 0;
        $('#lines').innerHTML = c.map(function (i) {
          return '<tr><td>' + esc(i.name) + '</td><td>' + i.qty + '</td><td>' + money(i.qty * i.price) + '</td>' +
            '<td><button class="btn plain" type="button" data-remove="' + esc(i.id) + '" aria-label="Remove ' + esc(i.name) + '">Remove</button></td></tr>';
        }).join('');
        $('#total').textContent = 'Total ' + money(total()); header();
      };
      $('#lines').addEventListener('click', function (e) {
        var id = e.target.getAttribute && e.target.getAttribute('data-remove'); if (!id) return;
        write('shop.cart', cart().filter(function (i) { return i.id !== id; })); draw();
      });
      draw();
    },
    login: function () {
      if (user()) { location.replace('account.html'); return; }
      $('#demo-fill').addEventListener('click', function () { $('#email').value = ACCOUNT.email; $('#password').value = ACCOUNT.password; });
      $('#login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = $('#email').value.trim().toLowerCase() === ACCOUNT.email && $('#password').value === ACCOUNT.password;
        if (!ok) { $('#login-error').hidden = false; return; }
        write('shop.user', { email: ACCOUNT.email, name: read('shop.name', ACCOUNT.name) });
        var next = new URLSearchParams(location.search).get('next');
        location.href = next === 'checkout' ? 'checkout.html' : 'account.html';
      });
    },
    account: function () {
      var u = user(); if (!u) { location.replace('login.html'); return; }
      $('#welcome').textContent = 'Welcome back, ' + u.name; $('#name').value = u.name; $('#acc-email').textContent = u.email;
      $('#orders').innerHTML = ORDERS.concat(read('shop.orders', [])).map(function (o) {
        return '<tr><td>Order ' + esc(o.id) + '</td><td>' + esc(o.date) + '</td><td>' + money(o.total) + '</td><td>' + esc(o.status) + '</td></tr>';
      }).join('');
      $('#profile-form').addEventListener('submit', function (e) {
        e.preventDefault(); var n = $('#name').value.trim() || ACCOUNT.name;
        write('shop.name', n); write('shop.user', { email: u.email, name: n });
        $('#welcome').textContent = 'Welcome back, ' + n; $('#saved').hidden = false;
      });
      $('#signout').addEventListener('click', function () { localStorage.removeItem('shop.user'); location.href = 'index.html'; });
    },
    checkout: function () {
      if (!user()) { location.replace('login.html?next=checkout'); return; }
      if (!cart().length) { $('#nothing').hidden = false; $('#checkout-form').hidden = true; return; }
      $('#sum').textContent = count() + (count() === 1 ? ' item' : ' items') + ' · Total ' + money(total());
      $('#checkout-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var id = String(1043 + read('shop.orders', []).length);
        write('shop.orders', read('shop.orders', []).concat([{ id: id, date: 'Today', total: total(), status: 'Placed' }]));
        write('shop.cart', []); location.href = 'order.html?id=' + id;
      });
    },
    order: function () {
      $('#order-id').textContent = 'Order ' + (new URLSearchParams(location.search).get('id') || '1043') + ' is placed';
    },
    track: function () {
      $('#track-form').addEventListener('submit', function (e) {
        e.preventDefault(); var id = $('#order-number').value.trim().replace(/^#/, '');
        var o = ORDERS.concat(read('shop.orders', [])).filter(function (x) { return x.id === id; })[0];
        $('#track-result').hidden = !o; $('#track-missing').hidden = !!o;
        if (o) $('#track-result').textContent = 'Order ' + o.id + ': ' + o.status;
      });
    },
    gift: function () {
      $('#gift-form').addEventListener('submit', function (e) {
        e.preventDefault(); var amount = Number($('#amount').value);
        add({ id: 'gift-card-' + amount, name: 'Gift card ' + money(amount), price: amount });
        var m = $('#added'); m.textContent = 'Gift card for ' + ($('#recipient').value.trim() || 'your friend') + ' added to your cart'; m.hidden = false;
      });
    }
  };
  if (init[page]) init[page]();
})();
