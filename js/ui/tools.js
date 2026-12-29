import { el } from './dom.js';
export function button(text, action) {
  return el('button', { type: 'button', class: 'btn', onClick: action }, text);
}
export function select(items, value = '') {
  const control = el(
    'select',
    {},
    items.map(([key, title]) => el('option', { value: key }, title))
  );
  control.value = value;
  return control;
}
let nextField = 0;
export function field(title, control) {
  control.id = 'tool-input-' + ++nextField;
  return el('div', { class: 'tool-field' }, [el('label', { for: control.id }, title), control]);
}
export function download(name, data) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  );
  const link = el('a', { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export function input(value = '', type = 'text') {
  return el('input', { type, value: String(value) });
}
export function tool(title, children) {
  return el('details', { class: 'tool' }, [el('summary', {}, title), ...children]);
}
