const { plans, recommendations, shopping } = window.trip;
const days = window.itinerary;
const planGrid = document.querySelector('#plan-grid');

function mapsSearch(query) {
  return 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query });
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
  const points = day.stops.map(stop => [stop.lat, stop.lng]);
  L.polyline(day.geometry || points, {
    color: '#28664f', weight: 4, dashArray: day.geometry ? null : '5 8'
  }).addTo(map);
  points.forEach((point, index) => {
    const icon = L.divIcon({
      className: 'map-pin', html: String(index + 1), iconSize: [30, 30], iconAnchor: [15, 15]
    });
    L.marker(point, { icon, title: day.stops[index].name, alt: day.stops[index].name })
      .bindPopup(node('span', '', day.stops[index].name)).addTo(map);
  });
  map.fitBounds(L.latLngBounds(day.geometry || points), { padding: [27, 27], maxZoom: 16 });
}

function openDay(day, trigger) {
  showDetail(day.title, dateFormat.format(new Date(day.date)), trigger);
  const intro = node('p', 'detail-intro', day.subtitle);
  const mapElement = node('div', 'map');
  mapElement.dir = 'ltr';
  mapElement.setAttribute('aria-label', 'מפת ' + day.title);
  const mapCaption = node('p', 'map-caption', day.geometry
    ? 'מסלול מוצע לפי סדר התחנות'
    : 'הקו המקווקו מחבר בין התחנות לפי הסדר');
  const stops = node('ol', 'stops timeline');
  for (const stop of day.stops) {
    const item = node('li');
    const url = mapsSearch(stop.query);
    const link = externalLink(' Google Maps', url);
    link.setAttribute('aria-label', 'מפת ' + stop.name + ' ב־Google Maps');
    item.append(node('span', 'stop-time', stop.time), node('strong', '', stop.name), link,
      node('p', '', stop.note));
    stops.append(item);
  }
  detailBody.append(intro, mapElement, mapCaption, node('h3', 'timeline-title', 'לוח זמנים'),
    stops, externalLink('פתיחת המסלול ב־Google Maps', googleRoute(day.stops, day.mode), 'button route'));
  for (const option of day.alternatives ?? []) {
    const article = node('article', 'day-alternative');
    article.append(node('h3', '', option.title), node('p', '', option.details));
    if (option.query) article.append(externalLink('Google Maps', mapsSearch(option.query)));
    detailBody.append(article);
  }
  renderMap(mapElement, day);
}

function openPlan(plan, trigger) {
  showDetail(plan.title, 'יומן הטיול', trigger);
  if (!plan.items.length) detailBody.append(node('p', 'detail-intro', plan.empty));
  for (const item of plan.items) {
    const article = node('article', 'plan-entry');
    article.append(node('h3', '', item.title), node('p', '', item.details));
    if (item.image) {
      const figure = node('figure', 'venue-photo');
      const image = node('img');
      image.src = item.image;
      image.alt = item.imageCaption;
      figure.append(image, node('figcaption', '', item.imageCaption));
      article.append(figure);
    }
    if (Array.isArray(item.places)) {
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
    if (item.query) links.append(externalLink('פתיחה ב־Google Maps', mapsSearch(item.query)));
    if (item.routeUrl) links.append(externalLink('מסלול נסיעה לזאקופנה', item.routeUrl));
    if (item.walkUrl) links.append(externalLink('הליכה מהמלון', item.walkUrl));
    if (item.url) links.append(externalLink(item.linkLabel || 'פתיחת הקישור', item.url));
    article.append(links);
    detailBody.append(article);
  }
}

const dateFormat = new Intl.DateTimeFormat('he-IL', {
  weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'
});

days.forEach((day, index) => {
  const card = node('article', 'day');
  card.id = 'day' + index;
  const media = node('div', 'day-media');
  const image = node('img');
  image.src = 'assets/' + day.image + '.webp';
  image.alt = day.alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  const date = node('time', 'day-tag', dateFormat.format(new Date(day.date)));
  date.dateTime = day.date;
  media.append(image, date);
  const copy = node('div', 'day-copy');
  const button = node('button', 'day-link', 'פתיחת המסלול');
  button.type = 'button';
  button.append(node('span', 'arrow', '←'));
  button.lastChild.setAttribute('aria-hidden', 'true');
  button.setAttribute('aria-label', 'פתיחת המסלול: ' + day.title);
  button.addEventListener('click', () => openDay(day, button));
  copy.append(node('h3', '', day.title), node('p', '', day.subtitle), button);
  card.append(media, copy);
  document.querySelector('#day-grid').append(card);
});

function renderPlan(plan) {
  const button = node('button', 'plan');
  button.type = 'button';
  const icon = node('span', 'plan-icon', plan.icon);
  icon.setAttribute('aria-hidden', 'true');
  const copy = node('span', 'plan-copy');
  copy.append(node('strong', '', plan.title),
    node('span', '', plan.items.length ? plan.items.length + ' פריטים' : plan.empty));
  button.append(icon, copy);
  button.addEventListener('click', () => openPlan(plan, button));
  planGrid.append(button);
}

function instagramItem(item) {
  return typeof item?.title === 'string' && typeof item?.details === 'string' &&
    typeof item?.url === 'string' &&
    /^https:\/\/www\.instagram\.com\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/$/.test(item.url);
}

const placeCategories = {
  attraction: 'אטרקציה',
  restaurant: 'מסעדה',
  shop: 'חנות',
  transport: 'תחבורה'
};

function placeSummary(place, title) {
  const summary = node('div', 'place-summary');
  summary.dir = 'rtl';
  summary.append(title);
  const category = placeCategories[place.category];
  if (category) summary.append(node('span', 'place-category', category));
  summary.append(node('p', 'place-description', place.note));
  return summary;
}

function openRecommendationMap(places, trigger) {
  showDetail('מפת המלצות', 'קרקוב', trigger);
  const locate = node('button', 'button route', 'מה קרוב אליי?');
  locate.type = 'button';
  const status = node('p', 'section-note nearby-status', 'אפשר לבחור נקודה במפה או לנווט מהרשימה.');
  status.setAttribute('role', 'status');
  const element = node('div', 'map recommendation-map');
  element.dir = 'ltr';
  element.setAttribute('aria-label', 'מפת מקומות מומלצים בקרקוב');
  const list = node('ol', 'stops recommendation-list');
  detailBody.append(locate, status, element, list);
  const currentMap = mountMap(element);
  if (currentMap) {
    const cityPlaces = places.filter(place => currentMap.distance([50.0617, 19.9373], [place.lat, place.lng]) < 6000);
    const initialPlaces = cityPlaces.length ? cityPlaces : places;
    currentMap.fitBounds(initialPlaces.map(place => [place.lat, place.lng]), { padding: [28, 28], maxZoom: 16 });
  }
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
    marker.getElement().setAttribute('aria-label', label);
    markers.set(place, marker);
  }

  function renderList(entries) {
    list.replaceChildren();
    for (const { place, distance } of entries) {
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
      row.append(summary, externalLink('דף המקום ב־Google Maps', mapsSearch(place.query), 'place-google'));
      if (distance !== undefined) {
        const measurement = distance < 1000
          ? Math.round(distance) + ' מ׳'
          : (distance / 1000).toLocaleString('he-IL', { maximumFractionDigits: 1 }) + ' ק״מ';
        row.append(node('span', 'map-distance', measurement));
      }
      list.append(row);
    }
  }

  renderList(places.map(place => ({ place })));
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
      const nearby = places.map(place => ({
        place, distance: location.distanceTo([place.lat, place.lng])
      })).sort((a, b) => a.distance - b.distance);
      positionMarker?.remove();
      positionMarker = L.circleMarker(location, {
        radius: 9, color: 'white', weight: 3, fillColor: '#145ba3', fillOpacity: 1
      }).bindTooltip('המיקום שלי').addTo(currentMap);
      if (nearby[0].distance <= 12000) {
        const {lat, lng} = nearby[0].place;
        currentMap.fitBounds([location, [lat, lng]], { padding: [34, 34], maxZoom: 16 });
        status.textContent = 'המיקום שלך מסומן בכחול. ההמלצות מסודרות לפי מרחק בקו אווירי.';
      } else {
        status.textContent = 'אתה כרגע מרוחק מקרקוב. הרשימה מסודרת לפי מרחק בקו אווירי.';
      }
      renderList(nearby);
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
  const places = [...shopping, ...social, ...discoveries]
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
  renderPlan({ title: 'קניות ומעדניות', icon: '◇', items: shopping });
  renderPlan({ title: 'חלופות ואטרקציות', icon: '✦', items: discoveries });
}

loadPlans();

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
