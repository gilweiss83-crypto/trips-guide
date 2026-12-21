const { plans, recommendations, shopping, categorized = [] } = window.trip;
const days = window.itinerary;
const hotel = window.hotel;
const planGrid = document.querySelector('#plan-grid');

/* Confirmed bookings, keyed by itinerary date. Used for card badges,
   timeline markers and the "next up" banner. */
const BOOKINGS = {
  '2026-12-22': [{ time: '19:00', label: 'הופעה מוזמנת · 2 כרטיסים · Sector A', name: 'Queen Classic Concert By Candle Glow' }],
  '2026-12-23': [{ time: '18:00', label: 'ארוחה מוזמנת', name: 'Morskie Oko' }]
  /* 24.12: Zakopane day trip — Cyrano 19:30 is to be cancelled if
     they go, so it is deliberately not a confirmed booking here. */
};

function mapsSearch(query) {
  return 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query });
}

/* Walking estimate from the hotel: straight-line distance x1.3 street
   factor at ~5 km/h. Always labelled as an estimate in the UI. */
function hotelDistanceMeters(place) {
  const rad = degrees => degrees * Math.PI / 180;
  const dLat = rad(place.lat - hotel.lat);
  const dLng = rad(place.lng - hotel.lng);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(hotel.lat)) * Math.cos(rad(place.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.asin(Math.sqrt(a));
}

function hotelWalkLabel(place) {
  const meters = hotelDistanceMeters(place);
  if (meters > 3500) {
    return 'כ־' + (meters / 1000).toLocaleString('he-IL', { maximumFractionDigits: 0 }) +
      ' ק״מ מהמלון';
  }
  const minutes = Math.max(1, Math.round(meters * 1.3 / 5000 * 60));
  return 'כ־' + minutes + ' דקות הליכה מהמלון (הערכה)';
}

function hotelMarker() {
  const label = 'המלון · נקודת יציאה';
  const icon = L.divIcon({
    className: 'map-pin hotel-pin', html: '<span aria-hidden="true">⌂</span>',
    iconSize: [38, 38], iconAnchor: [19, 19]
  });
  const popup = node('div', 'place-summary');
  popup.dir = 'rtl';
  popup.append(node('strong', '', label),
    node('p', 'place-description', hotel.name + ' · ' + hotel.address));
  popup.append(externalLink('המלון ב־Google Maps', mapsSearch(hotel.query), 'place-google'));
  const marker = L.marker([hotel.lat, hotel.lng],
    { icon, title: label, alt: label, zIndexOffset: 1000 }).bindPopup(popup);
  marker.on('add', () => marker.getElement()?.setAttribute('aria-label', label));
  return marker;
}

async function readJson(path) {
  try {
    const response = await fetch(path);
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

const dialog = document.querySelector('#detail');
const detailBody = document.querySelector('#detail-body');
let map;
let opener;

function node(tag, className = '', text = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function externalLink(label, url, className = '') {
  const link = node('a', className, label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}


/* ---------- hotel card (home + bookings) ---------- */

/* Prominent, easy-to-find hotel card: full name, address, stay dates,
   one-tap navigation and copy-address. No booking codes. */
function hotelCard(headingTag) {
  const card = node('article', 'hotel-card');
  const icon = node('span', 'hotel-card-icon', '⌂');
  icon.setAttribute('aria-hidden', 'true');
  const copy = node('div', 'hotel-card-copy');
  copy.append(node('p', 'eyebrow', 'המלון שלנו · נקודת היציאה'));
  const name = node(headingTag, 'hotel-card-name', hotel.fullName || hotel.name);
  name.dir = 'ltr'; name.lang = 'en';
  const address = node('p', 'hotel-card-address', hotel.address);
  address.dir = 'ltr'; address.lang = 'pl';
  copy.append(name, address, node('p', 'hotel-card-stay', hotel.stay || ''));
  const actions = node('div', 'hotel-card-actions');
  const nav = externalLink('📍 ניווט למלון',
    'https://www.google.com/maps/dir/?' +
      new URLSearchParams({ api: '1', destination: hotel.query }),
    'button primary hotel-nav');
  const copyButton = node('button', 'button hotel-copy', 'העתקת כתובת');
  copyButton.type = 'button';
  const status = node('span', 'hotel-copy-status');
  status.setAttribute('role', 'status');
  copyButton.addEventListener('click', async () => {
    const text = (hotel.fullName || hotel.name) + ', ' + hotel.address;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      field.remove();
    }
    copyButton.textContent = copied ? 'הועתק ✓' : 'העתקת כתובת';
    status.textContent = copied ? 'הכתובת הועתקה' : 'לא הצלחנו להעתיק — אפשר לסמן את הכתובת בכרטיס';
    if (copied) setTimeout(() => { copyButton.textContent = 'העתקת כתובת'; }, 2500);
  });
  actions.append(nav, copyButton, status);
  card.append(icon, copy, actions);
  return card;
}

function renderHotelCards() {
  document.querySelector('#hotel-card-home')?.replaceChildren(hotelCard('h2'));
  document.querySelector('#hotel-card-bookings')?.replaceChildren(hotelCard('h3'));
}

function googleRoute(stops, mode = 'walking') {
  const params = new URLSearchParams({
    api: '1',
    origin: stops[0].query,
    destination: stops.at(-1).query,
    waypoints: stops.slice(1, -1).map(stop => stop.query).join('|'),
    travelmode: mode
  });
  return 'https://www.google.com/maps/dir/?' + params;
}

/* ---------- dates in Europe/Warsaw ---------- */

/* Current date + minutes-since-midnight in Kraków time, wherever the
   phone happens to be. A ?now=2026-12-23T17:00 query overrides it,
   which makes the banner easy to preview before the trip. */
function warsawNow() {
  const override = new URLSearchParams(location.search).get('now');
  const match = override && override.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
  if (match) {
    return { date: match[1], minutes: Number(match[2]) * 60 + Number(match[3]) };
  }
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit',
      day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = type => parts.find(part => part.type === type)?.value;
    return {
      date: `${get('year')}-${get('month')}-${get('day')}`,
      minutes: Number(get('hour')) * 60 + Number(get('minute'))
    };
  } catch {
    const now = new Date();
    const pad = value => String(value).padStart(2, '0');
    return {
      date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
      minutes: now.getHours() * 60 + now.getMinutes()
    };
  }
}

function daysBetween(fromDate, toDate) {
  const toUtc = date => Date.parse(date + 'T00:00:00Z');
  return Math.round((toUtc(toDate) - toUtc(fromDate)) / 86400000);
}

function timeToMinutes(time) {
  const match = /^(\d{2}):(\d{2})$/.exec(time || '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

const dateFormat = new Intl.DateTimeFormat('he-IL', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'
});
const weekdayFormat = new Intl.DateTimeFormat('he-IL', { weekday: 'long', timeZone: 'UTC' });

function shortDate(date) {
  const [, month, day] = date.split('-');
  return `${Number(day)}.${Number(month)}`;
}

function bookingFor(day, stop) {
  /* One booking per day, so the start time identifies it even when the
     stop is named after the venue (Royal Chopin Hall) rather than the
     event (Queen concert). */
  return (BOOKINGS[day.date] || []).find(booking => booking.time === stop.time);
}

/* ---------- dialog ---------- */

function showDetail(title, label, trigger) {
  opener = trigger;
  document.querySelector('#detail-title').textContent = title;
  document.querySelector('#detail-label').textContent = label;
  detailBody.replaceChildren();
  dialog.showModal();
  dialog.scrollTop = 0;
}

function mountMap(element) {
  if (!window.L) {
    element.replaceWith(node('p', 'section-note', 'אפשר לפתוח את הקישורים ב־Google Maps.'));
    return;
  }

  map = L.map(element, { scrollWheelZoom: false, maxZoom: 19 });
  map.attributionControl.setPrefix(false);
  let loadedTiles = 0;
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(map);
  const tileStatus = node('p', 'map-status', 'טוען את מפת הרקע…');
  element.after(tileStatus);
  tiles.on('tileload', () => {
    loadedTiles++;
    tileStatus.hidden = true;
  });
  tiles.on('tileerror', () => {
    if (!loadedTiles) tileStatus.textContent = 'מפת הרקע אינה זמינה כרגע. אפשר לנווט דרך Google Maps.';
  });
  return map;
}

function renderMap(element, day) {
  if (!mountMap(element)) return;
  const hotelPoint = [hotel.lat, hotel.lng];
  const stops = day.stops.filter(stop => !stop.hotel);
  const points = stops.map(stop => [stop.lat, stop.lng]);
  const route = day.geometry || points;
  L.polyline(route, {
    color: '#e8b34b', weight: 4, opacity: .92, dashArray: day.geometry ? null : '5 8'
  }).addTo(map);
  /* Dashed connector from the hotel to the route start (and back to the
     hotel when the day ends there, e.g. Zakopane return). */
  const connector = { color: '#f2a58c', weight: 3, opacity: .85, dashArray: '2 7' };
  L.polyline([hotelPoint, route[0]], connector).addTo(map);
  if (day.stops.at(-1)?.hotel) {
    L.polyline([route.at(-1), hotelPoint], connector).addTo(map);
  }
  stops.forEach((stop, index) => {
    const icon = L.divIcon({
      className: 'map-pin', html: String(index + 1), iconSize: [30, 30], iconAnchor: [15, 15]
    });
    const popup = node('div', 'place-summary');
    popup.dir = 'rtl';
    popup.append(node('strong', '', (index + 1) + '. ' + stop.name),
      node('p', 'place-description', hotelWalkLabel(stop)));
    L.marker(points[index], { icon, title: stop.name, alt: stop.name })
      .bindPopup(popup).addTo(map);
  });
  hotelMarker().addTo(map);
  map.fitBounds(L.latLngBounds([hotelPoint, ...route, ...points]),
    { padding: [27, 27], maxZoom: 16 });
}


function ticketLinks() {
  const wrap = node('div', 'ticket-links');
  (window.concertTickets || []).forEach((src, index) => {
    const link = node('a', 'ticket-link');
    link.href = src;
    link.target = '_blank';
    link.rel = 'noopener';
    const image = node('img');
    image.src = src;
    image.alt = 'כרטיס ' + (index + 1) + ' להופעה';
    image.loading = 'lazy';
    link.append(image, node('span', '', '🎟 כרטיס ' + (index + 1) + ' — הקש להגדלה'));
    wrap.append(link);
  });
  return wrap;
}

function openDay(day, trigger) {
  showDetail(day.title, dateFormat.format(new Date(day.date)), trigger);
  const intro = node('p', 'detail-intro', day.subtitle);
  const mapElement = node('div', 'map');
  mapElement.dir = 'ltr';
  mapElement.setAttribute('aria-label', 'מפת ' + day.title);
  const mapCaption = node('p', 'map-caption',
    '⌂ המלון (Hotel Indigo, Stradomska 25) הוא נקודת היציאה · ' + (day.geometry
      ? 'מסלול מוצע לפי סדר התחנות'
      : 'הקו המקווקו מחבר בין התחנות לפי הסדר'));
  const stops = node('ol', 'stops timeline');
  for (const stop of day.stops) {
    const booking = bookingFor(day, stop);
    const item = node('li', booking ? 'is-booked' : stop.hotel ? 'is-hotel' : '');
    const head = node('div', 'stop-head');
    head.append(node('span', 'stop-time', stop.time), node('strong', '', stop.name));
    if (stop.hotel) head.append(node('span', 'badge hotel-badge', '⌂ נקודת יציאה'));
    if (booking) head.append(node('span', 'badge', '✦ ' + booking.label));
    const link = externalLink('Google Maps ↗', mapsSearch(stop.query), 'maps-link');
    link.setAttribute('aria-label', 'מפת ' + stop.name + ' ב־Google Maps');
    item.append(head, node('p', '', stop.note), link);
    if (stop.tickets) item.append(ticketLinks());
    stops.append(item);
  }
  detailBody.append(intro, mapElement, mapCaption, node('h3', 'timeline-title', 'לוח זמנים'),
    stops, externalLink('פתיחת המסלול ב־Google Maps', googleRoute(day.stops, day.mode), 'button route'));
  if (day.alternatives?.length) {
    detailBody.append(node('h3', 'alternatives-title', 'אפשרויות נוספות, אם יישאר זמן'));
    for (const option of day.alternatives) {
      const article = node('article', 'day-alternative');
      article.append(node('h3', '', option.title), node('p', '', option.details));
      if (option.query) article.append(externalLink('Google Maps ↗', mapsSearch(option.query), 'maps-link'));
      detailBody.append(article);
    }
  }
  renderMap(mapElement, day);
}

function openPlan(plan, trigger) {
  showDetail(plan.title, 'יומן הטיול', trigger);
  if (!plan.items.length) detailBody.append(node('p', 'detail-intro', plan.empty));
  for (const item of plan.items) {
    const article = node('article', 'plan-entry');
    article.append(node('h3', '', item.title));
    if (item.day || item.places?.[0]) {
      const meta = node('div', 'rec-meta');
      if (item.day) meta.append(node('span', 'badge day-badge', '🗓 ' + item.day));
      if (item.places?.[0]) meta.append(node('span', 'badge hotel-badge',
        '⌂ ' + hotelWalkLabel(item.places[0])));
      article.append(meta);
    }
    article.append(node('p', '', item.details));
    if (item.image) {
      const figure = node('figure', 'venue-photo');
      const image = node('img');
      image.src = item.image;
      image.alt = item.imageCaption;
      figure.append(image, node('figcaption', '', item.imageCaption));
      article.append(figure);
    }
    if (Array.isArray(item.places) && !item.day) {
      const places = node('ul', 'reel-places');
      for (const place of item.places) {
        const entry = node('li');
        entry.append(externalLink(place.name, mapsSearch(place.query)));
        if (place.note) entry.append(node('p', '', place.note));
        places.append(entry);
      }
      article.append(places);
    }
    if (item.sourceNote) article.append(node('p', 'section-note', item.sourceNote));
    const links = node('div', 'plan-links');
    if (item.rating) links.append(externalLink('★ ' + item.rating.toFixed(1) + ' / 5 ב־Google', item.ratingSource, 'rating'));
    if (item.query) links.append(externalLink('📍 פרטים וניווט ב־Google Maps', mapsSearch(item.query), 'google-button'));
    if (item.routeUrl) links.append(externalLink('מסלול נסיעה לזאקופנה', item.routeUrl));
    if (item.walkUrl) links.append(externalLink('הליכה מהמלון', item.walkUrl));
    if (item.url) links.append(externalLink(item.linkLabel || 'פתיחת הקישור', item.url));
    article.append(links);
    if (item.tickets) article.append(ticketLinks());
    detailBody.append(article);
  }
}

/* ---------- day cards + next-up banner ---------- */

const dayButtons = [];

function renderDays() {
  const { date: today } = warsawNow();
  const nextIndex = days.findIndex(day => day.date >= today);
  days.forEach((day, index) => {
    const isToday = day.date === today;
    const isNext = index === nextIndex && !isToday;
    const card = node('article', 'day' + (isToday ? ' is-today' : isNext ? ' is-next' : ''));
    card.id = 'day' + index;
    const media = node('div', 'day-media');
    const image = node('img');
    image.src = 'assets/' + day.image + '.webp';
    image.alt = day.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    const date = node('time', 'day-tag',
      `${weekdayFormat.format(new Date(day.date))} · ${shortDate(day.date)}`);
    date.dateTime = day.date;
    media.append(image, date);
    if (isToday || isNext) {
      media.append(node('span', 'day-status', isToday ? 'היום' : 'הבא בתור'));
    }
    const copy = node('div', 'day-copy');
    copy.append(node('p', 'day-meta',
      `${dateFormat.format(new Date(day.date))} · ${day.stops.length} תחנות`));
    copy.append(node('h3', '', day.title), node('p', '', day.subtitle));
    const bookings = BOOKINGS[day.date] || [];
    if (bookings.length) {
      const badges = node('div', 'badges');
      for (const booking of bookings) {
        badges.append(node('span', 'badge', `✦ ${booking.label} · ${booking.time}`));
      }
      copy.append(badges);
    }
    const button = node('button', 'day-link', 'פתיחת המסלול');
    button.type = 'button';
    button.append(node('span', 'arrow', '←'));
    button.lastChild.setAttribute('aria-hidden', 'true');
    button.setAttribute('aria-label', 'פתיחת המסלול: ' + day.title);
    button.addEventListener('click', () => openDay(day, button));
    dayButtons[index] = button;
    copy.append(button);
    card.append(media, copy);
    document.querySelector('#day-grid').append(card);
  });
}

function nextUpContent() {
  if (!days.length) return null;
  const now = warsawNow();
  const first = days[0];
  const last = days.at(-1);

  if (now.date < first.date) {
    const diff = daysBetween(now.date, first.date);
    const when = diff === 1 ? 'מחר יוצאים לקרקוב' : `עוד ${diff} ימים לקרקוב`;
    return {
      eyebrow: 'הבא בתור', title: when,
      detail: `${dateFormat.format(new Date(first.date))} · ${first.title}: ${first.subtitle}`,
      dayIndex: 0
    };
  }

  if (now.date > last.date) {
    return {
      eyebrow: 'יומן המסע', title: 'הטיול לקרקוב הסתיים',
      detail: 'המסלולים, ההמלצות והמפות נשארים כאן למזכרת — ולטיול הבא.',
      dayIndex: null
    };
  }

  const todayIndex = days.findIndex(day => day.date === now.date);
  const today = days[todayIndex];
  const upcoming = today.stops
    .map(stop => ({ stop, minutes: timeToMinutes(stop.time) }))
    .filter(entry => entry.minutes !== null && entry.minutes > now.minutes)
    .sort((a, b) => a.minutes - b.minutes)[0];

  if (upcoming) {
    const booking = bookingFor(today, upcoming.stop);
    return {
      eyebrow: booking ? 'היום · ' + booking.label : 'היום · הבא בתור',
      title: `${upcoming.stop.time} · ${upcoming.stop.name}`,
      detail: upcoming.stop.note,
      dayIndex: todayIndex, isBooking: Boolean(booking)
    };
  }

  const tomorrow = days[todayIndex + 1];
  if (tomorrow) {
    const firstTimed = tomorrow.stops.find(stop => timeToMinutes(stop.time) !== null);
    return {
      eyebrow: 'מחר', title: tomorrow.title,
      detail: firstTimed
        ? `מתחילים ב־${firstTimed.time} ב־${firstTimed.name}. ${tomorrow.subtitle}`
        : tomorrow.subtitle,
      dayIndex: todayIndex + 1
    };
  }

  return {
    eyebrow: 'היום', title: today.title, detail: today.subtitle, dayIndex: todayIndex
  };
}

function renderNextUp() {
  const banner = document.querySelector('#next-up');
  const content = nextUpContent();
  if (!banner || !content) return;
  banner.replaceChildren();
  banner.classList.toggle('is-booking', Boolean(content.isBooking));
  const pine = node('div', 'pine-accent');
  pine.setAttribute('aria-hidden', 'true');
  pine.innerHTML = `<svg width="132" height="85" viewBox="0 0 140 90" focusable="false">
    <g fill="none" stroke="#4a7a5c" stroke-width="2.4" stroke-linecap="round">
      <path d="M138 4C104 14 74 34 52 62"/>
      <path d="M122 10l-4 16M106 18l-2 17M90 28l0 17M76 40l3 16M64 52l6 14"/>
      <path d="M126 6l-15 5M110 14l-16 3M95 24l-16 1M82 36l-15-2M70 49l-14-4"/>
    </g>
    <g fill="#c8503f"><circle cx="118" cy="20" r="4.6"/><circle cx="102" cy="32" r="4.2"/><circle cx="86" cy="44" r="4.6"/><circle cx="70" cy="58" r="4"/></g>
    <g fill="#f0c46a"><circle cx="110" cy="26" r="2.4"/><circle cx="93" cy="39" r="2.4"/><circle cx="77" cy="52" r="2.4"/></g>
  </svg>`;
  banner.append(pine);
  const text = node('div');
  text.append(node('p', 'eyebrow', content.eyebrow),
    node('h2', '', content.title), node('p', '', content.detail));
  banner.append(text);
  if (content.dayIndex !== null) {
    const button = node('button', 'button', 'לפתיחת המסלול ←');
    button.type = 'button';
    button.addEventListener('click', () =>
      openDay(days[content.dayIndex], dayButtons[content.dayIndex] || button));
    banner.append(button);
  }
  banner.hidden = false;
}

renderHotelCards();
renderDays();
renderNextUp();
setInterval(renderNextUp, 60000);

/* ---------- plan cards ---------- */

/* Small inline-SVG Christmas icons, one consistent stroke style. */
const PLAN_ICONS = {
  restaurants: '<path d="M4 17.5h16"/><path d="M5.5 17.5a6.5 6.5 0 0 1 13 0"/><path d="M12 11V9.5"/><circle cx="12" cy="8" r="1.1"/><path d="M3 20.5h18"/>',
  show: '<path d="M9.5 21v-8.5A2.5 2.5 0 0 1 12 10a2.5 2.5 0 0 1 2.5 2.5V21"/><path d="M9.5 21h5"/><path d="M12 10V8.2"/><path d="M12 3.2c1.1 1.4 1.7 2.4 1.7 3.4a1.7 1.7 0 1 1-3.4 0c0-1 .6-2 1.7-3.4z"/>',
  instagram: '<path d="M12 3l4.5 6h-2.6L18 14.5h-3.4L18.5 20h-13L9.4 14.5H6L10.1 9H7.5z"/><path d="M12 20v1.5"/><circle cx="10.2" cy="12.6" r=".4" fill="currentColor"/><circle cx="13.8" cy="15.8" r=".4" fill="currentColor"/><circle cx="12.4" cy="8.6" r=".4" fill="currentColor"/>',
  shopping: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M12 10v10"/><path d="M3.5 6.5h17V10h-17z"/><path d="M12 6.5C10 6.5 8.2 5.4 8.2 4.1 8.2 2.9 9.4 2.2 10.5 2.8c1 .6 1.5 2 1.5 3.7zm0 0c2 0 3.8-1.1 3.8-2.4 0-1.2-1.2-1.9-2.3-1.3-1 .6-1.5 2-1.5 3.7z"/>',
  discoveries: '<path d="M12 3.5l2.1 5.1 5.5.5-4.2 3.7 1.3 5.4L12 15.3l-4.7 2.9 1.3-5.4L4.4 9.1l5.5-.5z"/>'
};

function svgIcon(paths) {
  const span = node('span', 'plan-icon');
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">${paths}</svg>`;
  return span;
}

function renderPlan(plan) {
  const button = node('button', 'plan');
  button.type = 'button';
  const icon = PLAN_ICONS[plan.iconKey || plan.id]
    ? svgIcon(PLAN_ICONS[plan.iconKey || plan.id])
    : node('span', 'plan-icon', plan.icon);
  icon.setAttribute('aria-hidden', 'true');
  const copy = node('span', 'plan-copy');
  copy.append(node('strong', '', plan.title),
    node('span', '', plan.items.length ? plan.items.length + ' פריטים' : plan.empty));
  const arrow = node('span', 'plan-arrow', '←');
  arrow.setAttribute('aria-hidden', 'true');
  button.append(icon, copy, arrow);
  button.addEventListener('click', () => openPlan(plan, button));
  planGrid.append(button);
}

function instagramItem(item) {
  return typeof item?.title === 'string' && typeof item?.details === 'string' &&
    typeof item?.url === 'string' &&
    /^https:\/\/www\.instagram\.com\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/$/.test(item.url);
}

/* ---------- recommendation map ---------- */

const placeCategories = {
  attraction: 'כיף ואטרקציות',
  restaurant: 'אוכל',
  shop: 'קניות',
  transport: 'תחבורה',
  fun: 'כיף ואטרקציות',
  markets: 'שווקים ותאורת חג',
  food: 'אוכל',
  sweets: 'מתוקים וקפה',
  shopping: 'קניות',
  bars: 'ברים וחיי לילה',
  backup: 'גיבוי לחמישי'
};
/* Filter chips group new categories with the legacy place categories. */
const categoryGroups = {
  fun: ['fun', 'attraction'],
  markets: ['markets'],
  food: ['food', 'restaurant'],
  sweets: ['sweets'],
  shopping: ['shopping', 'shop'],
  bars: ['bars'],
  backup: ['backup'],
  transport: ['transport']
};

function placeSummary(place, title) {
  const summary = node('div', 'place-summary');
  summary.dir = 'rtl';
  summary.append(title);
  const category = placeCategories[place.category];
  if (category) summary.append(node('span', 'place-category', category));
  summary.append(node('span', 'hotel-walk', '⌂ ' + hotelWalkLabel(place)));
  if (place.note) summary.append(node('p', 'place-description', place.note));
  return summary;
}

function openRecommendationMap(places, trigger) {
  showDetail('מפת המלצות', 'קרקוב', trigger);
  const locate = node('button', 'button route', 'מה קרוב אליי?');
  locate.type = 'button';
  const toolbar = node('div', 'map-toolbar');
  const status = node('p', 'section-note nearby-status', '⌂ סיכת המלון (Hotel Indigo) תמיד במפה. אפשר לבחור נקודה במפה או לנווט מהרשימה.');
  status.setAttribute('role', 'status');
  toolbar.append(status, locate);
  const chips = node('div', 'chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'סינון לפי קטגוריה');
  const element = node('div', 'map recommendation-map');
  element.dir = 'ltr';
  element.setAttribute('aria-label', 'מפת מקומות מומלצים בקרקוב');
  const list = node('ol', 'stops recommendation-list');
  detailBody.append(toolbar, chips, element, list);

  const currentMap = mountMap(element);
  if (currentMap) {
    const cityPlaces = places.filter(place => currentMap.distance([50.0617, 19.9373], [place.lat, place.lng]) < 6000);
    const initialPlaces = cityPlaces.length ? cityPlaces : places;
    currentMap.fitBounds([[hotel.lat, hotel.lng],
      ...initialPlaces.map(place => [place.lat, place.lng])], { padding: [28, 28], maxZoom: 16 });
  }

  /* Hotel pin: separate from the filtered markers, always visible. */
  if (currentMap) hotelMarker().addTo(currentMap);

  const markers = new Map();
  for (const [index, place] of places.entries()) {
    if (!currentMap) break;
    const label = (index + 1) + '. ' + place.name;
    const icon = L.divIcon({
      className: 'map-pin', html: String(index + 1), iconSize: [30, 30], iconAnchor: [15, 15]
    });
    const popup = placeSummary(place, node('strong', '', label));
    popup.append(externalLink('דף המקום ב־Google Maps', mapsSearch(place.query), 'place-google'));
    const marker = L.marker([place.lat, place.lng], { icon, title: label, alt: label })
      .bindPopup(popup).addTo(currentMap);
    marker.getElement()?.setAttribute('aria-label', label);
    markers.set(place, marker);
  }

  let entries = places.map(place => ({ place }));
  let activeCategory = 'all';

  function matches(place) {
    return activeCategory === 'all' ||
      (categoryGroups[activeCategory] || [activeCategory]).includes(place.category);
  }

  function renderList() {
    const visible = entries.filter(({ place }) => matches(place));
    list.replaceChildren();
    if (!visible.length) {
      list.append(node('li', 'list-empty', 'אין מקומות בקטגוריה הזו.'));
      return;
    }
    for (const { place, distance } of visible) {
      const row = node('li');
      const label = (places.indexOf(place) + 1) + '. ' + place.name;
      const pick = node('button', 'map-place', label);
      pick.type = 'button';
      pick.disabled = !markers.has(place);
      pick.addEventListener('click', () => {
        const marker = markers.get(place);
        currentMap.panTo(marker.getLatLng(), { animate: false });
        marker.openPopup();
      });
      const summary = placeSummary(place, pick);
      row.append(summary, externalLink('Google Maps ↗', mapsSearch(place.query), 'place-google'));
      if (distance !== undefined) {
        const measurement = distance < 1000
          ? Math.round(distance) + ' מ׳'
          : (distance / 1000).toLocaleString('he-IL', { maximumFractionDigits: 1 }) + ' ק״מ';
        row.append(node('span', 'map-distance', measurement));
      }
      list.append(row);
    }
  }

  function applyFilter() {
    for (const chip of chips.children) {
      chip.setAttribute('aria-pressed', String(chip.dataset.category === activeCategory));
    }
    if (currentMap) {
      for (const [place, marker] of markers) {
        if (matches(place)) {
          if (!currentMap.hasLayer(marker)) marker.addTo(currentMap);
        } else {
          marker.remove();
        }
      }
    }
    renderList();
  }

  const filterOptions = [
    { category: 'all', label: 'הכול' },
    { category: 'fun', label: 'כיף ואטרקציות' },
    { category: 'markets', label: 'שווקים ותאורת חג' },
    { category: 'food', label: 'אוכל' },
    { category: 'sweets', label: 'מתוקים וקפה' },
    { category: 'shopping', label: 'קניות' },
    { category: 'bars', label: 'ברים וחיי לילה' },
    { category: 'backup', label: 'גיבוי לחמישי' },
    ...(places.some(place => place.category === 'transport')
      ? [{ category: 'transport', label: 'תחבורה' }] : [])
  ].filter(option => option.category === 'all' ||
    places.some(place => (categoryGroups[option.category] || []).includes(place.category)));
  for (const option of filterOptions) {
    const count = option.category === 'all'
      ? places.length
      : places.filter(place =>
          (categoryGroups[option.category] || []).includes(place.category)).length;
    const chip = node('button', 'chip', option.label);
    chip.type = 'button';
    chip.dataset.category = option.category;
    chip.setAttribute('aria-pressed', String(option.category === activeCategory));
    chip.append(node('span', 'chip-count', String(count)));
    chip.addEventListener('click', () => {
      activeCategory = option.category;
      applyFilter();
    });
    chips.append(chip);
  }

  renderList();

  let positionMarker;
  locate.addEventListener('click', () => {
    if (!navigator.geolocation || !currentMap) {
      status.textContent = 'המיקום אינו זמין. אפשר לבחור יעד מהרשימה.';
      return;
    }
    locate.disabled = true;
    status.textContent = 'מאתר את המיקום שלך…';
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!detailBody.contains(list) || !dialog.open) return;
      const location = L.latLng(coords.latitude, coords.longitude);
      entries = places.map(place => ({
        place, distance: location.distanceTo([place.lat, place.lng])
      })).sort((a, b) => a.distance - b.distance);
      positionMarker?.remove();
      positionMarker = L.circleMarker(location, {
        radius: 9, color: '#0c100e', weight: 3, fillColor: '#6db3f2', fillOpacity: 1
      }).bindTooltip('המיקום שלי').addTo(currentMap);
      const nearest = entries.find(({ place }) => matches(place));
      if (nearest && nearest.distance <= 12000) {
        currentMap.fitBounds([location, [nearest.place.lat, nearest.place.lng]],
          { padding: [34, 34], maxZoom: 16 });
        status.textContent = 'המיקום שלך מסומן בכחול. ההמלצות מסודרות לפי מרחק בקו אווירי.';
      } else {
        status.textContent = 'אתה כרגע מרוחק מקרקוב. הרשימה מסודרת לפי מרחק בקו אווירי.';
      }
      renderList();
      locate.disabled = false;
    }, () => {
      if (!detailBody.contains(list) || !dialog.open) return;
      status.textContent = 'לא הצלחנו לקבל מיקום. אפשר להמשיך להשתמש במפה וברשימה.';
      locate.disabled = false;
    }, { timeout: 10000, maximumAge: 30000 });
  });
}

async function loadPlans() {
  const instagram = await readJson('instagram.json');
  const discoveries = window.travelPlans.discoveries;
  const social = [...(Array.isArray(instagram) ? instagram.filter(instagramItem) : []), ...recommendations];
  const places = [...categorized.flatMap(category => category.items), ...shopping, ...social, ...discoveries]
    .flatMap(item => Array.isArray(item.places)
      ? item.places.map(place => ({ ...place, note: place?.note || item.details }))
      : [])
    .filter(place => Number.isFinite(place.lat) && Math.abs(place.lat) <= 90 &&
      Number.isFinite(place.lng) && Math.abs(place.lng) <= 180 && place.name && place.query);
  const uniquePlaces = [...new Set(places.map(place => place.query))]
    .map(query => places.find(place => place.query === query));
  const mapButton = document.querySelector('#recommendation-map');
  mapButton.addEventListener('click', () => openRecommendationMap(uniquePlaces, mapButton));
  mapButton.disabled = false;
  for (const plan of plans) {
    const items = plan.id === 'instagram' ? social : window.travelPlans[plan.id];
    renderPlan({ ...plan, items });
  }
  for (const category of categorized) renderPlan(category);
  renderPlan({ title: 'קניות ומעדניות', icon: '◇', iconKey: 'shopping', items: shopping });
  renderPlan({ title: 'חלופות ואטרקציות', icon: '✦', iconKey: 'discoveries', items: discoveries });
}

loadPlans();

/* Highlight the current section in the mobile bottom nav. */
if ('IntersectionObserver' in window) {
  const navLinks = document.querySelectorAll('.bottom-nav a[data-nav]');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navLinks.forEach(link =>
        link.classList.toggle('is-active', link.dataset.nav === entry.target.id));
    }
  }, { rootMargin: '-35% 0px -55% 0px' });
  for (const id of ['days', 'discover']) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  }
}

dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
  map?.remove();
  map = undefined;
  detailBody.replaceChildren();
  opener?.focus();
});

/* Gentle falling snow. Transform/opacity only, modest count, off for
   reduced-motion, paused while a dialog is open or the tab is hidden. */
(function snowfall() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = node('div', 'snowfall');
  layer.setAttribute('aria-hidden', 'true');
  const count = window.innerWidth < 700 ? 34 : 48;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    const size = 2 + Math.random() * 3.4;
    flake.style.left = (Math.random() * 100) + 'vw';
    flake.style.width = flake.style.height = size.toFixed(1) + 'px';
    flake.style.opacity = (0.25 + Math.random() * 0.5).toFixed(2);
    flake.style.setProperty('--sway', ((Math.random() * 70) - 35).toFixed(0) + 'px');
    flake.style.animationDuration = (11 + Math.random() * 13).toFixed(1) + 's';
    flake.style.animationDelay = (-Math.random() * 22).toFixed(1) + 's';
    layer.append(flake);
  }
  document.body.append(layer);
  document.addEventListener('visibilitychange', () =>
    layer.classList.toggle('is-paused', document.hidden));
})();

/* ---------- PWA: offline shell, install card, update toast ---------- */
(function pwa() {
  const DISMISS_KEY = 'krakow-install-dismissed';
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  function showUpdateToast() {
    if (document.querySelector('.update-toast')) return;
    const toast = document.createElement('div');
    toast.className = 'update-toast';
    toast.setAttribute('role', 'status');
    const text = document.createElement('p');
    text.textContent = 'גרסה חדשה של יומן המסע זמינה.';
    const reload = document.createElement('button');
    reload.type = 'button';
    reload.className = 'button primary';
    reload.textContent = 'רענון';
    reload.addEventListener('click', () => window.location.reload());
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'install-dismiss';
    dismiss.setAttribute('aria-label', 'סגירת הודעת העדכון');
    dismiss.textContent = '×';
    dismiss.style.position = 'static';
    dismiss.addEventListener('click', () => toast.remove());
    toast.append(text, reload, dismiss);
    document.body.append(toast);
  }

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register('sw.js').then(registration => {
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          /* Only announce updates, not the very first install. */
          if (worker.state === 'installed' && hadController) showUpdateToast();
        });
      });
    }).catch(() => { /* Offline support is a bonus; the page still works. */ });
  }

  /* Install card: never when already installed or previously dismissed. */
  if (isStandalone) return;
  try {
    if (window.localStorage.getItem(DISMISS_KEY)) return;
  } catch (error) { /* storage unavailable: still offer install */ }

  const ua = window.navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari = isIOS && /Version\/[\d.]+.*Safari/.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  const isAndroid = /Android/.test(ua);
  const isAndroidChrome = isAndroid && /Chrome\/[\d.]+/.test(ua) && !/; wv\)/.test(ua);

  let deferredPrompt = null;
  let card = null;

  function buildCard({ steps, actionLabel, onAction }) {
    if (card) {
      /* Chrome offered installation after the instructions card was shown:
         upgrade it with a real install button. */
      if (actionLabel && onAction && !card.querySelector('.install-action')) {
        card.querySelector('.install-steps')?.remove();
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'button install-action';
        action.textContent = actionLabel;
        action.addEventListener('click', onAction);
        card.insertBefore(action, card.querySelector('.install-dismiss'));
      }
      return card;
    }
    card = document.createElement('section');
    card.className = 'install-card';
    card.setAttribute('aria-labelledby', 'install-title');

    const icon = document.createElement('img');
    icon.className = 'install-icon';
    icon.src = 'icon.svg';
    icon.alt = '';
    icon.width = 56;
    icon.height = 56;

    const text = document.createElement('div');
    text.className = 'install-text';
    const title = document.createElement('h2');
    title.id = 'install-title';
    title.textContent = 'קרקוב במסך הבית';
    const body = document.createElement('p');
    body.textContent = 'התקינו את יומן המסע כאפליקציה — נפתח במסך מלא ועובד גם בלי אינטרנט, בטיסה ובקרקוב.';
    text.append(title, body);
    if (steps) {
      const stepsLine = document.createElement('p');
      stepsLine.className = 'install-steps';
      stepsLine.textContent = steps;
      text.append(stepsLine);
    }

    card.append(icon, text);

    if (actionLabel && onAction) {
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'button install-action';
      action.textContent = actionLabel;
      action.addEventListener('click', onAction);
      card.append(action);
    }

    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'install-dismiss';
    dismiss.setAttribute('aria-label', 'סגירת הצעת ההתקנה');
    dismiss.textContent = '×';
    dismiss.addEventListener('click', () => {
      try { window.localStorage.setItem(DISMISS_KEY, '1'); } catch (error) {}
      card.remove();
      card = null;
    });
    card.append(dismiss);

    const anchor = document.querySelector('#hotel-card-home') ||
      document.querySelector('#next-up');
    if (anchor) anchor.after(card);
    else document.querySelector('main')?.prepend(card);
    return card;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    buildCard({
      actionLabel: 'התקנת האפליקציה',
      onAction: async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice.catch(() => null);
        deferredPrompt = null;
        if (choice && choice.outcome === 'accepted' && card) {
          card.remove();
          card = null;
        }
      }
    });
  });

  window.addEventListener('appinstalled', () => {
    if (card) { card.remove(); card = null; }
  });

  if (isIOSSafari) {
    buildCard({ steps: 'ב־Safari: כפתור השיתוף ← ״הוסף למסך הבית״ ← הוספה.' });
  } else if (isIOS) {
    buildCard({ steps: 'פתחו את הקישור ב־Safari, ואז: שיתוף ← ״הוסף למסך הבית״.' });
  } else if (isAndroidChrome) {
    /* Give Chrome a moment to offer its own prompt first; if it does not
       (already installed, or prompt previously dismissed), fall back to
       menu instructions. The card stays dismissible either way. */
    window.setTimeout(() => {
      if (!deferredPrompt && !card) {
        buildCard({ steps: 'ב־Chrome: תפריט ⋮ ← ״התקנת אפליקציה״.' });
      }
    }, 2500);
  } else if (isAndroid) {
    buildCard({ steps: 'פתחו את הקישור ב־Chrome, ואז: תפריט ⋮ ← ״התקנת אפליקציה״.' });
  }
  /* Desktop: the card appears only if the browser offers installation. */
})();
