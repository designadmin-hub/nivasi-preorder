// Nivasi pre-order app. Built by tools/build.py from src/.
const { html, render, Component } = htmPreact;
const T = {};
const SC = {};

// ---- src/data.js
// Sample data and helpers shared by every screen.
// All shops, menus, prices and times are the canvas sample data (P1e, P1d, P2). Replace with real Vyapari settings.
(function () {
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // Demo clock: Friday 20 Nov 2026, 12:00 PM (day index 0). Day i is i days later.
  const NOW = 720;
  const dateOf = (i) => new Date(2026, 10, 20 + i);
  const ap = (m) => (Math.floor(m / 60) % 24 < 12 ? 'AM' : 'PM');
  const hm = (m) => { const h = Math.floor(m / 60) % 24; return ((h + 11) % 12 + 1) + ':' + String(m % 60).padStart(2, '0'); };
  const tm = (m) => hm(m) + ' ' + ap(m);
  const span = (a, b) => (ap(a) === ap(b) ? hm(a) + ' – ' + tm(b) : tm(a) + ' – ' + tm(b));
  const between = (a, b) => tm(a) + ' and ' + tm(b);
  const inr = (n) => '₹' + n.toLocaleString('en-IN');
  const dayShort = (i) => { const d = dateOf(i); return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; };
  const dayLong = (i) => { const d = dateOf(i); return WDL[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; };

  const B = 'img/';
  // Veetu Curry Express: every item from P1d and P2 (same names and prices in both).
  const VEETU = {
    idly: { name: 'Idly 4', desc: 'with Sambar & Chutney, Kesari & Vadai', price: 140, img: B + '16be57878670c60bad6654abef797c15.jpg', alt: 'Four idlis with sambar, chutney, kesari and vada' },
    poori: { name: 'Poori 3', desc: 'with Potato Masala, Kesari & Vadai', price: 170, img: B + '94eab72cdcda3907afc7036b2cc0dd04.jpg', alt: 'Three pooris with potato masala and kesari' },
    vadai: { name: 'Vadai 4', desc: 'with Kesari', price: 130, img: B + '213b86c9b8d58fde1caa6d9d1dd59a47.jpg', alt: 'Four vadas with kesari' },
    coffee: { name: 'Filter Coffee', desc: 'Fresh decoction with milk, 150 ml', price: 40 },
    pongal: { name: 'Ghee Pongal', desc: 'with Sambar & Coconut Chutney', price: 120 },
    upma: { name: 'Rava Upma', desc: 'with Coconut Chutney', price: 90 },
    dosa: { name: 'Masala Dosa', desc: 'with Sambar & 2 Chutneys', price: 130 },
    kaldosa: { name: 'Kal Dosa 3', desc: 'with Kara Chutney', price: 110 },
    idiyappam: { name: 'Idiyappam 4', desc: 'with Coconut Milk', price: 110 },
    appam: { name: 'Appam 3', desc: 'with Vegetable Stew', price: 140 },
    meals: { name: 'Veg Meals', desc: 'Rice, Sambar, Rasam, Poriyal and Curd', price: 180 },
    curd: { name: 'Curd Rice', desc: 'with Pickle', price: 90 },
    lemon: { name: 'Lemon Rice', desc: 'with Potato Fry', price: 100 },
    bajji: { name: 'Vazhakkai Bajji 4', desc: 'Raw banana fritters with Chutney', price: 80 },
    sundal: { name: 'Masala Sundal', desc: 'Chickpeas with Coconut', price: 60 },
    chapati: { name: 'Chapati 3', desc: 'with Chana Curry', price: 120, img: B + 'e792f7a938c0a4e562f81795f7c19017.jpg', alt: 'Chapati with chana curry' },
    parotta: { name: 'Parotta 2', desc: 'with Veg Kurma', price: 130 }
  };

  // P1d: Veetu's full menu by time slot.
  const SLOTS = [
    { id: 's0700', from: 420, to: 480, period: 'Breakfast', items: ['idly', 'vadai', 'coffee'], soldOut: [] },
    { id: 's0800', from: 480, to: 540, period: 'Breakfast', items: ['poori', 'pongal', 'upma', 'dosa'], soldOut: [] },
    { id: 's0900', from: 540, to: 600, period: 'Breakfast', items: ['kaldosa', 'idiyappam', 'appam'], soldOut: ['appam'] },
    { id: 's1230', from: 750, to: 810, period: 'Lunch', items: ['meals', 'curd', 'lemon'], soldOut: [] },
    { id: 's1930', from: 1170, to: 1230, period: 'Dinner', items: ['chapati', 'parotta'], soldOut: [] }
  ];
  // P2: Veetu's Sunday menu by meal.
  const MEALS = [
    { id: 'tiffin', label: 'Morning tiffin', from: 420, to: 540, items: ['idly', 'poori', 'vadai', 'pongal'] },
    { id: 'lunch', label: 'Lunch', from: 750, to: 810, items: ['meals', 'curd', 'lemon'] },
    { id: 'snacks', label: 'Evening snacks', from: 990, to: 1050, items: ['bajji', 'sundal', 'coffee'] },
    { id: 'dinner', label: 'Dinner', from: 1170, to: 1230, items: ['chapati', 'parotta', 'idiyappam'] }
  ];

  // P1e: the three items each shop shows on its menu card. Veetu's map to its catalogue keys.
  const CARD = {
    veetu: ['idly', 'poori', 'vadai'],
    nicky: [
      { name: 'Sesame Loaf', desc: 'Round, sesame-topped', price: 90, img: B + '775c33830a69696a6081ced1c2ca6f3d.jpg', alt: 'Round loaf topped with sesame seeds' },
      { name: 'Raisin Bread', desc: 'Soft loaf with raisins', price: 110, img: B + 'b687b628ea6d8d1d70b0a0fc8d208203.jpg', alt: 'Round raisin bread' },
      { name: 'Tomato Swirl', desc: 'Sliced swirl loaf', price: 80, img: B + 'f28f9139b5db5b189f5dd4fec2adca1e.jpg', alt: 'Sliced bread with a tomato swirl' }
    ],
    daily: [{ name: 'Farm Eggs 6', desc: 'Country eggs', price: 60 }, { name: 'Toned Milk 500 ml', desc: 'Fresh packet milk', price: 28 }, { name: 'Curd 400 g', desc: 'Set curd', price: 45 }],
    papa: [{ name: 'Tomato 1 kg', desc: 'Country tomatoes', price: 40 }, { name: 'Onion 1 kg', desc: 'Big onions', price: 45 }, { name: 'Veggie Mix 1 kg', desc: 'Carrot, beans and cabbage', price: 120 }],
    orgfarm: [{ name: 'Latte', desc: 'Hot, 250 ml', price: 160 }, { name: 'Filter Coffee', desc: 'Hot, 150 ml', price: 60 }, { name: 'Millet Cookies 6', desc: 'Ragi and jaggery', price: 120 }],
    ain: [{ name: 'Foxtail Millet 500 g', desc: 'Organic', price: 85 }, { name: 'Ragi Flour 1 kg', desc: 'Stone ground', price: 90 }, { name: 'Red Rice 1 kg', desc: 'Organic, unpolished', price: 110 }],
    fresh: [{ name: 'Seer Fish 500 g', desc: 'Steaks, cleaned', price: 550 }, { name: 'Prawns 500 g', desc: 'Cleaned and deveined', price: 380 }, { name: 'Pomfret 500 g', desc: 'Whole, cleaned', price: 420 }],
    meera: [{ name: 'Chapati 3', desc: 'with Chana Masala', price: 110 }, { name: 'Veg Pulao', desc: 'with Raita', price: 140 }, { name: 'Curd Rice', desc: 'with Pickle', price: 90 }],
    vignesh: [{ name: 'Sambar Powder 200 g', desc: 'Home-style blend', price: 75 }, { name: 'Turmeric 100 g', desc: 'Ground', price: 40 }, { name: 'Garam Masala 100 g', desc: 'Whole spices, ground', price: 85 }]
  };

  // P1e: shops with their pre-order schedules (minutes from midnight; before = order by the day before).
  const SHOPS = [
    { key: 'veetu', name: 'Veetu Curry Express', img: B + '16be57878670c60bad6654abef797c15.jpg', alt: 'Idly, vada and kesari from Veetu Curry Express', offer: 'Breakfast Menu', sched: [{ days: [0, 1, 3, 4, 5, 6], from: 420, to: 540, before: false, cut: 360 }] },
    { key: 'nicky', name: 'Nicky’s Bakery', img: B + 'e22f96c86ac6b5ea1b7f50f5d22b8e20.jpg', alt: 'Fresh breads at Nicky’s Bakery', rating: '5', count: '(2)', tag: 'Top rated', tagBg: '#29B8E5', tagStar: true, self: true, sched: [{ days: [6, 0], from: 390, to: 480, before: true, cut: 1260 }, { days: [5], from: 990, to: 1080, before: false, cut: 840 }] },
    { key: 'daily', name: 'Daily Fresh Dairy', img: B + '9f40b9ad97adfeb13cc27b0bd7bc7849.jpg', alt: 'Eggs at Daily Fresh Dairy', rating: '4.4', count: '(14)', sched: [{ days: [0, 1, 3, 5], from: 390, to: 450, before: true, cut: 1320 }] },
    { key: 'papa', name: 'Papa Veggies', img: B + '4f6a40c42f4915f9e89bdaa580ec9f21.jpg', alt: 'Vegetables at Papa Veggies', rating: '3.5', count: '(2)', sched: [{ days: [6, 0], from: 420, to: 510, before: true, cut: 1260 }, { days: [5], from: 900, to: 1020, before: false, cut: 780 }] },
    { key: 'orgfarm', name: 'Orgfarm Cafe', img: B + '839d2d0b376993697c9a1669d5380ece.jpg', alt: 'Latte at Orgfarm Cafe', rating: '3.3', count: '(3)', sched: [{ days: [0], from: 420, to: 480, before: false, cut: 360 }, { days: [5], from: 840, to: 960, before: false, cut: 780 }] },
    { key: 'ain', name: 'Ainthinai Organic Market', img: B + '83aaec047a0c664ac52a3199de39cb9a.jpg', alt: 'Grains and millets at Ainthinai Organic Market', sched: [{ days: [6, 0], from: 420, to: 480, before: true, cut: 1200 }] },
    { key: 'fresh', name: 'Fresh Catch', img: B + '5947a35fd38ecc9b1174ce2d1823a412.jpg', alt: 'Fresh fish fillet at Fresh Catch', rating: '4.2', count: '(5)', tag: 'New', tagBg: '#C0D957', sched: [{ days: [6, 0], from: 420, to: 480, before: true, cut: 1200 }, { days: [5], from: 1230, to: 1290, before: false, cut: 1020 }] },
    { key: 'meera', name: 'Meera’s Kitchen', img: B + 'e792f7a938c0a4e562f81795f7c19017.jpg', alt: 'Chapati and chana curry at Meera’s Kitchen', rating: '4.8', count: '(12)', sched: [{ days: [4, 5, 6, 0], from: 1020, to: 1140, before: false, cut: 900 }] },
    { key: 'vignesh', name: 'Vignesh Spices', img: B + '3624431093bd211b687d493c248084e3.jpg', alt: 'Spices at Vignesh Spices', rating: '4.6', count: '(9)', sched: [{ days: [6, 0], from: 1050, to: 1110, before: false, cut: 720 }] }
  ];
  const KIND = { veetu: 'Breakfast Menu', nicky: 'Bakery', daily: 'Dairy & eggs', papa: 'Vegetables', orgfarm: 'Cafe', ain: 'Organic groceries', fresh: 'Fish & seafood', meera: 'Home food', vignesh: 'Spices' };
  const shop = (k) => SHOPS.find((s) => s.key === k);

  // Card item keys: Veetu uses its catalogue keys, other shops use <shop>0..2.
  const cardKeys = (k) => (k === 'veetu' ? CARD.veetu : CARD[k].map((x, i) => k + i));
  const item = (shopKey, key) => {
    if (shopKey === 'veetu') return VEETU[key];
    return CARD[shopKey][Number(key.slice(shopKey.length))];
  };

  // Windows a shop delivers on day i. On today (i = 0) only ones that start later and can still be ordered.
  const windows = (s, i, until) => {
    const w = dateOf(i).getDay();
    const lim = until === undefined ? 1440 : until;
    return s.sched.filter((x) => x.days.indexOf(w) >= 0 && (i > 0 || (x.from > NOW && !x.before && x.cut > NOW && x.from <= lim)));
  };
  // When orders close for a shop's delivery on day i, e.g. "Sun, 22 Nov at 6:00 AM".
  const closes = (shopKey, i) => {
    const s = shop(shopKey);
    const w = windows(s, i)[0] || s.sched[0];
    return dayShort(w.before ? i - 1 : i) + ' at ' + tm(w.cut);
  };

  // Sample orders for the Orders tab (P9). Shops, items and prices are the canvas sample data above;
  // days are relative to the demo day (0 = Fri 20 Nov). The resident's own pre-order is added from S.placed.
  // n is the order's number in its Order details link (#order-n).
  const ORDERS = {
    now: {
      current: [{ n: 1, id: 'daily-today', shop: 'daily', day: 0, when: 'Today by 5:30 PM', by: 'by 5:30 PM', items: [['daily0', 1], ['daily1', 2]], status: 'packed' }],
      past: [
        { n: 2, id: 'papa-18', shop: 'papa', day: -2, items: [['papa0', 1], ['papa1', 1]] },
        { n: 3, id: 'orgfarm-16', shop: 'orgfarm', day: -4, items: [['orgfarm0', 2]] }
      ]
    },
    pre: {
      past: [
        { n: 4, id: 'veetu-15', shop: 'veetu', day: -5, from: 420, to: 540, items: [['idly', 2]] },
        { n: 5, id: 'nicky-14', shop: 'nicky', day: -6, from: 390, to: 480, items: [['nicky0', 1], ['nicky1', 1]] }
      ]
    }
  };

  window.D = { WD, WDL, MON, NOW, dateOf, ap, hm, tm, span, between, inr, dayShort, dayLong, VEETU, SLOTS, MEALS, CARD, SHOPS, KIND, shop, cardKeys, item, windows, closes, ORDERS };
})();

// ---- src/store.js
// App state shared by every screen, plus navigation and order helpers.
(function () {
  let seq = 1;
  const listeners = [];
  const S = {
    stack: [{ name: 'home', arg: null, key: 1 }],
    // The order being built: one shop, one day. src is where items were last added
    // ('card' = P1e menu card, 'menu' = P1d time slot, 'prebook' = P2 meal), grp is that slot or meal.
    order: null,
    placed: null, // the placed order with its status (P4)
    placing: null, // the "Order placed" animation while it plays
    ratings: {}, // star ratings given to past orders (P9)
    reviews: {}, // the written review sent with a rating (optional)
    subscribed: true, // pre-order alerts from Veetu Curry Express (P2, P5, P6)
    demoOpen: false
  };
  // A light vibration on the Android app whenever the number of items in the order changes.
  let lastCount = 0;
  const buzz = () => { try { if (window.NivasiAndroid && window.NivasiAndroid.haptic) window.NivasiAndroid.haptic(); } catch (e) { /* web: no haptics */ } };
  S.update = (patch) => {
    if (patch) Object.assign(S, patch);
    const n = window.O ? O.count(S.order) : 0;
    if (n !== lastCount) { lastCount = n; buzz(); }
    listeners.forEach((f) => f());
  };
  S.listen = (f) => listeners.push(f);
  S.top = () => S.stack[S.stack.length - 1];

  // Screen transitions. S.nav says how the top screen arrived ('push' slides in, 'pop' is revealed, 'fade');
  // S.extra keeps the screen that is going away on screen until its animation ends.
  const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let extraTimer = null;
  S.nav = { kind: null, key: null, under: null, hold: null };
  S.extra = null;
  const keepExtra = (entry, pos, cls) => {
    clearTimeout(extraTimer);
    S.extra = still() ? null : { entry: entry, pos: pos, cls: cls };
    extraTimer = setTimeout(() => { S.extra = null; S.update(); }, 320);
  };
  // Bottom-nav tabs (Explore, Account) cross-fade and keep the Home screen as it was.
  S.tab = (name) => {
    const home = S.stack[0];
    const top = S.top();
    if (name === 'home') {
      if (S.stack.length === 1) return;
      S.stack = [home];
      S.nav = { kind: 'fade', key: home.key, under: null, hold: null };
      keepExtra(top, 'below', 'nav-hold');
    } else {
      if (top.name === name) return;
      const entry = { name: name, arg: null, key: ++seq };
      S.stack = [home, entry];
      S.nav = { kind: 'fade', key: entry.key, under: null, hold: home.key };
      if (top !== home) keepExtra(top, 'below', 'nav-hold');
    }
    S.update();
  };
  S.go = (name, arg) => {
    const under = S.top();
    const entry = { name: name, arg: arg === undefined ? null : arg, key: ++seq };
    S.stack = S.stack.concat([entry]);
    S.nav = { kind: 'push', key: entry.key, under: under.key };
    S.update();
  };
  S.back = () => {
    if (S.stack.length > 1) {
      const leaving = S.top();
      S.stack = S.stack.slice(0, -1);
      S.nav = { kind: 'pop', key: S.top().key, under: null };
      keepExtra(leaving, 'above');
    }
    S.update();
  };
  // Swap the top screen for another one (used after placing an order).
  S.replaceTop = (name, arg) => {
    const old = S.top();
    const entry = { name: name, arg: arg === undefined ? null : arg, key: ++seq };
    S.stack = S.stack.slice(0, -1).concat([entry]);
    S.nav = { kind: 'fade', key: entry.key, under: null, hold: null };
    keepExtra(old, 'below', 'nav-hold');
    S.update();
  };
  S.reset = (list) => {
    const old = S.top();
    S.stack = list.map((x) => ({ name: x[0], arg: x[1] === undefined ? null : x[1], key: ++seq }));
    S.nav = { kind: list.length === 1 ? 'fade' : 'push', key: S.top().key, under: null };
    keepExtra(old, 'below');
    S.update();
  };

  const O = {
    keys: (o) => (o ? Object.keys(o.items) : []),
    count: (o) => O.keys(o).reduce((c, k) => c + o.items[k], 0),
    total: (o) => O.keys(o).reduce((c, k) => c + o.items[k] * D.item(o.shop, k).price, 0),
    // Delivery window of an order, in minutes.
    time: (o) => {
      if (o.src === 'menu') { const s = D.SLOTS.find((x) => x.id === o.grp); if (s) return { from: s.from, to: s.to }; }
      if (o.src === 'prebook') { const m = D.MEALS.find((x) => x.id === o.grp); if (m) return { from: m.from, to: m.to }; }
      const s = D.shop(o.shop);
      const w = D.windows(s, o.day);
      const list = w.length ? w : s.sched;
      return { from: list[0].from, to: list[list.length - 1].to };
    },
    timeLabel: (o) => { const t = O.time(o); return D.span(t.from, t.to); },
    // Veetu's items each belong to one P1d time slot and one P2 meal.
    slotOf: (k) => { const s = D.SLOTS.find((x) => x.items.indexOf(k) >= 0); return s ? s.id : null; },
    mealOf: (k) => { const m = D.MEALS.find((x) => x.items.indexOf(k) >= 0); return m ? m.id : null; },
    slotLabel: (id) => { const s = D.SLOTS.find((x) => x.id === id); return s ? D.span(s.from, s.to) : ''; },
    // Can item k (in group g of system src) join order o, which is for the same shop and day?
    // Fits when the order has no fixed time yet, or every item in it sits in the same group.
    fits: (o, src, g) => {
      if (!o.grp) return true;
      if (o.src === src) return o.grp === g;
      const of = src === 'menu' ? O.slotOf : O.mealOf;
      return O.keys(o).every((x) => of(x) === g);
    },
    // Set one item's quantity; the order goes away when its last item does.
    setQty: (key, n) => {
      const o = S.order;
      if (!o) return;
      const items = Object.assign({}, o.items);
      if (n > 0) items[key] = n; else delete items[key];
      S.update({ order: Object.keys(items).length ? Object.assign({}, o, { items: items }) : null });
    },
    // Card and P4 headings: a P2 order is the shop's Sunday menu; others are named after the shop.
    heading: (o) => {
      const s = D.shop(o.shop);
      return o.src === 'prebook'
        ? { title: D.WDL[D.dateOf(o.day).getDay()] + ' menu', sub: s.name, reviewSub: s.name + ' · Pre-order' }
        : { title: s.name, sub: D.KIND[o.shop], reviewSub: D.KIND[o.shop] + ' · Pre-order' };
    },
    // "Your order has 2 items from Veetu Curry Express for Sun 22 Nov. To add from X, start a new order."
    askBody: (o, shopKey, day) => {
      const n = O.count(o);
      const short = (i) => { const x = D.dateOf(i); return i === 0 ? 'today' : D.WD[x.getDay()] + ' ' + x.getDate() + ' ' + D.MON[x.getMonth()]; };
      return 'Your order has ' + n + (n === 1 ? ' item' : ' items') + ' from ' + D.shop(o.shop).name + ' for ' + short(o.day) +
        '. To add ' + (o.shop === shopKey ? 'for ' + short(day) : 'from ' + D.shop(shopKey).name) + ', start a new order.';
    },
    // Cancelling your pre-order (after confirming in the sheet): an "Order cancelled" moment over Order details,
    // then back one screen, the way you came.
    cancel: () => {
      const o = S.placed;
      if (!o || S.placing) return;
      const t = O.time(o);
      S.update({ placing: { phase: 'in', kind: 'cancel', shop: D.shop(o.shop).name, when: D.dayShort(o.day) + ' · ' + D.span(t.from, t.to) } });
      const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => {
        S.placed = null;
        S.placing = Object.assign({}, S.placing, { phase: 'out' });
        S.back();
        setTimeout(() => S.update({ placing: null }), 260);
      }, still ? 700 : 1500);
    },
    // Placing an order: a short "Order placed" animation over Review order, then Order details takes
    // Review order's place, so Back goes to the screen before it (the shop page or Home).
    place: () => {
      const o = S.order;
      if (!o || S.placing) return;
      const t = O.time(o);
      const s = D.shop(o.shop);
      S.update({ placing: { phase: 'in', shop: s.name, when: D.dayShort(o.day) + ' · ' + D.span(t.from, t.to) } });
      const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => {
        S.placed = Object.assign({}, o, { items: Object.assign({}, o.items), status: 'waiting', placedDay: 0 });
        S.order = null;
        S.placing = Object.assign({}, S.placing, { phase: 'out' });
        S.replaceTop('order');
        setTimeout(() => S.update({ placing: null }), 260);
      }, still ? 700 : 1600);
    }
  };

  window.S = S;
  window.O = O;
})();

// ---- src/templates/account.js
// Generated from design-source/P8-Account.dc.html by tools/convert.py, then edited by hand.
T.account = function (V) {
  const { sub, tab, menu } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden; position: relative">
<header style="flex: none; display: flex; align-items: center; justify-content: space-between; height: 60px; box-sizing: border-box; padding: 0 8px 0 16px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Account</h1>
<button onClick=${menu.toggle} aria-label="More options" aria-haspopup="menu" aria-expanded=${menu.expanded} style="width: 44px; height: 44px; flex: none; border: 0; border-radius: 12px; background: ${menu.btnBg}; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.9"></circle><circle cx="12" cy="12" r="1.9"></circle><circle cx="12" cy="19" r="1.9"></circle></svg></button>
</header>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 20px">

<a href="#" style="display: flex; align-items: center; gap: 14px; padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05); color: #003350; text-decoration: none">
<span style="width: 52px; height: 52px; flex: none; border-radius: 50%; background: #DCE6EE; color: #003350; display: flex; align-items: center; justify-content: center"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4.5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg></span>
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 16.5px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Profile</span><span style="font-size: 13px; color: #3E5566; white-space: nowrap">105 Amalfi</span></span>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>

<section aria-label="Pre-orders">
<h2 style="margin: 0 0 8px 4px; font-size: 13px; font-weight: 700; color: #3E5566">Pre-orders</h2>
<div style="display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; overflow: hidden">
<a href="#shops" style="display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 12px 10px 14px; box-sizing: border-box; color: #003350; text-decoration: none">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"></path><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"></path><path d="M2 7h20"></path><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"></path></svg></span>
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 600; white-space: nowrap">Subscribed shops</span><span style="font-size: 13px; color: #5B6E7C; white-space: nowrap">${sub.count}</span></span>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>
</div>
</section>

<section aria-label="Help">
<h2 style="margin: 0 0 8px 4px; font-size: 13px; font-weight: 700; color: #3E5566">Help</h2>
<div style="display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; overflow: hidden">
<a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 10px 12px 10px 14px; box-sizing: border-box; color: #003350; text-decoration: none">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg></span>
<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600; white-space: nowrap">Frequently asked questions</span>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>
<a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 10px 12px 10px 14px; box-sizing: border-box; color: #003350; text-decoration: none; border-top: 1px solid #EDF1F4">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path><path d="M8 12h.01"></path><path d="M12 12h.01"></path><path d="M16 12h.01"></path></svg></span>
<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600; white-space: nowrap">Contact us</span>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>
<a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 10px 12px 10px 14px; box-sizing: border-box; color: #003350; text-decoration: none; border-top: 1px solid #EDF1F4">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.7 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2v-2.7"></path><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path></svg></span>
<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600; white-space: nowrap">Provide feedback</span>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>
</div>
</section>

<section aria-label="Legal">
<h2 style="margin: 0 0 8px 4px; font-size: 13px; font-weight: 700; color: #3E5566">Legal</h2>
<div style="display: flex; flex-direction: column; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; overflow: hidden">
<a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 10px 12px 10px 14px; box-sizing: border-box; color: #003350; text-decoration: none">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M10 9H8"></path><path d="M16 13H8"></path><path d="M16 17H8"></path></svg></span>
<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600; white-space: nowrap">Terms and conditions</span>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>
<a href="#" style="display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 10px 12px 10px 14px; box-sizing: border-box; color: #003350; text-decoration: none; border-top: 1px solid #EDF1F4">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg></span>
<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600; white-space: nowrap">Privacy policy</span>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6E7C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>
</a>
</div>
</section>

<div style="display: flex; flex-direction: column; gap: 10px">
<button style="height: 50px; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 14px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 15px; font-weight: 700; white-space: nowrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 17 5-5-5-5"></path><path d="M21 12H9"></path><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path></svg>Log out</button>
</div>

<div style="display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 12.5px; color: #5B6E7C">
<p style="margin: 0; white-space: nowrap">© Ekam Illam Pvt. Ltd. 2026</p>
<p style="margin: 0; white-space: nowrap">App version 2.1.43</p>
</div>
</main>
${T.tabbar(tab)}
${(menu.open) ? html`<button data-back onClick=${menu.toggle} aria-label="Close menu" tabindex="-1" style="position: absolute; inset: 0; z-index: 20; border: 0; padding: 0; background: transparent; cursor: default"></button>
<div role="menu" aria-label="More options" class="anim-pop-tr" style="position: absolute; top: 54px; right: 10px; z-index: 21; min-width: 220px; padding: 6px; box-sizing: border-box; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 10px 28px rgba(0, 31, 51, 0.18)">
<button role="menuitem" onClick=${menu.del} style="width: 100%; height: 48px; display: flex; align-items: center; gap: 12px; padding: 0 12px; border: 0; border-radius: 10px; background: transparent; color: #A81433; font-size: 15px; font-weight: 700; text-align: left; white-space: nowrap"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>Delete account</button>
</div>` : null}
</div>`;
};

// ---- src/templates/confirm.js
// The "start a new order?" question as a white pop-up over the screen (P1e menu cards, P2 meals, P1d time slots).
// c = { title, body, keep, swap }
T.confirm = function (c) {
  return html`<div class="anim-fade" style="position: absolute; inset: 0; z-index: 40; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; background: rgba(0, 31, 51, 0.5)">
<button data-back onClick=${c.keep} aria-label="Keep my order" tabindex="-1" style="position: absolute; inset: 0; border: 0; padding: 0; background: transparent; cursor: default"></button>
<div class="anim-zoom" role="alertdialog" aria-label=${c.title} style="position: relative; width: 100%; max-width: 360px; box-sizing: border-box; padding: 20px; background: #FFFFFF; border-radius: 24px; box-shadow: 0 12px 40px rgba(0, 31, 51, 0.3); color: #003350">
<span style="width: 44px; height: 44px; border-radius: 50%; background: #EEF3F7; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg></span>
<h2 style="margin: 14px 0 0; font-size: 19px; font-weight: 700; letter-spacing: -0.02em">${c.title}</h2>
<p style="margin: 6px 0 0; font-size: 14px; line-height: 1.5; color: #3E5566">${c.body}</p>
<div style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-top: 20px">
<button onClick=${c.keep} style="height: 48px; border-radius: 14px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 15px; font-weight: 700; white-space: nowrap">Keep my order</button>
<button onClick=${c.swap} style="height: 48px; border-radius: 14px; border: 0; background: #003350; color: #FFFFFF; font-size: 15px; font-weight: 700; white-space: nowrap">Start new order</button>
</div>
</div>
</div>`;
};

// ---- src/templates/home.js
// Generated from design-source/P1e-PreorderByDay.dc.html by tools/convert.py, then edited by hand.
T.home = function (V) {
  const { askPop, chips, hdr, tab, cart, days, fsheet, go, menus, pick, pill, sel, shops, show, t, tile, vendors } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; position: relative; display: flex; flex-direction: column; background: #FFFFFF; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none">

<div style="background: ${t.band}; border-radius: 0 0 24px 24px; padding-bottom: 16px">
<header style="display: flex; align-items: center; gap: 12px; padding: 18px 16px 14px">
<img src="img/f680021766586101260448ef744263e0.png" alt="Nivasi" style="height: 30px; width: auto; flex: none" />
<span aria-hidden="true" style="width: 1px; height: 30px; background: #C9D5DD; flex: none"></span>
<button style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; background: none; border: 0; padding: 0; text-align: left; color: #003350">
<span style="font-size: 12.5px; font-weight: 500; color: #3E5566">Delivering to</span>
<span style="display: flex; align-items: center; gap: 5px; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">105 Amalfi<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></span>
</button>
<button onClick=${hdr.cart} aria-label=${hdr.cartAria} style="position: relative; width: 44px; height: 44px; flex: none; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>${hdr.badge ? html`<span style="position: absolute; top: 3px; right: 2px; min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 5px; border-radius: 999px; background: #E14062; color: #FFFFFF; font-size: 11px; font-weight: 800; display: flex; align-items: center; justify-content: center; border: 2px solid #FFFFFF">${hdr.badge}</span>` : null}</button>
<button onClick=${hdr.bell} aria-label="Notifications" style="width: 44px; height: 44px; flex: none; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg></button>
</header>
<div style="padding: 0 16px">
<label style="display: flex; align-items: center; gap: 12px; height: 50px; padding: 0 16px; border-radius: 16px; background: #FFFFFF; border: 1px solid #E3E9EE; color: #5B6E7C"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg><input aria-label="Search products or shops" placeholder="Search products or shops" style="flex: 1; min-width: 0; border: 0; outline: none; background: transparent; font: inherit; font-size: 15px; color: #003350" /></label>
</div>
</div>

<div style="display: flex; gap: 10px; overflow-x: auto; scrollbar-width: none; padding: 16px 16px 20px; margin-bottom: -14px">
<button onClick=${pick.all} aria-pressed=${tile.all.pressed} style="flex: none; width: 84px; height: 92px; box-sizing: border-box; border-radius: 16px; border: 1px solid ${tile.all.bd}; background: ${tile.all.bg}; box-shadow: ${tile.all.sh}; color: ${tile.all.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 0 2px"><span style="width: 46px; height: 46px; border-radius: 50%; background: ${tile.all.cb}; display: flex; align-items: center; justify-content: center"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke=${tile.all.ic} stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.8"></rect><rect x="14" y="3" width="7" height="7" rx="1.8"></rect><rect x="14" y="14" width="7" height="7" rx="1.8"></rect><rect x="3" y="14" width="7" height="7" rx="1.8"></rect></svg></span><span style="font-size: 13px; font-weight: ${tile.all.fw}; line-height: 1.15; white-space: nowrap">All</span></button>
<button onClick=${pick.groceries} aria-pressed=${tile.groceries.pressed} style="flex: none; width: 84px; height: 92px; box-sizing: border-box; border-radius: 16px; border: 1px solid ${tile.groceries.bd}; background: ${tile.groceries.bg}; box-shadow: ${tile.groceries.sh}; color: ${tile.groceries.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 0 2px"><span style="width: 46px; height: 46px; border-radius: 50%; background: ${tile.groceries.cb}; display: flex; align-items: center; justify-content: center"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke=${tile.groceries.ic} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 11-1 9"></path><path d="m19 11-4-7"></path><path d="M2 11h20"></path><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"></path><path d="M4.5 15.5h15"></path><path d="m5 11 4-7"></path><path d="m9 11 1 9"></path></svg></span><span style="font-size: 13px; font-weight: ${tile.groceries.fw}; line-height: 1.15; white-space: nowrap">Groceries</span></button>
<button onClick=${pick.food} aria-pressed=${tile.food.pressed} style="flex: none; width: 84px; height: 92px; box-sizing: border-box; border-radius: 16px; border: 1px solid ${tile.food.bd}; background: ${tile.food.bg}; box-shadow: ${tile.food.sh}; color: ${tile.food.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 0 2px"><span style="width: 46px; height: 46px; border-radius: 50%; background: ${tile.food.cb}; display: flex; align-items: center; justify-content: center"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke=${tile.food.ic} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg></span><span style="font-size: 13px; font-weight: ${tile.food.fw}; line-height: 1.15; white-space: nowrap">Food</span></button>
<button onClick=${pick.fresh} aria-pressed=${tile.fresh.pressed} style="flex: none; width: 84px; height: 92px; box-sizing: border-box; border-radius: 16px; border: 1px solid ${tile.fresh.bd}; background: ${tile.fresh.bg}; box-shadow: ${tile.fresh.sh}; color: ${tile.fresh.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 0 2px"><span style="width: 46px; height: 46px; border-radius: 50%; background: ${tile.fresh.cb}; display: flex; align-items: center; justify-content: center"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke=${tile.fresh.ic} stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"></path><path d="M18 12v.5"></path><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"></path><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"></path></svg></span><span style="font-size: 13px; font-weight: ${tile.fresh.fw}; line-height: 1.15; white-space: nowrap">Freshcuts</span></button>
<button onClick=${pick.bakery} aria-pressed=${tile.bakery.pressed} style="flex: none; width: 84px; height: 92px; box-sizing: border-box; border-radius: 16px; border: 1px solid ${tile.bakery.bd}; background: ${tile.bakery.bg}; box-shadow: ${tile.bakery.sh}; color: ${tile.bakery.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 0 2px"><span style="width: 46px; height: 46px; border-radius: 50%; background: ${tile.bakery.cb}; display: flex; align-items: center; justify-content: center"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke=${tile.bakery.ic} stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.6 7.4c1.6-.6 3.2-.6 4.8 0l-.6 9.6h-3.6z"></path><path d="M8.7 8.1 5.2 9.7C3.8 10.3 3.2 11.5 3.8 12.7l2 3.9 3.5.5z"></path><path d="M15.3 8.1l3.5 1.6c1.4.6 2 1.8 1.4 3l-2 3.9-3.5.5z"></path><path d="M3.8 12.7 2.2 15.4M20.2 12.7l1.6 2.7"></path></svg></span><span style="font-size: 13px; font-weight: ${tile.bakery.fw}; line-height: 1.15; white-space: nowrap">Bakery</span></button>
</div>

<section data-anchor="shops" style="padding: 12px 16px 0">
<div style="display: flex; align-items: center; gap: 8px">
<div style="flex: 1; min-width: 0">
<h2 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em">Shops delivering to you</h2>
</div>
<button onClick=${fsheet.open} aria-label=${fsheet.aria} style="position: relative; width: 44px; height: 44px; flex: none; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"></path></svg>${(fsheet.active) ? html`<span aria-hidden="true" style="position: absolute; top: 7px; right: 7px; width: 10px; height: 10px; border-radius: 50%; background: #E14062; border: 2px solid #FFFFFF"></span>` : null}</button>
</div>
</section>

<div style="padding: 8px 16px 2px">
<div role="group" aria-label="Show shops" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 14px">
<button onClick=${go.now} aria-pressed=${pill.now.pressed} style="height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 10px; border: 0; border-radius: 10px; background: ${pill.now.bg}; color: ${pill.now.fg}; font-size: 14.5px; font-weight: ${pill.now.fw}; white-space: nowrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke=${pill.now.ic} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>In stock</button>
<button onClick=${go.pre} aria-pressed=${pill.pre.pressed} style="height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 10px; border: 0; border-radius: 10px; background: ${pill.pre.bg}; color: ${pill.pre.fg}; font-size: 14.5px; font-weight: ${pill.pre.fw}; white-space: nowrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke=${pill.pre.ic} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"></path><path d="M16 2v4"></path><path d="M8 2v4"></path><path d="M3 10h5"></path><path d="M17.5 17.5 16 16.3V14"></path><circle cx="16" cy="16" r="6"></circle></svg>Pre-order</button>
</div>
</div>

${(show.pre) ? html`
<section aria-label="Pre-order delivery slot" style="padding-top: 16px">
<div style="padding: 0 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px"><h3 style="margin: 0; font-size: 14px; font-weight: 600; color: #3E5566">Delivery day</h3>${html`<button onClick=${sel.today.go} disabled=${sel.today.off} aria-label=${sel.today.aria} style="flex: none; margin: -5px -4px 1px 0; height: 34px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 0 4px; border: 0; border-radius: 8px; background: none; color: ${sel.today.fg}; font-size: 13.5px; font-weight: 700; white-space: nowrap; cursor: ${sel.today.cursor}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>Today</button>`}</div>
<div data-days style="display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 10px 16px 20px; margin-bottom: -14px">
${(days).map((d) => html`
<button onClick=${d.pick} disabled=${d.off} aria-pressed=${d.pressed} aria-label=${d.aria} style="flex: none; width: 56px; height: 64px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 0; border-radius: 14px; border: 1px solid ${d.bd}; background: ${d.bg}; box-shadow: ${d.sh}; color: ${d.fg}"><span style="font-size: 12.5px; font-weight: 600">${d.wd}</span><span style="font-size: 18px; font-weight: ${d.fw}; line-height: 1.1">${d.n}</span><span aria-hidden="true" style="width: 5px; height: 5px; margin-top: 1px; border-radius: 50%; background: ${d.dot}"></span></button>
`)}
</div>
<div style="padding: 12px 4px 0 16px">
<div style="display: flex; align-items: center; gap: 8px">
<h3 style="flex: 1; min-width: 0; margin: 0; font-size: 16px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${sel.listTitle}</h3>
<button role="switch" aria-checked=${menus.checked} onClick=${menus.toggle} style="flex: none; height: 44px; display: inline-flex; align-items: center; gap: 10px; padding: 0 12px 0 8px; border: 0; border-radius: 12px; background: none; color: #003350; font-size: 14px; font-weight: 700; white-space: nowrap">Show menus<span aria-hidden="true" style="width: 44px; height: 26px; box-sizing: border-box; padding: 3px; border-radius: 999px; background: ${menus.track}; display: flex; justify-content: flex-start; transition: background 0.18s"><span style="width: 20px; height: 20px; border-radius: 50%; background: #FFFFFF; box-shadow: 0 1px 3px rgba(0, 31, 51, 0.3); transform: translateX(${menus.knob}); transition: transform 0.18s ease"></span></span></button>
</div>
</div>
${(chips.show) ? html`<div aria-label="Filters on" role="group" style="display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 12px 16px 0">
${chips.list.map((c) => html`<button class="anim-pop" onClick=${c.remove} aria-label=${c.aria} style="flex: none; height: 34px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 0 7px 0 12px; border-radius: 999px; border: 1px solid #B3C2CB; background: #EEF3F7; color: #003350; font-size: 13.5px; font-weight: 700; white-space: nowrap">${c.label}<span aria-hidden="true" style="width: 20px; height: 20px; border-radius: 50%; background: #003350; color: #FFFFFF; display: flex; align-items: center; justify-content: center"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></span></button>`)}
</div>` : null}
<div key=${sel.listKey} class="anim-fade" style="padding: 6px 16px 16px; display: flex; flex-direction: column; gap: 10px">
${(vendors).map((v) => html`
${(v.menu) ? html`
<section style="padding: 14px 0; background: #FFFFFF; border: 1px solid ${v.cardBd}; border-radius: 16px; box-shadow: ${v.cardSh}">
<div style="padding: 0 14px; display: flex; gap: 12px; align-items: center">
<img src=${v.img} alt=${v.alt} style="width: 52px; height: 52px; flex: none; border-radius: 12px; object-fit: cover" />
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px">
<div style="display: flex; align-items: center; gap: 6px"><h4 style="margin: 0; min-width: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.name}</h4>${(v.self) ? html`<span role="img" aria-label="Delivered by the shop itself" title="Delivered by the shop itself" style="flex: none; display: inline-flex; width: 20px; height: 20px"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 20.6 9.4V20a1.6 1.6 0 0 1-1.6 1.6H5A1.6 1.6 0 0 1 3.4 20V9.4Z" fill="#EE6A40" stroke="#EE6A40" stroke-width="1.6" stroke-linejoin="round"></path><path d="M8.6 21.6V14.4a3.4 3.4 0 0 1 6.8 0v7.2" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"></path></svg></span>` : null}${(v.hasRating) ? html`<span style="margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border-radius: 8px; background: #F8C800; color: #003350; font-size: 13px; font-weight: 800"><svg width="12" height="12" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>${v.rating}<span style="font-weight: 500">${v.count}</span></span>` : null}</div>
<span style="font-size: 13px; color: #3E5566; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.sub}</span>
</div>
</div>
<div style="padding: 10px 14px 0; display: flex; align-items: center; justify-content: space-between; gap: 8px">
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600; white-space: nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>${v.slot}</span>
${(v.yours) ? html`<span class="anim-pop" style="flex: none; display: inline-flex; align-items: center; height: 26px; padding: 0 9px; border-radius: 8px; background: #003350; color: #FFFFFF; font-size: 12.5px; font-weight: 700; white-space: nowrap">Your order</span>` : null}
</div>
${(v.tiles) ? html`
<div style="display: flex; gap: 10px; overflow-x: auto; scrollbar-width: none; padding: 12px 14px 2px">
${(v.menuItems).map((it) => html`
<div style="flex: none; width: 128px; display: flex; flex-direction: column; gap: 3px">
<div style="position: relative; width: 128px; height: 96px; margin-bottom: 25px"><img src=${it.img} alt=${it.alt} style="display: block; width: 128px; height: 96px; border-radius: 12px; object-fit: cover" />
${(it.canAdd) ? html`<button onClick=${it.add} aria-label=${it.addLabel} style="flex: none; position: absolute; left: 12px; bottom: -20px; box-shadow: 0 4px 12px rgba(0, 51, 80, 0.16); width: 104px; height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 14.5px; font-weight: 700; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>Add</button>` : null}
${(it.has) ? html`<div class="anim-pop" role="group" aria-label=${it.qtyLabel} style="flex: none; position: absolute; left: 12px; bottom: -20px; box-shadow: 0 4px 12px rgba(0, 51, 80, 0.16); width: 104px; height: 40px; box-sizing: border-box; display: flex; align-items: center; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350"><button onClick=${it.dec} aria-label="Remove one" style="width: 40px; height: 38px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button><span key=${it.qty} class="anim-tick" style="flex: 1; text-align: center; font-size: 15px; font-weight: 800">${it.qty}</span><button onClick=${it.inc} aria-label="Add one" style="width: 40px; height: 38px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg></button></div>` : null}
</div>

<span style="font-size: 14px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${it.name}</span>
<span style="font-size: 12.5px; color: #5B6E7C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${it.desc}</span>
<span style="font-size: 14px; font-weight: 800">${it.price}</span>
</div>
`)}
</div>
` : null}
${(v.rows) ? html`
<div style="padding: 6px 14px 0; display: flex; flex-direction: column">
${(v.menuItems).map((it) => html`
<div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1px solid ${it.bd}">
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<span style="font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${it.name}</span>
<span style="font-size: 12.5px; color: #5B6E7C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${it.desc}</span>
</div>
<span style="flex: none; font-size: 14.5px; font-weight: 800">${it.price}</span>
${(it.canAdd) ? html`<button onClick=${it.add} aria-label=${it.addLabel} style="flex: none; width: 104px; height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 14.5px; font-weight: 700; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>Add</button>` : null}
${(it.has) ? html`<div class="anim-pop" role="group" aria-label=${it.qtyLabel} style="flex: none; width: 104px; height: 40px; box-sizing: border-box; display: flex; align-items: center; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350"><button onClick=${it.dec} aria-label="Remove one" style="width: 40px; height: 38px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button><span key=${it.qty} class="anim-tick" style="flex: 1; text-align: center; font-size: 15px; font-weight: 800">${it.qty}</span><button onClick=${it.inc} aria-label="Add one" style="width: 40px; height: 38px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg></button></div>` : null}
</div>
`)}
</div>
` : null}

<div style="padding: ${v.ctaPad} 14px 0">
<a href=${v.href} style="height: 44px; display: flex; align-items: center; justify-content: center; gap: 6px; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 14.5px; font-weight: 700; text-decoration: none; white-space: nowrap">${v.cta}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></a>
</div>
</section>
` : null}
${(v.plain) ? html`
<a href=${v.href} style="display: flex; flex-direction: column; gap: 10px; padding: 12px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05); color: #003350; text-decoration: none">
<div style="display: flex; gap: 12px">
<div style="position: relative; width: 80px; height: 80px; flex: none; border-radius: 12px; overflow: hidden"><img src=${v.img} alt=${v.alt} style="display: block; width: 80px; height: 80px; object-fit: cover" />${(v.hasTag) ? html`<span style="position: absolute; top: 0; left: 0; display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 7px; border-radius: 0 0 10px 0; font-size: 10.5px; font-weight: 800; line-height: 1; white-space: nowrap; background: ${v.tagBg}; color: #003350">${(v.tagStar) ? html`<svg width="10" height="10" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>` : null}${v.tag}</span>` : null}</div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 5px">
<div style="display: flex; align-items: center; gap: 6px"><span style="min-width: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.name}</span>${(v.self) ? html`<span role="img" aria-label="Delivered by the shop itself" title="Delivered by the shop itself" style="flex: none; display: inline-flex; width: 20px; height: 20px"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 20.6 9.4V20a1.6 1.6 0 0 1-1.6 1.6H5A1.6 1.6 0 0 1 3.4 20V9.4Z" fill="#EE6A40" stroke="#EE6A40" stroke-width="1.6" stroke-linejoin="round"></path><path d="M8.6 21.6V14.4a3.4 3.4 0 0 1 6.8 0v7.2" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"></path></svg></span>` : null}${(v.hasRating) ? html`<span style="margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border-radius: 8px; background: #F8C800; color: #003350; font-size: 13px; font-weight: 800"><svg width="12" height="12" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>${v.rating}<span style="font-weight: 500">${v.count}</span></span>` : null}</div>
${(v.hasOffer) ? html`<span style="font-size: 13px; color: #3E5566; white-space: nowrap">${v.offer}</span>` : null}
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600; white-space: nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>${v.slot}</span>
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #3E5566; white-space: nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>${v.cutoff}</span>
</div>
</div>
</a>
` : null}
`)}
</div>
</section>
` : null}

${(show.list) ? html`
<section style="padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 10px">

${(show.nicky) ? html`
<article style="display: flex; flex-direction: column; gap: 10px; padding: 12px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05)">
<div style="display: flex; gap: 12px">
<div style="position: relative; width: 80px; height: 80px; flex: none; border-radius: 12px; overflow: hidden"><img src="img/e22f96c86ac6b5ea1b7f50f5d22b8e20.jpg" alt="Fresh breads at Nicky's Bakery" style="display: block; width: 80px; height: 80px; object-fit: cover" /><span style="position: absolute; top: 0; left: 0; display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 7px; border-radius: 0 0 10px 0; font-size: 10.5px; font-weight: 800; line-height: 1; white-space: nowrap; background: #29B8E5; color: #003350"><svg width="10" height="10" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>Top rated</span></div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px">
<div style="display: flex; align-items: center; gap: 6px"><a href="#" style="min-width: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -0.01em; color: #003350; text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Nicky's Bakery</a><span role="img" aria-label="Delivered by the shop itself" title="Delivered by the shop itself" style="flex: none; display: inline-flex; width: 20px; height: 20px"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 20.6 9.4V20a1.6 1.6 0 0 1-1.6 1.6H5A1.6 1.6 0 0 1 3.4 20V9.4Z" fill="#EE6A40" stroke="#EE6A40" stroke-width="1.6" stroke-linejoin="round"></path><path d="M8.6 21.6V14.4a3.4 3.4 0 0 1 6.8 0v7.2" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"></path></svg></span><span style="margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border-radius: 8px; background: #F8C800; color: #003350; font-size: 13px; font-weight: 800"><svg width="12" height="12" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>5<span style="font-weight: 500">(2)</span></span></div>
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>Today by 6:06 PM</span>
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #3E5566"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>Free delivery above ₹400</span>
</div>
</div>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 10px; border-top: 1px solid #EDF1F4; font-size: 13px"><span style="display: inline-flex; align-items: center; gap: 6px; color: #3E5566"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"></rect><path d="M12 8v13"></path><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"></path><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"></path></svg>Free sample available</span><a href="#" style="flex: none; display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 10px; box-sizing: border-box; border-radius: 999px; background: #FFFFFF; border: 1px solid #C9D5DD; color: ${t.text}; font-size: 12.5px; font-weight: 700; text-decoration: none"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h20"></path><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"></path><path d="m7 21 5-5 5 5"></path></svg>View presentation<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></a></div>
</article>
` : null}

${(shops).map((s) => html`
<article style="display: flex; gap: 12px; padding: 12px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05)">
<div style="position: relative; width: 80px; height: 80px; flex: none; border-radius: 12px; overflow: hidden"><img src=${s.img} alt=${s.alt} style="display: block; width: 80px; height: 80px; object-fit: cover" /><span style="position: absolute; top: 0; left: 0; display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 7px; border-radius: 0 0 10px 0; font-size: 10.5px; font-weight: 800; line-height: 1; white-space: nowrap; display: ${s.tagShow}; background: #C0D957; color: #003350">${s.tag}</span></div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px">
<div style="display: flex; align-items: center; gap: 6px"><a href="#" style="min-width: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -0.01em; color: #003350; text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${s.name}</a><span style="margin-left: auto; flex: none; display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border-radius: 8px; background: #F8C800; color: #003350; font-size: 13px; font-weight: 800"><svg width="12" height="12" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>${s.rating}<span style="font-weight: 500">${s.count}</span></span></div>
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg><span>${s.time}</span></span>
<span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #3E5566"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg>${s.fee}</span>
</div>
</article>
`)}

${(show.ain) ? html`
<article style="display: flex; gap: 12px; padding: 12px; background: #FFFFFF; border: 1.5px dashed #C9D5DD; border-radius: 16px">
<div style="position: relative; width: 80px; height: 80px; flex: none; border-radius: 12px; overflow: hidden"><img src="img/83aaec047a0c664ac52a3199de39cb9a.jpg" alt="Grains and millets at Ainthinai Organic Market" style="display: block; width: 80px; height: 80px; object-fit: cover" /><span style="position: absolute; top: 0; left: 0; display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 7px; border-radius: 0 0 10px 0; font-size: 10.5px; font-weight: 800; line-height: 1; white-space: nowrap; background: #E14062; color: #FFFFFF">Upcoming</span></div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 5px">
<a href="#" style="font-size: 16.5px; font-weight: 700; letter-spacing: -0.01em; color: #003350; text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Ainthinai Organic Market</a>
</div>
</article>
` : null}

${(show.none) ? html`
<p style="margin: 8px 0; text-align: center; font-size: 14px; color: #5B6E7C">No shops match this filter right now.</p>
` : null}

</section>
` : null}

<section aria-label="Discover your neighbourhood" style="padding: 18px 20px 26px">
<div style="position: relative">
<svg aria-hidden="true" width="100%" height="56" viewBox="0 0 426 56" preserveAspectRatio="none" style="position: absolute; left: 0; top: 0"><path d="M0 40C24 40 44 28 71 28C113 28 120 4 142 4C164 4 171 28 213 28C255 28 262 52 284 52C306 52 313 28 355 28C382 28 402 16 426 16" fill="none" stroke=${t.text} stroke-opacity="0.4" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 7"></path></svg>
<div style="position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr))">
<div style="display: flex; flex-direction: column; align-items: center; gap: 8px"><span style="width: 56px; height: 56px; box-sizing: border-box; border-radius: 50%; border: 4px solid #FFFFFF; background: ${t.tint}; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke=${t.text} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"></path><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"></path><path d="M2 7h20"></path><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"></path></svg></span><span style="font-size: 12.5px; font-weight: 600; color: #3E5566; white-space: nowrap">Local shops</span></div>
<div style="display: flex; flex-direction: column; align-items: center; gap: 8px"><span style="width: 56px; height: 56px; box-sizing: border-box; border-radius: 50%; border: 4px solid #FFFFFF; background: ${t.tint}; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke=${t.text} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18.5" cy="17.5" r="3.5"></circle><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="15" cy="5" r="1"></circle><path d="M12 17.5V14l-3-3 4-3 2 3h2"></path></svg></span><span style="font-size: 12.5px; font-weight: 600; color: #3E5566; white-space: nowrap">Quick delivery</span></div>
<div style="display: flex; flex-direction: column; align-items: center; gap: 8px"><span style="width: 56px; height: 56px; box-sizing: border-box; border-radius: 50%; border: 4px solid #FFFFFF; background: ${t.sel}; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke=${t.selIc} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg></span><span style="font-size: 12.5px; font-weight: 600; color: #3E5566; white-space: nowrap">Your apartment</span></div>
</div>
</div>
<p style="margin: 22px 0 0; font-size: 30px; font-weight: 800; line-height: 1.05; letter-spacing: -0.03em; color: ${t.text}; opacity: 0.55">Discover your<br />neighbourhood.</p>
<p style="margin: 10px 0 0; font-size: 13.5px; line-height: 1.45; color: #5B6E7C">Groceries, food, bakery and more to your apartment.</p>
<div aria-hidden="true" style="display: flex; gap: 6px; margin-top: 14px"><span style="width: 8px; height: 8px; border-radius: 50%; background: #29B8E5"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #E14062"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #FF9E9E"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #EE6A40"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #F8C800"></span><span style="width: 8px; height: 8px; border-radius: 50%; background: #C0D957"></span></div>
</section>
${(cart.show) ? html`<div aria-hidden="true" style="height: 84px"></div>` : null}
</main>

<div style="flex: none; position: relative">
${(cart.show) ? html`
<a href="#review" class="anim-rise" style="position: absolute; left: 16px; right: 16px; bottom: calc(100% + 12px); z-index: 5; display: flex; align-items: center; gap: 12px; height: 60px; box-sizing: border-box; padding: 0 16px 0 18px; border-radius: 16px; background: ${t.sel}; color: ${t.selIc}; text-decoration: none; box-shadow: 0 6px 16px rgba(0, 51, 80, 0.18)">
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 12.5px; font-weight: 600; color: #DCE6EE; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${cart.where}</span><span style="font-size: 17px; font-weight: 800; white-space: nowrap">${cart.total}</span></span>
<span style="flex: none; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 700; white-space: nowrap">Review order<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></span>
</a>
` : null}
${T.tabbar(tab)}
</div>

${(fsheet.isOpen) ? html`
<div class="anim-fade" style="position: absolute; inset: 0; z-index: 10; display: flex; flex-direction: column; background: rgba(0, 31, 51, 0.5)">
<button data-back onClick=${fsheet.close} aria-label="Close filters" tabindex="-1" style="flex: 1; min-height: 0; border: 0; padding: 0; background: transparent; cursor: default"></button>
<div class="anim-sheet" role="dialog" aria-label="Filter shops" style="flex: none; padding: 8px 16px 24px; background: #FFFFFF; border-radius: 24px 24px 0 0; box-shadow: 0 -8px 30px rgba(0, 31, 51, 0.18)">
<span aria-hidden="true" style="display: block; width: 40px; height: 4px; margin: 0 auto 10px; border-radius: 999px; background: #C9D5DD"></span>
<div style="display: flex; align-items: flex-start; gap: 8px">
<div style="flex: 1; min-width: 0"><h2 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em">Filter and sort</h2><p style="margin: 3px 0 0; font-size: 13.5px; color: #5B6E7C">When should the pre-order arrive?</p></div>
<button onClick=${fsheet.close} aria-label="Close" style="width: 44px; height: 44px; flex: none; margin: -6px -10px 0 0; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 12px; background: none; color: #003350; padding: 0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button>
</div>
<p style="margin: 16px 0 8px; font-size: 13px; font-weight: 600; color: #3E5566">Delivery</p>
<div role="radiogroup" aria-label="Delivery" style="display: flex; flex-direction: column; gap: 8px">
${(fsheet.options).map((o) => html`
<button role="radio" aria-checked=${o.pressed} onClick=${o.pick} style="min-height: 60px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 14px; border: 1px solid ${o.bd}; background: ${o.bg}; box-shadow: ${o.sh}; color: #003350; text-align: left">
<span aria-hidden="true" style="flex: none; width: 22px; height: 22px; box-sizing: border-box; border-radius: 50%; border: 2px solid ${o.rc}; display: flex; align-items: center; justify-content: center"><span style="width: 10px; height: 10px; border-radius: 50%; background: ${o.dot}"></span></span>
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: ${o.fw}; white-space: nowrap">${o.label}</span><span style="font-size: 13px; color: #5B6E7C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${o.sub}</span></span>
</button>
`)}
</div>
<p style="margin: 18px 0 8px; font-size: 13px; font-weight: 600; color: #3E5566">Sort by</p>
<div role="radiogroup" aria-label="Sort by" style="display: flex; flex-wrap: wrap; gap: 8px">
${fsheet.sorts.map((o) => html`<button role="radio" aria-checked=${o.pressed} onClick=${o.pick} style="height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid ${o.bd}; background: ${o.bg}; box-shadow: ${o.sh}; color: #003350; font-size: 14px; font-weight: ${o.fw}; white-space: nowrap">${o.label}</button>`)}
</div>
<div style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 10px; margin-top: 20px">
<button onClick=${fsheet.clear} style="height: 50px; border-radius: 14px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 15px; font-weight: 700; white-space: nowrap">Clear</button>
<button onClick=${fsheet.apply} style="height: 50px; border-radius: 14px; border: 0; background: ${t.sel}; color: ${t.selIc}; font-size: 15px; font-weight: 700; white-space: nowrap">${fsheet.applyLabel}</button>
</div>
</div>
</div>
` : null}
${(askPop) ? T.confirm(askPop) : null}
</div>`;
};

// ---- src/templates/menu.js
// Generated from design-source/P1d-FullMenu.dc.html by tools/convert.py, then edited by hand.
T.menu = function (V) {
  const { dayLong, cart, menu, slots, summary, toast } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; position: relative; display: flex; flex-direction: column; background: #FFFFFF; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; display: flex; align-items: center; gap: 4px; height: 60px; box-sizing: border-box; padding: 0 8px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
<h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Veetu Curry Express</h1>
</header>
<div style="flex: none; display: flex; align-items: center; gap: 12px; padding: 8px 4px 8px 16px; background: #EEF3F7; border-bottom: 1px solid #DCE6EE">
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>
<div style="flex: 1; min-width: 0"><p style="margin: 0; font-size: 14.5px; font-weight: 700; white-space: nowrap">${dayLong}</p><p style="margin: 1px 0 0; font-size: 12.5px; color: #3E5566; white-space: nowrap">Order items from one time slot</p></div>
<a href="#back" style="height: 44px; display: inline-flex; align-items: center; padding: 0 12px; border-radius: 12px; color: #003350; font-size: 14px; font-weight: 700; text-decoration: none">Change</a>
</div>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; scroll-behavior: smooth">
<div style="padding: 16px 16px 0"><img src="img/1743fdf8ab57553897179b2bdf20e98d.jpg" alt="Veetu Curry Express breakfast menu poster: Idly, Poori and Vadai, available from 7:00 to 9:00 AM" style="display: block; width: 100%; height: 170px; border-radius: 16px; object-fit: cover; object-position: center 60%" /></div>
<section style="padding: 14px 16px 4px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; align-items: center; gap: 12px">
<div style="flex: 1; min-width: 0"><h2 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap">Menu</h2><p style="margin: 2px 0 0; font-size: 13.5px; color: #3E5566; white-space: nowrap">${summary}</p></div>
</div>
</section>
${(slots).map((s) => html`
<section id=${s.id} aria-label=${s.aria} style="padding: 10px 16px 4px">
<div style="position: sticky; top: 0; z-index: 2; padding-top: 8px; background: #FFFFFF">
<div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 14px; background: ${s.headBg}; border: 1px solid ${s.headBd}">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #FFFFFF; display: flex; align-items: center; justify-content: center"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg></span>
<div style="flex: 1; min-width: 0"><h3 style="margin: 0; font-size: 16.5px; font-weight: 700; white-space: nowrap">${s.label}</h3><p style="margin: 1px 0 0; font-size: 13px; color: #3E5566; white-space: nowrap">${s.sub}</p></div>
${(s.yours) ? html`<span class="anim-pop" style="flex: none; display: inline-flex; align-items: center; height: 26px; padding: 0 9px; border-radius: 8px; background: #003350; color: #FFFFFF; font-size: 12.5px; font-weight: 700; white-space: nowrap">Your order</span>` : null}
</div>
</div>
${(s.items).map((it) => html`
<div style="display: flex; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid #EDF1F4">
${(it.hasImg) ? html`<img src=${it.img} alt=${it.alt} style="width: 76px; height: 76px; flex: none; border-radius: 12px; object-fit: cover; opacity: ${it.op}" />` : null}
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px">
<span style="font-size: 15.5px; font-weight: 700; white-space: nowrap; color: ${it.fg}">${it.name}</span>
<span style="font-size: 13px; line-height: 1.4; color: #5B6E7C">${it.desc}</span>
<span style="margin-top: 2px; font-size: 15px; font-weight: 700; color: ${it.fg}">${it.price}</span>
</div>
${(it.soldOut) ? html`
<span style="flex: none; width: 104px; height: 44px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; background: #F2F5F8; color: #3E5566; font-size: 14px; font-weight: 700">Sold out</span>
` : null}
${(it.canAdd) ? html`
<button onClick=${it.add} aria-label=${it.addLabel} style="flex: none; width: 104px; height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 14.5px; font-weight: 700"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>Add</button>
` : null}
${(it.has) ? html`
<div class="anim-pop" role="group" aria-label=${it.qtyLabel} style="flex: none; width: 104px; height: 44px; display: flex; align-items: center; border-radius: 12px; background: #003350; color: #FFFFFF">
<button onClick=${it.dec} aria-label="Remove one" style="width: 36px; height: 44px; border: 0; background: none; color: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button>
<span key=${it.qty} class="anim-tick" style="flex: 1; text-align: center; font-size: 15px; font-weight: 800">${it.qty}</span>
<button onClick=${it.inc} aria-label="Add one" style="width: 36px; height: 44px; border: 0; background: none; color: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg></button>
</div>
` : null}
</div>
`)}
</section>
`)}
<p style="margin: 8px 16px 0; padding-right: 64px; padding-bottom: 96px; display: flex; gap: 8px; font-size: 13px; line-height: 1.45; color: #3E5566"><span style="flex: none; padding-top: 1px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg></span><span>Each pre-order is from one time slot. To order for another time, start a new order.</span></p>
</main>
${(cart.show) ? html`
<div class="anim-up" style="flex: none; padding: 12px 16px 20px; background: #FFFFFF; border-radius: 24px 24px 0 0; box-shadow: 0 -6px 24px rgba(0, 51, 80, 0.08)">
<a href="#review" style="display: flex; align-items: center; gap: 12px; height: 60px; box-sizing: border-box; padding: 0 16px 0 18px; border-radius: 16px; background: #003350; color: #FFFFFF; text-decoration: none">
<span style="display: flex; flex-direction: column; gap: 1px"><span style="font-size: 12.5px; font-weight: 600; color: #DCE6EE; white-space: nowrap">${cart.count}</span><span style="font-size: 17px; font-weight: 800">${cart.total}</span></span>
<span style="margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 700; white-space: nowrap">Review order<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></span>
</a>
</div>
` : null}

${(menu.open) ? html`
<button data-back class="anim-fade" onClick=${menu.close} aria-label="Close time slot list" tabindex="-1" style="position: absolute; inset: 0; z-index: 20; border: 0; padding: 0; background: rgba(0, 31, 51, 0.35); cursor: default"></button>
<nav class="anim-pop-br" aria-label="Jump to a time slot" style="position: absolute; right: 16px; bottom: ${menu.listBottom}; z-index: 21; width: min(276px, calc(100% - 32px)); box-sizing: border-box; padding: 8px; background: #FFFFFF; border-radius: 16px; box-shadow: 0 6px 16px rgba(0, 51, 80, 0.12)">
<p style="margin: 0; padding: 8px 10px 6px; font-size: 13px; font-weight: 600; color: #3E5566">Jump to a time slot</p>
${(slots).map((s) => html`
<a href=${s.href} onClick=${s.jump} style="display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 10px; border-radius: 12px; background: ${s.jumpBg}; color: #003350; text-decoration: none">
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 14.5px; font-weight: ${s.jumpFw}; white-space: nowrap">${s.label}</span><span style="font-size: 12px; color: #5B6E7C; white-space: nowrap">${s.period}</span></span>
<span style="flex: none; font-size: 13px; color: #3E5566; white-space: nowrap">${s.count}</span>
</a>
`)}
</nav>
` : null}
<button onClick=${menu.toggle} aria-label=${menu.fabLabel} aria-expanded=${menu.expanded} style="position: absolute; right: 16px; bottom: ${menu.fabBottom}; z-index: 22; width: 52px; height: 52px; border: 0; border-radius: 50%; background: #003350; color: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 0; box-shadow: 0 6px 14px rgba(0, 51, 80, 0.18)">${(menu.closed) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"></path><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"></path></svg>` : null}${(menu.open) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>` : null}</button>

${(toast.show) ? T.confirm(toast) : null}
</div>`;
};

// ---- src/templates/notifications.js
// P5 · Notifications. The pre-order alert card is from design-source/P5-Notifications.dc.html (converted, then edited).
// Filter chips (All, Regular order alerts, Pre-order alerts) sit under the header; notifications are grouped by day.
// Order updates use the same wording as Order details and open that order. Since v2.7 the alert card has no poster
// image; it shows the delivery time and the pre-order cut-off instead.
T.notifications = function (V) {
  const { sub, toggle, chips, groups, empty, showNote } = V;
  const ICON = {
    done: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`,
    wait: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 22h14"></path><path d="M5 2h14"></path><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"></path><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"></path></svg>`,
    pot: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h20"></path><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"></path><path d="m4 8 16-4"></path><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"></path></svg>`,
    box: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"></path><path d="M12 22V12"></path><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"></path><path d="m7.5 4.27 9 5.15"></path></svg>`,
    truck: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>`,
    clock: html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>`
  };
  const alertCard = () => html`<article style="padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05); display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; align-items: center; gap: 10px">
<img src="img/16be57878670c60bad6654abef797c15.jpg" alt="" style="width: 40px; height: 40px; flex: none; border-radius: 50%; object-fit: cover" />
<div style="flex: 1; min-width: 0"><p style="margin: 0; font-size: 13.5px; font-weight: 700; white-space: nowrap">Veetu Curry Express</p><p style="margin: 1px 0 0; font-size: 12.5px; color: #5B6E7C; white-space: nowrap">New pre-order</p></div>
<span role="img" aria-label="Unread" style="width: 9px; height: 9px; flex: none; border-radius: 50%; background: #E14062"></span>
</div>
<div><p style="margin: 0; font-size: 16px; font-weight: 700; letter-spacing: -0.01em">Sunday Spl. Breakfast is now live!</p><div style="margin-top: 8px; display: flex; flex-direction: column; gap: 5px"><span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600; white-space: nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>Delivery Sun, 22 Nov · 7:00 – 9:00 AM</span><span style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #3E5566; white-space: nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>Pre-order by Sun, 22 Nov · 6:00 AM</span></div></div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
<a href="#prebook" style="height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 12px; background: #003350; color: #FFFFFF; font-size: 14.5px; font-weight: 700; text-decoration: none; white-space: nowrap">View menu</a>
<button onClick=${toggle} aria-pressed=${sub.pressed} style="height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 12px; border: 1px solid ${sub.bd}; background: ${sub.bg}; color: #003350; font-size: 14.5px; font-weight: 700; white-space: nowrap"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.268 21a2 2 0 0 0 3.464 0"></path><path d="M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"></path><path d="m2 2 20 20"></path><path d="M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"></path></svg>${sub.label}</button>
</div>
${(sub.off) ? html`<p style="margin: 0; font-size: 13px; color: #3E5566">You won’t get pre-order alerts from Veetu Curry Express. Tap again to undo.</p>` : null}
</article>`;
  const update = (n) => html`<a href=${n.href} style="display: flex; gap: 12px; padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05); color: #003350; text-decoration: none">
<span style="width: 40px; height: 40px; flex: none; border-radius: 50%; background: ${n.icBg}; color: ${n.icFg}; display: flex; align-items: center; justify-content: center">${ICON[n.icon]}</span>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px">
<div style="display: flex; align-items: center; gap: 8px"><p style="margin: 0; flex: 1; min-width: 0; font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${n.title}</p>${n.time ? html`<span style="flex: none; font-size: 12px; color: #5B6E7C; white-space: nowrap">${n.time}</span>` : null}${n.unread ? html`<span role="img" aria-label="Unread" style="width: 9px; height: 9px; flex: none; border-radius: 50%; background: #E14062"></span>` : null}</div>
<p style="margin: 0; font-size: 13px; font-weight: 600; color: #3E5566; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${n.shop}</p>
<p style="margin: 2px 0 0; font-size: 13.5px; line-height: 1.45; color: #3E5566">${n.body}</p>
</div>
</a>`;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<div style="display: flex; align-items: center; gap: 4px; height: 56px; padding: 0 8px">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
<h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Notifications</h1>
</div>
<div role="tablist" aria-label="Show notifications" style="display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin-top: -2px; padding: 2px 16px 12px">
${chips.map((c) => html`<button role="tab" aria-selected=${c.selected} onClick=${c.pick} style="flex: none; height: 36px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 0 6px 0 11px; border-radius: 999px; border: 1px solid ${c.bd}; background: ${c.bg}; box-shadow: ${c.sh}; color: ${c.fg}; font-size: 13px; font-weight: ${c.fw}; white-space: nowrap">${c.label}<span style="min-width: 22px; height: 22px; box-sizing: border-box; padding: 0 6px; border-radius: 999px; background: ${c.countBg}; color: ${c.countFg}; font-size: 12px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center">${c.count}</span></button>`)}
</div>
</header>
<main key=${V.listKey} class="anim-fade" style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px; display: flex; flex-direction: column; gap: 12px">
${groups.map((g) => html`<p style="margin: 4px 0 0; font-size: 13px; font-weight: 700; color: #3E5566">${g.label}</p>
${g.items.map((n) => n.kind === 'alert' ? alertCard() : update(n))}`)}
${empty ? html`<div style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 28px 16px; border: 1.5px dashed #C9D5DD; border-radius: 16px; text-align: center"><p style="margin: 0; font-size: 15px; font-weight: 700">${empty.title}</p><p style="margin: 0; font-size: 13.5px; color: #3E5566">${empty.body}</p></div>` : null}
${showNote ? html`<p style="margin: 4px 0 0; display: flex; gap: 8px; font-size: 13px; line-height: 1.45; color: #3E5566"><span style="flex: none; padding-top: 1px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg></span><span>Pre-order alerts stay here until you clear them, so you can come back to a menu later.</span></p>` : null}
</main>
</div>`;
};

// ---- src/templates/order.js
// Generated from design-source/P4-OrderStatus.dc.html by tools/convert.py, then edited by hand.
T.order = function (V) {
  const { steps, v } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; display: flex; align-items: center; gap: 4px; height: 60px; box-sizing: border-box; padding: 0 8px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
<h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Order details</h1>
</header>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px; display: flex; flex-direction: column; gap: 12px">
${(v.changed) ? html`
<section role="status" style="display: flex; gap: 12px; padding: 14px; background: #FFF8EC; border: 1px solid #FDDAAF; border-radius: 16px">
<span style="width: 36px; height: 36px; flex: none; border-radius: 50%; background: #FDDAAF; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7A4A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg></span>
<div style="min-width: 0"><p style="margin: 0; font-size: 15px; font-weight: 700; color: #7A4A00">Delivery time updated</p><p style="margin: 4px 0 0; font-size: 13.5px; line-height: 1.45; color: #3E5566">${v.changedBody}</p></div>
</section>
` : null}
<section style="padding: 16px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; gap: 12px">
<span style="width: 48px; height: 48px; flex: none; border-radius: 50%; background: ${v.heroBg}; color: ${v.heroFg}; display: flex; align-items: center; justify-content: center">${(v.ic.wait) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 22h14"></path><path d="M5 2h14"></path><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"></path><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"></path></svg>` : null}${(v.ic.done) ? html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>` : null}${(v.ic.pot) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h20"></path><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"></path><path d="m4 8 16-4"></path><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"></path></svg>` : null}${(v.ic.box) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"></path><path d="M12 22V12"></path><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"></path><path d="m7.5 4.27 9 5.15"></path></svg>` : null}${(v.ic.truck) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>` : null}</span>
<div style="flex: 1; min-width: 0"><p style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.title}</p><p style="margin: 3px 0 0; min-height: 2.9em; font-size: 13.5px; line-height: 1.45; color: #3E5566; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden">${v.body}</p></div>
</div>
<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column">
${(steps).map((st) => html`
<li aria-current=${st.current} style="display: flex; gap: 12px">
<div style="width: 28px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px"><span style="width: 28px; height: 28px; box-sizing: border-box; flex: none; border-radius: 50%; background: ${st.bg}; border: 2px solid ${st.bd}; color: ${st.fg}; display: flex; align-items: center; justify-content: center">${(st.ic.done) ? html`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>` : null}${(st.ic.wait) ? html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 22h14"></path><path d="M5 2h14"></path><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"></path><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"></path></svg>` : null}${(st.ic.pot) ? html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h20"></path><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"></path><path d="m4 8 16-4"></path><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"></path></svg>` : null}${(st.ic.box) ? html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"></path><path d="M12 22V12"></path><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"></path><path d="m7.5 4.27 9 5.15"></path></svg>` : null}${(st.ic.truck) ? html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>` : null}${(st.ic.home) ? html`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>` : null}</span>${(st.hasLine) ? html`<span style="flex: 1; width: 2px; min-height: 14px; background: ${st.line}"></span>` : null}</div>
<div style="padding: 3px 0 ${st.pb}; min-width: 0"><p style="margin: 0; display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: ${st.fw}; color: ${st.tc}; white-space: nowrap">${st.title}${(st.updated) ? html`<span style="display: inline-flex; align-items: center; height: 20px; padding: 0 7px; border-radius: 6px; background: #FDDAAF; color: #7A4A00; font-size: 11px; font-weight: 800">Updated</span>` : null}</p>${(st.hasSub) ? html`<p style="margin: 2px 0 0; font-size: 13px; color: #5B6E7C; white-space: nowrap">${st.sub}</p>` : null}</div>
</li>
`)}
</ol>
</section>
<section style="padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; align-items: center; gap: 12px">
<img src=${v.img} alt="" style="width: 48px; height: 48px; flex: none; border-radius: 12px; object-fit: cover" />
<div style="min-width: 0"><p style="margin: 0; font-size: 15.5px; font-weight: 700; white-space: nowrap">${v.ctitle}</p><p style="margin: 2px 0 0; font-size: 13px; color: #3E5566; white-space: nowrap">${v.csub}</p></div>
</div>
<div style="height: 1px; background: #EDF1F4"></div>
${v.items.map((r) => html`<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14.5px; font-weight: 500"><span><span style="font-weight: 700">${r.qty} ×</span> ${r.name}</span><span style="font-weight: 600; white-space: nowrap">${r.line}</span></div>
`)}
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14.5px; font-weight: 700"><span>Item total</span><span style="font-weight: 700; white-space: nowrap">${v.total}</span></div>
<div style="height: 1px; background: #EDF1F4"></div>
<div style="display: flex; align-items: center; gap: 10px; font-size: 14px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3E5566" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg><span style="width: 78px; flex: none; font-size: 13px; color: #3E5566">Deliver to</span><span style="font-weight: 600; white-space: nowrap">105 Amalfi</span></div>
<div style="display: flex; align-items: center; gap: 10px; font-size: 14px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3E5566" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="12" x="2" y="6" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg><span style="width: 78px; flex: none; font-size: 13px; color: #3E5566">Payment</span><span style="font-weight: 600; white-space: nowrap">${v.pay}</span></div>
</section>
${(v.rate) ? html`<section style="padding: 12px 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px"><span style="font-size: 15px; font-weight: 700; white-space: nowrap">${v.rate.label}</span>${T.stars(v.rate)}</section>` : null}
${(v.canCancel) ? html`
<section style="display: flex; flex-direction: column; gap: 8px">
<button onClick=${v.cancelAsk} aria-haspopup="dialog" aria-expanded=${v.confirmAria} style="height: 48px; border-radius: 14px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #A81433; font-size: 15px; font-weight: 700">Cancel order</button>
<p style="margin: 0; text-align: center; font-size: 13px; color: #3E5566">${v.cancelNote}</p>
</section>
` : null}
</main>
${(v.confirming) ? html`<div class="anim-fade" style="position: absolute; inset: 0; z-index: 10; display: flex; flex-direction: column; background: rgba(0, 31, 51, 0.5)">
<button data-back onClick=${v.keep} aria-label="Keep my order" tabindex="-1" style="flex: 1; min-height: 0; border: 0; padding: 0; background: transparent; cursor: default"></button>
<div class="anim-sheet" role="dialog" aria-label="Cancel this order?" style="flex: none; padding: 8px 16px 24px; background: #FFFFFF; border-radius: 24px 24px 0 0; box-shadow: 0 -8px 30px rgba(0, 31, 51, 0.18)">
<span aria-hidden="true" style="display: block; width: 40px; height: 4px; margin: 0 auto 16px; border-radius: 999px; background: #C9D5DD"></span>
<div style="display: flex; align-items: flex-start; gap: 12px">
<span style="width: 44px; height: 44px; flex: none; border-radius: 50%; background: #FDF0F3; display: flex; align-items: center; justify-content: center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#A81433" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m15 9-6 6"></path><path d="m9 9 6 6"></path></svg></span>
<div style="flex: 1; min-width: 0"><h2 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em">Cancel this order?</h2><p style="margin: 4px 0 0; font-size: 13.5px; line-height: 1.45; color: #3E5566">${v.confirmBody}</p></div>
</div>
<div style="display: flex; align-items: center; gap: 12px; margin-top: 16px; padding: 12px; border-radius: 14px; background: #F2F5F8">
<img src=${v.img} alt="" style="width: 44px; height: 44px; flex: none; border-radius: 10px; object-fit: cover" />
<div style="flex: 1; min-width: 0"><p style="margin: 0; font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.ctitle}</p><p style="margin: 2px 0 0; font-size: 13px; color: #3E5566; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${v.confirmWhat}</p></div>
</div>
<div style="display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-top: 20px">
<button onClick=${v.keep} style="height: 50px; border-radius: 14px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 15px; font-weight: 700; white-space: nowrap">Keep my order</button>
<button onClick=${v.cancel} style="height: 50px; border-radius: 14px; border: 0; background: #A81433; color: #FFFFFF; font-size: 15px; font-weight: 700; white-space: nowrap">Cancel order</button>
</div>
</div>
</div>` : null}
${v.review && v.review.sheet ? T.rateSheet(v.review.sheet) : null}
${v.review && v.review.thanks ? T.thanks(v.review.thanks) : null}
</div>`;
};

// ---- src/templates/orders.js
// P9 · Orders (app only): the Orders tab. Two lists, In stock and Pre-orders. Current orders show their status;
// past orders show when they were delivered and, until rated, 1-5 stars that open a review sheet. Every card opens
// its Order details.
T.orders = function (v) {
  const current = (o) => html`<a href=${o.href} style="display: flex; flex-direction: column; gap: 12px; padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05); color: #003350; text-decoration: none">
<div style="display: flex; align-items: center; gap: 12px"><img src=${o.img} alt="" style="width: 48px; height: 48px; flex: none; border-radius: 12px; object-fit: cover" /><div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${o.shop}</span><span style="font-size: 13px; color: #3E5566; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${o.when}</span></div><span style="flex: none; font-size: 15px; font-weight: 700">${o.total}</span></div>
<p style="margin: 0; font-size: 13px; color: #5B6E7C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${o.items}</p>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 12px; border-top: 1px solid #EDF1F4">
<span style="display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 8px; background: ${o.chipBg}; color: ${o.chipFg}; font-size: 12.5px; font-weight: 700; white-space: nowrap"><span aria-hidden="true" style="width: 7px; height: 7px; border-radius: 50%; background: currentColor"></span>${o.status}</span>
<span style="display: inline-flex; align-items: center; gap: 2px; font-size: 13.5px; font-weight: 700; white-space: nowrap">Track order<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></span>
</div>
</a>`;
  // Past orders: shop and items, then when it was delivered. Until it is rated, a "Rate this order" row with stars
  // sits under that; tapping a star opens the review sheet, and once rated the row goes away (v2.8).
  const past = (o) => html`<div style="display: flex; flex-direction: column; gap: 12px; padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; box-shadow: 0 2px 10px rgba(0, 51, 80, 0.05); color: #003350">
<a href=${o.href} aria-label=${o.aria} style="display: flex; align-items: center; gap: 12px; color: inherit; text-decoration: none"><img src=${o.img} alt="" style="width: 48px; height: 48px; flex: none; border-radius: 12px; object-fit: cover" /><div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${o.shop}</span><span style="font-size: 13px; color: #5B6E7C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${o.items}</span></div><span style="flex: none; font-size: 15px; font-weight: 700">${o.total}</span></a>
<div style="display: flex; flex-direction: column; gap: 8px; padding-top: 12px; border-top: 1px solid #EDF1F4">
<a href=${o.href} tabindex="-1" style="display: flex; align-items: center; gap: 8px; min-width: 0; color: #003350; text-decoration: none; font-size: 13.5px; font-weight: 600; white-space: nowrap"><span aria-hidden="true" style="width: 22px; height: 22px; flex: none; border-radius: 50%; background: #E2F38E; color: #4F6200; display: flex; align-items: center; justify-content: center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg></span><span style="min-width: 0; overflow: hidden; text-overflow: ellipsis">${o.delivered}</span></a>
${o.rate.rated ? null : html`<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 2px; padding-top: 6px; border-top: 1px solid #EDF1F4">
<span style="font-size: 13.5px; font-weight: 600; color: #3E5566; white-space: nowrap">${o.rate.label}</span>
${T.stars(o.rate)}
</div>`}
</div>
</div>`;
  // Section titles are chips with a count, so Current and Past stand out from the cards.
  const section = (title, count, body) => html`<section aria-label=${title} style="display: flex; flex-direction: column; gap: 10px">
<h2 style="margin: 0; align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 32px; box-sizing: border-box; padding: 0 6px 0 14px; border-radius: 999px; background: #DCE6EE; color: #003350; font-size: 14px; font-weight: 700; white-space: nowrap">${title}<span style="min-width: 22px; height: 22px; box-sizing: border-box; padding: 0 7px; border-radius: 999px; background: #FFFFFF; font-size: 12.5px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center">${count}</span></h2>
${body}
</section>`;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<div style="display: flex; align-items: center; height: 56px; padding: 0 16px"><h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Orders</h1></div>
<div style="padding: 0 16px 12px">
<div role="group" aria-label="Show orders" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 4px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 14px">
<button onClick=${v.seg.goNow} aria-pressed=${v.seg.now.pressed} style="height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 10px; border: 0; border-radius: 10px; background: ${v.seg.now.bg}; color: ${v.seg.now.fg}; font-size: 14.5px; font-weight: ${v.seg.now.fw}; white-space: nowrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke=${v.seg.now.ic} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>In stock</button>
<button onClick=${v.seg.goPre} aria-pressed=${v.seg.pre.pressed} style="height: 44px; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 10px; border: 0; border-radius: 10px; background: ${v.seg.pre.bg}; color: ${v.seg.pre.fg}; font-size: 14.5px; font-weight: ${v.seg.pre.fw}; white-space: nowrap"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke=${v.seg.pre.ic} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"></path><path d="M16 2v4"></path><path d="M8 2v4"></path><path d="M3 10h5"></path><path d="M17.5 17.5 16 16.3V14"></path><circle cx="16" cy="16" r="6"></circle></svg>Pre-orders</button>
</div>
</div>
</header>
<main key=${v.listKey} class="anim-fade" style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 22px">
${section('Current', v.current.length, v.current.length ? v.current.map(current) : html`<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 22px 16px; border: 1.5px dashed #C9D5DD; border-radius: 16px; text-align: center">
<p style="margin: 0; font-size: 15px; font-weight: 700">${v.emptyTitle}</p>
<a href="#home" style="height: 40px; display: inline-flex; align-items: center; padding: 0 14px; border-radius: 12px; background: #003350; color: #FFFFFF; font-size: 14px; font-weight: 700; text-decoration: none; white-space: nowrap">${v.emptyCta}</a>
</div>`)}
${section('Past', v.past.length, v.past.map(past))}
</main>
${T.tabbar(v.tab)}
${v.review.sheet ? T.rateSheet(v.review.sheet) : null}
${v.review.thanks ? T.thanks(v.review.thanks) : null}
</div>`;
};

// ---- src/templates/p7.js
// The removed-link screen, assembled from design-source/P7-PreorderStates.dc.html.
T.unavailable = function () {
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; display: flex; align-items: center; gap: 4px; height: 60px; box-sizing: border-box; padding: 0 8px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
</header>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px; display: flex; flex-direction: column; gap: 12px">
<div style="padding: 24px 20px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center">
<span style="width: 56px; height: 56px; border-radius: 50%; background: #EEF3F7; display: flex; align-items: center; justify-content: center; margin-bottom: 6px"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path><path d="m14 14-4 4"></path><path d="m10 14 4 4"></path></svg></span>
<p style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em">This pre-order isn’t available</p>
<p style="margin: 0; font-size: 13.5px; line-height: 1.45; color: #3E5566">Veetu Curry Express has paused or removed it.</p>
<a href="#home" style="margin-top: 10px; height: 44px; display: inline-flex; align-items: center; padding: 0 18px; border-radius: 12px; background: #003350; color: #FFFFFF; font-size: 14.5px; font-weight: 700; text-decoration: none; white-space: nowrap">See other pre-orders</a>
</div>
</main>
</div>`;
};

// ---- src/templates/prebook.js
// Generated from design-source/P2-Prebook.dc.html by tools/convert.py, then edited by hand.
// v3.0: no poster row or pop-up, no menu title or helper lines; Home-style date row; meals are accordions.
T.prebook = function (V) {
  const { cart, days, menu, slots, sub, toast, toggleSub, today } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; position: relative; display: flex; flex-direction: column; background: #FFFFFF; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; display: flex; align-items: center; gap: 4px; height: 60px; box-sizing: border-box; padding: 0 8px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Veetu Curry Express</h1><span style="font-size: 12.5px; font-weight: 500; color: #5B6E7C; white-space: nowrap">Pre-order</span></div><button onClick=${toggleSub} aria-pressed=${sub.pressed} aria-label=${sub.aria} style="flex: none; height: 44px; display: inline-flex; align-items: center; padding: 0 4px; border: 0; background: none; color: #003350"><span style="height: 36px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 0 12px; border-radius: 999px; border: 1px solid ${sub.bd}; background: ${sub.bg}; font-size: 13.5px; font-weight: 700; white-space: nowrap">${(sub.on) ? html`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>` : null}${(sub.off) ? html`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>` : null}${sub.label}</span></button>
</header>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; scroll-behavior: smooth">
<section aria-label="Delivery day" style="padding-top: 16px">
<div style="padding: 0 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px"><h3 style="margin: 0; font-size: 14px; font-weight: 600; color: #3E5566">Delivery day</h3><button onClick=${today.go} disabled=${today.off} aria-label=${today.aria} style="flex: none; margin: -5px -4px 1px 0; height: 34px; box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; padding: 0 4px; border: 0; border-radius: 8px; background: none; color: ${today.fg}; font-size: 13.5px; font-weight: 700; white-space: nowrap; cursor: ${today.cursor}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>Today</button></div>
<div data-days style="display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 10px 16px 20px; margin-bottom: -14px">
${(days).map((d) => html`
<button onClick=${d.pick} disabled=${d.off} aria-pressed=${d.pressed} aria-label=${d.aria} style="flex: none; width: 56px; height: 64px; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 0; border-radius: 14px; border: 1px solid ${d.bd}; background: ${d.bg}; box-shadow: ${d.sh}; color: ${d.fg}"><span style="font-size: 12.5px; font-weight: 600">${d.wd}</span><span style="font-size: 18px; font-weight: ${d.fw}; line-height: 1.1">${d.n}</span><span aria-hidden="true" style="width: 5px; height: 5px; margin-top: 1px; border-radius: 50%; background: ${d.dot}"></span></button>
`)}
</div>
</section>
<section style="padding: 18px 16px 2px">
<h2 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em">Menu</h2>
</section>
${(slots).map((s) => html`
<section id=${s.id} aria-label=${s.aria} style="padding: 2px 16px ${s.padBottom}">
<div style="position: sticky; top: 0; z-index: 2; padding-top: 8px; background: #FFFFFF">
<button onClick=${s.toggle} aria-expanded=${s.expanded} aria-controls=${s.id + '-items'} style="width: 100%; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 14px; background: ${s.headBg}; border: 1px solid ${s.headBd}; color: #003350; text-align: left">
<span style="width: 36px; height: 36px; flex: none; border-radius: 10px; background: #FFFFFF; color: #003350; display: flex; align-items: center; justify-content: center">${(s.ic.tiffin) ? html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v8"></path><path d="m4.93 10.93 1.41 1.41"></path><path d="M2 18h2"></path><path d="M20 18h2"></path><path d="m19.07 10.93-1.41 1.41"></path><path d="M22 22H2"></path><path d="m8 6 4-4 4 4"></path><path d="M16 18a4 4 0 0 0-8 0"></path></svg>` : null}${(s.ic.lunch) ? html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>` : null}${(s.ic.snacks) ? html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v2"></path><path d="M14 2v2"></path><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"></path><path d="M6 2v2"></path></svg>` : null}${(s.ic.dinner) ? html`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>` : null}</span>
<div style="flex: 1; min-width: 0"><h3 style="margin: 0; font-size: 16.5px; font-weight: 700; white-space: nowrap">${s.label}</h3><p style="margin: 1px 0 0; font-size: 13px; color: #3E5566; white-space: nowrap">${s.sub}</p></div>
${(s.yours) ? html`<span class="anim-pop" style="flex: none; display: inline-flex; align-items: center; height: 26px; padding: 0 9px; border-radius: 8px; background: #003350; color: #FFFFFF; font-size: 12.5px; font-weight: 700; white-space: nowrap">Your order</span>` : null}
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; transform: rotate(${s.open ? '180deg' : '0deg'}); transition: transform 0.2s ease"><path d="m6 9 6 6 6-6"></path></svg>
</button>
</div>
${(s.open) ? html`<div id=${s.id + '-items'} class="anim-fade">
${(s.items).map((it) => html`
<div style="display: flex; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid #EDF1F4">
${(it.hasImg) ? html`<img src=${it.img} alt=${it.alt} style="width: 76px; height: 76px; flex: none; border-radius: 12px; object-fit: cover; opacity: ${it.op}" />` : null}
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px">
<span style="font-size: 15.5px; font-weight: 700; white-space: nowrap; color: ${it.fg}">${it.name}</span>
<span style="font-size: 13px; line-height: 1.4; color: #5B6E7C">${it.desc}</span>
<span style="margin-top: 2px; font-size: 15px; font-weight: 700; color: ${it.fg}">${it.price}</span>
</div>
${(it.soldOut) ? html`
<span style="flex: none; width: 104px; height: 44px; display: inline-flex; align-items: center; justify-content: center; border-radius: 12px; background: #F2F5F8; color: #3E5566; font-size: 14px; font-weight: 700">Sold out</span>
` : null}
${(it.canAdd) ? html`
<button onClick=${it.add} aria-label=${it.addLabel} style="flex: none; width: 104px; height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350; font-size: 14.5px; font-weight: 700"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>Add</button>
` : null}
${(it.has) ? html`
<div class="anim-pop" role="group" aria-label=${it.qtyLabel} style="flex: none; width: 104px; height: 44px; box-sizing: border-box; display: flex; align-items: center; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350">
<button onClick=${it.dec} aria-label="Remove one" style="width: 36px; height: 42px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button>
<span key=${it.qty} class="anim-tick" style="flex: 1; text-align: center; font-size: 15px; font-weight: 800">${it.qty}</span>
<button onClick=${it.inc} aria-label="Add one" style="width: 36px; height: 42px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg></button>
</div>
` : null}
</div>
`)}
</div>` : null}
</section>
`)}
<div aria-hidden="true" style="height: 96px"></div>
</main>
${(cart.show) ? html`
<div class="anim-up" style="flex: none; padding: 12px 16px 20px; background: #FFFFFF; border-radius: 24px 24px 0 0; box-shadow: 0 -6px 24px rgba(0, 51, 80, 0.08)">
<a href="#review" style="display: flex; align-items: center; gap: 12px; height: 60px; box-sizing: border-box; padding: 0 16px 0 18px; border-radius: 16px; background: #003350; color: #FFFFFF; text-decoration: none">
<span style="display: flex; flex-direction: column; gap: 1px"><span style="font-size: 12.5px; font-weight: 600; color: #DCE6EE">${cart.count}</span><span style="font-size: 17px; font-weight: 800">${cart.total}</span></span>
<span style="margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 700">Review order<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></span>
</a>
</div>
` : null}
${(menu.open) ? html`
<button data-back class="anim-fade" onClick=${menu.close} aria-label="Close meal list" tabindex="-1" style="position: absolute; inset: 0; z-index: 20; border: 0; padding: 0; background: rgba(0, 31, 51, 0.35); cursor: default"></button>
<nav class="anim-pop-br" aria-label="Jump to a meal" style="position: absolute; right: 16px; bottom: ${menu.listBottom}; z-index: 21; width: min(276px, calc(100% - 32px)); box-sizing: border-box; padding: 8px; background: #FFFFFF; border-radius: 16px; box-shadow: 0 6px 16px rgba(0, 51, 80, 0.12)">
<p style="margin: 0; padding: 8px 10px 6px; font-size: 13px; font-weight: 600; color: #3E5566">Jump to a meal</p>
${(slots).map((s) => html`
<a href=${s.href} onClick=${s.jump} style="display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 10px; border-radius: 12px; background: ${s.jumpBg}; color: #003350; text-decoration: none">
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 14.5px; font-weight: ${s.jumpFw}; white-space: nowrap">${s.label}</span><span style="font-size: 12px; color: #5B6E7C; white-space: nowrap">${s.period}</span></span>
<span style="flex: none; font-size: 13px; color: #3E5566; white-space: nowrap">${s.count}</span>
</a>
`)}
</nav>
` : null}
<button onClick=${menu.toggle} aria-label=${menu.fabLabel} aria-expanded=${menu.expanded} style="position: absolute; right: 16px; bottom: ${menu.fabBottom}; z-index: 22; width: 52px; height: 52px; border: 0; border-radius: 50%; background: #003350; color: #FFFFFF; display: flex; align-items: center; justify-content: center; padding: 0; box-shadow: 0 6px 14px rgba(0, 51, 80, 0.18)">${(menu.closed) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v14"></path><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"></path></svg>` : null}${(menu.open) ? html`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>` : null}</button>

${(toast.show) ? T.confirm(toast) : null}
</div>`;
};

// ---- src/templates/rate.js
// Review sheet and "Thank you for the review" pop-up (v2.8, user request), used by Orders (P9) and Order details (P4).
// The sheet opens when a star is tapped: the stars (tapped one pre-selected), an optional review and Submit.
// r = { title, sub, img, stars: [{ label, checked, fill, stroke, pick }], word, text, input, can, close, submit }
const STAR_PATH = 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z';

T.rateSheet = function (r) {
  return html`<div class="anim-fade" style="position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; background: rgba(0, 31, 51, 0.5)">
<button data-back onClick=${r.close} aria-label="Close review" tabindex="-1" style="flex: 1; min-height: 0; border: 0; padding: 0; background: transparent; cursor: default"></button>
<div class="anim-sheet" role="dialog" aria-label=${r.title} style="flex: none; padding: 8px 16px 24px; background: #FFFFFF; border-radius: 24px 24px 0 0; box-shadow: 0 -8px 30px rgba(0, 31, 51, 0.18); color: #003350">
<span aria-hidden="true" style="display: block; width: 40px; height: 4px; margin: 0 auto 14px; border-radius: 999px; background: #C9D5DD"></span>
<div style="display: flex; align-items: center; gap: 12px">
<img src=${r.img} alt="" style="width: 48px; height: 48px; flex: none; border-radius: 12px; object-fit: cover" />
<div style="flex: 1; min-width: 0"><h2 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${r.title}</h2><p style="margin: 2px 0 0; font-size: 13px; color: #5B6E7C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${r.sub}</p></div>
<button onClick=${r.close} aria-label="Close" style="width: 44px; height: 44px; flex: none; align-self: flex-start; margin: -6px -10px 0 0; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 12px; background: none; color: #003350; padding: 0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button>
</div>
<div role="radiogroup" aria-label="Your rating" style="display: flex; justify-content: center; gap: 4px; margin-top: 20px">
${r.stars.map((s) => html`<button role="radio" aria-checked=${s.checked} aria-label=${s.label} onClick=${s.pick} style="width: 50px; height: 50px; border: 0; padding: 0; border-radius: 12px; background: none; display: flex; align-items: center; justify-content: center"><svg width="36" height="36" viewBox="0 0 24 24" fill=${s.fill} stroke=${s.stroke} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${STAR_PATH}></path></svg></button>`)}
</div>
<p key=${r.word} class="anim-tick" style="margin: 4px 0 0; text-align: center; font-size: 15px; font-weight: 700">${r.word}</p>
<label style="display: block; margin-top: 18px"><span style="display: block; margin-bottom: 8px; font-size: 13px; font-weight: 600; color: #3E5566">Your review (optional)</span><textarea value=${r.text} onInput=${r.input} rows="4" maxlength="300" placeholder="What did you like? What could be better?" style="display: block; width: 100%; height: 104px; box-sizing: border-box; padding: 12px 14px; border: 1px solid #E3E9EE; border-radius: 14px; background: #FFFFFF; color: #003350; font: inherit; font-size: 15px; line-height: 1.45; resize: none; outline: none"></textarea></label>
<button onClick=${r.submit} disabled=${!r.can} style="width: 100%; height: 52px; margin-top: 18px; border: 0; border-radius: 14px; background: ${r.can ? '#003350' : '#E3E9EE'}; color: ${r.can ? '#FFFFFF' : '#8496A3'}; font-size: 16px; font-weight: 700">Submit review</button>
</div>
</div>`;
};

// The small pop-up after Submit: a gold star badge pops in, then the given stars fill one by one. It fades out
// after about 1.5 s and is removed at 1.8 s. t = { key, stars: [{ on }] }
T.thanks = function (t) {
  return html`<div key=${t.key} class="thanks" role="status" aria-live="polite" style="position: absolute; inset: 0; z-index: 35; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; background: rgba(0, 31, 51, 0.2); pointer-events: none">
<div class="thanks-card" style="width: 264px; box-sizing: border-box; padding: 24px 20px 22px; background: #FFFFFF; border-radius: 24px; box-shadow: 0 12px 40px rgba(0, 31, 51, 0.3); display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; color: #003350">
<span class="thanks-badge" style="width: 64px; height: 64px; margin-bottom: 4px; border-radius: 50%; background: #F8C800; display: flex; align-items: center; justify-content: center"><svg class="thanks-star" width="34" height="34" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></span>
<p style="margin: 0; font-size: 18px; font-weight: 800; letter-spacing: -0.01em">Thank you for the review!</p>
<span class="thanks-stars" aria-hidden="true" style="display: flex; gap: 4px">${t.stars.map((s) => html`<svg width="18" height="18" viewBox="0 0 24 24" fill=${s.on ? '#F8C800' : 'none'} stroke=${s.on ? '#A87C00' : '#C9D5DD'} stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d=${STAR_PATH}></path></svg>`)}</span>
</div>
</div>`;
};

// ---- src/templates/review.js
// Generated from design-source/P3-ReviewOrder.dc.html by tools/convert.py, then edited by hand.
T.review = function (V) {
  const { head, cta, empty, rows, total } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; display: flex; align-items: center; gap: 4px; height: 60px; box-sizing: border-box; padding: 0 8px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
<h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Review order</h1>
</header>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px; display: flex; flex-direction: column; gap: 12px">
<section style="padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; flex-direction: column; gap: 12px">
<div style="display: flex; align-items: center; gap: 12px">
<img src=${head.img} alt="" style="width: 56px; height: 56px; flex: none; border-radius: 12px; object-fit: cover" />
<div style="min-width: 0"><p style="margin: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">${head.title}</p><p style="margin: 2px 0 0; font-size: 13px; color: #3E5566; white-space: nowrap">${head.sub}</p></div>
</div>
<div style="height: 1px; background: #EDF1F4"></div>
<div style="display: flex; align-items: center; gap: 10px; font-size: 14px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3E5566" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg><span style="width: 78px; flex: none; font-size: 13px; color: #3E5566">Delivery</span><span style="font-weight: 600; white-space: nowrap">${head.when}</span></div>
<div style="display: flex; align-items: center; gap: 10px; font-size: 14px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3E5566" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg><span style="width: 78px; flex: none; font-size: 13px; color: #3E5566">Deliver to</span><span style="font-weight: 600; white-space: nowrap">105 Amalfi</span></div>
</section>
<section style="padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; flex-direction: column; gap: 10px">
<h2 style="margin: 0 0 2px; font-size: 15px; font-weight: 700">Your items</h2>
${(rows).map((r) => html`
<div style="display: flex; align-items: center; gap: 12px">
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">${r.name}</span><span style="font-size: 13px; color: #5B6E7C; white-space: nowrap">${r.each}</span></div>
<div role="group" aria-label=${r.qtyLabel} style="flex: none; width: 116px; height: 40px; box-sizing: border-box; display: flex; align-items: center; border-radius: 12px; border: 1px solid #C9D5DD; background: #FFFFFF; color: #003350">
<button onClick=${r.dec} aria-label=${r.decLabel} style="width: 40px; height: 38px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path></svg></button>
<span key=${r.qty} class="anim-tick" style="flex: 1; text-align: center; font-size: 15px; font-weight: 800">${r.qty}</span>
<button onClick=${r.inc} aria-label="Add one" style="width: 40px; height: 38px; border: 0; background: none; color: #003350; display: flex; align-items: center; justify-content: center; padding: 0"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg></button>
</div>
<span style="width: 56px; flex: none; text-align: right; font-size: 14.5px; font-weight: 700; white-space: nowrap">${r.line}</span>
</div>
`)}
${(empty) ? html`<p style="margin: 0; font-size: 13.5px; color: #3E5566">No items. <a href="#back" style="font-weight: 700">Add items from the menu</a></p>` : null}
<div style="height: 1px; background: #EDF1F4"></div>
<div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14.5px; font-weight: 700"><span>Item total</span><span style="font-weight: 700; white-space: nowrap">${total}</span></div>
</section>
<section style="padding: 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; flex-direction: column; gap: 10px"><h2 style="margin: 0; font-size: 15px; font-weight: 700">Payment</h2>
<div role="radio" aria-checked="true" style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 12px; border: 1px solid #B3C2CB; background: #EEF3F7">
<span style="width: 40px; height: 40px; flex: none; border-radius: 12px; background: #FFFFFF; display: flex; align-items: center; justify-content: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="12" x="2" y="6" rx="2"></rect><circle cx="12" cy="12" r="2"></circle><path d="M6 12h.01M18 12h.01"></path></svg></span>
<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 700">Pay on delivery</span><span style="font-size: 13px; color: #3E5566">Pay ${total} when your order arrives</span></span>
<span aria-hidden="true" style="width: 22px; height: 22px; flex: none; box-sizing: border-box; border-radius: 50%; border: 2px solid #003350; display: flex; align-items: center; justify-content: center"><span style="width: 10px; height: 10px; border-radius: 50%; background: #003350"></span></span>
</div>
<p style="margin: 0; font-size: 13px; color: #5B6E7C">Pre-orders are paid on delivery only.</p>
</section>
<section style="padding: 14px 16px; background: #EEF3F7; border-radius: 16px; display: flex; flex-direction: column; gap: 10px">
<h2 style="margin: 0; font-size: 15px; font-weight: 700">How pre-orders work</h2>
<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; font-size: 13.5px; line-height: 1.45; color: #3E5566">
<li style="display: flex; gap: 10px"><span style="flex: none; padding-top: 1px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></span><span>${head.shop} confirms your order. We’ll let you know when they do.</span></li>
<li style="display: flex; gap: 10px"><span style="flex: none; padding-top: 1px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></span><span>You can cancel until ${head.shop} accepts your order.</span></li>
<li style="display: flex; gap: 10px"><span style="flex: none; padding-top: 1px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></span><span>If the delivery time changes, we’ll tell you straight away.</span></li>
</ul>
</section>
</main>
<div style="flex: none; padding: 12px 16px 20px; background: #FFFFFF; border-radius: 24px 24px 0 0; box-shadow: 0 -6px 24px rgba(0, 51, 80, 0.08)">
<a href="#" onClick=${cta.go} aria-disabled=${cta.disabled} style="display: flex; align-items: center; justify-content: center; height: 52px; border-radius: 14px; background: ${cta.bg}; color: ${cta.fg}; font-size: 16px; font-weight: 700; text-decoration: none; white-space: nowrap">${cta.label}</a>
</div>
</div>`;
};

// ---- src/templates/shops.js
// Generated from design-source/P6-PreorderAlerts.dc.html by tools/convert.py, then edited by hand.
T.shops = function (V) {
  const { sub, toggle } = V;
  return html`<div style="width: 100%; height: 100%; box-sizing: border-box; display: flex; flex-direction: column; background: #F2F5F8; color: #003350; font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; overflow: hidden">
<header style="flex: none; display: flex; align-items: center; gap: 4px; height: 60px; box-sizing: border-box; padding: 0 8px; background: #FFFFFF; border-bottom: 1px solid #EDF1F4">
<a href="#back" aria-label="Back" style="width: 44px; height: 44px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 12px; color: #003350"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></a>
<h1 style="margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">Subscribed shops</h1>
</header>
<main style="flex: 1; min-height: 0; overflow-y: auto; scrollbar-width: none; padding: 16px; display: flex; flex-direction: column; gap: 12px">
<p style="margin: 0; font-size: 13.5px; line-height: 1.45; color: #3E5566">Shops you subscribe to send you an alert when they open a new pre-order menu.</p>
<section style="padding: 12px 14px; background: #FFFFFF; border: 1px solid #E3E9EE; border-radius: 16px; display: flex; align-items: center; gap: 12px">
<img src="img/16be57878670c60bad6654abef797c15.jpg" alt="" style="width: 48px; height: 48px; flex: none; border-radius: 12px; object-fit: cover" />
<div style="flex: 1; min-width: 0"><p style="margin: 0; font-size: 15.5px; font-weight: 700; white-space: nowrap">Veetu Curry Express</p></div>
<button onClick=${toggle} style="flex: none; height: 44px; padding: 0 14px; border-radius: 12px; border: 1px solid ${sub.bd}; background: ${sub.bg}; color: ${sub.fg}; font-size: 14px; font-weight: 700; white-space: nowrap">${sub.action}</button>
</section>
<section style="display: flex; gap: 10px; padding: 14px 16px; background: #EEF3F7; border-radius: 16px; font-size: 13.5px; line-height: 1.45; color: #3E5566"><span style="flex: none; padding-top: 1px"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#003350" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg></span><span>Shops can also add you using your phone number. You can unsubscribe from any shop at any time.</span></section>
</main>
</div>`;
};

// ---- src/templates/stars.js
// Star rating used on Orders (P9) and Order details (P4). Tap a star to rate; after that it is read-only.
// r = { rated, value, aria, stars: [{ fill, stroke, label, pick }] }
T.stars = function (r) {
  const icon = (s) => html`<svg width="22" height="22" viewBox="0 0 24 24" fill=${s.fill} stroke=${s.stroke} stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg>`;
  // Once rated, the rating shows as a read-only chip, like the shop rating chips on Home: "★ 4".
  if (r.rated) {
    return html`<span role="img" aria-label=${r.aria} class="anim-pop" style="flex: none; display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 10px; border-radius: 8px; background: #F8C800; color: #003350; font-size: 14px; font-weight: 800; white-space: nowrap"><svg width="13" height="13" viewBox="0 0 24 24" fill="#003350" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>${r.value}</span>`;
  }
  return html`<div role="radiogroup" aria-label=${r.aria} style="display: flex; margin-right: -6px">
${r.stars.map((s) => html`<button role="radio" aria-checked="false" aria-label=${s.label} onClick=${s.pick} style="width: 36px; height: 36px; border: 0; padding: 0; background: none; display: flex; align-items: center; justify-content: center">${icon(s)}</button>`)}
</div>`;
};

// ---- src/templates/tabbar.js
// Bottom navigation shared by Home (P1e) and Account (P8). Styles follow P1e's nav, a little taller:
// 10px top padding and 52 x 34 icon backgrounds.
// v = { active: 'home' | 'orders' | 'account' }
T.tabbar = function (v) {
  const icon = {
    home: (on) => on
      ? html`<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 10.6 12 3l9 7.6V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.2H9v6.2H4.5A1.5 1.5 0 0 1 3 20z"></path></svg>`
      : html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>`,
    orders: () => html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"></path><path d="M12 22V12"></path><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"></path></svg>`,
    account: () => html`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4.5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>`,
  };
  const item = (key, href, label, cls, aria) => {
    const on = v.active === key;
    return html`<a href=${href} class=${cls || null} aria-label=${aria || null} aria-current=${on ? 'page' : null} style="display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 2px 0; text-decoration: none; color: ${on ? '#003350' : '#5B6E7C'}; font-size: 12.5px; font-weight: ${on ? '700' : '600'}"><span style="width: 52px; height: 34px; border-radius: 13px; background: ${on ? '#003350' : '#F2F5F8'}; color: ${on ? '#FFFFFF' : '#3E5566'}; display: flex; align-items: center; justify-content: center; box-shadow: ${on ? '0 3px 8px rgba(0, 51, 80, 0.18)' : 'none'}">${icon[key](on)}</span>${label}</a>`;
  };
  return html`<nav aria-label="Main" style="display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); padding: 10px 8px 8px; background: #FFFFFF; border-radius: 20px 20px 0 0; box-shadow: 0 -2px 14px rgba(0, 31, 51, 0.10)">
${item('home', '#home', 'Explore')}
${item('orders', '#orders', 'Orders')}
${item('account', '#account', 'Account')}
</nav>`;
};

// ---- src/screens/home.js
// P1e · Home · Pre-order by day. Logic from design-source/P1e-PreorderByDay.dc.html; the order now lives in S.order.
const scrollToShops = (from) => {
  const main = from && from.closest('main');
  const head = main && main.querySelector('[data-anchor="shops"]');
  if (!head) return;
  const top = main.scrollTop + head.getBoundingClientRect().top - main.getBoundingClientRect().top;
  main.scrollTo({ top: top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
SC.home = class extends Component {
  constructor(props) {
    super(props);
    this.state = { cat: 'all', filter: 'pre', day: 2, quick: '', menus: false, sheet: false, draft: '', sort: 'rec', sortDraft: 'rec', ask: null };
  }
  preVals() {
    const { WD, WDL, MON, NOW, tm, span } = D;
    const QUICK = [{ k: '4', label: 'Within 4 business hours', until: NOW + 240 }, { k: '8', label: 'Within 8 hours', until: NOW + 480 }, { k: 'today', label: 'Today', until: 1440 }];
    const q = QUICK.find((x) => x.k === this.state.quick);
    const dayShops = (i, until) => D.SHOPS.map((v) => ({ v: v, win: D.windows(v, i, until) })).filter((x) => x.win.length > 0);
    const days = [];
    for (let i = 0; i < 14; i++) {
      const dt = D.dateOf(i);
      const w = dt.getDay();
      const isOpen = dayShops(i).length > 0;
      const on = this.state.day === i;
      days.push({
        wd: WD[w], n: String(dt.getDate()), off: !isOpen, pressed: on ? 'true' : 'false', dot: i === 0 ? '#003350' : 'transparent',
        aria: (i === 0 ? 'Today, ' : '') + WDL[w] + ', ' + dt.getDate() + ' ' + MON[dt.getMonth()] + (isOpen ? '' : ', no pre-orders'),
        bg: on ? '#EEF3F7' : (isOpen ? '#FFFFFF' : '#F2F5F8'),
        bd: on ? '#B3C2CB' : (isOpen ? '#E3E9EE' : '#F2F5F8'),
        sh: on ? '0 0 0 1px #B3C2CB, 0 6px 16px rgba(0, 51, 80, 0.12)' : 'none',
        fg: isOpen ? '#003350' : '#5B6E7C', fw: on ? '800' : '700',
        pick: () => { if (isOpen) this.setState({ day: i, quick: '' }); }
      });
    }
    const di = q ? 0 : this.state.day;
    const d = D.dateOf(di);
    const w = d.getDay();
    const showMenus = !!this.state.menus;
    let list = dayShops(di, q ? q.until : undefined);
    // Sort: Recommended keeps the usual order (today: soonest first); Earliest delivery; Highest rated (unrated shops last).
    const SORTS = [{ k: 'rec', label: 'Recommended' }, { k: 'early', label: 'Earliest delivery' }, { k: 'rated', label: 'Highest rated' }];
    const sortKey = this.state.sort || 'rec';
    const byTime = (a, b) => a.win[0].from - b.win[0].from;
    const rate = (x) => (x.v.rating ? parseFloat(x.v.rating) : -1);
    if (sortKey === 'early' || (sortKey === 'rec' && di === 0)) list = list.slice().sort(byTime);
    else if (sortKey === 'rated') list = list.slice().sort((a, b) => rate(b) - rate(a) || byTime(a, b));
    const od = S.order;
    const ask = this.state.ask;
    const oCount = O.count(od);
    const dShort = (i) => { const x = D.dateOf(i); return i === 0 ? 'today' : WD[x.getDay()] + ' ' + x.getDate() + ' ' + MON[x.getMonth()]; };
    const vendors = list.map((x) => {
      const v = x.v;
      const first = x.win[0];
      const last = x.win[x.win.length - 1];
      const cutTxt = di === 0 && !first.before ? tm(first.cut) + ' today' : (first.before ? WD[(w + 6) % 7] : WD[w]) + ', ' + tm(first.cut);
      const hasMenu = showMenus && !!D.CARD[v.key];
      const keys = hasMenu ? D.cardKeys(v.key) : [];
      const its = keys.map((k) => D.item(v.key, k));
      const photos = its.length > 0 && its.every((it) => !!it.img);
      const sameOrder = !!od && od.shop === v.key && od.day === di;
      const mine = hasMenu && sameOrder;
      const asking = hasMenu && !!ask && !!od && ask.shop === v.key && ask.day === di;
      // Veetu opens its Prebook page (P2) for this day, with the poster closed.
      const menuHref = v.key === 'veetu' ? '#prebook-' + di : '#';
      return {
        name: v.name, img: v.img, alt: v.alt, href: menuHref,
        offer: v.offer || '', hasOffer: !!v.offer, rating: v.rating || '', count: v.count || '', hasRating: !!v.rating,
        tag: v.tag || '', hasTag: !!v.tag, tagBg: v.tagBg || 'transparent', tagStar: !!v.tagStar, self: !!v.self,
        slot: 'Delivery ' + span(first.from, last.to), cutoff: 'Order by ' + cutTxt,
        menu: hasMenu, plain: !hasMenu,
        sub: hasMenu ? D.KIND[v.key] + ' · Order by ' + cutTxt : '',
        tiles: photos, rows: hasMenu && !photos, ctaPad: photos ? '12px' : '4px',
        menuItems: its.map((it, k) => {
          const key = keys[k];
          const qn = mine ? (od.items[key] || 0) : 0;
          return Object.assign({}, it, {
            price: D.inr(it.price),
            bd: k === 0 ? 'transparent' : '#EDF1F4', canAdd: qn === 0, has: qn > 0, qty: String(qn),
            addLabel: 'Add ' + it.name + ', ' + D.inr(it.price), qtyLabel: it.name + ', ' + qn + ' in your order',
            add: () => {
              // Veetu's items each belong to a meal on its Prebook page (P2), so its orders keep to one meal time;
              // other shops have one window a day.
              const o = S.order;
              const veetu = v.key === 'veetu';
              const g = veetu ? O.mealOf(key) : null;
              if (!o) {
                S.order = { shop: v.key, day: di, items: { [key]: 1 }, src: veetu ? 'prebook' : 'card', grp: g };
              } else if (o.shop === v.key && o.day === di) {
                if (veetu && !O.fits(o, 'prebook', g)) return this.setState({ ask: { shop: v.key, day: di, key: key, kind: 'slot', g: g } });
                S.order = Object.assign({}, o, { items: Object.assign({}, o.items, { [key]: 1 }) }, veetu ? { src: 'prebook', grp: g } : {});
              } else return this.setState({ ask: { shop: v.key, day: di, key: key, kind: 'order' } });
              this.setState({ ask: null });
              S.update();
            },
            inc: () => { this.setState({ ask: null }); O.setQty(key, qn + 1); },
            dec: () => { this.setState({ ask: null }); O.setQty(key, qn - 1); }
          });
        }),
        cta: 'View more',
        yours: mine, cardBd: mine ? '#B3C2CB' : '#E3E9EE',
        cardSh: mine ? '0 0 0 1px #B3C2CB, 0 6px 16px rgba(0, 51, 80, 0.12)' : '0 2px 10px rgba(0, 51, 80, 0.05)',
        asking: asking,
        askBody: !asking ? '' : (ask.kind === 'slot'
          ? 'Your order is for ' + O.timeLabel(od) + '. To add items from ' + D.MEALS.find((m) => m.id === ask.g).label + ', start a new order.'
          : O.askBody(od, v.key, di)),
        keep: () => this.setState({ ask: null }),
        swap: () => {
          const a = this.state.ask;
          if (!a) return;
          const veetu = a.shop === 'veetu';
          S.order = { shop: a.shop, day: a.day, items: { [a.key]: 1 }, src: veetu ? 'prebook' : 'card', grp: veetu ? O.mealOf(a.key) : null };
          this.setState({ ask: null });
          S.update();
        }
      };
    });
    // Adding from another shop, day or meal asks first, in a pop-up over the screen.
    const askPop = ask && od ? {
      title: 'Start a new order?',
      body: ask.kind === 'slot'
        ? 'Your order is for ' + O.timeLabel(od) + '. To add items from ' + D.MEALS.find((m) => m.id === ask.g).label + ', start a new order.'
        : O.askBody(od, ask.shop, ask.day),
      keep: () => this.setState({ ask: null }),
      swap: () => {
        const a = this.state.ask;
        if (!a) return;
        const veetu = a.shop === 'veetu';
        S.order = { shop: a.shop, day: a.day, items: { [a.key]: 1 }, src: veetu ? 'prebook' : 'card', grp: veetu ? O.mealOf(a.key) : null };
        this.setState({ ask: null });
        S.update();
      }
    } : null;
    const n = vendors.length;
    const shops = n + (n === 1 ? ' shop' : ' shops');
    const listTitle = q && q.k !== 'today' ? shops + ' within ' + q.label.slice(7) : (di === 0 ? shops + ' later today' : shops + ' on ' + WDL[w]);
    const dayLong = q && q.k !== 'today' ? 'By ' + tm(q.until) + ' today' : (di === 0 ? 'Today, ' : WDL[w] + ', ') + d.getDate() + ' ' + MON[d.getMonth()];
    const draft = this.state.draft || '';
    const plural = (c) => c + (c === 1 ? ' shop' : ' shops');
    const OPTS = [{ k: '', label: 'Any day', sub: 'Pick a day from the dates' }].concat(QUICK.map((x) => ({
      k: x.k, label: x.label,
      sub: (x.k === 'today' ? 'Any time later today' : 'Delivery by ' + tm(x.until) + ' today') + ' · ' + plural(dayShops(0, x.until).length)
    })));
    const options = OPTS.map((o) => {
      const on = draft === o.k;
      return {
        label: o.label, sub: o.sub, pressed: on ? 'true' : 'false', fw: on ? '700' : '600',
        bg: on ? '#EEF3F7' : '#FFFFFF', bd: on ? '#B3C2CB' : '#E3E9EE', sh: on ? '0 0 0 1px #B3C2CB' : 'none',
        rc: on ? '#003350' : '#8496A3', dot: on ? '#003350' : 'transparent',
        pick: () => this.setState({ draft: o.k })
      };
    });
    const dq = QUICK.find((x) => x.k === draft);
    const sorted = sortKey !== 'rec';
    const active = (!!q || sorted) && this.state.filter === 'pre';
    const onCount = (!!q ? 1 : 0) + (sorted ? 1 : 0);
    const sortDraft = this.state.sortDraft || 'rec';
    const fsheet = {
      open: () => { if (this.state.filter === 'pre') this.setState({ sheet: true, draft: this.state.quick || '', sortDraft: this.state.sort || 'rec' }); },
      close: () => this.setState({ sheet: false }),
      clear: () => this.setState({ draft: '', sortDraft: 'rec' }),
      apply: () => { const k = this.state.draft || ''; const so = this.state.sortDraft || 'rec'; this.setState(k ? { quick: k, day: 0, sort: so, sheet: false } : { quick: '', sort: so, sheet: false }); },
      isOpen: !!this.state.sheet, active: active, aria: active ? 'Filter and sort, ' + onCount + ' on' : 'Filter and sort',
      sorts: SORTS.map((o) => {
        const sel = sortDraft === o.k;
        return {
          label: o.label, pressed: sel ? 'true' : 'false', fw: sel ? '700' : '600',
          bg: sel ? '#EEF3F7' : '#FFFFFF', bd: sel ? '#B3C2CB' : '#E3E9EE', sh: sel ? '0 0 0 1px #B3C2CB' : 'none',
          pick: () => this.setState({ sortDraft: o.k })
        };
      }),
      options: options, applyLabel: 'Show ' + plural(dq ? dayShops(0, dq.until).length : dayShops(this.state.day).length)
    };
    const cart = {
      show: oCount > 0,
      where: od ? D.shop(od.shop).name + ' · ' + (od.day === 0 ? 'Today' : dShort(od.day)) : '',
      total: oCount + (oCount === 1 ? ' item' : ' items') + ' · ' + D.inr(O.total(od))
    };
    return {
      askPop: askPop,
      // Active filter and sort show as removable chips above the shop cards.
      chips: (() => {
        const list = [];
        if (q && this.state.filter === 'pre') list.push({ label: q.label, aria: 'Remove filter: ' + q.label, remove: () => this.setState({ quick: '', draft: '' }) });
        if (sorted && this.state.filter === 'pre') {
          const so = SORTS.find((x) => x.k === sortKey);
          list.push({ label: 'Sort: ' + so.label, aria: 'Remove sort: ' + so.label, remove: () => this.setState({ sort: 'rec', sortDraft: 'rec' }) });
        }
        return { show: list.length > 0, list: list };
      })(),
      cart: cart,
      fsheet: fsheet,
      days: days, vendors: vendors,
      sel: {
        dayLong: dayLong, listTitle: listTitle, listKey: di + '-' + (this.state.quick || 'any') + '-' + sortKey + '-' + (showMenus ? 'm' : 'c'),
        // "Today" takes the place of the selected date. It's greyed out on today, highlighted on any other day;
        // tapping it picks today and scrolls the date row back to the start.
        today: (() => {
          const on = this.state.day === 0;
          return {
            off: on, aria: on ? 'Today is selected' : 'Go back to today, ' + D.dayLong(0),
            bg: on ? 'transparent' : '#EEF3F7', bd: on ? '#E3E9EE' : '#B3C2CB', fg: on ? '#8496A3' : '#003350', cursor: on ? 'default' : 'pointer',
            go: (e) => {
              const row = e && e.currentTarget && e.currentTarget.closest('section');
              const days = row && row.querySelector('[data-days]');
              this.setState({ day: 0, quick: '' });
              if (days) days.scrollTo({ left: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            }
          };
        })()
      },
      menus: {
        checked: showMenus ? 'true' : 'false', knob: showMenus ? '18px' : '0px',
        toggle: () => this.setState({ menus: !this.state.menus, ask: null })
      }
    };
  }
  render() {
    const t = { accent: '#003350', on: '#FFFFFF', text: '#003350', tint: '#DCE6EE', band: '#EEF3F7', sel: '#003350', selIc: '#FFFFFF' };
    const ring = '#B3C2CB';
    const look = {
      all: { ic: '#003350', cb: '#DCE6EE' },
      groceries: { ic: '#779100', cb: '#E2F38E' },
      food: { ic: '#8B2E14', cb: '#FDD3C8' },
      fresh: { ic: '#1A7FC8', cb: '#D3F3FC' },
      bakery: { ic: '#B86A00', cb: '#FDDAAF' }
    };
    const tile = {};
    const pick = {};
    Object.keys(look).forEach((k) => {
      const on = this.state.cat === k;
      tile[k] = {
        bg: on ? t.band : '#FFFFFF', bd: on ? ring : '#E3E9EE',
        sh: on ? '0 0 0 1px ' + ring + ', 0 6px 16px rgba(0, 51, 80, 0.12)' : 'none',
        fg: on ? t.text : '#003350', fw: on ? '700' : '600',
        ic: look[k].ic, cb: look[k].cb, pressed: on ? 'true' : 'false'
      };
      pick[k] = () => this.setState({ cat: k });
    });
    const f = this.state.filter;
    const pill = {};
    const go = {};
    ['now', 'pre'].forEach((k) => {
      const on = f === k;
      pill[k] = { bg: on ? t.tint : 'transparent', fg: on ? t.text : '#3E5566', ic: on ? t.text : '#5B6E7C', fw: on ? '700' : '600', pressed: on ? 'true' : 'false' };
      // Switching tabs scrolls 'Shops delivering to you' to the top so more shops fit on screen.
      go[k] = (e) => {
        const from = e && e.currentTarget;
        this.setState({ filter: this.state.filter === k ? '' : k }, () => scrollToShops(from));
      };
    });
    const available = f === '' || f === 'now';
    const all = [
      { name: 'Papa Veggies', img: 'img/4f6a40c42f4915f9e89bdaa580ec9f21.jpg', alt: 'Vegetables at Papa Veggies', rating: '3.5', count: '(2)', time: 'Today by 10:30 AM', fee: 'Free delivery' },
      { name: 'Orgfarm Cafe', img: 'img/839d2d0b376993697c9a1669d5380ece.jpg', alt: 'Latte at Orgfarm Cafe', rating: '3.3', count: '(3)', time: 'Today by 11:00 AM', fee: 'Free delivery above ₹300' },
      { name: 'Vignesh Spices', img: 'img/3624431093bd211b687d493c248084e3.jpg', alt: 'Spices at Vignesh Spices', rating: '4.6', count: '(9)', time: 'Today by 11:30 AM', fee: 'Free delivery' },
      { name: 'Meera’s Kitchen', img: 'img/e792f7a938c0a4e562f81795f7c19017.jpg', alt: 'Chapati and chana curry at Meera’s Kitchen', rating: '4.8', count: '(12)', time: 'Today by 1:00 PM', fee: 'Free delivery above ₹200' },
      { name: 'Fresh Catch', img: 'img/5947a35fd38ecc9b1174ce2d1823a412.jpg', alt: 'Fresh fish fillet at Fresh Catch', rating: '4.2', count: '(5)', time: 'Today by 12:30 PM', fee: 'Free delivery above ₹500', tag: 'New' },
      { name: 'Daily Fresh Dairy', img: 'img/9f40b9ad97adfeb13cc27b0bd7bc7849.jpg', alt: 'Eggs at Daily Fresh Dairy', rating: '4.4', count: '(14)', time: 'Today by 5:30 PM', fee: 'Free delivery' }
    ];
    all.forEach((x) => { x.tagShow = x.tag ? 'inline-flex' : 'none'; x.tag = x.tag || ''; });
    const show = { nicky: available, ain: true, list: available, pre: f === 'pre', none: false };
    const pre = this.preVals();
    pre.menus.track = pre.menus.checked === 'true' ? t.text : '#8496A3';
    const n = O.count(S.order);
    const hdr = {
      badge: n ? String(n) : '',
      cartAria: n ? 'Pre-order, ' + n + (n === 1 ? ' item' : ' items') : 'Pre-order, empty',
      cart: () => { if (S.order) S.go('review'); },
      bell: () => S.go('notifications')
    };
    const tab = { active: 'home', orders: S.placed ? '#order' : '#' };
    return T.home(Object.assign({ t: t, tile: tile, pick: pick, pill: pill, go: go, show: show, shops: available ? all : [], hdr: hdr, tab: tab }, pre));
  }
};

// ---- src/screens/menu.js
// P1d · Full menu by time slot (Veetu Curry Express). Logic from design-source/P1d-FullMenu.dc.html.
// Opens from View more on P1e for the day picked there (arg = day index).
SC.menu = class extends Component {
  constructor(props) {
    super(props);
    this.state = { pending: null, menuOpen: false };
  }
  render() {
    const di = this.props.arg === null || this.props.arg === undefined ? 2 : this.props.arg;
    const SLOTS = D.SLOTS;
    const label = (id) => { const s = SLOTS.find((x) => x.id === id); return s ? D.span(s.from, s.to) : ''; };
    const slotOf = (k) => { const s = SLOTS.find((x) => x.items.indexOf(k) >= 0); return s ? s.id : 'other'; };
    const od = S.order;
    const here = !!od && od.shop === 'veetu' && od.day === di;
    const inOrder = here ? O.keys(od).map(slotOf).filter((x, i, a) => a.indexOf(x) === i) : [];
    const currentLabel = here ? O.timeLabel(od) : '';
    const slots = SLOTS.map((s) => {
      const lab = label(s.id);
      const mine = inOrder.indexOf(s.id) >= 0;
      const avail = s.items.filter((k) => s.soldOut.indexOf(k) < 0).length;
      const items = s.items.map((k) => {
        const m = D.VEETU[k];
        const sold = s.soldOut.indexOf(k) >= 0;
        const n = here ? (od.items[k] || 0) : 0;
        return {
          name: m.name, desc: m.desc, price: D.inr(m.price), img: m.img || '', alt: m.alt || '', hasImg: !!m.img, qty: String(n),
          soldOut: sold, has: !sold && n > 0, canAdd: !sold && n === 0,
          fg: sold ? '#5B6E7C' : '#003350', op: sold ? '0.5' : '1',
          addLabel: 'Add ' + m.name + ' for ' + lab, qtyLabel: 'Quantity of ' + m.name,
          add: () => {
            const o = S.order;
            if (!o) {
              S.update({ order: { shop: 'veetu', day: di, items: { [k]: 1 }, src: 'menu', grp: s.id } });
            } else if (o.shop === 'veetu' && o.day === di) {
              if (O.fits(o, 'menu', s.id)) {
                S.update({ order: Object.assign({}, o, { items: Object.assign({}, o.items, { [k]: 1 }), src: 'menu', grp: s.id }) });
              } else this.setState({ pending: { kind: 'slot', slot: s.id, item: k }, menuOpen: false });
            } else this.setState({ pending: { kind: 'order', slot: s.id, item: k }, menuOpen: false });
          },
          inc: () => O.setQty(k, n + 1), dec: () => O.setQty(k, n - 1)
        };
      });
      return {
        id: s.id, href: '#' + s.id, label: lab, period: s.period, items: items, jump: () => this.setState({ menuOpen: false }), yours: mine,
        sub: s.period + ' · ' + avail + (avail === 1 ? ' item' : ' items') + (s.soldOut.length ? ' · ' + s.soldOut.length + ' sold out' : ''),
        count: avail + (avail === 1 ? ' item' : ' items'),
        aria: 'Menu for ' + lab,
        headBg: mine ? '#EEF3F7' : '#F2F5F8', headBd: mine ? '#B3C2CB' : '#F2F5F8',
        jumpBg: mine ? '#EEF3F7' : 'transparent', jumpFw: mine ? '800' : '600'
      };
    });
    const count = here ? O.count(od) : 0;
    const open = !!this.state.menuOpen;
    const hasCart = count > 0;
    const p = this.state.pending;
    return T.menu({
      dayLong: D.dayLong(di),
      slots: slots,
      summary: SLOTS.reduce((c, s) => c + s.items.length, 0) + ' items · ' + SLOTS.length + ' delivery times',
      cart: { show: hasCart, count: count + (count === 1 ? ' item' : ' items') + ' · ' + currentLabel, total: D.inr(here ? O.total(od) : 0) },
      menu: {
        open: open, closed: !open, expanded: open ? 'true' : 'false',
        fabLabel: open ? 'Close time slot list' : 'Jump to a time slot',
        fabBottom: hasCart ? '104px' : '24px', listBottom: hasCart ? '166px' : '86px',
        toggle: () => this.setState({ menuOpen: !this.state.menuOpen }),
        close: () => this.setState({ menuOpen: false })
      },
      toast: {
        show: !!p && !!od,
        title: p && p.kind === 'order' ? 'Start a new order?' : 'One time slot per order',
        body: !p || !od ? '' : (p.kind === 'order'
          ? O.askBody(od, 'veetu', di)
          : 'Your order is for ' + currentLabel + '. To add items for ' + label(p.slot) + ', start a new order.'),
        swapLabel: 'Start new order',
        keep: () => this.setState({ pending: null }),
        swap: () => {
          S.order = { shop: 'veetu', day: di, items: { [p.item]: 1 }, src: 'menu', grp: p.slot };
          this.setState({ pending: null });
          S.update();
        }
      }
    });
  }
};

// ---- src/screens/order.js
// P4 · Order details. Logic from design-source/P4-OrderStatus.dc.html.
// #order shows your own pre-order (S.placed; its status comes from the Demo controls, as the shop would set it
// in Vyapari). #order-n shows a sample order from the Orders tab (P9). Delivered orders get a one-time rating.
// Status wording for an order, shared by Order details (P4) and delivery updates in Notifications (P5).
// own = your placed pre-order (S.placed); otherwise a sample order from orderById().
const orderInfo = (o, own) => {
  const s = o.status;
  const changed = s === 'time changed';
  const ORDER = ['waiting', 'accepted', 'preparing', 'packed', 'out for delivery', 'delivered'];
  const at = changed ? 1 : Math.max(0, ORDER.indexOf(s));
  // Pre-orders have a delivery window; in-stock sample orders only say "by 5:30 PM" or nothing.
  const base = o.from !== undefined && o.from !== null ? { from: o.from, to: o.to } : (o.sample ? null : O.time(o));
  const tw = base && changed ? { from: base.from + 60, to: base.to + 60 } : base;
  const time = tw ? D.span(tw.from, tw.to) : (o.by || '');
  const between = tw ? D.between(tw.from, tw.to) : '';
  const day = D.dayShort(o.day);
  const dayTime = time ? day + ', ' + time : day;
  const shop = D.shop(o.shop).name;
  const total = D.inr(O.total(o));
  const where = '105 Amalfi';
  // Every status line is written to take two lines on a phone, and the screen keeps two lines for it,
  // so the steps below don't move up and down as the status changes.
  const HERO = [
    { t: 'Waiting for the shop to accept', b: shop + ' will confirm your pre-order. We’ll let you know.', ic: 'wait', bg: '#EEF3F7', fg: '#003350' },
    { t: 'Order accepted', b: shop + ' will deliver on ' + dayTime + '.', ic: 'done', bg: '#E2F38E', fg: '#4F6200' },
    { t: 'Your order is being prepared', b: shop + ' is preparing your order for ' + dayTime + '.', ic: 'pot', bg: '#EEF3F7', fg: '#003350' },
    { t: 'Your order is being packed', b: shop + ' is packing your order. It will be out for delivery soon.', ic: 'box', bg: '#EEF3F7', fg: '#003350' },
    { t: 'Out for delivery', b: 'On its way to ' + where + '. Keep ' + total + ' ready to pay on delivery.', ic: 'truck', bg: '#EEF3F7', fg: '#003350' },
    { t: 'Delivered', b: 'Your order was delivered to ' + where + ' on ' + dayTime + '.', ic: 'done', bg: '#E2F38E', fg: '#4F6200' }
  ][at];
  const changedBody = 'Your order delivery time from ' + shop + ' has been updated. New delivery time is between ' + between + ' on ' + day + '.';
  return { s: s, changed: changed, at: at, time: time, between: between, day: day, dayTime: dayTime, shop: shop, total: total, where: where, hero: HERO, changedBody: changedBody };
};

SC.order = class extends Component {
  constructor(props) {
    super(props);
    this.state = { confirm: false, rate: null, thanks: null };
  }
  componentWillUnmount() {
    clearTimeout(this._thanks);
  }
  render() {
    const own = this.props.arg === null || this.props.arg === undefined;
    const o = own ? S.placed : orderById(this.props.arg);
    if (!o) return null;
    const info = orderInfo(o, own);
    const { s, changed, at, time, between, day, shop, total } = info;
    const HERO = info.hero;
    const STEPS = [
      { title: 'Order placed', sub: D.dayShort(o.placedDay), icon: 'done' },
      { title: at === 0 ? 'Waiting for acceptance' : 'Accepted', sub: at === 0 ? shop + ' hasn’t accepted yet' : 'By ' + shop, icon: 'wait' },
      { title: 'Being prepared', sub: '', icon: 'pot' },
      { title: 'Being packed', sub: '', icon: 'box' },
      { title: 'Out for delivery', sub: time ? day + ' · ' + time : day, icon: 'truck', updated: changed },
      { title: 'Delivered', sub: at === 5 ? day : '', icon: 'home' }
    ];
    const doneTo = [0, 1, 1, 2, 3, 5][at];
    const curStep = [1, -1, 2, 3, 4, -1][at];
    const steps = STEPS.map((x, k) => {
      const done = k <= doneTo;
      const now = k === curStep;
      const ic = { done: done, wait: false, pot: false, box: false, truck: false, home: false };
      if (!done) ic[x.icon] = true;
      return {
        title: x.title, sub: x.sub, hasSub: !!x.sub, updated: !!x.updated, current: now ? 'step' : 'false', ic: ic,
        bg: done ? '#003350' : '#FFFFFF', bd: done || now ? '#003350' : '#C9D5DD', fg: done ? '#FFFFFF' : (now ? '#003350' : '#8496A3'),
        tc: done || now ? '#003350' : '#5B6E7C', fw: done || now ? '700' : '600',
        hasLine: k < STEPS.length - 1, line: k + 1 <= doneTo || k + 1 === curStep ? '#003350' : '#C9D5DD',
        pb: k < STEPS.length - 1 ? '16px' : '0'
      };
    });
    const heroIc = { wait: false, done: false, pot: false, box: false, truck: false };
    heroIc[HERO.ic] = true;
    const hd = O.heading(o);
    const items = O.keys(o).map((k) => {
      const m = D.item(o.shop, k);
      return { qty: String(o.items[k]), name: m.name, line: D.inr(o.items[k] * m.price) };
    });
    // Cancel is offered only while the order waits for the shop; once accepted (or re-timed) it can't be cancelled (v2.9).
    const canCancel = own && at === 0 && !changed;
    return T.order({
      v: {
        changed: changed, title: HERO.t, body: HERO.b, heroBg: HERO.bg, heroFg: HERO.fg, ic: heroIc,
        changedBody: info.changedBody,
        img: D.shop(o.shop).img, ctitle: hd.title, csub: hd.sub, items: items, total: total,
        canCancel: canCancel, pay: at === 5 ? 'Paid on delivery · ' + total : 'Pay on delivery · ' + total,
        closes: D.closes(o.shop, o.day), cancelNote: 'You can cancel until ' + shop + ' accepts your order.',
        rate: at === 5 ? rateVals(own ? 'placed' : o.ratingId, shop, (n) => openReview(this, { id: own ? 'placed' : o.ratingId, shop: shop, img: D.shop(o.shop).img, sub: 'Delivered ' + (time ? day + ' · ' + time : day) }, n)) : null,
        review: reviewVals(this),
        confirming: canCancel && this.state.confirm, confirmAria: this.state.confirm ? 'true' : 'false',
        confirmBody: shop + ' won’t prepare this order. You can’t undo this.',
        confirmWhat: day + ' · ' + time + ' · ' + total,
        cancelAsk: () => this.setState({ confirm: true }),
        keep: () => this.setState({ confirm: false }),
        // Confirming shows "Order cancelled", then goes back one screen, the way you came.
        cancel: () => { this.setState({ confirm: false }); O.cancel(); }
      },
      steps: steps
    });
  }
};

// ---- src/screens/orders.js
// P9 · Orders (app only). Opens from Orders in the bottom nav.
// In stock and Pre-orders lists. Current orders show their status; past orders show when they were delivered, and
// stars until they are rated (v2.8: rating opens a review sheet; once rated, the stars go away). Every card opens Order details (P4): your own pre-order at #order,
// the sample orders at #order-n.
const STATUS = {
  waiting: { label: 'Waiting for acceptance', bg: '#EEF3F7', fg: '#003350' },
  accepted: { label: 'Accepted', bg: '#E2F38E', fg: '#4F6200' },
  preparing: { label: 'Being prepared', bg: '#EEF3F7', fg: '#003350' },
  packed: { label: 'Being packed', bg: '#EEF3F7', fg: '#003350' },
  'out for delivery': { label: 'Out for delivery', bg: '#D3F3FC', fg: '#0E5A92' },
  'time changed': { label: 'Delivery time updated', bg: '#FDDAAF', fg: '#7A4A00' }
};

// A sample order (D.ORDERS) in the shape Order details uses.
const orderById = (n) => {
  const all = [].concat(
    D.ORDERS.now.current.map((o) => Object.assign({ kind: 'now' }, o)),
    D.ORDERS.now.past.map((o) => Object.assign({ kind: 'now', status: 'delivered' }, o)),
    D.ORDERS.pre.past.map((o) => Object.assign({ kind: 'pre', status: 'delivered' }, o))
  );
  const o = all.find((x) => x.n === n);
  if (!o) return null;
  const items = {};
  o.items.forEach((p) => { items[p[0]] = p[1]; });
  return {
    sample: true, kind: o.kind, ratingId: o.id, shop: o.shop, day: o.day, items: items, status: o.status,
    src: 'card', grp: null, from: o.from, to: o.to, by: o.by, placedDay: o.kind === 'pre' ? o.day - 2 : o.day
  };
};

// Star rating values for an order. Tapping a star opens the review sheet (open(n)); once rated, it is read-only.
const rateVals = (id, shopName, open) => {
  const r = (S.ratings && S.ratings[id]) || 0;
  return {
    rated: r > 0,
    value: String(r),
    label: r ? 'Your rating' : 'Rate this order',
    aria: r ? 'You rated this order ' + r + ' out of 5' : 'Rate your order from ' + shopName,
    stars: [1, 2, 3, 4, 5].map((n) => ({
      label: n + (n === 1 ? ' star' : ' stars'),
      fill: n <= r ? '#F8C800' : 'none', stroke: n <= r ? '#A87C00' : '#8496A3',
      pick: () => { if (!S.ratings[id] && open) open(n); }
    }))
  };
};

// Review flow, shared by Orders (P9) and Order details (P4) (v2.8, user request). Tapping a star opens a bottom
// sheet with the stars (the tapped one pre-selected), an optional written review and Submit. Submit saves the
// rating and review, closes the sheet and shows a small "Thank you for the review" pop-up for about 1.8 s.
// comp is the screen component; its state holds { rate, thanks }. o = { id, shop, img, sub }.
const REVIEW_WORDS = ['Tap a star to rate', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
const openReview = (comp, o, n) => {
  if (S.ratings && S.ratings[o.id]) return;
  comp.setState({ rate: Object.assign({}, o, { value: n, text: '' }) });
};
const reviewVals = (comp) => {
  const r = comp.state.rate;
  const t = comp.state.thanks;
  const upd = (x) => comp.setState({ rate: Object.assign({}, comp.state.rate, x) });
  const submit = () => {
    const cur = comp.state.rate;
    if (!cur || !cur.value) return;
    S.update({
      ratings: Object.assign({}, S.ratings, { [cur.id]: cur.value }),
      reviews: Object.assign({}, S.reviews, { [cur.id]: cur.text.trim() })
    });
    try { if (window.NivasiAndroid && window.NivasiAndroid.haptic) window.NivasiAndroid.haptic(); } catch (e) { /* web: no haptics */ }
    comp.setState({ rate: null, thanks: { key: Date.now(), value: cur.value } });
    clearTimeout(comp._thanks);
    comp._thanks = setTimeout(() => comp.setState({ thanks: null }), 1800);
  };
  return {
    sheet: r ? {
      title: 'Rate ' + r.shop, sub: r.sub, img: r.img,
      stars: [1, 2, 3, 4, 5].map((n) => ({
        label: n + (n === 1 ? ' star' : ' stars'), checked: n === r.value ? 'true' : 'false',
        fill: n <= r.value ? '#F8C800' : 'none', stroke: n <= r.value ? '#A87C00' : '#8496A3',
        pick: () => upd({ value: n })
      })),
      word: REVIEW_WORDS[r.value] || REVIEW_WORDS[0],
      text: r.text, input: (e) => upd({ text: e.target.value }),
      can: r.value > 0, close: () => comp.setState({ rate: null }), submit: submit
    } : null,
    thanks: t ? { key: String(t.key), stars: [1, 2, 3, 4, 5].map((n) => ({ on: n <= t.value })) } : null
  };
};

SC.orders = class extends Component {
  constructor(props) {
    super(props);
    this.state = { list: 'pre', rate: null, thanks: null };
  }
  componentWillUnmount() {
    clearTimeout(this._thanks);
  }
  render() {
    const list = this.state.list;
    const items = (shopKey, pairs) => pairs.map((p) => p[1] + ' × ' + D.item(shopKey, p[0]).name).join(', ');
    const total = (shopKey, pairs) => D.inr(pairs.reduce((c, p) => c + p[1] * D.item(shopKey, p[0]).price, 0));
    const card = (o, when, href) => {
      const s = D.shop(o.shop);
      return { shop: s.name, img: s.img, when: when, items: items(o.shop, o.items), total: total(o.shop, o.items), href: href, aria: 'Order details, ' + s.name + ', ' + when };
    };
    // Past orders: the delivery time sits at the bottom of the card; the stars show only until the order is rated.
    const done = (o, id, when, href) => {
      const c = card(o, when, href);
      const open = (n) => openReview(this, { id: id, shop: c.shop, img: c.img, sub: 'Delivered ' + when }, n);
      return Object.assign(c, { delivered: 'Delivered · ' + when, rate: rateVals(id, c.shop, open) });
    };
    const live = (st) => { const x = STATUS[st] || STATUS.waiting; return { status: x.label, chipBg: x.bg, chipFg: x.fg }; };

    let current = [];
    let past = [];
    if (list === 'now') {
      current = D.ORDERS.now.current.map((o) => Object.assign(card(o, o.when, '#order-' + o.n), live(o.status)));
      past = D.ORDERS.now.past.map((o) => done(o, o.id, D.dayShort(o.day), '#order-' + o.n));
    } else {
      const p = S.placed;
      if (p) {
        const t = O.time(p);
        const pairs = O.keys(p).map((k) => [k, p.items[k]]);
        const when = D.dayShort(p.day) + ' · ' + D.span(t.from, t.to);
        if (p.status === 'delivered') past.push(done({ shop: p.shop, items: pairs }, 'placed', when, '#order'));
        else current.push(Object.assign(card({ shop: p.shop, items: pairs }, when, '#order'), live(p.status)));
      }
      past = past.concat(D.ORDERS.pre.past.map((o) => done(o, o.id, D.dayShort(o.day) + ' · ' + D.span(o.from, o.to), '#order-' + o.n)));
    }

    const pill = (on) => ({ bg: on ? '#DCE6EE' : 'transparent', fg: on ? '#003350' : '#3E5566', ic: on ? '#003350' : '#5B6E7C', fw: on ? '700' : '600', pressed: on ? 'true' : 'false' });
    return T.orders({
      listKey: list,
      seg: {
        now: pill(list === 'now'), pre: pill(list === 'pre'),
        goNow: () => this.setState({ list: 'now' }), goPre: () => this.setState({ list: 'pre' })
      },
      current: current, past: past,
      emptyTitle: 'No pre-orders on the way', emptyCta: 'Browse pre-orders',
      tab: { active: 'orders' },
      review: reviewVals(this)
    });
  }
};

// ---- src/screens/prebook.js
// P2 · Prebook page (Veetu Curry Express). Logic from design-source/P2-Prebook.dc.html.
// Two ways in:
// - From a pre-order alert (P5): Sunday, and only Sundays can be picked.
// - From Veetu on the Home pre-order list (arg = day picked there): that day, and any day Veetu delivers.
// v3.0 (user request): no poster row or pop-up, no menu title or helper lines; the date row works like Home's
// (a "Today" button); each meal is an accordion. Morning tiffin starts open, plus the meal of your order.
SC.prebook = class extends Component {
  constructor(props) {
    super(props);
    const fromHome = props.arg !== null && props.arg !== undefined;
    const o = S.order;
    const sunday = o && o.shop === 'veetu' && D.dateOf(o.day).getDay() === 0 ? o.day : 2;
    const open = { tiffin: true };
    if (o && o.shop === 'veetu' && o.src === 'prebook' && o.grp) open[o.grp] = true;
    this.state = { pending: null, menuOpen: false, day: fromHome ? props.arg : sunday, fromHome: fromHome, open: open };
  }
  render() {
    const { WD, WDL, MON, span } = D;
    const MEALS = D.MEALS;
    const meal = (id) => MEALS.find((m) => m.id === id);
    const mealOf = (k) => { const m = MEALS.find((x) => x.items.indexOf(k) >= 0); return m ? m.id : 'other'; };
    const di = this.state.day;
    const od = S.order;
    const here = !!od && od.shop === 'veetu' && od.day === di;
    const inOrder = here ? O.keys(od).map(mealOf).filter((x, i, a) => a.indexOf(x) === i) : [];
    const curMeal = here && od.src === 'prebook' ? meal(od.grp) : null;
    const slots = MEALS.map((s) => {
      const time = span(s.from, s.to);
      const mine = inOrder.indexOf(s.id) >= 0;
      const items = s.items.map((k) => {
        const m = D.VEETU[k];
        const n = here ? (od.items[k] || 0) : 0;
        return {
          name: m.name, desc: m.desc, price: D.inr(m.price), img: m.img || '', alt: m.alt || '', hasImg: !!m.img, qty: String(n),
          soldOut: false, has: n > 0, canAdd: n === 0, fg: '#003350', op: '1',
          addLabel: 'Add ' + m.name + ' for ' + s.label, qtyLabel: 'Quantity of ' + m.name,
          add: () => {
            const o = S.order;
            if (!o) {
              S.update({ order: { shop: 'veetu', day: di, items: { [k]: 1 }, src: 'prebook', grp: s.id } });
            } else if (o.shop === 'veetu' && o.day === di) {
              if (O.fits(o, 'prebook', s.id)) {
                S.update({ order: Object.assign({}, o, { items: Object.assign({}, o.items, { [k]: 1 }), src: 'prebook', grp: s.id }) });
              } else this.setState({ pending: { kind: 'meal', slot: s.id, item: k }, menuOpen: false });
            } else this.setState({ pending: { kind: 'order', slot: s.id, item: k }, menuOpen: false });
          },
          inc: () => O.setQty(k, n + 1), dec: () => O.setQty(k, n - 1)
        };
      });
      const ic = { tiffin: false, lunch: false, snacks: false, dinner: false };
      ic[s.id] = true;
      const isOpen = !!this.state.open[s.id];
      const setOpen = (v) => this.setState({ open: Object.assign({}, this.state.open, { [s.id]: v }) });
      return {
        id: 'meal-' + s.id, href: '#meal-' + s.id, label: s.label, period: time, items: items, ic: ic, yours: mine,
        open: isOpen, expanded: isOpen ? 'true' : 'false', padBottom: isOpen ? '4px' : '0',
        toggle: () => setOpen(!isOpen),
        jump: () => this.setState({ menuOpen: false, open: Object.assign({}, this.state.open, { [s.id]: true }) }),
        sub: 'Delivery ' + time + ' · ' + s.items.length + ' items', count: s.items.length + ' items', aria: s.label + ' menu, delivery ' + time,
        headBg: mine ? '#EEF3F7' : '#F2F5F8', headBd: mine ? '#B3C2CB' : '#F2F5F8',
        jumpBg: mine ? '#EEF3F7' : 'transparent', jumpFw: mine ? '800' : '600'
      };
    });
    const count = here ? O.count(od) : 0;
    const mOpen = !!this.state.menuOpen;
    const hasCart = count > 0;
    const p = this.state.pending;
    const veetu = D.shop('veetu');
    const fromHome = this.state.fromHome;
    const days = [];
    for (let i = 0; i < 14; i++) {
      const dt = D.dateOf(i);
      const w = dt.getDay();
      const open = fromHome ? D.windows(veetu, i).length > 0 : w === 0;
      const sel = di === i;
      days.push({
        wd: WD[w], n: String(dt.getDate()), off: !open, pressed: sel ? 'true' : 'false', dot: i === 0 ? '#003350' : 'transparent',
        aria: (i === 0 ? 'Today, ' : '') + WDL[w] + ', ' + dt.getDate() + ' ' + MON[dt.getMonth()] + (open ? '' : ', no delivery'),
        bg: sel ? '#EEF3F7' : (open ? '#FFFFFF' : '#F2F5F8'),
        bd: sel ? '#B3C2CB' : (open ? '#E3E9EE' : '#F2F5F8'),
        sh: sel ? '0 0 0 1px #B3C2CB, 0 6px 16px rgba(0, 51, 80, 0.12)' : 'none',
        fg: open ? '#003350' : '#5B6E7C', fw: sel ? '800' : '700',
        pick: () => { if (open) this.setState({ day: i, pending: null }); }
      });
    }
    const on = S.subscribed;
    // "Today" works like Home's: greyed out while today is picked (or when Veetu can't deliver today); otherwise it
    // picks today and scrolls the date row back to the start.
    const todayOpen = !days[0].off;
    const todayOff = di === 0 || !todayOpen;
    const today = {
      off: todayOff, aria: di === 0 ? 'Today is selected' : (todayOpen ? 'Go back to today, ' + D.dayLong(0) : 'No delivery today'),
      fg: todayOff ? '#8496A3' : '#003350', cursor: todayOff ? 'default' : 'pointer',
      go: (e) => {
        if (todayOff) return;
        const row = e && e.currentTarget && e.currentTarget.closest('section');
        const strip = row && row.querySelector('[data-days]');
        this.setState({ day: 0, pending: null });
        if (strip) strip.scrollTo({ left: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    };
    return T.prebook({
      days: days, today: today,
      slots: slots,
      cart: { show: hasCart, count: count + (count === 1 ? ' item' : ' items') + ' · ' + (curMeal ? curMeal.label : (here ? O.timeLabel(od) : '')), total: D.inr(here ? O.total(od) : 0) },
      menu: {
        open: mOpen, closed: !mOpen, expanded: mOpen ? 'true' : 'false',
        fabLabel: mOpen ? 'Close meal list' : 'Jump to a meal',
        fabBottom: hasCart ? '104px' : '24px', listBottom: hasCart ? '166px' : '86px',
        toggle: () => this.setState({ menuOpen: !this.state.menuOpen }),
        close: () => this.setState({ menuOpen: false })
      },
      toast: {
        show: !!p && !!od,
        title: p && p.kind === 'order' ? 'Start a new order?' : 'One delivery time per order',
        body: !p || !od ? '' : (p.kind === 'order'
          ? O.askBody(od, 'veetu', di)
          : 'Your order is for ' + (curMeal ? curMeal.label + ' (' + span(curMeal.from, curMeal.to) + ')' : O.timeLabel(od)) + '. To add items from ' + meal(p.slot).label + ', start a new order.'),
        swapLabel: 'Start new order',
        keep: () => this.setState({ pending: null }),
        swap: () => {
          S.order = { shop: 'veetu', day: di, items: { [p.item]: 1 }, src: 'prebook', grp: p.slot };
          this.setState({ pending: null });
          S.update();
        }
      },
      sub: { on: on, off: !on, aria: on ? 'Subscribed to pre-order alerts from Veetu Curry Express' : 'Subscribe to pre-order alerts from Veetu Curry Express', label: on ? 'Subscribed' : 'Subscribe', bg: on ? '#DCE6EE' : '#FFFFFF', bd: on ? '#DCE6EE' : '#C9D5DD', pressed: on ? 'true' : 'false' },
      toggleSub: () => S.update({ subscribed: !S.subscribed })
    });
  }
};

// ---- src/screens/review.js
// P3 · Review order. Logic from design-source/P3-ReviewOrder.dc.html; items come from S.order.
SC.review = class extends Component {
  render() {
    const o = S.order;
    if (o) this.last = o; // keep the heading when the last item is removed
    const h = this.last;
    const rows = O.keys(o).map((k) => {
      const m = D.item(o.shop, k);
      const n = o.items[k];
      return {
        name: m.name, each: D.inr(m.price) + ' each', qty: String(n), line: D.inr(n * m.price),
        qtyLabel: 'Quantity of ' + m.name, decLabel: n === 1 ? 'Remove ' + m.name : 'Remove one',
        inc: () => O.setQty(k, n + 1), dec: () => O.setQty(k, n - 1)
      };
    });
    const empty = rows.length === 0;
    const total = D.inr(O.total(o));
    const head = h ? (() => {
      const t = O.time(h);
      const hd = O.heading(h);
      return {
        img: D.shop(h.shop).img, title: hd.title, sub: hd.reviewSub, shop: D.shop(h.shop).name,
        when: D.dayShort(h.day) + ' · ' + D.span(t.from, t.to), closes: D.closes(h.shop, h.day)
      };
    })() : { img: '', title: '', sub: '', shop: '', when: '', closes: '' };
    return T.review({
      head: head, rows: rows, empty: empty, total: total,
      cta: {
        label: empty ? 'Add items to place an order' : 'Place order · ' + total,
        disabled: empty ? 'true' : 'false', bg: empty ? '#E3E9EE' : '#003350', fg: empty ? '#5B6E7C' : '#FFFFFF',
        go: (e) => { e.preventDefault(); if (!empty) O.place(); }
      }
    });
  }
};

// ---- src/screens/small.js
// P5 · Notifications, P6 · Subscribed shops, and the P7 removed-link screen.
// The subscription to Veetu Curry Express is shared (S.subscribed), so P2, P5, P6 and the push notification agree.
// P5 · Notifications with filter chips: All, Regular order alerts (in-stock orders) and Pre-order alerts (a subscribed
// shop opens a new pre-order menu, plus updates on pre-orders). Each order shows its current status, except
// Order accepted, Being packed, Out for delivery and Delivered, which are not sent as notifications
// (v2.7 and v2.8, user requests).
// Each order update opens that order.
SC.notifications = class extends Component {
  constructor(props) {
    super(props);
    this.state = { filter: 'all' };
  }
  render() {
    const on = S.subscribed;
    const filter = this.state.filter;
    const updates = [];
    const QUIET = ['accepted', 'packed', 'out for delivery', 'delivered'];
    if (S.placed && QUIET.indexOf(S.placed.status) < 0) {
      const info = orderInfo(S.placed, true);
      const moved = info.changed;
      updates.push({
        kind: 'update', group: 'pre', day: 0, time: 'Just now', unread: true, href: '#order', shop: info.shop + ' · Pre-order',
        title: moved ? 'Delivery time updated' : (info.at === 0 ? 'Pre-order placed' : info.hero.t),
        body: moved ? info.changedBody : info.hero.b,
        icon: moved ? 'clock' : info.hero.ic, icBg: moved ? '#FDDAAF' : info.hero.bg, icFg: moved ? '#7A4A00' : info.hero.fg
      });
    }
    [1, 2, 3, 4, 5].forEach((n) => {
      const o = orderById(n);
      if (QUIET.indexOf(o.status) >= 0) return;
      const info = orderInfo(o, false);
      updates.push({
        kind: 'update', group: o.kind === 'pre' ? 'pre' : 'regular', day: o.day, time: '', unread: false, href: '#order-' + n,
        shop: info.shop + (o.kind === 'pre' ? ' · Pre-order' : ''),
        title: info.hero.t, body: info.hero.b, icon: info.hero.ic, icBg: info.hero.bg, icFg: info.hero.fg
      });
    });
    const all = updates.concat([{ kind: 'alert', group: 'pre', day: -1 }]);
    const shown = filter === 'all' ? all : all.filter((x) => x.group === filter);
    // Group by day, newest first
    const days = shown.map((x) => x.day).filter((d, i, a) => a.indexOf(d) === i).sort((a, b) => b - a);
    const groups = days.map((d) => ({ label: d === 0 ? 'Today' : D.dayShort(d), items: shown.filter((x) => x.day === d) }));
    const count = (g) => all.filter((x) => x.group === g).length;
    const CHIPS = [
      { k: 'all', label: 'All', count: all.length },
      { k: 'regular', label: 'Regular order alerts', count: count('regular') },
      { k: 'pre', label: 'Pre-order alerts', count: count('pre') }
    ];
    return T.notifications({
      listKey: filter,
      chips: CHIPS.map((c) => {
        const sel = c.k === filter;
        return {
          label: c.label, count: String(c.count), selected: sel ? 'true' : 'false',
          bg: sel ? '#EEF3F7' : '#FFFFFF', bd: sel ? '#B3C2CB' : '#E3E9EE', sh: sel ? '0 0 0 1px #B3C2CB' : 'none',
          fg: sel ? '#003350' : '#3E5566', fw: sel ? '700' : '600',
          countBg: sel ? '#003350' : '#F2F5F8', countFg: sel ? '#FFFFFF' : '#3E5566',
          pick: () => this.setState({ filter: c.k })
        };
      }),
      groups: groups,
      empty: shown.length ? null : { title: 'Nothing here yet', body: 'New notifications will show up here.' },
      showNote: filter !== 'regular',
      sub: { off: !on, label: on ? 'Unsubscribe' : 'Unsubscribed', bg: on ? '#FFFFFF' : '#DCE6EE', bd: on ? '#C9D5DD' : '#DCE6EE', pressed: on ? 'false' : 'true' },
      toggle: () => S.update({ subscribed: !S.subscribed })
    });
  }
};

SC.shops = class extends Component {
  render() {
    const on = S.subscribed;
    return T.shops({
      sub: { action: on ? 'Unsubscribe' : 'Subscribe', bg: on ? '#FFFFFF' : '#003350', bd: on ? '#C9D5DD' : '#003350', fg: on ? '#003350' : '#FFFFFF' },
      toggle: () => S.update({ subscribed: !S.subscribed })
    });
  }
};

// P8 · Account: the old Settings screen in the Nivasi style, with Subscribed shops (P6) inside it.
// Delete account sits in the header's more-options (⋮) menu.
// Profile, Help, Legal, Log out and Delete account have no screens yet, so they don't open anything.
SC.account = class extends Component {
  constructor(props) {
    super(props);
    this.state = { menu: false };
  }
  render() {
    const open = this.state.menu;
    return T.account({
      sub: { count: S.subscribed ? '1 shop sends you pre-order alerts' : 'No shops yet' },
      tab: { active: 'account' },
      menu: {
        open: open, expanded: open ? 'true' : 'false', btnBg: open ? '#EEF3F7' : 'transparent',
        toggle: () => this.setState({ menu: !this.state.menu }),
        del: () => this.setState({ menu: false })
      }
    });
  }
};

SC.unavailable = class extends Component {
  render() {
    return T.unavailable();
  }
};

// ---- src/app.js
// App shell: a stack of screens (only the top one is visible), in-app links and the prototype controls.
// Pre-order alerts appear only in Notifications (P5); there is no pop-up over the app for them.
(function () {
  const ROUTES = Object.keys(SC);
  const LABELS = {
    home: 'Home (P1e)', menu: 'Full menu (P1d)', prebook: 'Prebook page (P2, from an alert)', review: 'Review order (P3)',
    order: 'Order details (P4)', notifications: 'Notifications (P5)', shops: 'Subscribed shops (P6)', unavailable: 'Removed link (P7)',
    account: 'Account (P8)', orders: 'Orders (P9)'
  };
  const STATUSES = ['waiting', 'accepted', 'preparing', 'packed', 'out for delivery', 'delivered', 'time changed'];
  const STATUS_LABEL = {
    waiting: 'Waiting', accepted: 'Accepted', preparing: 'Preparing', packed: 'Packed',
    'out for delivery': 'Out for delivery', delivered: 'Delivered', 'time changed': 'Time changed'
  };

  const open = (name, arg) => {
    if (name === 'home' || name === 'orders' || name === 'account') return S.tab(name);
    if (name === 'order' && arg === undefined && !S.placed) return;
    if (name === 'review' && !S.order) return;
    S.go(name, arg);
  };

  // In-app links: #back, #route or #route-<day>. Any other #id scrolls to that section of the screen.
  const follow = (href, a) => {
    if (href === '' || href === '#') return;
    const h = href.slice(1);
    if (h === 'back') return S.back();
    if (h === 'demo') return S.update({ demoOpen: true });
    const m = /^([a-z]+)(?:-(\d+))?$/.exec(h);
    if (m && ROUTES.indexOf(m[1]) >= 0) return open(m[1], m[2] === undefined ? undefined : Number(m[2]));
    const screen = a.closest('.screen');
    const el = screen && screen.querySelector('[id="' + h + '"]');
    if (el) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };


  // Android app: the system back gesture calls this. Returns false on the home screen so the app can close.
  // Back closes what's open on the screen first (a sheet, the poster, a menu list), then goes back one screen.
  window.nivasiBack = () => {
    if (S.demoOpen) { S.update({ demoOpen: false }); return true; }
    if (S.placing) return true;
    const dismiss = document.querySelector('.screen.is-top [data-back]');
    if (dismiss) { dismiss.click(); return true; }
    if (S.stack.length > 1) { S.back(); return true; }
    return false;
  };

  // The Demo button floats over the app and sticks to the left or right edge. Drag it up or down, or across to
  // the other side; on release it snaps to the nearer edge. A tap opens the prototype controls.
  // Its side and height are remembered for this browser or phone.
  const FAB_KEY = 'nivasi-demo-button';
  const EDGE = 8;
  let fabSpot = null;
  try { fabSpot = JSON.parse(localStorage.getItem(FAB_KEY)); } catch (e) { fabSpot = null; }
  if (fabSpot && !fabSpot.side) fabSpot = { side: fabSpot.x < 0.5 ? 'left' : 'right', y: fabSpot.y }; // older saved spot
  class DemoFab extends Component {
    componentDidMount() {
      this.onResize = () => this.place();
      window.addEventListener('resize', this.onResize);
      this.place();
    }
    componentWillUnmount() { window.removeEventListener('resize', this.onResize); }
    bounds() {
      const b = this.base;
      const phone = b.parentNode;
      return { w: phone.clientWidth - b.offsetWidth, h: phone.clientHeight - b.offsetHeight };
    }
    place() {
      const b = this.base;
      if (!b || !b.offsetWidth) return;
      const m = this.bounds();
      const spot = fabSpot || { side: 'right', y: 0.64 };
      b.style.left = (spot.side === 'left' ? EDGE : m.w - EDGE) + 'px';
      b.style.top = Math.round(EDGE + spot.y * (m.h - 2 * EDGE)) + 'px';
    }
    down(e) {
      const b = this.base;
      this.drag = { x: e.clientX, y: e.clientY, left: b.offsetLeft, top: b.offsetTop, moved: false };
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    move(e) {
      const d = this.drag;
      if (!d) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      const b = this.base;
      const m = this.bounds();
      b.classList.add('is-dragging');
      b.style.left = Math.min(Math.max(d.left + dx, EDGE), m.w - EDGE) + 'px';
      b.style.top = Math.min(Math.max(d.top + dy, EDGE), m.h - EDGE) + 'px';
    }
    up() {
      const d = this.drag;
      this.drag = null;
      if (!d) return;
      const b = this.base;
      b.classList.remove('is-dragging');
      if (!d.moved) return;
      this.dragged = true; // the click that follows a drag doesn't open the panel
      const m = this.bounds();
      const side = b.offsetLeft + b.offsetWidth / 2 < b.parentNode.clientWidth / 2 ? 'left' : 'right';
      fabSpot = { side: side, y: Math.min(Math.max((b.offsetTop - EDGE) / Math.max(1, m.h - 2 * EDGE), 0), 1) };
      b.classList.add('is-snapping');
      b.style.left = (side === 'left' ? EDGE : m.w - EDGE) + 'px';
      clearTimeout(this.snapTimer);
      this.snapTimer = setTimeout(() => b.classList.remove('is-snapping'), 260);
      try { localStorage.setItem(FAB_KEY, JSON.stringify(fabSpot)); } catch (err) { /* not saved; fine */ }
    }
    click() {
      if (this.dragged) { this.dragged = false; return; }
      S.update({ demoOpen: true });
    }
    render() {
      return html`<button class="demo-fab" aria-label="Demo controls (drag up or down, or to the other side)" aria-haspopup="dialog"
        onPointerDown=${(e) => this.down(e)} onPointerMove=${(e) => this.move(e)} onPointerUp=${() => this.up()} onPointerCancel=${() => this.up()}
        onClick=${() => this.click()}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4h-7"></path><path d="M10 4H3"></path><path d="M21 12h-9"></path><path d="M8 12H3"></path><path d="M21 20h-5"></path><path d="M12 20H3"></path><path d="M14 2v4"></path><path d="M8 10v4"></path><path d="M16 18v4"></path></svg>
      </button>`;
    }
  }
  // Android app: colour the status bar area to match the top of the current screen.
  let barColour = null;
  const syncBar = () => {
    const c = S.top().name === 'home' ? '#EEF3F7' : '#FFFFFF';
    if (c === barColour) return;
    barColour = c;
    if (window.NivasiAndroid) { window.NivasiAndroid.statusBar(c); return; }
    // Home Screen web app (tools/build_web.sh): the browser tints its bars from theme-color, and the
    // strip behind the status bar takes the same colour (--nv-bar, index.html).
    document.documentElement.style.setProperty('--nv-bar', c);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', c);
  };


  class Demo extends Component {
    render() {
      const top = S.top().name;
      const placed = S.placed;
      const status = placed ? placed.status : null;
      const go = (name) => () => {
        S.update({ demoOpen: false });
        if (name === 'home') return S.reset([['home']]);
        if (name === 'menu') return S.reset([['home'], ['menu', 2]]);
        if (name === 'review') return S.order ? S.reset([['home'], ['review']]) : null;
        if (name === 'order') return placed ? S.reset([['home'], ['orders'], ['order']]) : null;
        if (name === 'shops') return S.reset([['home'], ['account'], ['shops']]);
        return S.reset([['home'], [name]]);
      };
      // P1d is no longer in the flow: Veetu on Home now opens its Prebook page (P2).
      const screens = ['home', 'prebook', 'review', 'orders', 'order', 'notifications', 'account', 'shops', 'unavailable'];
      const off = (name) => (name === 'review' && !S.order) || (name === 'order' && !placed);
      return html`<aside class=${'demo' + (S.demoOpen ? ' is-open' : '')} aria-label="Prototype controls">
        <div class="demo-head">
          <div>
            <p class="demo-eyebrow">Prototype controls</p>
            <p class="demo-title">Nivasi · resident pre-orders</p>
          </div>
          <button class="demo-close" onClick=${() => S.update({ demoOpen: false })} aria-label="Close prototype controls">×</button>
        </div>
        <p class="demo-note">The app runs on a demo clock: <strong>Fri 20 Nov, 12:00 PM</strong>. Shops, menus and prices are the canvas sample data.</p>

        <section class="demo-sec">
          <h2>Order status <span>P4</span></h2>
          <p class="demo-hint">${placed ? 'Plays the shop’s updates on the placed order.' : 'Place an order to try these.'}</p>
          <div class="demo-chips" role="group" aria-label="Order status">
            ${STATUSES.map((s) => html`<button class="chip" aria-pressed=${status === s ? 'true' : 'false'} disabled=${!placed}
              onClick=${() => { S.placed = Object.assign({}, S.placed, { status: s }); if (S.top().name !== 'order') S.go('order'); else S.update(); }}>${STATUS_LABEL[s]}</button>`)}
          </div>
        </section>

        <section class="demo-sec">
          <h2>Events <span>P7</span></h2>
          <div class="demo-actions">
            <button class="act" onClick=${go('unavailable')}>Open a removed pre-order link</button>
          </div>
        </section>

        <section class="demo-sec">
          <h2>Go to a screen</h2>
          <ul class="demo-screens">
            ${screens.map((n) => html`<li><button class=${'scr' + (top === n ? ' is-here' : '')} disabled=${off(n)} aria-current=${top === n ? 'page' : null} onClick=${go(n)}>${LABELS[n]}</button></li>`)}
          </ul>
        </section>

        <button class="act act-quiet" onClick=${() => { S.order = null; S.placed = null; S.subscribed = true; S.ratings = {}; S.reviews = {}; S.update({ demoOpen: false }); S.reset([['home']]); }}>Start over</button>
      </aside>`;
    }
  }

  class App extends Component {
    componentDidUpdate() { syncBar(); }
    componentDidMount() {
      // Opened from the Home Screen (iPhone or Android): the page runs edge to edge (see .is-standalone in index.html).
      if (window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)) {
        document.documentElement.classList.add('is-standalone');
      }
      syncBar();
      S.listen(() => this.forceUpdate());
      document.addEventListener('click', (e) => {
        const a = e.target.closest ? e.target.closest('a[href]') : null;
        if (!a || !a.closest('.phone')) return;
        const href = a.getAttribute('href');
        if (!href || href[0] !== '#') return;
        e.preventDefault();
        follow(href, a);
      });
    }
    render() {
      const stack = S.stack;
      const last = stack.length - 1;
      const rows = stack.map((e, i) => {
        let cls = 'screen';
        if (i === last) cls += ' is-top' + (S.nav.key === e.key && S.nav.kind ? ' nav-' + S.nav.kind : '');
        else if (S.nav.under === e.key) cls += ' nav-under';
        else if (S.nav.hold === e.key) cls += ' nav-hold';
        return { e: e, cls: cls, live: i === last, frozen: false };
      });
      // The screen that is going away stays (frozen as it was) until its animation ends.
      if (S.extra && !stack.some((x) => x.key === S.extra.entry.key)) {
        const row = { e: S.extra.entry, cls: 'screen ' + (S.extra.cls || (S.extra.pos === 'above' ? 'nav-leaving' : 'nav-under')), live: false, frozen: true };
        if (S.extra.pos === 'above') rows.push(row); else rows.unshift(row);
      }
      return html`<div class="stage">
        <div class="phone">
          ${rows.map((r) => html`<div class=${r.cls} key=${r.e.key} inert=${!r.live} aria-hidden=${r.live ? null : 'true'}>
              <${Slot} name=${r.e.name} arg=${r.e.arg} frozen=${r.frozen} />
            </div>`)}
          ${S.placing ? html`<div class=${'placing' + (S.placing.phase === 'out' ? ' is-out' : '') + (S.placing.kind === 'cancel' ? ' is-cancel' : '')} role="status" aria-live="polite">
              <span class="placing-badge"><svg viewBox="0 0 52 52" aria-hidden="true">${S.placing.kind === 'cancel'
                ? html`<path class="placing-check" d="M16 16l20 20"></path><path class="placing-check placing-check2" d="M36 16 16 36"></path>`
                : html`<path class="placing-check" d="M15 27l7 7 15-16"></path>`}</svg></span>
              <p class="placing-title">${S.placing.kind === 'cancel' ? 'Order cancelled' : 'Order placed'}</p>
              <p class="placing-sub">${S.placing.shop}</p>
              <p class="placing-when">${S.placing.when}</p>
            </div>` : null}
          <${DemoFab} />
        </div>
        <${Demo} />
        ${S.demoOpen ? html`<button class="demo-scrim" aria-label="Close prototype controls" tabindex="-1" onClick=${() => S.update({ demoOpen: false })}></button>` : null}
      </div>`;
    }
  }

  // Holds one screen. A frozen slot stops re-rendering, so a screen keeps its last look while it animates away.
  class Slot extends Component {
    shouldComponentUpdate(next) { return !next.frozen; }
    render() {
      const Screen = SC[this.props.name];
      return html`<${Screen} arg=${this.props.arg} />`;
    }
  }

  render(html`<${App} />`, document.getElementById('app'));
})();
