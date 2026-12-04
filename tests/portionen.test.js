const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const script = fs.readFileSync('assets/js/portionen.js', 'utf8');

function recipe(href, { base = 4, min = 1, max = 12, step = 1, kind = 'Portionen', amountData = { amount: '8', ingredient: 'oel' }, amountText = '8 EL', source = script } = {}) {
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
  vm.runInNewContext(source, { document, window, URL });
  return { input, amount, message, window, listeners, control };
}

test('loads the URL amount and falls back to the recipe base', () => {
  for (const suffix of ['', '?menge=', '?menge=0', '?menge=13', '?menge=1.5', '?menge=abc', '?menge=0x2']) {
    const r = recipe('https://example.test/recipe' + suffix, { base: 3 });
    assert.equal(r.input.value, '3');
    assert.equal(r.amount.textContent, '8 EL');
  }
  const r = recipe('https://example.test/recipe?menge=6');
  assert.equal(r.input.value, '6');
  assert.equal(r.amount.textContent, '12 EL');
});

test('defaults to one tray and restores URL amounts', () => {
  const settings = { base: 1, min: 0.5, max: 4, step: 0.5, kind: 'Bleche' };
  for (const suffix of ['', '?menge=0', '?menge=abc', '?menge=5']) {
    const r = recipe('https://example.test/cake' + suffix, settings);
    assert.equal(r.input.value, '1');
    assert.equal(r.amount.textContent, '8 EL');
  }
  const r = recipe('https://example.test/cake?menge=0.5', settings);
  assert.equal(r.input.value, '0.5');
  assert.equal(r.amount.textContent, '4 EL');
});

test('updates the address, preserves other parameters and the fragment', () => {
  const r = recipe('https://example.test/recipe?source=family#zutaten');
  r.input.value = '7'; r.listeners.input();
  const url = new URL(r.window.location.href);
  assert.equal(url.searchParams.get('menge'), '7');
  assert.equal(url.searchParams.get('source'), 'family');
  assert.equal(url.hash, '#zutaten');
  assert.equal(r.amount.textContent, '14 EL');
  r.input.value = ''; r.listeners.input();
  assert.equal(new URL(r.window.location.href).searchParams.get('menge'), '7');
  assert.equal(r.amount.textContent, '14 EL');
  assert.ok(r.input.error);
});

test('restores quantities when browser history changes', () => {
  const r = recipe('https://example.test/recipe?menge=6');
  r.window.location.href = 'https://example.test/recipe?menge=2';
  r.listeners.popstate();
  assert.equal(r.input.value, '2');
  assert.equal(r.amount.textContent, '4 EL');
  r.window.location.href = 'https://example.test/recipe';
  r.listeners.popstate();
  assert.equal(r.input.value, '4');
  assert.equal(r.amount.textContent, '8 EL');
});


test('shows pinches for small salt quantities', () => {
  const settings = { amountData: { amount: '1', ingredient: 'salz' }, amountText: '1 TL' };
  for (const [count, expected] of [['1', '2 Prisen'], ['2', '4 Prisen'], ['3', '6 Prisen'], ['4', '1 TL'], ['8', '2 TL']]) {
    const r = recipe('https://example.test/recipe?menge=' + count, settings);
    assert.equal(r.amount.textContent, expected);
  }
});


test('unknown ingredient keeps the original recipe and hides the control', () => {
  const r = recipe('https://example.test/recipe?menge=2', {
    amountData: { amount: '8', ingredient: 'unbekannt' }, amountText: '8 EL',
  });
  assert.equal(r.control.hidden, true);
  assert.equal(r.amount.textContent, '8 EL');
});

test('all recipes use defined ingredients for every selectable amount', () => {
  const expectedDefaults = {
    'apfelkuchen-vom-blech.md': [
      ['butter', '125', '125 g'], ['zucker', '150', '150 g'], ['zucker', '125', '125 g'],
      ['milch', '125', '125 ml'], ['zimt-tl', '0.5', '½ TL'],
    ],
    'asiatisch-gebratene-nudeln.md': [['nudeln', '250', '250 g']],
    'chili-sin-carne.md': [['chilipulver-tl', '0.5', '½–1 TL']],
    'gebrannte-nuesse.md': [['zucker', '120', '120 g']],
    'pizzasuppe.md': [['gemuesemais', '285', '1 Dose Gemüsemais (425 ml; ca. 285 g Abtropfgewicht)'],
      ['oregano-tl', '1.5', '1½ TL']],
    // The four-portion guacamole is intentionally different from main's 2–3 portions.
    'einfache-guacamole.md': [['avocado', '3', '3 Avocados'], ['tomate', '1/3', '2 Kirschtomaten'],
      ['zwiebel', '1', '1 Zwiebel'], ['knoblauch', '2', '2 Knoblauchzehen'], ['limette', '1', '1 Limette']],
  };
  for (const file of fs.readdirSync('rezepte').filter(name => name.endsWith('.md') && name !== 'AGENTS.md')) {
    const markdown = fs.readFileSync('rezepte/' + file, 'utf8');
    const data = text => Object.fromEntries([...text.matchAll(/data-([\w-]+)="([^"]*)"/g)]
      .map(match => [match[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()), match[2]]));
    const settings = data(markdown.match(/<div class="portion-control"[^>]*>/)[0]);
    const amounts = [...markdown.matchAll(/<span (data-ingredient="[^"]+"[^>]*)>([^<]*)<\/span>/g)]
      .map(match => ({ dataset: data(match[1]), textContent: match[2] }));
    assert.ok(amounts.length, file);
    let inputHandler;
    const inputSettings = Object.fromEntries([...markdown.match(/<input[^>]*>/)[0].matchAll(/(min|max|step)="([^"]+)"/g)].map(match => [match[1], match[2]]));
    const input = { value: settings.base, ...inputSettings, setCustomValidity() {}, addEventListener(event, callback) { inputHandler = callback; } };
    const message = { textContent: '' };
    const control = { dataset: settings, hidden: true, querySelector: s => s === 'input' ? input : message };
    const window = { location: { href: 'https://example.test/' },
      history: { state: null, replaceState(state, unused, url) { window.location.href = String(url); } }, addEventListener() {} };
    vm.runInNewContext(script, { document: { querySelector: () => control, querySelectorAll: () => amounts }, window, URL });
    assert.equal(control.hidden, false, file + ' has an unknown ingredient');
    for (let count = Number(input.min); count <= Number(input.max); count += Number(input.step)) {
      input.value = String(count); inputHandler();
      const references = new Map();
      for (const amount of amounts) {
        assert.doesNotMatch(amount.textContent, /NaN|undefined/, file + ': ' + count);
        if (/Prise/.test(amount.textContent)) {
          assert.doesNotMatch(amount.textContent, /[¼½¾.,]/, file + ': ' + count + ': ' + amount.textContent);
        }
        const key = JSON.stringify(amount.dataset);
        if (references.has(key)) assert.equal(amount.textContent, references.get(key), file + ': ' + count);
        references.set(key, amount.textContent);
      }
      if (file === 'asiatisch-gebratene-nudeln.md') {
        const sesame = amounts.filter(a => a.dataset.ingredient === 'sesam');
        const toTeaspoons = text => [...text.matchAll(/(\d+)\s+(EL|TL)/g)]
          .reduce((sum, match) => sum + Number(match[1]) * (match[2] === 'EL' ? 3 : 1), 0);
        const total = sesame.find(a => !a.dataset.part).textContent;
        const first = sesame.find(a => a.dataset.part === 'first').textContent;
        const rest = sesame.find(a => a.dataset.part === 'rest').textContent;
        for (const reference of sesame.filter(a => a.dataset.part === 'first')) assert.equal(reference.textContent, first);
        assert.equal(toTeaspoons(total), toTeaspoons(first) + toTeaspoons(rest));
        if (count === 1) assert.deepEqual([total, first, rest], ['1 EL', '2 TL', '1 TL']);
        if (count === 3) assert.deepEqual([total, first, rest], ['3 EL', '1 EL und 2 TL', '1 EL und 1 TL']);
        if (count === 4) assert.deepEqual([total, first, rest], ['4 EL', '2 EL', '2 EL']);
      }
    }
    input.value = settings.base;
    inputHandler();
    for (const [ingredient, amount, expected] of expectedDefaults[file] || []) {
      const references = amounts.filter(item => item.dataset.ingredient === ingredient && item.dataset.amount === amount);
      assert.ok(references.length, file + ': missing default ' + ingredient);
      for (const reference of references) assert.equal(reference.textContent, expected, file + ': ' + ingredient);
    }
  }
});


test('smaller units work for tablespoons and support their own step', () => {
  const source = script.replace("'oel': { step: 1, unit: \"EL\", smallFactor: 3, smallUnit: \"TL\", smallStep: 1 }", "'oel': { step: 1, unit: \"EL\", smallFactor: 3, smallUnit: \"TL\", smallStep: 1 }");
  assert.equal(source, script);
  const settings = { source, amountData: { amount: '1', ingredient: 'oel' }, amountText: '1 EL' };
  for (const [count, expected] of [['1', '1 TL'], ['2', '2 TL'], ['3', '2 TL'], ['4', '1 EL']]) {
    assert.equal(recipe('https://example.test/recipe?menge=' + count, settings).amount.textContent, expected);
  }
  const half = recipe('https://example.test/recipe?menge=4', { ...settings, amountData: { amount: '0.5', ingredient: 'oel' }, amountText: '½ EL' });
  assert.equal(half.amount.textContent, '½ EL');
});

test('invalid and incomplete small-unit definitions hide the control', () => {
  const original = "'oel': { step: 1, unit: \"EL\", smallFactor: 3, smallUnit: \"TL\", smallStep: 1 }";
  for (const fields of ['smallFactor: 3', 'smallFactor: 3, smallUnit: \"TL\"', 'smallFactor: 0, smallUnit: \"TL\", smallStep: 1', 'smallFactor: 3, smallUnit: \"\", smallStep: 1', 'smallFactor: 3, smallUnit: \"TL\", smallStep: 0']) {
    const source = script.replace(original, "'oel': { step: 1, unit: \"EL\", " + fields + ' }');
    assert.notEqual(source, script);
    const r = recipe('https://example.test/recipe?menge=2', { source });
    assert.equal(r.control.hidden, true);
    assert.equal(r.amount.textContent, '8 EL');
  }
});

test('conversion threshold and rounding use the configured steps', () => {
  const original = "'oel': { step: 1, unit: \"EL\", smallFactor: 3, smallUnit: \"TL\", smallStep: 1 }";
  const source = script.replace(original, "'oel': { step: 2, unit: \"EL\", smallFactor: 3, smallUnit: \"TL\", smallStep: 2 }");
  assert.notEqual(source, script);
  const settings = { source, amountData: { amount: '2', ingredient: 'oel' }, amountText: '2 EL' };
  assert.equal(recipe('https://example.test/recipe?menge=1', settings).amount.textContent, '2 TL');
  assert.equal(recipe('https://example.test/recipe?menge=3', settings).amount.textContent, '4 TL');
  assert.equal(recipe('https://example.test/recipe?menge=4', settings).amount.textContent, '2 EL');
});


test('configured ingredients switch to suitable smaller units', () => {
  for (const id of ['oel', 'tomatenmark', 'sojasauce-el', 'wasser-el', 'kakaopulver-el']) {
    const settings = { amountData: { amount: '2', ingredient: id }, amountText: '2 EL' };
    assert.equal(recipe('https://example.test/recipe?menge=1', settings).amount.textContent, '2 TL', id);
    assert.equal(recipe('https://example.test/recipe?menge=2', settings).amount.textContent, '1 EL', id);
  }
  for (const id of ['backkakao-tl', 'backpulver-tl', 'chilipulver-tl', 'gemuesebruehepulver-tl', 'kreuzkuemmel-tl', 'majoran-tl', 'oregano-tl', 'paprikapulver-tl', 'pfeffer-tl', 'zimt-tl', 'zucker-tl']) {
    const settings = { amountData: { amount: '1', ingredient: id }, amountText: '1 TL' };
    assert.equal(recipe('https://example.test/recipe?menge=1', settings).amount.textContent, '2 Prisen', id);
    assert.equal(recipe('https://example.test/recipe?menge=4', settings).amount.textContent, '1 TL', id);
  }
});

test('split quantities use a rounded total and retain two measurable parts', () => {
  function split(parts) {
    const amounts = parts.map(part => ({
      dataset: { ingredient: 'oel', amount: '1', ...(part ? { part } : {}) },
      textContent: part ? 'Teil' : '1 EL',
    }));
    let inputHandler;
    const input = { value: '4', min: '1', max: '12', step: '1', setCustomValidity() {},
      addEventListener(event, callback) { inputHandler = callback; } };
    const message = {};
    const control = { dataset: { base: '4', kind: 'Portionen' }, hidden: true,
      querySelector: selector => selector === 'input' ? input : message };
    const window = { location: { href: 'https://example.test/' },
      history: { state: null, replaceState(state, unused, url) { window.location.href = String(url); } }, addEventListener() {} };
    vm.runInNewContext(script, { document: { querySelector: () => control, querySelectorAll: () => amounts }, window, URL });
    if (!control.hidden) { input.value = '1'; inputHandler(); }
    return { control, amounts };
  }
  const valid = split([null, 'first', 'rest']);
  assert.equal(valid.control.hidden, false);
  assert.deepEqual(valid.amounts.map(amount => amount.textContent), ['2 TL', '1 TL', '1 TL']);
  const incomplete = split([null, 'first']);
  assert.equal(incomplete.control.hidden, true);
  assert.deepEqual(incomplete.amounts.map(amount => amount.textContent), ['1 EL', 'Teil']);
});

test('onions and tomatoes use their consolidated definitions', () => {
  const cases = [
    ['zwiebel', '1 Zwiebel', '½ Zwiebel', '½ Zwiebel'],
    ['tomate', '1 Tomate', '2 Kirschtomaten', '½ Tomate'],
  ];
  for (const [ingredient, amountText, onePortion, twoPortions] of cases) {
    const settings = { amountData: { amount: '1', ingredient }, amountText };
    assert.equal(recipe('https://example.test/recipe?menge=1', settings).amount.textContent, onePortion);
    assert.equal(recipe('https://example.test/recipe?menge=2', settings).amount.textContent, twoPortions);
    assert.equal(recipe('https://example.test/recipe?menge=4', settings).amount.textContent, amountText);
  }
});

test('one ingredient accepts exact fractions of its main unit', () => {
  const cases = [
    ['tomatenmark', '1/3', '1 TL', [['1', '1 TL'], ['4', '1 TL'], ['8', '2 TL'], ['12', '1 EL']]],
    ['tomatenmark', '2/3', '2 TL', [['1', '1 TL'], ['4', '2 TL'], ['6', '1 EL']]],
    ['oel', '1/3', '1 TL', [['1', '1 TL'], ['4', '1 TL'], ['12', '1 EL']]],
    ['salz', '1/4', '2 Prisen', [['1', '1 Prise'], ['4', '2 Prisen'], ['8', '4 Prisen']]],
  ];
  for (const [ingredient, amount, amountText, expectations] of cases) {
    for (const [count, expected] of expectations) {
      const settings = { amountData: { ingredient, amount }, amountText };
      assert.equal(recipe('https://example.test/recipe?menge=' + count, settings).amount.textContent, expected,
        ingredient + ' ' + amount + ' for ' + count);
    }
  }
});

test('invalid recipe amounts hide the control and preserve the original', () => {
  for (const amount of ['1/0', 'a/b', '0', '-1', '1//3']) {
    const result = recipe('https://example.test/recipe?menge=2', {
      amountData: { ingredient: 'oel', amount }, amountText: 'Original',
    });
    assert.equal(result.control.hidden, true, amount);
    assert.equal(result.amount.textContent, 'Original', amount);
  }
});


test('carrots use whole small carrots below one regular carrot', () => {
  const settings = { amountData: { amount: '1', ingredient: 'moehre' }, amountText: '1 Möhre' };
  for (const [count, expected] of [['1', '1 kleine Möhre'], ['2', '2 kleine Möhren'], ['3', '2 kleine Möhren'], ['4', '1 Möhre']]) {
    assert.equal(recipe('https://example.test/recipe?menge=' + count, settings).amount.textContent, expected);
  }
});

test('requested steps apply outside the original quantity', () => {
  for (const [ingredient, amount, amountText, expected] of [
    ['nudeln', '250', '250 g', '150 g'],
    ['ricotta', '150', '150 g', '100 g'],
    ['zucker', '120', '120 g', '60 g'],
  ]) {
    const settings = { amountData: { ingredient, amount }, amountText };
    assert.equal(recipe('https://example.test/recipe?menge=2', settings).amount.textContent, expected);
    assert.equal(recipe('https://example.test/recipe?menge=4', settings).amount.textContent, amountText);
  }
});

test('ingredient descriptions stay in the recipe for all quantities', () => {
  for (const [file, ingredient, description] of [
    ['mediterraner-auberginenauflauf.md', 'aubergine', '(groß)'],
    ['mediterraner-auberginenauflauf.md', 'zwiebel', '(groß)'],
    ['einfache-guacamole.md', 'avocado', '(reif)'],
    ['chili-sin-carne.md', 'paprika', '(rot)'],
  ]) {
    const markdown = fs.readFileSync('rezepte/' + file, 'utf8');
    const mentions = [...markdown.matchAll(new RegExp('<span data-ingredient="' + ingredient + '"[^>]*>[^<]+</span> ([^\\n]+)', 'g'))];
    assert.equal(mentions.length, 2, file + ' ' + ingredient);
    for (const mention of mentions) assert.ok(mention[1].startsWith(description));
  }
});
