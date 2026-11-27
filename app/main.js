// Deal Lantern: a deal board that runs entirely from its own files.
// Routes: #/ is the board (search and filters live in the hash query),
// #/deal/<id> is one deal. Nothing is fetched from the network; the deals
// come from data.js, and every control re-renders from that same list.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { dealPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

function distinct(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

const categories = distinct(deals.map((d) => d.category));
const stores = distinct(deals.map((d) => d.store));

function readState() {
  const query = new URLSearchParams(location.hash.replace(/^#\/\??/, ''));
  return {
    q: query.get('q') ?? '',
    cat: query.get('cat') ?? '',
    store: query.get('store') ?? '',
    off: query.get('off') ?? '0',
    sort: query.get('sort') ?? 'discount',
    total: deals.length,
  };
}

function writeState(state) {
  const query = new URLSearchParams();
  if (state.q) query.set('q', state.q);
  if (state.cat) query.set('cat', state.cat);
  if (state.store) query.set('store', state.store);
  if (state.off && state.off !== '0') query.set('off', state.off);
  if (state.sort && state.sort !== 'discount') query.set('sort', state.sort);
  const suffix = query.toString();
  location.hash = suffix ? `#/?${suffix}` : '#/';
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const minOff = Number(state.off) || 0;
  const kept = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (percentOff(d) < minOff) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || b.was - b.price - (a.was - a.price),
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
  };
  return kept.sort(by[state.sort] || by.discount);
}

function render() {
  window.__shotReady = false;
  const detail = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (detail) {
    const found = deals.find((d) => d.id === decodeURIComponent(detail[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Lantern`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    const state = readState();
    document.title = 'Deal Lantern — Black Friday deals, checked today';
    app.innerHTML = listPage(applyFilters(state), state, categories, stores);
    const form = app.querySelector('#filters');
    form.addEventListener('input', () => {
      const data = new FormData(form);
      writeState({
        q: data.get('q') ?? '',
        cat: data.get('cat') ?? '',
        store: data.get('store') ?? '',
        off: data.get('off') ?? '0',
        sort: data.get('sort') ?? 'discount',
      });
    });
    form.addEventListener('submit', (event) => event.preventDefault());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
