const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const script = fs.readFileSync('assets/js/portionen.js', 'utf8');

function recipe(href, { base = 4, min = 1, max = 12, step = 1, kind = 'Portionen', amountData = { amount: '8', step: '1', unit: 'g' }, amountText = '8 g' } = {}) {
  const listeners = {};
  const input = {
    value: String(base), min: String(min), max: String(max), step: String(step),
    addEventListener: (event, callback) => { listeners[event] = callback; },
    setCustomValidity(message) { this.error = message; },
  };
  const message = { textContent: '' };
  const amount = { dataset: amountData, textContent: amountText };
  const control = {
    dataset: { base: String(base), kind }, hidden: true,
    querySelector: selector => selector === 'input' ? input : message,
  };
  const window = {
    location: { href },
    history: { state: { existing: true }, replaceState(state, unused, url) {
      assert.deepEqual(state, { existing: true });
      window.location.href = String(url);
    } },
    addEventListener: (event, callback) => { listeners[event] = callback; },
  };
  const document = { querySelector: () => control, querySelectorAll: () => [amount] };
  vm.runInNewContext(script, { document, window, URL });
  return { input, amount, message, window, listeners };
}

test('loads the URL amount and falls back to four', () => {
  for (const suffix of ['', '?menge=', '?menge=0', '?menge=13', '?menge=1.5', '?menge=abc', '?menge=0x2']) {
    const r = recipe('https://example.test/recipe' + suffix, { base: 3 });
    assert.equal(r.input.value, '4');
    assert.equal(r.amount.textContent, '11 g');
  }
  const r = recipe('https://example.test/recipe?menge=6');
  assert.equal(r.input.value, '6');
  assert.equal(r.amount.textContent, '12 g');
});

test('defaults to one tray and restores URL amounts', () => {
  const settings = { base: 1, min: 0.5, max: 4, step: 0.5, kind: 'Bleche' };
  for (const suffix of ['', '?menge=0', '?menge=abc', '?menge=5']) {
    const r = recipe('https://example.test/cake' + suffix, settings);
    assert.equal(r.input.value, '1');
    assert.equal(r.amount.textContent, '8 g');
  }
  const r = recipe('https://example.test/cake?menge=0.5', settings);
  assert.equal(r.input.value, '0.5');
  assert.equal(r.amount.textContent, '4 g');
});

test('updates the address, preserves other parameters and the fragment', () => {
  const r = recipe('https://example.test/recipe?source=family#zutaten');
  r.input.value = '7'; r.listeners.input();
  const url = new URL(r.window.location.href);
  assert.equal(url.searchParams.get('menge'), '7');
  assert.equal(url.searchParams.get('source'), 'family');
  assert.equal(url.hash, '#zutaten');
  assert.equal(r.amount.textContent, '14 g');
  r.input.value = ''; r.listeners.input();
  assert.equal(new URL(r.window.location.href).searchParams.get('menge'), '7');
  assert.equal(r.amount.textContent, '14 g');
  assert.ok(r.input.error);
});

test('restores quantities when browser history changes', () => {
  const r = recipe('https://example.test/recipe?menge=6');
  r.window.location.href = 'https://example.test/recipe?menge=2';
  r.listeners.popstate();
  assert.equal(r.input.value, '2');
  assert.equal(r.amount.textContent, '4 g');
  r.window.location.href = 'https://example.test/recipe';
  r.listeners.popstate();
  assert.equal(r.input.value, '4');
  assert.equal(r.amount.textContent, '8 g');
});


test('shows pinches for small salt quantities', () => {
  const settings = { amountData: { amount: '1', step: '1', unit: 'TL', smallFactor: '8' }, amountText: '1 TL' };
  for (const [count, expected] of [['1', '2 Prisen'], ['2', '4 Prisen'], ['3', '6 Prisen'], ['4', '1 TL'], ['8', '2 TL']]) {
    const r = recipe('https://example.test/recipe?menge=' + count, settings);
    assert.equal(r.amount.textContent, expected);
  }
});
