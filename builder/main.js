import {
  Application,
  Box,
  Button,
  batch,
  Heading,
  Input,
  Paragraph,
  reactive,
  Store,
  Text,
  Widget,
} from '../dist/index.js'
import {
  countNodes,
  decodeDocument,
  duplicateNode,
  generateCode,
  htmlSource,
  insertNode,
  locate,
  moveNode,
  removeNode,
  shiftNode,
  starterDocument,
  styleFields,
  types,
} from './model.js'

const glyphs = {
  Box: '▣',
  Heading: 'H',
  Paragraph: '¶',
  Text: 'T',
  Button: '▰',
  Input: '▱',
  Counter: '+',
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
    new Blob(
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
function titleOf(row) {
  return row.type.value === 'Box' ? 'Box' : row.text.value || row.type.value
}

// Preview widgets live independently of the editor controls and keep their identities
// while their reactive style and content bindings update.
class PreviewNode extends Widget {
  constructor(row, editor) {
    super()
    this.row = row
    this.editor = editor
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
          reactive(() => row.children.value).map((child) => new PreviewNode(child, editor)),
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
      .attr('data-builder-node', row.id)
      .attr('draggable', () =>
        String(editor.mode.value === 'Design' && row.id.value !== editor.state.value.root.id),
      )
      .on('dragstart', (event) => {
        if (editor.mode.value !== 'Design' || row.id.value === editor.state.value.root.id) return
        event.stopPropagation()
        event.dataTransfer?.setData('application/x-jetset-node', row.id.value)
      })
      .class(() =>
        editor.mode.value === 'Design' && editor.selected.value === row.id.value
          ? 'builder-selected'
          : '',
      )
  }
}

class Builder extends Widget {
  adapter = storage()
  store = new Store(
    starterDocument(),
    this.adapter
      ? {
          key: 'jetset.builder.v1',
          storage: this.adapter,
          decode: decodeDocument,
        }
      : undefined,
  )
  state = this.store.state
  selected = reactive(this.state.value.root.id)
  mode = reactive('Design')
  device = reactive('Desktop')
  file = reactive('app.js')
  status = reactive('')
  history = reactive([])
  future = reactive([])
  rightTab = reactive('Properties')
  roots = reactive(() => [
    this.state.value.root,
  ])
  source = reactive(() =>
    this.file.value === 'app.js' ? generateCode(this.state.value.root) : htmlSource,
  )
  count = reactive(() => countNodes(this.state.value.root))
  select(id) {
    if (locate(this.state.value.root, id)) {
      this.selected.value = id
      this.rightTab.value = 'Properties'
    }
  }
  change(mutate) {
    const before = JSON.stringify(this.state.value)
    batch(() => {
      mutate(this.state.value)
      if (JSON.stringify(this.state.value) === before) return
      this.history.value.push(before)
      if (this.history.value.length > 100) this.history.value.shift()
      this.future.value = []
      if (!locate(this.state.value.root, this.selected.value))
        this.selected.value = this.state.value.root.id
      this.status.value = ''
    })
  }
  restore(from, to) {
    if (!from.value.length) return
    batch(() => {
      to.value.push(JSON.stringify(this.state.value))
      this.state.value = JSON.parse(from.value.pop())
      if (!locate(this.state.value.root, this.selected.value))
        this.selected.value = this.state.value.root.id
    })
  }
  add(type, target = this.selected.value) {
    this.change((doc) => {
      const id = insertNode(doc, target, type)
      if (id) this.select(id)
    })
  }
  duplicate() {
    this.change((doc) => {
      const id = duplicateNode(doc, this.selected.value)
      if (id) this.select(id)
    })
  }
  remove() {
    this.change((doc) => {
      const id = removeNode(doc, this.selected.value)
      if (id) this.select(id)
    })
  }
  onUnmount() {
    this.store.dispose()
  }
  drop(event, target) {
    event.preventDefault()
    event.stopPropagation()
    const type = event.dataTransfer?.getData('application/x-jetset-widget')
    const id = event.dataTransfer?.getData('application/x-jetset-node')
    if (types.includes(type)) this.add(type, target)
    else if (id)
      this.change((doc) => {
        if (moveNode(doc, id, target)) this.select(id)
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
        new Text(() => titleOf(row)).class('tree-name'),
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
  palette() {
    return new Box([
      new Heading('Widgets', 2).class('panel-heading'),
      new Text('Click to insert or drag onto the canvas.').class('help'),
      new Box(
        types.map((type) =>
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
    const canMove = () => Boolean(locate(this.state.value.root, this.selected.value)?.parent)
    return new Box([
      new Box([
        new Text(glyphs[node.type]).class('selected-glyph'),
        new Box([
          new Heading(node.type, 2).class('panel-heading'),
          new Text(node.id).class('help'),
        ]),
      ]).class('selection'),
      new Box([
        action('↑', () => this.change((doc) => shiftNode(doc, node.id, -1)))
          .attr('aria-label', 'Move up')
          .disabled(() => !canMove()),
        action('↓', () => this.change((doc) => shiftNode(doc, node.id, 1)))
          .attr('aria-label', 'Move down')
          .disabled(() => !canMove()),
        action('Duplicate', () => this.duplicate()).disabled(() => !canMove()),
        action('Delete', () => this.remove(), 'danger').disabled(() => !canMove()),
      ]).class('selection-actions'),
      ...(node.type === 'Box'
        ? []
        : [
            new Box([
              new Box(node.type === 'Input' ? 'Placeholder' : 'Text')
                .tag('label')
                .attr('for', 'node-text')
                .class('field-label'),
              new Input('nodeText', () => node.text)
                .id('node-text')
                .on('input', (event) =>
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
        ...[
          'app.js',
          'index.html',
        ].map((file) =>
          action(file, () => {
            this.file.value = file
          }).attr('aria-pressed', () => String(this.file.value === file)),
        ),
      ]).class('segmented'),
      new Box([
        action('Copy', () => void this.copy()),
        action('Download', () => download(this.file.value, this.source.value)),
      ]).class('code-actions'),
      new Box(new Box(this.source).tag('code')).tag('pre').class('source'),
      new Paragraph(
        'Save both files in a folder served over HTTP, with the Jetset browser bundle at ../dist/index.js. No build step.',
      ).class('help'),
      new Box('Download Jetset bundle')
        .tag('a')
        .attr('href', '../dist/index.js')
        .attr('download', 'index.js')
        .class('download-link'),
    ]).class('code-panel')
  }
  sidebar() {
    return new Box([
      new Box(
        [
          'Properties',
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
        const found = locate(this.state.value.root, this.selected.value)
        return found ? this.inspector(found.node) : new Paragraph('Select a widget.')
      }).class('right-scroll'),
    ]).class('right-panel')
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
      new Box([
        new Box([
          new Text('● ● ●').class('window-dots'),
          new Text('fieldnote / live canvas').class('canvas-address'),
          new Text(() => (this.device.value === 'Mobile' ? '390px' : 'Fluid')).class('help'),
        ]).class('canvas-window'),
        new Box(this.roots.map((root) => new PreviewNode(root, this)))
          .class('design-surface')
          .on('dragover', (event) => {
            if (this.mode.value === 'Design') event.preventDefault()
          })
          .on('drop', (event) => {
            if (this.mode.value !== 'Design') return
            const id = event.target
              .closest?.('[data-builder-node]')
              ?.getAttribute('data-builder-node')
            this.drop(event, id ?? this.state.value.root.id)
          })
          .on('click', (event) => {
            if (this.mode.value !== 'Design') return
            const id = event.target
              .closest?.('[data-builder-node]')
              ?.getAttribute('data-builder-node')
            if (id) {
              event.preventDefault()
              this.select(id)
            }
          }),
      ]).class([
        'canvas-frame',
        () => (this.device.value === 'Mobile' ? 'mobile-frame' : ''),
      ]),
      new Text(() =>
        this.mode.value === 'Design'
          ? 'Select widgets on the canvas or in Layers. Drag widgets to reorder or nest.'
          : 'Interact with your design. The Counter widget runs real reactive JavaScript.',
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
              this.state.value = starterDocument()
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
