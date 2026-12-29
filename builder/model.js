/** Serializable design document. It never contains executable user code or DOM objects. */
export const types = [
  'Box',
  'Heading',
  'Paragraph',
  'Text',
  'Button',
  'Input',
  'Counter',
  'RouterLink',
  'RouterView',
  'RouteParam',
  'WidgetInstance',
]
export const styleFields = [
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
  'backgroundColor',
  'color',
  'fontSize',
  'fontWeight',
  'fontFamily',
  'lineHeight',
  'letterSpacing',
  'textAlign',
  'border',
  'borderRadius',
  'boxShadow',
  'boxSizing',
]

const baseStyles = {
  Box: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    boxSizing: 'border-box',
  },
  Heading: {
    margin: '0',
    fontSize: '28px',
    fontWeight: '700',
    lineHeight: '1.15',
  },
  Paragraph: {
    margin: '0',
    fontSize: '15px',
    lineHeight: '1.6',
  },
  Text: {
    fontSize: '13px',
  },
  Button: {
    padding: '12px 18px',
    backgroundColor: 'rebeccapurple',
    color: '#ffffff',
    border: '0',
    borderRadius: '8px',
    fontFamily: 'inherit',
    fontWeight: '600',
  },
  Input: {
    padding: '12px',
    backgroundColor: '#ffffff',
    color: '#202622',
    border: '1px solid #d5dad4',
    borderRadius: '8px',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  Counter: {
    padding: '12px 18px',
    backgroundColor: 'rebeccapurple',
    color: '#ffffff',
    border: '0',
    borderRadius: '8px',
    fontFamily: 'inherit',
    fontWeight: '600',
  },
}
const defaultText = {
  Box: '',
  Heading: 'A new heading',
  Paragraph: 'Write something useful.',
  Text: 'New text',
  Button: 'Explore',
  Input: 'Email address',
  Counter: 'Count',
  RouterLink: 'Navigate',
  RouterView: '',
  RouteParam: 'id',
  WidgetInstance: '',
}
export function createNode(doc, type, text = defaultText[type], style = {}, children = []) {
  if (!types.includes(type)) throw new Error('Unknown widget')
  return {
    id: `n${doc.nextId++}`,
    type,
    text,
    style: {
      ...baseStyles[type],
      ...style,
    },
    children: type === 'Box' ? children : [],
  }
}
export function starterDocument() {
  const doc = {
    nextId: 1,
    root: null,
  }
  const n = (type, text, style, children) => createNode(doc, type, text, style, children)
  const card = (number, description) =>
    n(
      'Box',
      '',
      {
        flex: '1',
        padding: '16px',
        gap: '4px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e3e7dd',
      },
      [
        n('Heading', number, {
          fontSize: '26px',
          color: '#24372a',
        }),
        n('Text', description, {
          color: '#637263',
        }),
      ],
    )
  doc.root = n(
    'Box',
    '',
    {
      padding: '28px',
      gap: '24px',
      backgroundColor: '#f6f7f0',
      color: '#233323',
      fontFamily: 'system-ui, sans-serif',
      minHeight: '520px',
      width: '100%',
    },
    [
      n(
        'Box',
        '',
        {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0',
          flexWrap: 'wrap',
        },
        [
          n('Text', 'FIELDNOTE.', {
            fontWeight: '800',
            letterSpacing: '0.12em',
            color: '#35503b',
          }),
          n('Text', 'EARLY ACCESS', {
            color: '#607660',
            letterSpacing: '0.08em',
            fontSize: '10px',
          }),
        ],
      ),
      n(
        'Box',
        '',
        {
          padding: '24px',
          gap: '16px',
          backgroundColor: '#e3ead7',
          borderRadius: '16px',
        },
        [
          n('Text', 'A LITTLE MORE INTENTIONAL', {
            color: '#496249',
            fontWeight: '700',
            letterSpacing: '0.09em',
            fontSize: '10px',
          }),
          n('Heading', 'Make space for what matters.', {
            fontSize: '38px',
            fontWeight: '750',
            letterSpacing: '-0.045em',
            maxWidth: '440px',
          }),
          n(
            'Paragraph',
            'A calmer way to collect ideas, plan your week and make progress on the things you care about.',
            {
              color: '#50634f',
              maxWidth: '440px',
            },
          ),
          n(
            'Box',
            '',
            {
              flexDirection: 'row',
              flexWrap: 'wrap',
              padding: '0',
              gap: '8px',
              alignItems: 'center',
            },
            [
              n('Counter', 'Join the waitlist', {
                backgroundColor: 'rebeccapurple',
                color: '#ffffff',
              }),
              n('Text', 'No noise. Just focus.', {
                color: '#536c53',
                fontSize: '12px',
              }),
            ],
          ),
        ],
      ),
      n(
        'Box',
        '',
        {
          flexDirection: 'row',
          flexWrap: 'wrap',
          padding: '0',
          gap: '10px',
        },
        [
          card('01', 'Capture ideas'),
          card('02', 'Find your focus'),
          card('03', 'Review progress'),
        ],
      ),
      n(
        'Box',
        '',
        {
          flexDirection: 'row',
          flexWrap: 'wrap',
          padding: '0',
          alignItems: 'center',
        },
        [
          n('Input', 'Your email address', {
            flex: '1',
            width: '100%',
          }),
          n('Button', 'Get updates'),
        ],
      ),
    ],
  )
  return doc
}
export function locate(root, id, parent = null, index = -1) {
  if (root.id === id)
    return {
      node: root,
      parent,
      index,
    }
  for (let i = 0; i < root.children.length; i++) {
    const found = locate(root.children[i], id, root, i)
    if (found) return found
  }
  return undefined
}
export function insertNode(doc, targetId, type) {
  const target = locate(doc.root, targetId)
  if (!target) return undefined
  const node = createNode(doc, type)
  if (target.node.type === 'Box') target.node.children.push(node)
  else target.parent.children.splice(target.index + 1, 0, node)
  return node.id
}
export function removeNode(doc, id) {
  const found = locate(doc.root, id)
  if (!found?.parent) return undefined
  found.parent.children.splice(found.index, 1)
  return found.parent.id
}
export function moveNode(doc, id, targetId) {
  const source = locate(doc.root, id)
  const target = locate(doc.root, targetId)
  if (!source?.parent || !target || locate(source.node, targetId)) return false
  const destination = target.node.type === 'Box' ? target.node : target.parent
  if (!destination) return false
  source.parent.children.splice(source.index, 1)
  const position =
    target.node.type === 'Box'
      ? destination.children.length
      : destination.children.findIndex((child) => child.id === targetId) + 1
  destination.children.splice(position, 0, source.node)
  return true
}
export function shiftNode(doc, id, direction) {
  const found = locate(doc.root, id)
  if (!found?.parent) return false
  const next = found.index + direction
  if (next < 0 || next >= found.parent.children.length) return false
  found.parent.children.splice(found.index, 1)
  found.parent.children.splice(next, 0, found.node)
  return true
}
export function duplicateNode(doc, id) {
  const found = locate(doc.root, id)
  if (!found?.parent) return undefined
  function clone(node) {
    const copy = createNode(doc, node.type, node.text, node.style, node.children.map(clone))
    if (node.type === 'RouterLink') {
      copy.routeId = node.routeId
      copy.params = {
        ...node.params,
      }
    }
    if (node.type === 'WidgetInstance') copy.componentId = node.componentId
    return copy
  }
  const copy = clone(found.node)
  found.parent.children.splice(found.index + 1, 0, copy)
  return copy.id
}
export function countNodes(node) {
  return 1 + node.children.reduce((sum, child) => sum + countNodes(child), 0)
}
export function decodeDocument(doc) {
  const ids = new Set()
  function valid(node, depth) {
    if (
      !node ||
      depth > 50 ||
      !/^n[1-9]\d*$/.test(node.id) ||
      ids.has(node.id) ||
      !types.includes(node.type) ||
      typeof node.text !== 'string' ||
      !node.style ||
      !Array.isArray(node.children) ||
      (node.type !== 'Box' && node.children.length)
    )
      return false
    ids.add(node.id)
    return (
      Number(node.id.slice(1)) < doc.nextId &&
      Object.entries(node.style).every(
        ([key, value]) => styleFields.includes(key) && typeof value === 'string',
      ) &&
      node.children.every((child) => valid(child, depth + 1))
    )
  }
  if (
    !doc ||
    !Number.isSafeInteger(doc.nextId) ||
    doc.root?.type !== 'Box' ||
    !valid(doc.root, 0)
  ) {
    throw new Error('Invalid Builder document')
  }
  return doc
}

export const htmlSource = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My Jetset app</title>
  </head>
  <body style="margin:0">
    <main id="app"></main>
    <script type="module" src="./app.js"></script>
  </body>
</html>
`
/** Generate readable, standalone JS using only the public Jetset API. */
export function generateCode(root) {
  const widgets = new Set([
    'Application',
  ])
  const bindings = []
  function emit(node, depth) {
    const indent = '  '.repeat(depth)
    const type = node.type === 'Counter' ? 'Button' : node.type
    widgets.add(type)
    let args = JSON.stringify(node.text)
    let action = ''
    if (node.type === 'Box') {
      args = node.children.length
        ? `[\n${node.children.map((child) => '  '.repeat(depth + 1) + emit(child, depth + 1)).join(',\n')}\n${indent}]`
        : '[]'
    } else if (node.type === 'Input') {
      widgets.add('reactive')
      const variable = `value_${node.id}`
      bindings.push(`const ${variable} = reactive('')`)
      args = `${JSON.stringify(node.id)}, ${variable}`
      action = `.placeholder(${JSON.stringify(node.text)}).attr('aria-label', ${JSON.stringify(node.text || 'Input')})`
    } else if (node.type === 'Counter') {
      widgets.add('reactive')
      const variable = `count_${node.id}`
      bindings.push(`const ${variable} = reactive(0)`)
      args = `() => ${JSON.stringify(`${node.text} · `)} + ${variable}.value`
      action = `.on('click', () => ${variable}.value++)`
    }
    const styles = Object.entries(node.style).filter(([, value]) => value !== '')
    const css = styles.length
      ? `.style({\n${styles.map(([key, value]) => `  ${indent}${JSON.stringify(key)}: ${JSON.stringify(value)},`).join('\n')}\n${indent}})`
      : ''
    return `new ${type}(${args})${action}${css}`
  }
  const body = emit(root, 1)
  return `import { ${[
    ...widgets,
  ]
    .sort()
    .join(
      ', ',
    )} } from '../dist/index.js'\n\n${bindings.length ? `${bindings.join('\n')}\n\n` : ''}new Application(\n  ${body}\n).mount('#app')\n`
}
