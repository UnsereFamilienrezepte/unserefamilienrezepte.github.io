(() => {
  'use strict';
  const control = document.querySelector('.portion-control');
  if (!control) return;
  const input = control.querySelector('input');
  const base = Number(control.dataset.base);
  const amounts = Array.from(document.querySelectorAll('[data-amount]'));
  const originals = new Map(amounts.map(element => [element, element.textContent]));
  const number = value => {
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
      if (count === base) { element.textContent = originals.get(element); return; }
      const step = Number(element.dataset.step);
      const scaled = Number(element.dataset.amount) * count / base;
      if (element.dataset.smallFactor && scaled < 1) {
        const pinches = Math.max(1, Math.round(scaled * Number(element.dataset.smallFactor)));
        element.textContent = `${pinches} ${pinches === 1 ? 'Prise' : 'Prisen'}`;
        return;
      }
      const amount = rounded(scaled, step);
      const upper = element.dataset.upper ? rounded(Number(element.dataset.upper) * count / base, step) : null;
      const [singular, plural = singular] = element.dataset.unit.split('|');
      element.textContent = `${number(amount)}${upper && upper !== amount ? '–' + number(upper) : ''} ${amount <= 1 && (!upper || upper <= 1) ? singular : plural}`;
    });
    const current = control.querySelector('.portion-current');
    current.textContent = '';
  };
  const readUrl = () => {
    const value = new URL(window.location.href).searchParams.get('menge');
    input.value = value !== null && valid(value) ? value : (control.dataset.kind === 'Bleche' ? '1' : '4');
    update(false);
  };
  input.addEventListener('input', () => update());
  window.addEventListener('popstate', readUrl);
  control.hidden = false;
  readUrl();
})();
