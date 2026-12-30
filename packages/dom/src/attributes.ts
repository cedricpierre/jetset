export function writeAttribute(
  el: Element,
  value: string | number | boolean | null | undefined,
  name: string,
): void {
  const serialized = value == null ? null : String(value)
  if (el.getAttribute(name) === serialized) return
  if (serialized === null) el.removeAttribute(name)
  else el.setAttribute(name, serialized)
}
