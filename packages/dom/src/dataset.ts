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
