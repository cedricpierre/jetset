import {
  Application,
  Box,
  Button,
  batch,
  Heading,
  Input,
  Option,
  Paragraph,
  reactive,
  Select,
  Store,
  Text,
  Widget,
} from '../dist/index.js'
import { generateProjectFiles, zipFiles } from './export.js'
import {
  countNodes,
  duplicateNode,
  locate,
  moveNode,
  removeNode,
  shiftNode,
  styleFields,
  types,
} from './model.js'
import {
  addComponent,
  addRoute,
  componentById,
  decodeProject,
  extractComponent,
  fullPath,
  insertProjectNode,
  parameterNames,
  parametersFor,
  removeComponent,
  removeRoute,
  rootFor,
  routeById,
  routeChain,
  scoped,
  starterProject,
  updateRoute,
  validateProject,
} from './project.js'

const glyphs = {
  Box: '▣',
  Heading: 'H',
  Paragraph: '¶',
  Text: 'T',
  Button: '▰',
  Input: '▱',
  Counter: '+',
  RouterLink: '↗',
  RouterView: '▤',
  RouteParam: ':',
  WidgetInstance: '◇',
}
const labels = {
  display: 'Display',
  flexDirection: 'Direction',
  flexWrap: 'Wrap',
  justifyContent: 'Justify',
  alignItems: 'Align',
  gap: 'Gap',
  padding: 'Padding',
  margin: 'Margin',
  width: 'Width',
  maxWidth: 'Max width',
  minHeight: 'Min height',
  flex: 'Flex',
  backgroundColor: 'Background',
  color: 'Text color',
  fontSize: 'Font size',
  fontWeight: 'Weight',
  fontFamily: 'Font family',
  lineHeight: 'Line height',
  letterSpacing: 'Letter spacing',
  textAlign: 'Text align',
  border: 'Border',
  borderRadius: 'Radius',
  boxShadow: 'Shadow',
  boxSizing: 'Box sizing',
}
const groups = [
  [
    'Layout',
    [
      'display',
      'flexDirection',
      'flexWrap',
      'justifyContent',
      'alignItems',
      'gap',
      'padding',
      'margin',
      'width',
      'maxWidth',
      'minHeight',
      'flex',
      'boxSizing',
    ],
  ],
  [
    'Appearance',
    [
      'backgroundColor',
      'color',
      'border',
      'borderRadius',
      'boxShadow',
    ],
  ],
  [
    'Typography',
    [
      'fontSize',
      'fontWeight',
      'fontFamily',
      'lineHeight',
      'letterSpacing',
      'textAlign',
    ],
  ],
]
function storage() {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}
function action(label, handler, className = '') {
  return new Button(label).on('click', handler).class(className)
}
function download(name, source) {
  const url = URL.createObjectURL(
    source instanceof Blob
      ? source
      : new Blob(
          [
            source,
          ],
          {
            type: 'text/plain;charset=utf-8',
          },
        ),
  )
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  // Keep the object URL valid until the browser has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function titleOf(row, doc) {
  if (row.type.value === 'WidgetInstance')
    return componentById(doc, row.componentId.value)?.name ?? 'Widget'
  return row.type.value === 'Box' ? 'Box' : row.text.value || row.type.value
}
function field(label, value, options) {
  return new Box([
    new Box(label).tag('label').class('field-label'),
    options
      ? new Select(
          label,
          options.map(([name, id]) => new Option(name, id)),
          value,
        )
          .attr('aria-label', label)
          .class('property-input')
      : new Input(label, value).attr('aria-label', label).class('property-input'),
  ]).class('property-field')
}

// Preview widgets live independently of the editor controls and keep their identities
// while their reactive style and content bindings update.
class PreviewNode extends Widget {
  constructor(row, editor, instanceId) {
    super()
    this.row = row
    this.editor = editor
    this.instanceId = instanceId
  }
  counter = reactive(0)
  input = reactive('')
  render() {
    const row = this.row
    const editor = this.editor
    const type = row.type.value
    let widget
    switch (type) {
      case 'Box':
        widget = new Box(
          reactive(() => row.children.value).map(
            (child) => new PreviewNode(child, editor, this.instanceId),
          ),
        )
        break
      case 'Heading':
        widget = new Heading(row.text)
        break
      case 'Paragraph':
        widget = new Paragraph(row.text)
        break
      case 'Text':
        widget = new Text(row.text)
        break
      case 'Input':
        widget = new Input(row.id.value, this.input)
          .placeholder(row.text)
          .attr('aria-label', () => row.text.value || 'Input')
          .readOnly(() => editor.mode.value === 'Design')
        break
      case 'Counter':
        widget = new Button(() => `${row.text.value} · ${this.counter.value}`).on('click', () => {
          if (editor.mode.value === 'Preview') this.counter.value++
        })
        break
      case 'RouterLink':
        widget = new Box(row.text).tag('a').class('design-link')
        break
      case 'RouterView':
        widget = new Box([
          new Text('RouterView'),
          new Text('The active page is rendered here in Preview'),
        ]).class('outlet-placeholder')
        break
      case 'RouteParam':
        widget = new Text(() => `:${row.text.value}`).class('route-param')
        break
      case 'WidgetInstance':
        widget = new Box(
          reactive(() => {
            const definition = componentById(editor.state.value, row.componentId.value)
            return definition
              ? [
                  definition.root,
                ]
              : []
          }).map((root) => new PreviewNode(root, editor, this.instanceId ?? row.id.value)),
        ).class('component-instance')
        break
      default:
        widget = new Button(row.text)
    }
    const styles = Object.fromEntries(
      styleFields.map((key) => [
        key,
        () => row.style.value[key] ?? '',
      ]),
    )
    return widget
      .style(styles)
      .attr('data-builder-node', () => this.instanceId ?? row.id.value)
      .attr('draggable', () =>
        String(
          editor.mode.value === 'Design' &&
            (this.instanceId ?? row.id.value) !== editor.activeRoot.value.id,
        ),
      )
      .on('dragstart', (event) => {
        if (
          editor.mode.value !== 'Design' ||
          (this.instanceId ?? row.id.value) === editor.activeRoot.value.id
        )
          return
        event.stopPropagation()
        event.dataTransfer?.setData('application/x-jetset-node', this.instanceId ?? row.id.value)
      })
      .class(() =>
        editor.mode.value === 'Design' &&
        editor.selected.value === (this.instanceId ?? row.id.value)
          ? 'builder-selected'
          : '',
      )
  }
}

class Builder extends Widget {
  adapter = storage()
  store = new Store(
    starterProject(),
    this.adapter
      ? {
          key: 'jetset.builder.v1',
          storage: this.adapter,
          decode: decodeProject,
        }
      : undefined,
  )
  state = this.store.state
  scope = reactive(this.state.value.routes[0].id)
  activeRoot = reactive(() => rootFor(this.state.value, this.scope.value) ?? this.state.value.root)
  selected = reactive(this.activeRoot.value.id)
  mode = reactive('Design')
  device = reactive('Desktop')
  file = reactive('app.js')
  single = reactive(false)
  status = reactive('')
  history = reactive([])
  future = reactive([])
  rightTab = reactive('Properties')
  managerIntent = reactive('edit')
  previewRoute = reactive(this.state.value.routes[0].id)
  previewValues = reactive({})
  previewPath = reactive('/')
  canBack = reactive(false)
  canForward = reactive(false)
  roots = reactive(() => [
    this.activeRoot.value,
  ])
  files = reactive(() =>
    generateProjectFiles(this.state.value, {
      single: this.single.value,
    }),
  )
  source = reactive(() => this.files.value[this.file.value] ?? this.files.value['app.js'])
  count = reactive(() => countNodes(this.activeRoot.value))
  ensureSelection() {
    if (!rootFor(this.state.value, this.scope.value)) this.scope.value = 'layout'
    if (!locate(this.activeRoot.value, this.selected.value))
      this.selected.value = this.activeRoot.value.id
    if (!routeById(this.state.value, this.previewRoute.value))
      this.previewRoute.value = this.state.value.routes[0].id
    if (!Object.hasOwn(this.files.value, this.file.value)) this.file.value = 'app.js'
  }
  openScope(id, tab = 'Properties') {
    batch(() => {
      if (!rootFor(this.state.value, id)) return
      this.scope.value = id
      this.selected.value = this.activeRoot.value.id
      if (routeById(this.state.value, id)) {
        this.previewRoute.value = id
        this.previewValues.value = {}
      }
      this.mode.value = 'Design'
      this.managerIntent.value = 'edit'
      this.rightTab.value = tab
    })
  }
  openManager(intent) {
    this.managerIntent.value = intent
    this.rightTab.value = 'Project'
  }
  select(id) {
    if (locate(this.activeRoot.value, id)) {
      this.selected.value = id
      this.rightTab.value = 'Properties'
    }
  }
  change(mutate) {
    const before = JSON.stringify(this.state.value)
    const previousScope = this.scope.value
    const previousSelected = this.selected.value
    let ok = false
    batch(() => {
      try {
        mutate(this.state.value)
        validateProject(this.state.value)
        if (JSON.stringify(this.state.value) === before) return
        this.history.value.push(before)
        if (this.history.value.length > 100) this.history.value.shift()
        this.future.value = []
        this.mode.value = 'Design'
        this.ensureSelection()
        this.status.value = ''
        ok = true
      } catch (error) {
        this.state.value = JSON.parse(before)
        this.scope.value = previousScope
        this.selected.value = previousSelected
        this.ensureSelection()
        this.status.value = error instanceof Error ? error.message : String(error)
      }
    })
    return ok
  }
  restore(from, to) {
    if (!from.value.length) return
    batch(() => {
      to.value.push(JSON.stringify(this.state.value))
      this.state.value = JSON.parse(from.value.pop())
      this.ensureSelection()
      this.mode.value = 'Design'
      this.status.value = ''
    })
  }
  add(type, target = this.selected.value, reference) {
    this.change((doc) => {
      const id = insertProjectNode(doc, this.scope.value, target, type, reference)
      if (id) this.select(id)
    })
  }
  duplicate() {
    this.change((doc) => {
      const id = duplicateNode(scoped(doc, this.scope.value), this.selected.value)
      if (id) this.select(id)
    })
  }
  remove() {
    this.change((doc) => {
      const id = removeNode(scoped(doc, this.scope.value), this.selected.value)
      if (id) this.select(id)
    })
  }
  previewFrame
  previewMessage = (event) => {
    if (
      event.origin !== window.location.origin ||
      event.source !== this.previewFrame?.element?.contentWindow
    )
      return
    const message = event.data
    if (message?.type === 'jetset-preview-ready') {
      const doc = this.state.value
      const route = routeById(doc, this.previewRoute.value) ?? doc.routes[0]
      this.previewFrame.element.contentWindow.postMessage(
        {
          type: 'jetset-preview-start',
          project: JSON.parse(JSON.stringify(doc)),
          destination: {
            name: route.name,
            params: parametersFor(doc, route.id, this.previewValues.value),
          },
        },
        window.location.origin,
      )
    } else if (message?.type === 'jetset-preview-route') {
      batch(() => {
        this.previewPath.value = message.path
        this.canBack.value = message.canBack
        this.canForward.value = message.canForward
      })
    } else if (message?.type === 'jetset-preview-error') this.status.value = message.message
  }
  onMount() {
    window.addEventListener('message', this.previewMessage)
  }
  onUnmount() {
    window.removeEventListener('message', this.previewMessage)
    this.store.dispose()
  }
  previewCommand(type) {
    this.previewFrame?.element?.contentWindow?.postMessage(
      {
        type,
      },
      window.location.origin,
    )
  }
  drop(event, target) {
    event.preventDefault()
    event.stopPropagation()
    const type = event.dataTransfer?.getData('application/x-jetset-widget')
    const id = event.dataTransfer?.getData('application/x-jetset-node')
    const component = event.dataTransfer?.getData('application/x-jetset-component')
    if (component) this.add('WidgetInstance', target, component)
    else if (types.includes(type) && type !== 'WidgetInstance') this.add(type, target)
    else if (id)
      this.change((doc) => {
        if (moveNode(scoped(doc, this.scope.value), id, target)) this.select(id)
        else this.status.value = 'Cannot move a widget into itself or its descendants.'
      })
  }
  dragTarget(widget, id) {
    return widget
      .on('dragover', (event) => {
        event.preventDefault()
        event.stopPropagation()
      })
      .on('drop', (event) => this.drop(event, id))
  }
  tree(row, depth = 0) {
    const id = row.id.value
    const item = this.dragTarget(
      new Button([
        new Text(glyphs[row.type.value]).class('tree-glyph'),
        new Text(() => titleOf(row, this.state.value)).class('tree-name'),
        new Text(row.type).class('tree-type'),
      ])
        .style({
          paddingLeft: `${10 + depth * 14}px`,
        })
        .class({
          selected: () => this.selected.value === id,
        })
        .attr('aria-pressed', () => String(this.selected.value === id))
        .attr('draggable', depth > 0 ? 'true' : 'false')
        .on('dragstart', (event) => {
          event.stopPropagation()
          event.dataTransfer?.setData('application/x-jetset-node', id)
        })
        .on('click', () => this.select(id))
        .class('tree-row'),
      id,
    )
    return new Box([
      item,
      reactive(() => row.children.value).map((child) => this.tree(child, depth + 1)),
    ])
  }
  projectBrowser() {
    return new Box([
      new Box([
        new Heading('Project', 2).class('panel-heading'),
        action('Settings', () => this.openScope('layout', 'Project')),
      ]).class('layers-heading project-heading'),
      action('App layout', () => this.openScope('layout'))
        .class('project-item')
        .attr('aria-pressed', () => String(this.scope.value === 'layout')),
      new Box([
        new Heading('Routes', 3).class('panel-heading'),
        action('+ Route', () => this.openManager('newRoute')),
      ]).class('layers-heading project-heading'),
      new Box(() =>
        this.state.value.routes.map((route) =>
          new Box([
            action(
              [
                new Text(route.name),
                new Text(fullPath(this.state.value, route.id)).class('project-path'),
              ],
              () => this.openScope(route.id),
            )
              .class('project-item')
              .style({
                paddingLeft: `${8 + (routeChain(this.state.value, route.id).length - 1) * 13}px`,
              })
              .attr('aria-pressed', () => String(this.scope.value === route.id)),
            action('⋯', () => this.openScope(route.id, 'Project'))
              .attr('aria-label', `Edit route ${route.name}`)
              .class('project-more'),
          ]).class('project-row'),
        ),
      ),
      new Box([
        new Heading('Reusable widgets', 3).class('panel-heading'),
        action('+ Widget', () => this.openManager('newComponent')),
      ]).class('layers-heading project-heading'),
      new Box(() =>
        this.state.value.components.map((component) =>
          new Box([
            action(component.name, () => this.openScope(component.id))
              .class('project-item')
              .attr('aria-pressed', () => String(this.scope.value === component.id)),
            action('⋯', () => this.openScope(component.id, 'Project'))
              .attr('aria-label', `Edit widget ${component.name}`)
              .class('project-more'),
            action('+', () => this.add('WidgetInstance', this.selected.value, component.id))
              .attr('aria-label', `Insert ${component.name}`)
              .class('project-more')
              .attr('draggable', 'true')
              .on('dragstart', (event) =>
                event.dataTransfer?.setData('application/x-jetset-component', component.id),
              ),
          ]).class('project-row'),
        ),
      ),
    ]).class('project-browser')
  }
  palette() {
    return new Box([
      this.projectBrowser(),
      new Heading('Widgets', 2).class('panel-heading'),
      new Text('Click to insert or drag onto the canvas.').class('help'),
      new Box(
        types
          .filter((type) => type !== 'WidgetInstance')
          .map((type) =>
            new Button([
              new Text(glyphs[type]).class('palette-glyph'),
              new Text(type),
            ])
              .attr('draggable', 'true')
              .attr('aria-label', `Add ${type}`)
              .on('dragstart', (event) =>
                event.dataTransfer?.setData('application/x-jetset-widget', type),
              )
              .on('click', () => this.add(type))
              .class('palette-item'),
          ),
      ).class('palette-grid'),
      new Box([
        new Heading('Layers', 2).class('panel-heading'),
        new Text(() => `${this.count.value} widgets`).class('help'),
      ]).class('layers-heading'),
      new Box(this.roots.map((root) => this.tree(root))).class('layer-list'),
    ]).class('left-panel')
  }
  inspectorField(node, key) {
    return new Box([
      new Box(labels[key]).tag('label').attr('for', `style-${key}`).class('field-label'),
      new Input(key, () => node.style[key] ?? '')
        .id(`style-${key}`)
        .placeholder('Default')
        .on('input', (event) =>
          this.change(() => {
            node.style[key] = event.target.value
          }),
        )
        .class('property-input'),
    ]).class('property-field')
  }
  inspector(node) {
    const canMove = () => Boolean(locate(this.activeRoot.value, this.selected.value)?.parent)
    return new Box([
      new Box([
        new Text(glyphs[node.type]).class('selected-glyph'),
        new Box([
          new Heading(node.type, 2).class('panel-heading'),
          new Text(node.id).class('help'),
        ]),
      ]).class('selection'),
      new Box([
        action('↑', () =>
          this.change((doc) => shiftNode(scoped(doc, this.scope.value), node.id, -1)),
        )
          .attr('aria-label', 'Move up')
          .disabled(() => !canMove()),
        action('↓', () =>
          this.change((doc) => shiftNode(scoped(doc, this.scope.value), node.id, 1)),
        )
          .attr('aria-label', 'Move down')
          .disabled(() => !canMove()),
        action('Duplicate', () => this.duplicate()).disabled(() => !canMove()),
        action('Delete', () => this.remove(), 'danger').disabled(() => !canMove()),
      ]).class('selection-actions'),
      action('Create reusable widget', () => this.openManager('extract'))
        .disabled(() => !canMove())
        .class('extract-button'),
      ...(node.type === 'WidgetInstance'
        ? [
            new Paragraph(
              `Definition: ${componentById(this.state.value, node.componentId)?.name}`,
            ).class('help'),
            action('Edit definition', () => this.openScope(node.componentId)),
          ]
        : []),
      ...(node.type === 'RouterLink'
        ? [
            this.linkInspector(node),
          ]
        : []),
      ...(node.type === 'Box' || node.type === 'RouterView' || node.type === 'WidgetInstance'
        ? []
        : [
            new Box([
              new Box(node.type === 'Input' ? 'Placeholder' : 'Text')
                .tag('label')
                .attr('for', 'node-text')
                .class('field-label'),
              new Input('nodeText', () => node.text)
                .id('node-text')
                .on(node.type === 'RouteParam' ? 'change' : 'input', (event) =>
                  this.change(() => {
                    node.text = event.target.value
                  }),
                )
                .class('property-input'),
              ...(node.type === 'Counter'
                ? [
                    new Paragraph(
                      'In Preview mode, click the button to update its reactive count.',
                    ).class('help'),
                  ]
                : []),
            ]).class('content-property'),
          ]),
      ...groups.map(([group, fields]) =>
        new Box([
          new Heading(group, 3).class('group-heading'),
          new Box(fields.map((key) => this.inspectorField(node, key))).class('property-grid'),
        ]).class('property-group'),
      ),
    ])
  }
  linkInspector(node) {
    const doc = this.state.value
    const current = reactive(node.routeId)
    return new Box([
      field(
        'Destination',
        current,
        doc.routes.map((r) => [
          `${r.name} · ${fullPath(doc, r.id)}`,
          r.id,
        ]),
      ),
      action('Set destination', () =>
        this.change((project) => {
          node.routeId = current.value
          node.params = parametersFor(project, current.value, node.params)
        }),
      ),
      ...parameterNames(doc, node.routeId).map((key) => {
        const value = reactive(node.params[key])
        return new Box([
          field(`Parameter ${key}`, value),
          action('Apply', () =>
            this.change(() => {
              node.params[key] = value.value
            }),
          ),
        ]).class('param-field')
      }),
    ]).class('property-group')
  }
  projectPanel() {
    const doc = this.state.value
    const intent = this.managerIntent.value
    const route = intent === 'edit' ? routeById(doc, this.scope.value) : undefined
    const component = intent === 'edit' ? componentById(doc, this.scope.value) : undefined
    if (intent === 'newRoute' || route) {
      const name = reactive(route?.name ?? `page-${doc.nextId}`)
      const path = reactive(route?.path ?? `/page-${doc.nextId}`)
      const parent = reactive(route?.parentId ?? '')
      return new Box([
        new Heading(route ? 'Edit route' : 'New route', 2).class('panel-heading'),
        field('Route name', name),
        field('Path', path),
        field('Parent route', parent, [
          [
            'Root route',
            '',
          ],
          ...doc.routes
            .filter(
              (r) => r.id !== route?.id && !routeChain(doc, r.id).some((p) => p.id === route?.id),
            )
            .map((r) => [
              fullPath(doc, r.id),
              r.id,
            ]),
        ]),
        new Paragraph(
          'Root paths start with /. Child paths are relative, e.g. :id. A RouterView is added to the parent if needed.',
        ).class('help'),
        action(
          'Save route',
          () => {
            let id = route?.id
            if (
              this.change((project) => {
                const values = {
                  name: name.value.trim(),
                  path: path.value.trim(),
                  parentId: parent.value || null,
                }
                if (id) updateRoute(project, id, values)
                else id = addRoute(project, values).id
              })
            )
              this.openScope(id)
          },
          'primary',
        ),
        ...(route
          ? [
              action(
                'Delete route',
                () => {
                  if (this.change((project) => removeRoute(project, route.id)))
                    this.openScope('layout')
                },
                'danger',
              ),
            ]
          : []),
      ]).class('manager-form')
    }
    if (intent === 'newComponent' || intent === 'extract' || component) {
      const name = reactive(component?.name ?? `ReusableWidget${doc.nextId}`)
      return new Box([
        new Heading(
          component
            ? 'Edit reusable widget'
            : intent === 'extract'
              ? 'Extract widget'
              : 'New reusable widget',
          2,
        ).class('panel-heading'),
        field('Class name', name),
        new Paragraph(
          'A PascalCase class name. Instances share this definition, but each has independent reactive state.',
        ).class('help'),
        action(
          'Save widget',
          () => {
            let id = component?.id
            if (
              this.change((project) => {
                if (component) component.name = name.value.trim()
                else if (intent === 'extract')
                  id = extractComponent(
                    project,
                    this.scope.value,
                    this.selected.value,
                    name.value.trim(),
                  ).component.id
                else id = addComponent(project, name.value.trim()).id
              })
            )
              this.openScope(id)
          },
          'primary',
        ),
        ...(component
          ? [
              action(
                'Delete widget',
                () => {
                  if (this.change((project) => removeComponent(project, component.id)))
                    this.openScope('layout')
                },
                'danger',
              ),
            ]
          : []),
      ]).class('manager-form')
    }
    const routerMode = reactive(doc.routerMode)
    return new Box([
      new Heading('Application settings', 2).class('panel-heading'),
      field('Router mode', routerMode, [
        [
          'Hash · static hosting',
          'hash',
        ],
        [
          'History · server rewrite',
          'history',
        ],
      ]),
      new Paragraph(
        'Preview always uses isolated hash routing. Export uses the selected mode. History mode requires a server fallback to index.html. The export defaults to a root deployment; adjust its HTML base URL for a subdirectory.',
      ).class('help'),
      action(
        'Save settings',
        () =>
          this.change((project) => {
            project.routerMode = routerMode.value
          }),
        'primary',
      ),
    ]).class('manager-form')
  }
  async downloadProject() {
    try {
      const files = {
        ...this.files.value,
      }
      const response = await fetch('../dist/index.js')
      if (!response.ok) throw new Error('Unable to fetch Jetset bundle')
      files['jetset.js'] = new Uint8Array(await response.arrayBuffer())
      download('jetset-project.zip', zipFiles(files))
      this.status.value = 'Project exported.'
    } catch (error) {
      this.status.value = error instanceof Error ? error.message : String(error)
    }
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.source.value)
      this.status.value = 'Code copied.'
    } catch {
      this.status.value = 'Clipboard unavailable. Download the file or select the code.'
    }
  }
  codePanel() {
    return new Box([
      new Box([
        action('Multi-file', () => {
          this.single.value = false
          this.file.value = 'app.js'
        }).attr('aria-pressed', () => String(!this.single.value)),
        action('Single file', () => {
          this.single.value = true
          this.file.value = 'app.js'
        }).attr('aria-pressed', () => String(this.single.value)),
      ]).class('segmented'),
      new Box(() =>
        Object.keys(this.files.value).map((file) =>
          action(file, () => {
            this.file.value = file
          }).attr('aria-pressed', () => String(this.file.value === file)),
        ),
      ).class('file-list'),
      new Box([
        action('Copy', () => void this.copy()),
        action('Download file', () =>
          download(this.file.value.split('/').at(-1), this.source.value),
        ),
        action('Download ZIP', () => void this.downloadProject(), 'primary'),
      ]).class('code-actions'),
      new Box(new Box(this.source).tag('code')).tag('pre').class('source'),
      new Paragraph(
        'The ZIP contains all generated ESM files and the Jetset browser bundle. Unzip and serve over HTTP. No build step.',
      ).class('help'),
    ]).class('code-panel')
  }
  sidebar() {
    return new Box([
      new Box(
        [
          'Properties',
          'Project',
          'Code',
        ].map((tab) =>
          action(tab, () => {
            this.rightTab.value = tab
          }).attr('aria-pressed', () => String(this.rightTab.value === tab)),
        ),
      ).class('segmented sidebar-tabs'),
      // Inspect a stable node object; property bindings update without remounting controls.
      new Box(() => {
        if (this.rightTab.value === 'Code') return this.codePanel()
        if (this.rightTab.value === 'Project') return this.projectPanel()
        const found = locate(this.activeRoot.value, this.selected.value)
        return found ? this.inspector(found.node) : new Paragraph('Select a widget.')
      }).class('right-scroll'),
    ]).class('right-panel')
  }
  designCanvas() {
    return new Box(this.roots.map((root) => new PreviewNode(root, this)))
      .class('design-surface')
      .on('dragover', (event) => {
        if (this.mode.value === 'Design') event.preventDefault()
      })
      .on('drop', (event) => {
        if (this.mode.value !== 'Design') return
        const id = event.target.closest?.('[data-builder-node]')?.getAttribute('data-builder-node')
        this.drop(event, id ?? this.activeRoot.value.id)
      })
      .on('click', (event) => {
        if (this.mode.value !== 'Design') return
        const id = event.target.closest?.('[data-builder-node]')?.getAttribute('data-builder-node')
        if (id) {
          event.preventDefault()
          this.select(id)
        }
      })
  }
  previewCanvas() {
    this.canBack.value = false
    this.canForward.value = false
    this.previewFrame = new Box()
      .tag('iframe')
      .attr('src', './preview/')
      .attr('title', 'Application preview with Jetset router')
      .class('preview-frame')
    return this.previewFrame
  }
  routeControls() {
    if (this.mode.value === 'Preview')
      return new Box([
        action('←', () => this.previewCommand('jetset-preview-back'))
          .attr('aria-label', 'Preview back')
          .disabled(() => !this.canBack.value),
        action('→', () => this.previewCommand('jetset-preview-forward'))
          .attr('aria-label', 'Preview forward')
          .disabled(() => !this.canForward.value),
        new Text(this.previewPath).class('preview-path'),
      ]).class('route-controls')
    const doc = this.state.value
    const route = routeById(doc, this.previewRoute.value) ?? doc.routes[0]
    return new Box([
      new Text('Preview route').class('help'),
      new Box(() =>
        doc.routes.map((r) =>
          action(r.name, () => {
            batch(() => {
              this.previewRoute.value = r.id
              this.previewValues.value = {}
            })
          }).attr('aria-pressed', () => String(this.previewRoute.value === r.id)),
        ),
      ).class('route-choice'),
      ...parameterNames(doc, route.id).map((param) =>
        new Box([
          new Text(param).class('field-label'),
          new Input(param, () =>
            Object.hasOwn(this.previewValues.value, param) ? this.previewValues.value[param] : '1',
          )
            .attr('aria-label', `Preview parameter ${param}`)
            .on('input', (event) => {
              this.previewValues.value = {
                ...this.previewValues.value,
                [param]: event.target.value,
              }
            })
            .class('property-input'),
        ]).class('preview-param'),
      ),
    ]).class('route-controls')
  }
  canvas() {
    return new Box([
      new Box([
        new Box(
          [
            'Design',
            'Preview',
          ].map((mode) =>
            action(mode, () => {
              this.mode.value = mode
            }).attr('aria-pressed', () => String(this.mode.value === mode)),
          ),
        ).class('segmented'),
        new Box(
          [
            'Desktop',
            'Mobile',
          ].map((device) =>
            action(device, () => {
              this.device.value = device
            }).attr('aria-pressed', () => String(this.device.value === device)),
          ),
        ).class('segmented'),
      ]).class('canvas-toolbar'),
      new Box(() => this.routeControls()).class('route-control-bar'),
      new Box([
        new Box([
          new Text('● ● ●').class('window-dots'),
          new Text(() =>
            this.mode.value === 'Preview'
              ? this.previewPath.value
              : this.scope.value === 'layout'
                ? 'App layout'
                : (routeById(this.state.value, this.scope.value)?.name ??
                  componentById(this.state.value, this.scope.value)?.name ??
                  'Design'),
          ).class('canvas-address'),
          new Text(() => (this.device.value === 'Mobile' ? '390px' : 'Fluid')).class('help'),
        ]).class('canvas-window'),
        new Box(() => (this.mode.value === 'Design' ? this.designCanvas() : this.previewCanvas())),
      ]).class([
        'canvas-frame',
        () => (this.device.value === 'Mobile' ? 'mobile-frame' : ''),
      ]),
      new Text(() =>
        this.mode.value === 'Design'
          ? 'Select widgets on the canvas or in Layers. Drag widgets to reorder or nest.'
          : 'Live application in a separate window context. RouterLink and RouterView use Jetset’s actual router.',
      ).class('canvas-hint'),
    ]).class('center-panel')
  }
  render() {
    return new Box([
      new Box([
        new Box([
          new Box('jetset.').tag('a').attr('href', '../').class('brand'),
          new Text('/').class('slash'),
          new Heading('Builder').class('app-title'),
        ]).class('identity'),
        new Box([
          action('Undo', () => this.restore(this.history, this.future)).disabled(
            () => !this.history.value.length,
          ),
          action('Redo', () => this.restore(this.future, this.history)).disabled(
            () => !this.future.value.length,
          ),
          action('Reset', () =>
            this.change(() => {
              this.state.value = starterProject()
            }),
          ),
          action(
            'View code',
            () => {
              this.rightTab.value = 'Code'
            },
            'primary',
          ),
        ]).class('header-actions'),
      ]).class('topbar'),
      new Box([
        this.palette(),
        this.canvas(),
        this.sidebar(),
      ]).class('workspace'),
      new Box([
        new Text(
          () =>
            `${this.count.value} native widgets · ${this.adapter ? 'Local project' : 'In-memory project'}`,
        ),
        new Text(this.status).attr('aria-live', 'polite').class('status'),
        new Box('GitHub').tag('a').attr('href', 'https://github.com/cedricpierre/jetset'),
      ]).class('footer'),
    ]).class('builder')
  }
}

new Application(new Builder()).mount('#app')
