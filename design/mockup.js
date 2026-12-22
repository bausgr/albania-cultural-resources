// Small interactions for the static mockups. The real app does this in Vue.
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Mobile menu
const menuButton = $('#menu-button');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  $('#menu').classList.toggle('hidden', !open);
});

// Photo gallery
const thumbs = $$('[data-photo]');
function showPhoto(index) {
  const thumb = thumbs[(index + thumbs.length) % thumbs.length];
  const main = $('#main-photo');
  main.src = thumb.dataset.photo;
  main.alt = thumb.dataset.alt;
  $('#caption').textContent = thumb.dataset.caption;
  $('#counter').textContent = `${thumbs.indexOf(thumb) + 1} / ${thumbs.length}`;
  thumbs.forEach((t) => t.setAttribute('aria-pressed', String(t === thumb)));
}
thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => showPhoto(i)));
const current = () => thumbs.findIndex((t) => t.getAttribute('aria-pressed') === 'true');
$('#prev')?.addEventListener('click', () => showPhoto(current() - 1));
$('#next')?.addEventListener('click', () => showPhoto(current() + 1));

// Category page filters
const subFilter = $('#filter-sub');
const locFilter = $('#filter-loc');
function filterCards() {
  let visible = 0;
  $$('[data-group]').forEach((group) => {
    let inGroup = 0;
    $$('[data-loc]', group).forEach((card) => {
      const show =
        (!subFilter.value || group.dataset.group === subFilter.value) &&
        (!locFilter.value || card.dataset.loc === locFilter.value);
      card.hidden = !show;
      if (show) inGroup += 1;
    });
    group.hidden = inGroup === 0;
    visible += inGroup;
  });
  $('#result-count').textContent = `${visible} μνημεία`;
  $('#empty').hidden = visible > 0;
}
subFilter?.addEventListener('change', filterCards);
locFilter?.addEventListener('change', filterCards);

// Maps
function baseMap(element, options) {
  const map = L.map(element, { scrollWheelZoom: false, ...options });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 17,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  return map;
}
const icon = () => L.divIcon({ className: '', html: '<span class="pin"></span>', iconSize: [20, 20] });

const bigMap = $('#map');
if (bigMap) {
  const pins = JSON.parse($('#pins').textContent);
  const map = baseMap(bigMap, {});
  const layer = L.layerGroup().addTo(map);
  const markers = new Map();
  const draw = (category) => {
    layer.clearLayers();
    markers.clear();
    const shown = pins.filter((p) => !category || p.cat === category);
    shown.forEach((p) => {
      const marker = L.marker([p.lat, p.lng], { icon: icon(), title: p.title, alt: p.title })
        .bindPopup(`<strong>${p.title}</strong><br>${p.district}<br><a href="monument.html">Δείτε το μνημείο</a>`)
        .addTo(layer);
      markers.set(p.id, marker);
    });
    if (shown.length) map.fitBounds(shown.map((p) => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 10 });
    $$('[data-pin]').forEach((item) => (item.hidden = !markers.has(item.dataset.pin)));
    $('#map-count').textContent = `${shown.length} μνημεία στον χάρτη`;
  };
  $$('[data-cat]').forEach((chip) =>
    chip.addEventListener('click', () => {
      $$('[data-cat]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      draw(chip.dataset.cat);
    }),
  );
  $$('[data-pin] button').forEach((button) =>
    button.addEventListener('click', () => {
      const marker = markers.get(button.closest('[data-pin]').dataset.pin);
      map.setView(marker.getLatLng(), 11);
      marker.openPopup();
      if (window.innerWidth < 1024) bigMap.scrollIntoView({ block: 'center' });
    }),
  );
  draw('');
}

const miniMap = $('#mini-map');
if (miniMap) {
  const at = [Number(miniMap.dataset.lat), Number(miniMap.dataset.lng)];
  L.marker(at, { icon: icon(), title: miniMap.dataset.title }).addTo(baseMap(miniMap, {}).setView(at, 8));
}
