const view = document.querySelector('#view');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const storageKey = 'lifeshots-studio-demo-v1';
const titles = { overview: 'Overview', quotes: 'Quotes', invoices: 'Invoices', packages: 'Packages' };
const statusLabels = {
  draft: 'Draft', sent: 'Sent', accepted: 'Accepted', declined: 'Declined',
  issued: 'Issued', 'part-paid': 'Part paid', paid: 'Paid', overdue: 'Overdue'
};
const quoteStatuses = ['draft', 'sent', 'accepted', 'declined'];
const invoiceStatuses = ['draft', 'issued', 'part-paid', 'paid', 'overdue'];
const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>',
  receipt: '<path d="M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM9 9h6m-6 4h6"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  wallet: '<path d="M20 8V5H5a2 2 0 0 0 0 4h15a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7m13 8h2"/>'
};

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' });
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
function today() {
  const parts = Object.fromEntries(dayFormat.formatToParts(new Date()).map(part => [part.type, part.value]));
  return [parts.year, parts.month, parts.day].join('-');
}
function offset(days) {
  const date = new Date(today() + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
const showDate = value => value ? dateFormat.format(new Date(value + 'T00:00:00Z')) : '—';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const paise = value => Math.round(Number(value) * 100);
const cash = value => money.format(value / 100);
const title = kind => kind === 'quote' ? 'Quote' : 'Invoice';
const icon = name => `<i data-icon="${name}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg></i>`;
document.querySelectorAll('i[data-icon]').forEach(element => element.outerHTML = icon(element.dataset.icon));

function lineFor(item) {
  const descriptions = item.details.map(([, description]) => description);
  const details = descriptions.length === 1 ? descriptions[0] : descriptions.map(description => '• ' + description).join('\n');
  return { name: item.name, quantity: 1, rate: item.rate, details };
}
function example(kind, number, name, event, packageIndex, daysAgo, status, paid = 0) {
  const item = packages[packageIndex];
  return {
    id: `demo-${kind}-${number}`, kind, number, name, email: '', event, eventDate: '',
    date: offset(-daysAgo), due: offset(21 - daysAgo), lines: [lineFor(item)],
    discount: 0, tax: 0, notes: item.terms || '', status,
    payments: paid ? [{ amount: paid, date: offset(-daysAgo + 2), reference: 'Demo bank transfer' }] : []
  };
}
function initialState() {
  return { nextQuote: 104, nextInvoice: 103, docs: [
    example('quote', 103, 'Meera & Arjun', 'Destination wedding · Mussoorie', 7, 1, 'sent'),
    example('invoice', 102, 'Diya & Rohan', 'Wedding · Chandigarh', 1, 5, 'issued', 50000),
    example('quote', 102, 'Tara & Dev', 'Wedding · Mohali', 2, 7, 'accepted'),
    example('invoice', 101, 'Nisha & Veer', 'Pre-wedding · Kasauli', 6, 12, 'issued', 35000),
    example('quote', 101, 'Aisha & Kabir', 'Wedding · Kharar', 0, 14, 'draft')
  ] };
}
function readState() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed.docs)) return parsed;
    }
  } catch (error) {
    console.warn('Could not read studio data', error);
  }
  return initialState();
}
let state = readState();
let editing;
let current;
let returnFocus;
let toastTimer;

function inform(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 4500);
}
function commit(change) {
  const next = readState();
  try {
    change(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch (error) {
    const feedback = dialog.open && dialog.querySelector('.error');
    if (feedback) feedback.textContent = error.message;
    else inform(error.message);
    return false;
  }
  state = next;
  render();
  return true;
}
function totals(doc) {
  const subtotal = doc.lines.reduce((sum, line) => sum + line.quantity * paise(line.rate), 0);
  const discount = Math.min(paise(doc.discount), subtotal);
  const tax = Math.round((subtotal - discount) * Number(doc.tax) / 100);
  const total = subtotal - discount + tax;
  const paid = doc.payments.reduce((sum, payment) => sum + paise(payment.amount), 0);
  return { subtotal, discount, tax, total, paid, balance: total - paid };
}
function statusOf(doc) {
  if (doc.kind === 'quote' || doc.status === 'draft') return doc.status;
  const t = totals(doc);
  if (t.balance === 0) return 'paid';
  if (doc.due && doc.due < today()) return 'overdue';
  return t.paid > 0 ? 'part-paid' : 'issued';
}
const code = doc => `LS-${doc.kind === 'quote' ? 'Q' : 'I'}-${String(doc.number || 'NEW').padStart(3, '0')}`;
const pill = doc => `<span class="status" data-status="${statusOf(doc)}">${statusLabels[statusOf(doc)]}</span>`;

function table(docs) {
  if (!docs.length) return '<p class="empty">No records match this view.</p>';
  return `<div class="table-wrap"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col">Document</th><th scope="col">Client / event</th><th scope="col">Status</th><th scope="col">Amount</th><th scope="col">Action</th></tr></thead><tbody role="rowgroup">
    ${docs.map(doc => `<tr role="row"><td role="cell"><strong>${code(doc)}</strong><small>${showDate(doc.date)}</small></td>
      <td><strong>${esc(doc.name)}</strong><small>${esc(doc.event)}</small></td><td>${pill(doc)}</td>
      <td><strong>${cash(totals(doc).total)}</strong>${doc.kind === 'invoice' ? `<small>${cash(totals(doc).balance)} due</small>` : ''}</td>
      <td role="cell"><button class="text-button" data-open="${esc(doc.id)}" aria-label="Open ${code(doc)}">Open</button></td></tr>`).join('')}
    </tbody></table></div>`;
}
function overview() {
  const quotes = state.docs.filter(doc => doc.kind === 'quote' && ['draft', 'sent'].includes(doc.status));
  const invoices = state.docs.filter(doc => doc.kind === 'invoice' && doc.status === 'issued');
  const outstanding = invoices.reduce((sum, doc) => sum + totals(doc).balance, 0);
  const collected = invoices.reduce((sum, doc) => sum + totals(doc).paid, 0);
  const metrics = [
    ['Open quotes', quotes.length, 'Draft and sent', 'file'],
    ['Outstanding', cash(outstanding), 'Across issued invoices', 'receipt'],
    ['Collected', cash(collected), 'Recorded payments', 'wallet']
  ];
  return `<section class="hero"><div>
    <p class="eyebrow">Lifeshots Photography</p><h1>Studio<br><span>workspace.</span></h1>
    <p>Wedding quotes, invoices and payments.</p>
    <button class="hero-button" data-new="quote">${icon('plus')}Create a quote</button>
  </div></section>
  <section class="metrics" aria-label="Studio totals">${metrics.map(([name, value, hint, symbol]) =>
    `<article class="metric"><div class="metric-head">${name}${icon(symbol)}</div><strong>${value}</strong><small>${hint}</small></article>`).join('')}</section>
  <section class="panel"><div class="panel-head"><h2>Recent documents</h2><button class="text-button" data-view="quotes">View quotes</button></div>${table(state.docs.slice(0, 5))}</section>`;
}
function documentList(kind) {
  const label = title(kind);
  const statuses = kind === 'quote' ? quoteStatuses : invoiceStatuses;
  return `<div class="page-head"><div><h1>${label}s</h1><p>${kind === 'quote' ? 'Build estimates, track decisions and turn quotes into invoices.' : 'Track balances, due dates and recorded payments.'}</p></div></div>
    <section class="panel"><div class="panel-head"><h2>All ${kind}s</h2><button class="primary" data-new="${kind}">${icon('plus')}New ${kind}</button></div>
    <div class="toolbar"><label>Search<input type="search" id="search" placeholder="Client, event or document number"></label>
    <label>Status<select id="filter" aria-label="Status filter"><option value="">All statuses</option>${statuses.map(status => `<option value="${status}">${statusLabels[status]}</option>`).join('')}</select></label></div>
    <div id="results"></div></section>`;
}
function updateResults() {
  const search = view.querySelector('#search').value.trim().toLowerCase();
  const filter = view.querySelector('#filter').value;
  const kind = page === 'quotes' ? 'quote' : 'invoice';
  view.querySelector('#results').innerHTML = table(state.docs.filter(doc => doc.kind === kind &&
    (!filter || statusOf(doc) === filter) && `${code(doc)} ${doc.name} ${doc.event}`.toLowerCase().includes(search)));
}
function packageList() {
  return `<div class="page-head"><div><h1>Packages</h1><p>Start with a Lifeshots package and tailor the coverage and price for each client.</p></div></div>
    ${Object.values(catalog).map(section => `<section class="package-section"><h2 class="section-title">${section.title}</h2>
    <div class="package-grid">${section.items.map(([name, rate, details, terms]) => `<article class="package-card">
      <h3>${name}</h3><strong>${money.format(rate)}${rate === 35000 ? ' starting' : ''}</strong>
      <ul>${details.map(([, description]) => `<li>${description}</li>`).join('')}</ul>
      ${terms ? `<p class="muted">${terms}</p>` : ''}<button class="secondary" data-package="${packages.find(item => item.name === name).key}">Use in quote</button>
    </article>`).join('')}</div></section>`).join('')}`;
}
let page;
function render() {
  const hash = window.location.hash.slice(1);
  page = Object.hasOwn(titles, hash) ? hash : 'overview';
  document.querySelector('#location').textContent = titles[page];
  document.querySelectorAll('nav button[data-view]').forEach(button => {
    if (button.dataset.view === page) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  view.innerHTML = page === 'overview' ? overview() : page === 'packages' ? packageList() : documentList(page === 'quotes' ? 'quote' : 'invoice');
  if (page === 'quotes' || page === 'invoices') updateResults();
}

function openModal(heading, body) {
  if (!dialog.open) returnFocus = document.activeElement;
  dialog.innerHTML = `<div class="modal-head"><h2 id="dialog-title">${heading}</h2><button type="button" class="icon-button" data-close aria-label="Close">${icon('close')}</button></div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function newDoc(kind, item) {
  let lines;
  if (item) {
    const base = lineFor(item);
    lines = item.details.length === 1 ? [base] : [
      { ...base, details: 'Package fee for the coverage and deliverables below.' },
      ...item.details.map(([name, details]) => ({ name, rate: 0, quantity: 1, details }))
    ];
  } else lines = structuredClone(documentTemplate);
  return {
    kind, name: '', email: '', event: '', eventDate: '', date: today(), due: offset(kind === 'quote' ? 14 : 30),
    cover: kind === 'quote' && item?.terms === schedule ? 'destination' : undefined,
    lines,
    discount: 0, tax: 0, notes: item?.terms || '', status: 'draft', payments: []
  };
}
function input(label, key, type = 'text', attrs = '') {
  return `<label>${label}<input name="${key}" type="${type}" value="${esc(editing[key])}" ${attrs}></label>`;
}
function linesMarkup() {
  return editing.lines.map((line, index) => `<div class="line-item" data-line="${index}">
    <label>Item<input name="name" value="${esc(line.name)}" required maxlength="150"></label>
    <label>Qty<input name="quantity" type="number" min="1" max="999" step="1" value="${line.quantity}" required></label>
    <label>Rate (₹)<input name="rate" type="number" min="0" max="99999999" step="0.01" value="${line.rate}" required></label>
    <button class="icon-button" type="button" data-remove="${index}" aria-label="Remove line item ${index + 1}" ${editing.lines.length === 1 ? 'disabled' : ''}>${icon('close')}</button>
    <details><summary>Coverage &amp; details</summary><textarea aria-label="Coverage & details for item ${index + 1}" name="details" rows="4" maxlength="4000">${esc(line.details)}</textarea></details>
    </div>`).join('');
}
function totalsMarkup(doc) {
  const t = totals(doc);
  return `<p><span>Subtotal</span><span>${cash(t.subtotal)}</span></p>
    ${t.discount ? `<p><span>Discount</span><span>−${cash(t.discount)}</span></p>` : ''}
    ${doc.tax ? `<p><span>Tax (${doc.tax}%)</span><span>${cash(t.tax)}</span></p>` : ''}
    ${doc.kind === 'invoice' ? `<p><span>Invoice total</span><strong>${cash(t.total)}</strong></p>
      <p><span>Payments recorded</span><span>${cash(t.paid)}</span></p><p><span>Balance due</span><span>${cash(t.balance)}</span></p>`
      : `<p><span>Quote total</span><span>${cash(t.total)}</span></p>`}`;
}
function selectedCover(doc) {
  return doc.cover ?? quoteCovers[0].id;
}
function coverImage(cover) {
  return `<img src="../assets/${cover.file}" style="object-position:center ${cover.position}" alt="${esc(cover.alt)}">`;
}
function coverPicker(doc) {
  const selected = selectedCover(doc);
  return `<fieldset class="cover-picker">
    <legend>Quote cover photo</legend>
    <p>Choose a Lifeshots portfolio sample to show in the quote and PDF.</p>
    <div class="cover-options">${quoteCovers.map(cover => `<label class="cover-option">
      <input type="radio" name="cover" value="${cover.id}" ${cover.id === selected ? 'checked' : ''}>
      ${coverImage(cover)}<span>${cover.label}</span>
    </label>`).join('')}
    <label class="cover-option no-cover">
      <input type="radio" name="cover" value="" ${selected === '' ? 'checked' : ''}>
      <span>No photo</span>
    </label></div>
  </fieldset>`;
}
function edit(doc, heading) {
  editing = structuredClone(doc);
  current = doc.id || null;
  const isQuote = doc.kind === 'quote';
  const statuses = isQuote ? quoteStatuses : ['draft', 'issued'];
  openModal(heading, `<form id="editor">
    <div class="modal-body">
      <div class="field-grid">
        ${input('Client name', 'name', 'text', 'required maxlength="120"')}
        ${input('Client email', 'email', 'email', 'maxlength="150"')}
        ${input('Event / location', 'event', 'text', 'maxlength="180"')}
        ${input('Event date', 'eventDate', 'date')}
        ${input('Document date', 'date', 'date', 'required')}
        ${input(isQuote ? 'Valid until' : 'Payment due', 'due', 'date')}
        <label>Status<select name="status" aria-label="Status" ${doc.payments.length ? 'disabled' : ''}>${statuses.map(status =>
          `<option value="${status}" ${doc.status === status ? 'selected' : ''}>${statusLabels[status]}</option>`).join('')}</select></label>
      </div>
      ${isQuote ? coverPicker(doc) : ''}
      <h3>Line items</h3>
      ${!doc.id && !doc.source ? '<p class="muted template-hint">Remove services you don’t need and adjust quantities and rates. A ₹0 line adds no charge to the total.</p>' : ''}
      <div id="lines">${linesMarkup()}</div>
      <div class="line-add">
        <label>Add a package<select id="package-select" aria-label="Add a package"><option value="">Choose a package</option>${packages.map(item =>
          `<option value="${item.key}">${item.name} · ${money.format(item.rate)}</option>`).join('')}</select></label>
        <button type="button" class="secondary" data-blank>${icon('plus')}Custom item</button>
      </div>
      <div class="field-grid">
        ${input('Discount (₹)', 'discount', 'number', 'min="0" max="99999999" step="0.01" required')}
        ${input('Tax (%)', 'tax', 'number', 'min="0" max="100" step="0.01" required')}
        <label class="wide">Notes and terms<textarea name="notes" rows="3" maxlength="4000">${esc(editing.notes)}</textarea></label>
      </div>
      <div class="totals" id="live-totals">${totalsMarkup(editing)}</div>
      <p class="error" role="alert"></p>
    </div>
    <div class="modal-foot"><button class="secondary" data-cancel type="button">Cancel</button><button class="primary" type="submit">Save ${doc.kind}</button></div></form>`);
}
function replaceLines() {
  dialog.querySelector('#lines').innerHTML = linesMarkup();
  dialog.querySelector('#live-totals').innerHTML = totalsMarkup(editing);
}
function trackInput(target) {
  const line = target.closest('[data-line]');
  if (line && target.name) {
    editing.lines[Number(line.dataset.line)][target.name] = ['quantity', 'rate'].includes(target.name) ? Number(target.value) : target.value;
  } else if (target.name) {
    editing[target.name] = ['discount', 'tax'].includes(target.name) ? Number(target.value) : target.value;
  }
  dialog.querySelector('#live-totals').innerHTML = totalsMarkup(editing);
}
function documentMarkup(doc) {
  const cover = doc.kind === 'quote' && quoteCovers.find(option => option.id === selectedCover(doc));
  return `<article class="document">
    <div class="document-head">
      <div><strong>${studio.name}</strong><small>${studio.address}</small><small>${studio.phone} · ${studio.email}</small><small>${studio.website} · ${studio.instagram}</small></div>
      <div><strong>${title(doc.kind)} ${code(doc)}</strong><small>Dated ${showDate(doc.date)}</small><small>${doc.kind === 'quote' ? 'Valid until' : 'Due'} ${showDate(doc.due)}</small><small>DEMO DOCUMENT</small></div>
    </div>
    ${cover ? `<figure class="quote-cover">${coverImage(cover)}<figcaption>Portfolio sample · Photography by Lifeshots</figcaption></figure>` : ''}
    <div><strong>${esc(doc.name)}</strong>${doc.email ? `<div>${esc(doc.email)}</div>` : ''}
      ${doc.event ? `<div>${esc(doc.event)}</div>` : ''}${doc.eventDate ? `<div>${showDate(doc.eventDate)}</div>` : ''}</div>
    <div class="table-wrap"><table><thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead><tbody>
    ${doc.lines.map(line => `<tr><td><strong>${esc(line.name)}</strong>${line.details ? `<p class="details">${esc(line.details)}</p>` : ''}</td>
      <td>${line.quantity}</td><td>${money.format(line.rate)}</td><td>${cash(paise(line.rate) * line.quantity)}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="totals">${totalsMarkup(doc)}</div>
    ${doc.notes ? `<h3>Notes and terms</h3><p class="notes">${esc(doc.notes)}</p>` : ''}
  </article>`;
}
function paymentMarkup(doc) {
  if (doc.status === 'draft') return '';
  const balance = totals(doc).balance;
  return `<section class="payment-area"><h3>Payments</h3>
    ${doc.payments.length ? doc.payments.map(payment => `<div class="payment-row"><span>${showDate(payment.date)}${payment.reference ? ' · ' + esc(payment.reference) : ''}</span><strong>${money.format(payment.amount)}</strong></div>`).join('') : '<p class="muted">No payments recorded.</p>'}
    ${balance > 0 ? `<form id="payment" class="payment-form">
      <label>Amount (₹)<input type="number" name="amount" min="0.01" max="${balance / 100}" step="0.01" required></label>
      <label>Date<input type="date" name="date" value="${today()}" max="${today()}" required></label>
      <label>Reference<input name="reference" placeholder="Optional" maxlength="100"></label>
      <button class="secondary" type="submit">Record payment</button>
    </form>` : ''}</section>`;
}
function openDoc(id) {
  const doc = state.docs.find(record => record.id === id);
  if (!doc) return;
  current = id;
  const invoice = state.docs.find(record => record.source === id);
  const convert = doc.kind === 'quote' && doc.status !== 'declined' ?
    invoice ? `<button class="primary" data-open="${invoice.id}">Open invoice</button>` :
      '<button class="primary" data-convert>Create invoice</button>' : '';
  openModal(`${code(doc)} ${pill(doc)}`, `<div class="modal-body">
    ${documentMarkup(doc)}
    ${doc.kind === 'invoice' ? paymentMarkup(doc) : ''}
    <p class="error" role="alert"></p></div>
    <div class="modal-foot"><button class="secondary" data-edit>Edit</button><button class="secondary" data-print>Print / Save PDF</button>${convert}</div>`);
}
function save() {
  const form = dialog.querySelector('#editor');
  const clean = structuredClone(editing);
  clean.name = clean.name.trim();
  clean.lines.forEach(line => { line.name = line.name.trim(); });
  if (!clean.name || clean.lines.some(line => !line.name)) {
    form.querySelector('.error').textContent = 'Enter a client name and a name for each line item.';
    return;
  }
  if (clean.due && clean.due < clean.date) {
    form.querySelector('.error').textContent = 'The due or validity date must be on or after the document date.';
    return;
  }
  const isNew = !clean.id;
  if (!commit(next => {
    if (isNew) {
      if (clean.source && next.docs.some(doc => doc.source === clean.source)) throw new Error('This quote already has an invoice.');
      clean.id = crypto.randomUUID();
      clean.number = clean.kind === 'quote' ? next.nextQuote++ : next.nextInvoice++;
      next.docs.unshift(clean);
    } else {
      const index = next.docs.findIndex(doc => doc.id === clean.id);
      const stored = next.docs[index];
      if (!stored) throw new Error('This document is unavailable. Reopen it and try again.');
      if (stored.payments.length && clean.status === 'draft') throw new Error('An invoice with payments must stay issued.');
      clean.payments = stored.payments;
      if (totals(clean).balance < 0) throw new Error('The invoice total must cover the payments already recorded.');
      next.docs[index] = clean;
    }
  })) return;
  openDoc(clean.id);
  inform(`${title(clean.kind)} saved`);
}
function recordPayment(form) {
  const data = new FormData(form);
  const payment = { amount: Number(data.get('amount')), date: data.get('date'), reference: data.get('reference').trim() };
  if (!commit(next => {
    const doc = next.docs.find(record => record.id === current);
    if (!doc || doc.kind !== 'invoice' || doc.status !== 'issued') throw new Error('Open an issued invoice to record a payment.');
    if (!Number.isFinite(payment.amount) || paise(payment.amount) <= 0 || paise(payment.amount) > totals(doc).balance) {
      throw new Error('Enter a payment between ₹0.01 and the current balance.');
    }
    doc.payments.push(payment);
  })) return;
  openDoc(current);
  inform('Payment recorded');
}
document.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.view) { window.location.hash = data.view; return; }
  if (data.new) { edit(newDoc(data.new), `New ${data.new}`); return; }
  if (data.package) { edit(newDoc('quote', packages[Number(data.package)]), 'New quote'); return; }
  if (data.open) { openDoc(data.open); return; }
  if (!dialog.contains(button)) return;
  const doc = state.docs.find(record => record.id === current);
  if ('close' in data || ('cancel' in data && !current)) dialog.close();
  else if ('cancel' in data && current) openDoc(current);
  else if ('edit' in data && doc) edit(doc, `Edit ${code(doc)}`);
  else if ('convert' in data && doc) {
    edit({ ...doc, id: undefined, number: undefined, cover: undefined, source: doc.id, kind: 'invoice', date: today(), due: offset(30), status: 'draft', payments: [] }, `Invoice from ${code(doc)}`);
  } else if ('print' in data && doc) {
    const printable = document.querySelector('#print');
    printable.innerHTML = documentMarkup(doc);
    const photo = printable.querySelector('.quote-cover img');
    if (photo) await photo.decode().catch(() => {});
    window.print();
  } else if ('blank' in data) {
    editing.lines.push({ name: '', quantity: 1, rate: 0, details: '' });
    replaceLines();
    dialog.querySelector('#lines .line-item:last-child input').focus();
  } else if ('remove' in data && editing.lines.length > 1) {
    const index = Number(data.remove);
    const scrollTop = dialog.scrollTop;
    editing.lines.splice(index, 1);
    replaceLines();
    const next = dialog.querySelector(`[data-remove="${Math.min(index, editing.lines.length - 1)}"]:enabled`);
    (next || dialog.querySelector('[data-blank]')).focus({ preventScroll: true });
    dialog.scrollTop = scrollTop;
  }
});
dialog.addEventListener('close', () => {
  const target = returnFocus?.isConnected ? returnFocus : document.querySelector('.bar button');
  target.focus();
});
dialog.addEventListener('input', event => {
  if (event.target.closest('#editor') && event.target.name) trackInput(event.target);
});
dialog.addEventListener('change', event => {
  if (event.target.id !== 'package-select' || event.target.value === '') return;
  const item = packages[Number(event.target.value)];
  const first = editing.lines[0];
  if (editing.lines.length === 1 && !first.name && !first.rate && !first.details) editing.lines[0] = lineFor(item);
  else editing.lines.push(lineFor(item));
  if (item.terms && !editing.notes.trim()) {
    editing.notes = item.terms;
    dialog.querySelector('[name=notes]').value = item.terms;
  }
  event.target.value = '';
  replaceLines();
});
dialog.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'editor') save();
  if (event.target.id === 'payment') recordPayment(event.target);
});
view.addEventListener('input', event => { if (event.target.id === 'search' || event.target.id === 'filter') updateResults(); });
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
window.addEventListener('storage', event => { if (event.key === storageKey) { state = readState(); render(); } });
render();
