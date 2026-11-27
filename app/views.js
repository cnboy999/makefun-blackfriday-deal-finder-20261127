// HTML for the deal board, built from the deal data in data.js.
// Every value is escaped before it goes into the page, so a store name or
// product title can never break the markup.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const whenChecked = (iso) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }) + ' UTC';

const SIGNAL_LABEL = {
  new: 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
  inflated: 'Inflated sale',
};

export function signalBadge(d) {
  return `<span class="signal signal-${escape(d.signal)}">${escape(SIGNAL_LABEL[d.signal] || d.signal)}</span>`;
}

export function priceLine(d) {
  return `<p class="price-row"><span class="price-now">${usd(d.price)}</span><span class="price-was"><s>${usd(d.was)}</s></span><span class="off">${percentOff(d)}% off</span></p>
<p class="save">Save ${usd(saved(d))} off the usual price</p>`;
}

export function dealCard(d) {
  return `<li class="deal-card">
  ${signalBadge(d)}
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  ${priceLine(d)}
  <p class="signal-note">${escape(d.signalNote)}</p>
  <p class="checked">Checked ${whenChecked(d.checked)} · read in ${escape(d.source)}</p>
  <a class="store-link" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} →</a>
</li>`;
}

export function controls(state, categories, stores) {
  const option = (value, current, label) =>
    `<option value="${escape(value)}"${value === current ? ' selected' : ''}>${escape(label)}</option>`;
  return `<form class="controls" id="filters">
  <label>Search <input type="search" name="q" value="${escape(state.q)}" placeholder="Product, store or category…"></label>
  <label>Category <select name="cat">
    ${option('', state.cat, 'All categories')}
    ${categories.map((c) => option(c, state.cat, c)).join('')}
  </select></label>
  <label>Store <select name="store">
    ${option('', state.store, 'All stores')}
    ${stores.map((s) => option(s, state.store, s)).join('')}
  </select></label>
  <label>Discount <select name="off">
    ${option('0', state.off, 'Any discount')}
    ${option('20', state.off, '20% off or more')}
    ${option('40', state.off, '40% off or more')}
    ${option('50', state.off, '50% off or more')}
  </select></label>
  <label>Sort by <select name="sort">
    ${option('discount', state.sort, 'Biggest discount first')}
    ${option('saving', state.sort, 'Biggest saving first')}
    ${option('price-asc', state.sort, 'Lowest price first')}
    ${option('price-desc', state.sort, 'Highest price first')}
  </select></label>
</form>`;
}

export function listPage(deals, state, categories, stores) {
  const cards = deals.map(dealCard).join('');
  const total = state.total;
  const line =
    deals.length === total
      ? `<p class="result-line">Showing <strong>all ${total} deals</strong>, biggest discount first. Every price was checked today at its store.</p>`
      : `<p class="result-line">Showing <strong>${deals.length} of ${total} deals</strong> for this search and these filters.</p>`;
  return `${controls(state, categories, stores)}
${line}
${deals.length === 0 ? '<p class="empty">No deal matches that search. Try a different word, store or discount.</p>' : `<ul class="deals">${cards}</ul>`}`;
}

export function dealPage(d) {
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<article class="detail">
  ${signalBadge(d)}
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  ${priceLine(d)}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — save ${usd(saved(d))}</dd>
    <dt>Is it really a deal?</dt><dd>${escape(SIGNAL_LABEL[d.signal] || d.signal)} — ${escape(d.signalNote)}</dd>
    <dt>Price checked</dt><dd>${whenChecked(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${d.note ? `<p class="note">${escape(d.note)}</p>` : ''}
  <p><a class="store-link" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} →</a></p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
