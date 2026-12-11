(() => {
  'use strict';
  // Einheit, grammatische Formen und Raster pro Zutat.
  const ingredients = {
    'apfel': { step: 0.5, unit: "Apfel|Äpfel" },
    'aubergine': { step: 0.5, unit: "Aubergine|Auberginen" },
    'avocado': { step: 0.5, unit: "Avocado|Avocados" },
    'backbutter': { step: 5, unit: "g" },
    'backmehl': { step: 5, unit: "g" },
    'backkakao-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'backpulver-paeckchen': { step: 0.5, unit: "Päckchen" },
    'backpulver-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'basilikum-handvoll': { step: 1, unit: "Handvoll" },
    'butter': { step: 50, unit: "g" },
    'champignons': { step: 50, unit: "g" },
    'chilipulver-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'creme-fraiche': { step: 50, unit: "g" },
    'dose-mais': { step: 0.5, unit: "Dose|Dosen" },
    'ei': { step: 1, unit: "Ei|Eier" },
    'eigelb': { step: 0.25, unit: "Eigelb|Eigelbe" },
    'erdnussbutter': { step: 5, unit: "g" },
    'essig-tl': { step: 1, unit: "TL" },
    'feta': { step: 25, unit: "g" },
    'frischkaese': { step: 5, unit: "g" },
    'gelee': { step: 5, unit: "g" },
    'gemuesebruehe': { step: 50, unit: "ml" },
    'gemuesebruehepulver-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'gemuesemais': { step: 50, unit: "g Gemüsemais (Abtropfgewicht)" },
    'hackfleisch': { step: 50, unit: "g" },
    'hartkaese': { step: 10, unit: "g" },
    'joghurt': { step: 5, unit: "g" },
    'kakaopulver-el': { step: 1, unit: "EL", smallFactor: 3, smallUnit: "TL", smallStep: 1 },
    'kidneybohnen': { step: 50, unit: "g Kidneybohnen (Abtropfgewicht)" },
    'kleine-karotte': { step: 0.5, unit: "kleine Karotte|kleine Karotten" },
    'kleine-knoblauchzehe': { step: 0.5, unit: "kleine Knoblauchzehe|kleine Knoblauchzehen" },
    'knoblauch': { step: 1, unit: "Knoblauchzehe|Knoblauchzehen" },
    'kreuzkuemmel-prise': { step: 1, unit: "Prise|Prisen" },
    'kreuzkuemmel-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'lauch': { step: 0.5, unit: "Stange Lauch|Stangen Lauch" },
    'limette': { step: 0.5, unit: "Limette|Limetten" },
    'linsen-rot': { step: 50, unit: "g" },
    'lorbeerblatt': { step: 1, unit: "Lorbeerblatt|Lorbeerblätter" },
    'majoran-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'mehl': { step: 100, unit: "g" },
    'milch': { step: 100, unit: "ml" },
    'moehre': { step: 1, unit: "Möhre|Möhren", smallFactor: 3, smallUnit: "kleine Möhre|kleine Möhren", smallStep: 1 },
    'mozzarella': { step: 0.5, unit: "Kugel|Kugeln" },
    'muskat-prise': { step: 1, unit: "Prise|Prisen" },
    'nudeln': { step: 50, unit: "g" },
    'nuesse': { step: 50, unit: "g" },
    'oel': { step: 1, unit: "EL", smallFactor: 3, smallUnit: "TL", smallStep: 1 },
    'oregano-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'paprika': { step: 0.5, unit: "Paprika" },
    'paprikapulver-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'puderzucker-el': { step: 0.25, unit: "EL" },
    'puderzucker': { step: 5, unit: "g" },
    'pfeffer-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'pfeffer-prise': { step: 1, unit: "Prise|Prisen" },
    'ricotta': { step: 50, unit: "g" },
    'sahnekaese': { step: 50, unit: "g" },
    'salz': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'salz-prise': { step: 1, unit: "Prise|Prisen" },
    'schmelzkaese': { step: 50, unit: "g" },
    'schmand': { step: 10, unit: "ml" },
    'schokolade': { step: 25, unit: "g" },
    'spekulatius-broesel-tl': { step: 0.25, unit: "TL" },
    'senf-tl': { step: 1, unit: "TL" },
    'sesam': { step: 1, unit: "EL", smallFactor: 3, smallUnit: "TL", smallStep: 1 },
    'sojasauce-el': { step: 1, unit: "EL", smallFactor: 3, smallUnit: "TL", smallStep: 1 },
    'spekulatius': { step: 10, unit: "g" },
    'stueck': { step: 1, unit: "Stück" },
    'tahin': { step: 0.25, unit: "EL" },
    'tomate': { step: 0.5, unit: "Tomate|Tomaten", smallFactor: 6, smallUnit: "Kirschtomate|Kirschtomaten", smallStep: 1 },
    'tomaten-dose': { step: 100, unit: "g" },
    'tomatenmark': { step: 1, unit: "EL", smallFactor: 3, smallUnit: "TL", smallStep: 1 },
    'vanillezucker-fein': { step: 0.25, unit: "Packung|Packungen" },
    'vanillezucker-paeckchen': { step: 0.5, unit: "Packung|Packungen" },
    'wasser-el': { step: 1, unit: "EL", smallFactor: 3, smallUnit: "TL", smallStep: 1 },
    'wasser-ml': { step: 25, unit: "ml" },
    'wrap': { step: 1, unit: "Wrap|Wraps" },
    'zimt-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'zitronenschale-tl': { step: 0.25, unit: "TL" },
    'zitronensaft-tl': { step: 0.5, unit: "TL" },
    'zitronensaft-el': { step: 0.25, unit: "EL" },
    'zucker': { step: 20, unit: "g" },
    'zucker-tl': { step: 1, unit: "TL", smallFactor: 8, smallUnit: "Prise|Prisen", smallStep: 1 },
    'zucker-prise': { step: 1, unit: "kleine Prise|kleine Prisen" },
    'zwiebel': { step: 0.5, unit: "Zwiebel|Zwiebeln" },
  };
  const control = document.querySelector('.portion-control');
  if (!control) return;
  const input = control.querySelector('input');
  const base = Number(control.dataset.base);
  const amounts = Array.from(document.querySelectorAll('[data-amount]'));
  const smallFields = ['smallFactor', 'smallUnit', 'smallStep'];
  const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const validDefinition = definition => {
    if (!definition || !Number.isFinite(definition.step) || definition.step <= 0 ||
        typeof definition.unit !== 'string' || !definition.unit.trim()) return false;
    const present = smallFields.filter(field => hasOwn(definition, field)).length;
    if (present === 0) return true;
    return present === smallFields.length && Number.isFinite(definition.smallFactor) && definition.smallFactor > 0 &&
      typeof definition.smallUnit === 'string' && definition.smallUnit.trim() !== '' &&
      Number.isFinite(definition.smallStep) && definition.smallStep > 0;
  };
  if (Object.values(ingredients).some(definition => !validDefinition(definition)) ||
      amounts.some(element => !hasOwn(ingredients, element.dataset.ingredient) ||
        (element.dataset.part && (!['first', 'rest'].includes(element.dataset.part) ||
          !ingredients[element.dataset.ingredient] || !hasOwn(ingredients[element.dataset.ingredient], 'smallFactor'))))) {
    console.error('Unbekannte oder ungültige Zutat in der Portionsanpassung.');
    return;
  }
  const parseAmount = text => {
    if (/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) return Number(text);
    const fraction = /^(\d+)\/(\d+)$/.exec(text);
    return fraction && Number(fraction[2]) > 0 ? Number(fraction[1]) / Number(fraction[2]) : NaN;
  };
  if (amounts.some(element => !Number.isFinite(parseAmount(element.dataset.amount)) ||
      parseAmount(element.dataset.amount) <= 0 ||
      (element.dataset.upper && (!Number.isFinite(parseAmount(element.dataset.upper)) ||
        parseAmount(element.dataset.upper) < parseAmount(element.dataset.amount))))) {
    console.error('Ungültige Menge in der Portionsanpassung.');
    return;
  }
  const splitKey = element => `${element.dataset.ingredient}:${element.dataset.amount}`;
  const splitGroups = new Map();
  for (const element of amounts) {
    if (!element.dataset.part) continue;
    const key = splitKey(element);
    if (!splitGroups.has(key)) splitGroups.set(key, new Set());
    splitGroups.get(key).add(element.dataset.part);
  }
  for (const [key, parts] of splitGroups) {
    const total = amounts.find(element => splitKey(element) === key && !element.dataset.part);
    const definition = ingredients[key.split(':')[0]];
    const unitsPerStep = definition.step * definition.smallFactor / definition.smallStep;
    if (!total || total.dataset.upper || !parts.has('first') || !parts.has('rest') ||
        unitsPerStep < 2 || Math.abs(unitsPerStep - Math.round(unitsPerStep)) > 1e-8) {
      console.error('Ungültige Mengenaufteilung in der Portionsanpassung.');
      return;
    }
  }
  const originals = new Map(amounts.map(element => [element, element.textContent]));
  const number = value => {
    if (Math.abs(value * 4 - Math.round(value * 4)) > 1e-8) {
      return String(Number(value.toFixed(6))).replace('.', ',');
    }
    const whole = Math.floor(value + 1e-9);
    const fraction = Math.round((value - whole) * 4);
    if (fraction === 4) return String(whole + 1);
    const part = ['', '¼', '½', '¾'][fraction];
    return (whole ? String(whole) : '') + part || '0';
  };
  const rounded = (value, step) => Math.max(step, Math.round((value + 1e-9) / step) * step);
  const valid = value => /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) && Number.isFinite(Number(value)) &&
    Number(value) >= Number(input.min) && Number(value) <= Number(input.max) &&
    Math.abs(Number(value) / Number(input.step) - Math.round(Number(value) / Number(input.step))) < 1e-9;
  const update = (writeUrl = true) => {
    if (!valid(input.value)) {
      input.setCustomValidity('Bitte eine gültige Menge im angegebenen Bereich wählen.');
      control.querySelector('.portion-current').textContent = 'Bitte eine gültige Menge im angegebenen Bereich wählen. Die zuletzt gültigen Mengen bleiben angezeigt.';
      return;
    }
    const count = Number(input.value);
    input.setCustomValidity('');
    if (writeUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('menge', String(count));
      window.history.replaceState(window.history.state, '', url);
    }
    amounts.forEach(element => {
      const definition = ingredients[element.dataset.ingredient];
      const step = definition.step;
      const scaled = parseAmount(element.dataset.amount) * count / base;
      const isSplit = splitGroups.has(splitKey(element));
      if (count === base && !isSplit) {
        element.textContent = originals.get(element);
        return;
      }
      const scaledUpper = element.dataset.upper ? parseAmount(element.dataset.upper) * count / base : null;
      const useSmall = hasOwn(definition, 'smallFactor') && scaled < step &&
        (scaledUpper === null || scaledUpper < step);
      const factor = useSmall ? definition.smallFactor : 1;
      const roundingStep = useSmall ? definition.smallStep : step;
      let amount = rounded(scaled * factor, roundingStep);
      if (isSplit && useSmall) amount = Math.max(amount, 2 * definition.smallStep);
      const upper = scaledUpper !== null ? rounded(scaledUpper * factor, roundingStep) : null;
      if (element.dataset.part) {
        // Split the already rounded total into two measurable parts in the smaller unit.
        const totalSmall = useSmall ? amount : amount * definition.smallFactor;
        const first = rounded(totalSmall / 2, definition.smallStep);
        const part = element.dataset.part === 'first' ? first : totalSmall - first;
        const major = Math.floor((part + 1e-9) / definition.smallFactor);
        const minor = Number((part - major * definition.smallFactor).toFixed(8));
        const [mainSingular, mainPlural = mainSingular] = definition.unit.split('|');
        const [smallSingular, smallPlural = smallSingular] = definition.smallUnit.split('|');
        const main = major ? `${number(major)} ${major === 1 ? mainSingular : mainPlural}` : '';
        const small = minor ? `${number(minor)} ${minor <= 1 ? smallSingular : smallPlural}` : '';
        element.textContent = [main, small].filter(Boolean).join(' und ');
        return;
      }
      const [singular, plural = singular] = (useSmall ? definition.smallUnit : definition.unit).split('|');
      element.textContent = `${number(amount)}${upper && upper !== amount ? '–' + number(upper) : ''} ${amount <= 1 && (!upper || upper <= 1) ? singular : plural}`;
    });
    const current = control.querySelector('.portion-current');
    current.textContent = '';
  };
  const readUrl = () => {
    const value = new URL(window.location.href).searchParams.get('menge');
    input.value = value !== null && valid(value) ? value : String(base);
    update(false);
  };
  input.addEventListener('input', () => update());
  window.addEventListener('popstate', readUrl);
  control.hidden = false;
  readUrl();
})();
