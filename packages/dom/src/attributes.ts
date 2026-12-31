// HTML boolean attributes use presence, not the strings "true" and "false".
// https://html.spec.whatwg.org/multipage/indices.html#attributes-3
const booleanAttributes = new Set([
  'allowfullscreen',
  'async',
  'autofocus',
  'autoplay',
  'checked',
  'controls',
  'customelementregistry',
  'default',
  'defer',
  'disabled',
  'formnovalidate',
  'headingreset',
  'inert',
  'ismap',
  'itemscope',
  'loop',
  'multiple',
  'muted',
  'nomodule',
  'novalidate',
  'open',
  'playsinline',
  'readonly',
  'required',
  'reversed',
  'selected',
  'shadowrootclonable',
  'shadowrootcustomelementregistry',
  'shadowrootdelegatesfocus',
  'shadowrootserializable',
])

export function writeAttribute(
  el: Element,
  value: string | number | boolean | null | undefined,
  name: string,
): void {
  if (typeof value === 'boolean' && booleanAttributes.has(name.toLowerCase())) {
    el.toggleAttribute(name, value)
    return
  }
  const serialized = value == null ? null : String(value)
  if (el.getAttribute(name) === serialized) return
  if (serialized === null) el.removeAttribute(name)
  else el.setAttribute(name, serialized)
}
