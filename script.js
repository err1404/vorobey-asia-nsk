(function () {
  'use strict';

  var MENU = [
    { id: 'main', title: 'Основной курс', items: [
      ['Лапша сычуаньская с фаршем и маринованным яйцом', 660],
      ['Пельмешки со свининой, кимчи и шиитаке', 520],
      ['Сандо чизбургер', 900],
      ['Тар тар из говядины с кремом из шиитаке', 690],
      ['Удон карбонара', 630],
      ['Бун Бо', 990],
      ['Донбури с курицей', 560],
      ['Роти с говядиной', 750]
    ]},
    { id: 'snacks', title: 'Закуски', items: [
      ['Капуста кимчи', 250],
      ['Томаты кимчи с тофу', 390],
      ['Татаки из говядины с грибами', 690],
      ['Тар-тар из говядины на хрустящем рисе', 790],
      ['Тар-тар из говядины с кремом из грибов шиитаке', 700],
      ['Крылья как в «Панда экспресс»', 750],
      ['Крылья как «тайский kfc»', 690],
      ['Ребрышки в сычуаньском соусе', 850],
      ['Батат-фри', 450]
    ]},
    { id: 'soups', title: 'Супы', items: [
      ['Сливочный рамен с ребрами', 1090],
      ['Лакса с креветками и тофу', 890]
    ]},
    { id: 'salads', title: 'Салаты', items: [
      ['Салат с чукой и тунцом', 680],
      ['Зелёный салат с креветками и авокадо', 750]
    ]},
    { id: 'desserts', title: 'Десерты', items: [
      ['ТирамисО', 450],
      ['Ланкийские блинчики Пани Пол с соусом из цейлонского чая', 400],
      ['Пломбир с чили-маслом и мисо-карамелью', 400]
    ]},
    { id: 'extra', title: 'Добавки и остальное', items: [
      ['Коллекция хэнд-роллов, 1 шт.', 350],
      ['Кимчи ананас', 420],
      ['Пряные огурцы', 290],
      ['Маринованное яйцо', 150],
      ['Миска риса', 300],
      ['Соевый соус с васаби маслом', 120],
      ['Бульдак соус острый', 120]
    ]}
  ];

  // Часы: [открытие, закрытие] в часах, закрытие больше 24 значит следующая ночь. Индекс = день недели (0 = воскресенье)
  var HOURS = { 0: [14, 25], 1: [16, 25], 2: [16, 25], 3: [16, 25], 4: [16, 25], 5: [16, 27], 6: [16, 27] };
  var TZ = 'Asia/Novosibirsk';
  var DISCOUNT_DAY = 4;
  var WA = 'https://wa.me/79134748354';

  var items = [];
  MENU.forEach(function (c) {
    c.items.forEach(function (it, i) {
      items.push({ id: c.id + '-' + i, cat: c.id, name: it[0], price: it[1] });
    });
  });
  var qty = {};
  var guests = 2;
  var activeCat = 'all';

  function $(id) { return document.getElementById(id); }
  function rub(n) { return Math.round(n).toLocaleString('ru-RU') + '\u00a0₽'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hhmm(h) { return pad(Math.floor(h) % 24) + ':' + pad(Math.round((h % 1) * 60)); }

  /* Бургер */
  var burger = $('burger'), mmenu = $('mobile-menu');
  function setMenu(open) {
    mmenu.classList.toggle('hidden', !open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    $('burger-open').classList.toggle('hidden', open);
    $('burger-close').classList.toggle('hidden', !open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  mmenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });

  /* Статус «открыто сейчас» по времени Новосибирска */
  function nskNow() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[o.weekday], h: parseInt(o.hour, 10) + parseInt(o.minute, 10) / 60 };
  }
  function renderStatus() {
    var el = $('open-status');
    var n = nskNow();
    var prev = HOURS[(n.day + 6) % 7];
    var today = HOURS[n.day];
    if (prev[1] > 24 && n.h < prev[1] - 24) {
      el.textContent = 'Открыто до ' + hhmm(prev[1]);
    } else if (n.h >= today[0] && n.h < today[1]) {
      el.textContent = 'Открыто до ' + hhmm(today[1]);
    } else if (n.h < today[0]) {
      el.textContent = 'Откроется в ' + hhmm(today[0]);
    } else {
      el.textContent = 'Откроется завтра в ' + hhmm(HOURS[(n.day + 1) % 7][0]);
    }
  }

  /* Меню */
  function renderCats() {
    var box = $('cats');
    var html = '<button type="button" class="chip" data-cat="all" aria-pressed="' + (activeCat === 'all') + '">Все</button>';
    MENU.forEach(function (c) {
      html += '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (activeCat === c.id) + '">' + c.title + '</button>';
    });
    box.innerHTML = html;
  }
  function renderMenu() {
    var html = '';
    items.forEach(function (it) {
      if (activeCat !== 'all' && it.cat !== activeCat) return;
      var q = qty[it.id] || 0;
      html += '<li class="flex items-center gap-3 py-4" data-id="' + it.id + '">' +
        '<div class="min-w-0 flex-1"><p class="text-[17px] leading-snug">' + it.name + '</p>' +
        '<p class="mt-0.5 font-serif text-lg font-bold text-chili">' + rub(it.price) + '</p></div>' +
        '<div class="flex shrink-0 items-center gap-1.5">' +
        '<button type="button" class="step" data-act="dec" aria-label="Убрать: ' + it.name + '"' + (q ? '' : ' disabled') + '>&minus;</button>' +
        '<span class="min-w-[2ch] text-center text-lg font-bold" aria-live="polite">' + q + '</span>' +
        '<button type="button" class="step" data-act="inc" aria-label="Добавить: ' + it.name + '">+</button>' +
        '</div></li>';
    });
    $('menu-list').innerHTML = html;
  }

  function summary() {
    var count = 0, sum = 0, rows = [];
    items.forEach(function (it) {
      var q = qty[it.id] || 0;
      if (q) { count += q; sum += q * it.price; rows.push({ it: it, q: q }); }
    });
    return { count: count, sum: sum, rows: rows };
  }

  function renderCart() {
    var s = summary();
    var has = s.count > 0;
    $('cart-empty').classList.toggle('hidden', has);
    $('cart-list').classList.toggle('hidden', !has);
    $('cart-sum').classList.toggle('hidden', !has);
    $('pre-empty').classList.toggle('hidden', has);
    $('pre-list').classList.toggle('hidden', !has);
    $('pre-sum').classList.toggle('hidden', !has);
    var rowHtml = s.rows.map(function (r) {
      return '<li class="flex justify-between gap-3 py-2"><span>' + r.it.name + ' × ' + r.q + '</span><span class="shrink-0">' + rub(r.it.price * r.q) + '</span></li>';
    }).join('');
    $('cart-list').innerHTML = rowHtml;
    $('pre-list').innerHTML = rowHtml;
    $('cart-count').textContent = s.count;
    $('cart-total').textContent = rub(s.sum);
    $('mb-count').textContent = s.count;
    $('mb-total').textContent = rub(s.sum);
    $('mobile-bar').classList.toggle('hidden', !has);
    $('mobile-bar').classList.toggle('block', has);
    document.body.style.paddingBottom = has && window.innerWidth < 1024 ? '72px' : '';

    var disc = isThursday(dateEl.value) ? Math.round(s.sum * 0.15) : 0;
    $('pre-sub').textContent = rub(s.sum);
    $('pre-disc-row').classList.toggle('hidden', !disc);
    $('pre-disc-row').classList.toggle('flex', !!disc);
    $('pre-disc').textContent = '−' + rub(disc);
    $('pre-total').textContent = rub(s.sum - disc);
  }

  $('cats').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cat]');
    if (!b) return;
    activeCat = b.getAttribute('data-cat');
    renderCats();
    renderMenu();
  });
  $('menu-list').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]');
    if (!b) return;
    var id = b.closest('li').getAttribute('data-id');
    var q = qty[id] || 0;
    qty[id] = Math.max(0, Math.min(20, q + (b.getAttribute('data-act') === 'inc' ? 1 : -1)));
    renderMenu();
    renderCart();
    var again = $('menu-list').querySelector('li[data-id="' + id + '"] button[data-act="' + b.getAttribute('data-act') + '"]');
    if (again && !again.disabled) again.focus();
    else { var other = $('menu-list').querySelector('li[data-id="' + id + '"] button[data-act="inc"]'); if (other) other.focus(); }
  });
  $('cart-clear').addEventListener('click', function () { qty = {}; renderMenu(); renderCart(); });

  /* Форма брони */
  var form = $('book-form');
  var dateEl = $('f-date');
  var timeEl = $('f-time');

  function todayStr() {
    var p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return p;
  }
  function dayOf(str) {
    var a = str.split('-');
    return new Date(+a[0], +a[1] - 1, +a[2]).getDay();
  }
  function isThursday(str) { return !!str && dayOf(str) === DISCOUNT_DAY; }

  function fillTimes() {
    var prevVal = timeEl.value;
    var html = '<option value="">Выберите время</option>';
    if (dateEl.value) {
      var h = HOURS[dayOf(dateEl.value)];
      for (var t = h[0]; t <= h[1] - 1; t += 0.5) {
        html += '<option value="' + hhmm(t) + '">' + hhmm(t) + (t >= 24 ? ' (ночь)' : '') + '</option>';
      }
    }
    timeEl.innerHTML = html;
    if (prevVal && timeEl.querySelector('option[value="' + prevVal + '"]')) timeEl.value = prevVal;
  }
  dateEl.min = todayStr();
  dateEl.value = todayStr();
  fillTimes();
  dateEl.addEventListener('change', function () { fillTimes(); renderCart(); });

  function setGuests(n) {
    guests = Math.max(1, Math.min(50, n));
    $('g-val').textContent = guests;
    $('g-minus').disabled = guests <= 1;
    $('g-plus').disabled = guests >= 50;
  }
  $('g-minus').addEventListener('click', function () { setGuests(guests - 1); });
  $('g-plus').addEventListener('click', function () { setGuests(guests + 1); });
  setGuests(2);

  function fail(name, bad) {
    var e = form.querySelector('[data-err="' + name + '"]');
    var input = form.elements[name];
    if (e) e.classList.toggle('hidden', !bad);
    if (input) input.setAttribute('aria-invalid', String(bad));
    return bad;
  }

  function buildMessage() {
    var s = summary();
    var d = dateEl.value.split('-').reverse().join('.');
    var lines = [
      'Бронь стола, Воробей Азия',
      'Имя: ' + form.elements.name.value.trim(),
      'Телефон: ' + form.elements.phone.value.trim(),
      'Дата и время: ' + d + ', ' + timeEl.value,
      'Гостей: ' + guests
    ];
    var note = form.elements.note.value.trim();
    if (note) lines.push('Пожелания: ' + note);
    if (s.count) {
      lines.push('Предзаказ:');
      s.rows.forEach(function (r) { lines.push('· ' + r.it.name + ' × ' + r.q + ' = ' + rub(r.it.price * r.q)); });
      var disc = isThursday(dateEl.value) ? Math.round(s.sum * 0.15) : 0;
      lines.push('Сумма блюд: ' + rub(s.sum) + (disc ? ', скидка четверга 15%: −' + rub(disc) + ', итого ' + rub(s.sum - disc) : ''));
    }
    return lines.join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var digits = form.elements.phone.value.replace(/\D/g, '');
    var bad = [
      fail('name', form.elements.name.value.trim().length < 2),
      fail('phone', digits.length !== 11 || (digits[0] !== '7' && digits[0] !== '8')),
      fail('date', !dateEl.value || dateEl.value < todayStr()),
      fail('time', !timeEl.value)
    ];
    var any = bad.some(Boolean);
    $('form-error').classList.toggle('hidden', !any);
    if (any) {
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }
    var msg = buildMessage();
    $('book-msg').textContent = msg;
    $('book-wa').href = WA + '?text=' + encodeURIComponent(msg);
    form.classList.add('hidden');
    var ok = $('book-ok');
    ok.classList.remove('hidden');
    ok.focus();
  });
  $('book-again').addEventListener('click', function () {
    $('book-ok').classList.add('hidden');
    form.classList.remove('hidden');
    form.elements.name.focus();
  });
  $('book-copy').addEventListener('click', function () {
    var btn = $('book-copy');
    var text = $('book-msg').textContent;
    function done(ok) {
      btn.textContent = ok ? 'Скопировано' : 'Не удалось скопировать';
      setTimeout(function () { btn.textContent = 'Скопировать текст'; }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });

  renderStatus();
  renderCats();
  renderMenu();
  renderCart();
})();
