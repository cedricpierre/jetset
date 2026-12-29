import * as jetset from '../../dist/index.js'
import { decodeProject } from '../project.js'
import { mountProject } from '../runtime.js'

let session
let stop
let index = 0
let max = 0
const send = (payload) => window.parent.postMessage(payload, window.location.origin)
function report() {
  const route = session.router.current.value
  const previous = window.history.state?.jetsetPreviewIndex
  if (Number.isInteger(previous)) index = previous
  else {
    index++
    max = index
    window.history.replaceState(
      {
        jetsetPreviewIndex: index,
      },
      '',
      window.location.href,
    )
  }
  send({
    type: 'jetset-preview-route',
    path: route.pathname,
    canBack: index > 0,
    canForward: index < max,
  })
}
window.addEventListener('message', (event) => {
  if (event.origin !== window.location.origin || event.source !== window.parent) return
  const message = event.data
  if (message?.type === 'jetset-preview-start') {
    stop?.()
    session?.dispose()
    const error = document.getElementById('error')
    error.hidden = true
    try {
      session = mountProject(decodeProject(message.project), jetset, {
        basePath: new URL('.', window.location.href).pathname,
        mode: 'hash',
        destination: message.destination,
      })
      index = 0
      max = 0
      window.history.replaceState(
        {
          jetsetPreviewIndex: 0,
        },
        '',
        window.location.href,
      )
      stop = jetset.watch(session.router.current, report, {
        immediate: true,
      })
    } catch (reason) {
      session = undefined
      error.hidden = false
      error.textContent = reason instanceof Error ? reason.message : String(reason)
      send({
        type: 'jetset-preview-error',
        message: error.textContent,
      })
    }
  } else if (message?.type === 'jetset-preview-back' && index > 0) session?.router.back()
  else if (message?.type === 'jetset-preview-forward' && index < max) session?.router.forward()
})
send({
  type: 'jetset-preview-ready',
})
