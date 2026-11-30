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
  const update = () => {
    const count = Number(input.value);
    if (!Number.isFinite(count) || count < Number(input.min) || count > Number(input.max) || Math.abs(count / Number(input.step) - Math.round(count / Number(input.step))) > 1e-9) {
      input.setCustomValidity('Bitte eine gültige Menge im angegebenen Bereich wählen.');
      control.querySelector('.portion-current').textContent = 'Bitte eine gültige Menge im angegebenen Bereich wählen. Die zuletzt gültigen Mengen bleiben angezeigt.';
      return;
    }
    input.setCustomValidity('');
    amounts.forEach(element => {
      if (count === base) { element.textContent = originals.get(element); return; }
      const step = Number(element.dataset.step);
      const amount = rounded(Number(element.dataset.amount) * count / base, step);
      const upper = element.dataset.upper ? rounded(Number(element.dataset.upper) * count / base, step) : null;
      const [singular, plural = singular] = element.dataset.unit.split('|');
      element.textContent = `${number(amount)}${upper && upper !== amount ? '–' + number(upper) : ''} ${amount <= 1 && (!upper || upper <= 1) ? singular : plural}`;
    });
    const current = control.querySelector('.portion-current');
    current.textContent = count === base ? '' : `Angepasst auf ${number(count)} ${control.dataset.kind === 'Bleche' ? (count === 1 ? 'Blech' : 'Bleche') : (count === 1 ? 'Portion' : 'Portionen')}.`;
  };
  input.addEventListener('input', update);
  control.hidden = false;
  update();
})();
