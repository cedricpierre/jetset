import { componentById, routeById, routeTree, validateProject } from './project.js'

/** Actual Jetset runtime, rather than a second route matcher in the editor. */
export function mountProject(doc, api, options = {}) {
  validateProject(doc)
  const {
    Application,
    Box,
    Button,
    Heading,
    Input,
    Paragraph,
    reactive,
    Router,
    RouterLink,
    RouterView,
    Text,
    Widget,
  } = api
  let router
  const classes = new Map()
  function create(node) {
    let widget
    switch (node.type) {
      case 'Box':
        widget = new Box(node.children.map(create))
        break
      case 'Heading':
        widget = new Heading(node.text)
        break
      case 'Paragraph':
        widget = new Paragraph(node.text)
        break
      case 'Text':
        widget = new Text(node.text)
        break
      case 'Input':
        widget = new Input(node.id, reactive(''))
          .placeholder(node.text)
          .attr('aria-label', node.text || 'Input')
        break
      case 'Counter': {
        const count = reactive(0)
        widget = new Button(() => `${node.text} · ${count.value}`).on('click', () => count.value++)
        break
      }
      case 'RouterLink':
        widget = new RouterLink(node.text).to(routeById(doc, node.routeId).name, {
          params: node.params,
        })
        break
      case 'RouterView':
        widget = new RouterView()
        break
      case 'RouteParam':
        widget = new Text(() =>
          Object.hasOwn(router.current.value.params, node.text)
            ? router.current.value.params[node.text]
            : '',
        )
        break
      case 'WidgetInstance':
        widget = new (classes.get(componentById(doc, node.componentId).id))()
        break
      default:
        widget = new Button(node.text)
    }
    return widget.style(
      Object.fromEntries(Object.entries(node.style).filter(([, value]) => value !== '')),
    )
  }
  function widgetClass(root) {
    return class extends Widget {
      render() {
        return create(root)
      }
    }
  }
  for (const component of doc.components) classes.set(component.id, widgetClass(component.root))
  router = new Router(
    routeTree(doc, (route) => widgetClass(route.root)),
    {
      mode: options.mode ?? doc.routerMode,
      basePath: options.basePath ?? '/',
      ...(options.browser
        ? {
            browser: options.browser,
          }
        : {}),
    },
  )
  let app
  try {
    if (options.destination)
      router.navigate(options.destination, {
        replace: true,
      })
    app = new Application(new (widgetClass(doc.root))()).mount(options.target ?? '#app')
    return {
      router,
      app,
      dispose() {
        app.unmount()
        router.dispose()
      },
    }
  } catch (error) {
    app?.unmount()
    router.dispose()
    throw error
  }
}
