import { Box, reactive, watch } from 'jetset-benchmark-source'

/** One isolated batch per phase. Timings are for the entire batch, not per operation. */
export function micro(size: number) {
  function measure<T>(operation: () => T) {
    const start = performance.now()
    const value = operation()
    return { value, ms: performance.now() - start }
  }
  const proxies = measure(() => Array.from({ length: size }, (_, i) => reactive(i)))
  const state = reactive(0)
  let calls = 0
  const effects = measure(() =>
    Array.from({ length: size }, () =>
      watch(() => {
        calls += state.value
      }),
    ),
  )
  const effectUpdate = measure(() => {
    state.value = 1
  })
  if (calls !== size) throw new Error('Missing effect updates')
  const effectDispose = measure(() => {
    for (const stop of effects.value) stop()
  })
  const widgets = measure(() => Array.from({ length: size }, () => new Box()))
  const bindings = measure(() => {
    widgets.value.forEach((widget, i) => widget.attr('data-value', proxies.value[i] ?? 0))
  })
  const host = document.createElement('div')
  const mount = measure(() => {
    for (const widget of widgets.value) widget.mountTo(host)
  })
  const bindingUpdate = measure(() => {
    for (const proxy of proxies.value) proxy.value++
  })
  if (host.children.length !== size || host.firstElementChild?.getAttribute('data-value') !== '1') {
    throw new Error('Missing native widgets or binding updates')
  }
  const unmount = measure(() => {
    for (const widget of widgets.value) widget.unmount()
  })
  if (host.children.length !== 0) throw new Error('Leaked widget roots')
  return {
    proxyCreate: proxies.ms,
    effectCreate: effects.ms,
    effectUpdate: effectUpdate.ms,
    effectDispose: effectDispose.ms,
    widgetCreate: widgets.ms,
    bindingRegister: bindings.ms,
    widgetMount: mount.ms,
    bindingUpdate: bindingUpdate.ms,
    widgetUnmount: unmount.ms,
  }
}
