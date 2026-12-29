import { htmlSource } from './model.js'
import { componentById, routeById, routeTree, validateProject } from './project.js'

const json = JSON.stringify
const pageClass = (route) =>
  `${route.name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('')}Page_${route.id}`
const importLine = (items, source) =>
  `import { ${[
    ...items,
  ]
    .sort()
    .join(', ')} } from ${json(source)}\n`

/** Each generated class creates its own local reactive values on mount. */
function emitClass(doc, name, root) {
  const imports = new Set([
    'Widget',
  ])
  const references = new Set()
  const bindings = []
  let needsRouter = false
  function emit(node, depth) {
    const indent = '  '.repeat(depth)
    const type = node.type === 'Counter' ? 'Button' : node.type
    let className = type
    let args = json(node.text)
    let action = ''
    switch (node.type) {
      case 'Box':
        args = node.children.length
          ? `[\n${node.children.map((child) => '  '.repeat(depth + 1) + emit(child, depth + 1)).join(',\n')}\n${indent}]`
          : '[]'
        break
      case 'Input':
        imports.add('reactive')
        bindings.push(`const value_${node.id} = reactive('')`)
        args = `${json(node.id)}, value_${node.id}`
        action = `.placeholder(${json(node.text)}).attr('aria-label', ${json(node.text || 'Input')})`
        break
      case 'Counter':
        imports.add('reactive')
        bindings.push(`const count_${node.id} = reactive(0)`)
        args = `() => ${json(`${node.text} · `)} + count_${node.id}.value`
        action = `.on('click', () => count_${node.id}.value++)`
        break
      case 'RouterLink':
        action = `.to(${json(routeById(doc, node.routeId).name)}, { params: ${json(node.params)} })`
        break
      case 'RouterView':
        args = ''
        break
      case 'RouteParam':
        className = 'Text'
        needsRouter = true
        args = `() => Object.hasOwn(router.current.value.params, ${json(node.text)}) ? router.current.value.params[${json(node.text)}] : ''`
        break
      case 'WidgetInstance':
        className = componentById(doc, node.componentId).name
        references.add(className)
        args = ''
        break
    }
    if (node.type !== 'WidgetInstance') imports.add(className)
    const styles = Object.entries(node.style).filter(([, value]) => value !== '')
    const css = styles.length
      ? `.style({\n${styles.map(([key, value]) => `  ${indent}${json(key)}: ${json(value)},`).join('\n')}\n${indent}})`
      : ''
    return `new ${className}(${args})${action}${css}`
  }
  const body = emit(root, 2)
  const code = `export class ${name} extends Widget {\n  render() {\n${bindings.map((b) => `    ${b}\n`).join('')}    return ${body}\n  }\n}\n`
  return {
    imports,
    references,
    needsRouter,
    code,
  }
}
function sourceClasses(doc) {
  return [
    ...doc.components.map((component) => ({
      name: component.name,
      path: `widgets/${component.name}.js`,
      root: component.root,
    })),
    ...doc.routes.map((route) => ({
      name: pageClass(route),
      path: `pages/${pageClass(route)}.js`,
      root: route.root,
    })),
    {
      name: 'AppLayout',
      path: 'widgets/AppLayout.js',
      root: doc.root,
    },
  ].map((item) => ({
    ...item,
    ...emitClass(doc, item.name, item.root),
  }))
}
function emitRoutes(doc) {
  const tree = routeTree(doc, pageClass)
  function emit(route, depth) {
    const indent = '  '.repeat(depth)
    const children = route.children.length
      ? `,\n${indent}  children: [\n${route.children.map((child) => '  '.repeat(depth + 2) + emit(child, depth + 2)).join(',\n')}\n${indent}  ]`
      : ''
    return `{\n${indent}  name: ${json(route.name)},\n${indent}  path: ${json(route.path)},\n${indent}  component: ${route.component}${children}\n${indent}}`
  }
  return `[\n${tree.map((route) => `  ${emit(route, 1)}`).join(',\n')}\n]`
}
function routerCode(doc) {
  return `const router = new Router(${emitRoutes(doc)}, {\n  mode: ${json(doc.routerMode)},\n  basePath: new URL('.', import.meta.url).pathname,\n})\n`
}
export function generateProjectFiles(doc, { single = false } = {}) {
  validateProject(doc)
  const classes = sourceClasses(doc)
  const files = {
    'index.html':
      doc.routerMode === 'history'
        ? htmlSource.replace('<head>', '<head>\n    <base href="/">')
        : htmlSource,
  }
  if (single) {
    const imports = new Set([
      'Application',
      'Router',
    ])
    for (const item of classes) for (const symbol of item.imports) imports.add(symbol)
    files['app.js'] =
      importLine(imports, './jetset.js') +
      '\n' +
      classes.map((item) => item.code.replace(/^export /, '')).join('\n') +
      '\n' +
      routerCode(doc) +
      "\nnew Application(new AppLayout()).mount('#app')\n"
    return files
  }
  files['app.js'] =
    "import { Application } from './jetset.js'\nimport { AppLayout } from './widgets/AppLayout.js'\nimport './router.js'\n\nnew Application(new AppLayout()).mount('#app')\n"
  files['router.js'] = `${
    importLine(
      [
        'Router',
      ],
      './jetset.js',
    ) +
    doc.routes
      .map((route) =>
        importLine(
          [
            pageClass(route),
          ],
          `./pages/${pageClass(route)}.js`,
        ),
      )
      .join('')
  }\nexport ${routerCode(doc)}`
  for (const item of classes) {
    let source = importLine(item.imports, '../jetset.js')
    for (const reference of item.references)
      source += importLine(
        [
          reference,
        ],
        item.path.startsWith('widgets/') ? `./${reference}.js` : `../widgets/${reference}.js`,
      )
    if (item.needsRouter)
      source += importLine(
        [
          'router',
        ],
        '../router.js',
      )
    files[item.path] = `${source}\n${item.code}`
  }
  return files
}

/** Dependency-free ZIP with stored entries; filenames are validated project paths. */
export function zipFiles(files) {
  const encoder = new TextEncoder()
  const parts = []
  const directory = []
  let offset = 0
  let centralSize = 0
  function crc32(bytes) {
    let crc = 0xffffffff
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
    }
    return (crc ^ 0xffffffff) >>> 0
  }
  function header(length, values) {
    const bytes = new Uint8Array(length)
    const view = new DataView(bytes.buffer)
    for (const [at, size, value] of values) {
      if (size === 2) view.setUint16(at, value, true)
      else view.setUint32(at, value, true)
    }
    return bytes
  }
  for (const [name, content] of Object.entries(files)) {
    const filename = encoder.encode(name)
    const data = typeof content === 'string' ? encoder.encode(content) : content
    const crc = crc32(data)
    const local = header(30, [
      [
        0,
        4,
        0x04034b50,
      ],
      [
        4,
        2,
        20,
      ],
      [
        6,
        2,
        0x800,
      ],
      [
        12,
        2,
        0x21,
      ],
      [
        14,
        4,
        crc,
      ],
      [
        18,
        4,
        data.length,
      ],
      [
        22,
        4,
        data.length,
      ],
      [
        26,
        2,
        filename.length,
      ],
    ])
    const central = header(46, [
      [
        0,
        4,
        0x02014b50,
      ],
      [
        4,
        2,
        20,
      ],
      [
        6,
        2,
        20,
      ],
      [
        8,
        2,
        0x800,
      ],
      [
        14,
        2,
        0x21,
      ],
      [
        16,
        4,
        crc,
      ],
      [
        20,
        4,
        data.length,
      ],
      [
        24,
        4,
        data.length,
      ],
      [
        28,
        2,
        filename.length,
      ],
      [
        42,
        4,
        offset,
      ],
    ])
    parts.push(local, filename, data)
    directory.push(central, filename)
    offset += local.length + filename.length + data.length
    centralSize += central.length + filename.length
  }
  const count = Object.keys(files).length
  const end = header(22, [
    [
      0,
      4,
      0x06054b50,
    ],
    [
      8,
      2,
      count,
    ],
    [
      10,
      2,
      count,
    ],
    [
      12,
      4,
      centralSize,
    ],
    [
      16,
      4,
      offset,
    ],
  ])
  return new Blob(
    [
      ...parts,
      ...directory,
      end,
    ],
    {
      type: 'application/zip',
    },
  )
}
