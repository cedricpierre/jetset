// HTML boolean attributes use presence; ARIA, data-* and enumerated attributes
// such as draggable and contenteditable use literal strings.
const booleanAttributes = new Set([
  'allowfullscreen',
  'alpha',
  'async',
  'autofocus',
  'autoplay',
  'checked',
  'controls',
  'credentialless',
  'default',
  'defer',
  'disabled',
  'disablepictureinpicture',
  'disableremoteplayback',
  'formnovalidate',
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
  'shadowrootdelegatesfocus',
  'shadowrootserializable',
])

export function writeDataset(
  el: HTMLElement,
  value: string | number | boolean | null | undefined,
  name: string,
): void {
  const serialized = value === undefined ? undefined : String(value)
  if (el.dataset[name] === serialized) return
  if (serialized === undefined) delete el.dataset[name]
  else el.dataset[name] = serialized
}

export function writeAttribute(
  el: Element,
  value: string | number | boolean | null | undefined,
  name: string,
): void {
  if (typeof value === 'boolean') {
    const key = name.toLowerCase()
    if (booleanAttributes.has(key)) {
      el.toggleAttribute(name, value)
      return
    }
    // hidden also accepts "until-found". Setting true must clear that state.
    if (key === 'hidden') value = value ? '' : null
  }
  const serialized = value == null ? null : String(value)
  if (el.getAttribute(name) === serialized) return
  if (serialized === null) el.removeAttribute(name)
  else el.setAttribute(name, serialized)
}
