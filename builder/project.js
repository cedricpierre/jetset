import {
  createNode,
  decodeDocument,
  insertNode,
  locate,
  starterDocument,
  styleFields,
  types,
} from './model.js'

const identifier = /^[A-Z][A-Za-z0-9]*$/
const routeName = /^[A-Za-z][\w-]*$/
const reserved = new Set([
  'Application',
  'AppLayout',
  'Widget',
  'Box',
  'Button',
  'Heading',
  'Text',
  'Input',
  'Paragraph',
  'Router',
  'RouterLink',
  'RouterView',
  'Store',
  'Array',
  'Object',
  'String',
  'Number',
  'Boolean',
  'Error',
  'Promise',
  'Date',
  'Map',
  'Set',
  'URL',
])
const nodeId = /^n[1-9]\d*$/
const routeId = /^r[1-9]\d*$/
const componentId = /^c[1-9]\d*$/
const makeId = (doc, prefix) => `${prefix}${doc.nextId++}`
const fail = (message) => {
  throw new Error(message)
}

export function routeById(doc, id) {
  return doc.routes.find((route) => route.id === id)
}
export function componentById(doc, id) {
  return doc.components.find((component) => component.id === id)
}
export function rootFor(doc, scope) {
  return scope === 'layout' ? doc.root : (routeById(doc, scope) ?? componentById(doc, scope))?.root
}
export function scoped(doc, scope) {
  return {
    root: rootFor(doc, scope),
    get nextId() {
      return doc.nextId
    },
    set nextId(value) {
      doc.nextId = value
    },
  }
}
export function roots(doc) {
  return [
    doc.root,
    ...doc.routes.map((r) => r.root),
    ...doc.components.map((c) => c.root),
  ]
}
export function visit(node, callback) {
  callback(node)
  for (const child of node.children) visit(child, callback)
}
export function routeChain(doc, id) {
  const chain = []
  const seen = new Set()
  let route = routeById(doc, id)
  while (route) {
    if (seen.has(route.id)) fail('Route nesting cannot contain a cycle.')
    seen.add(route.id)
    chain.unshift(route)
    if (!route.parentId) break
    route = routeById(doc, route.parentId)
    if (!route) fail('Unknown parent route.')
  }
  return chain
}
export function fullPath(doc, id) {
  const path = routeChain(doc, id)
    .map((r) => r.path.replace(/^\//, ''))
    .filter(Boolean)
    .join('/')
  return `/${path}`
}
export function parameterNames(doc, id) {
  return fullPath(doc, id)
    .split('/')
    .filter((p) => p.startsWith(':'))
    .map((p) => p.slice(1))
}
export function parametersFor(doc, id, existing = {}) {
  return Object.fromEntries(
    parameterNames(doc, id).map((key) => [
      key,
      Object.hasOwn(existing, key) && validateParameter(existing[key]) ? existing[key] : '1',
    ]),
  )
}
export function validateParameter(value) {
  return typeof value === 'string' && value.trim() !== '' && value !== '.' && value !== '..'
}
function pathSegments(path, child) {
  if (typeof path !== 'string' || (child ? path.startsWith('/') : !path.startsWith('/')))
    fail(
      child ? 'Child paths must be relative (for example :id).' : 'Root paths must start with /.',
    )
  if (path === '' || path === '/') return []
  if (/[?#\\\s%]/.test(path) || path.endsWith('/'))
    fail('Use a clean path without query, fragment, spaces or trailing slash.')
  const segments = path.replace(/^\//, '').split('/')
  for (const part of segments) {
    if (
      !part ||
      part === '.' ||
      part === '..' ||
      (part.startsWith(':') ? !/^:[A-Za-z_]\w*$/.test(part) : !/^[A-Za-z0-9_.~-]+$/.test(part))
    )
      fail(`Invalid path segment: ${part}`)
  }
  return segments
}
function validateRoutes(doc) {
  const names = new Set()
  const patterns = new Map()
  if (!doc.routes.length || !doc.routes.some((r) => !r.parentId && r.path === '/'))
    fail('The application must have a root / route.')
  for (const route of doc.routes) {
    if (typeof route.name !== 'string' || !routeName.test(route.name) || names.has(route.name))
      fail('Route names must be unique (letters, digits, hyphens and underscores).')
    names.add(route.name)
    if (route.parentId !== null && !routeById(doc, route.parentId)) fail('Unknown parent route.')
    pathSegments(route.path, Boolean(route.parentId))
    const chain = routeChain(doc, route.id)
    const segments = chain.flatMap((r) => pathSegments(r.path, Boolean(r.parentId)))
    const params = segments.filter((s) => s.startsWith(':'))
    if (new Set(params).size !== params.length) fail('Duplicate route parameter.')
    const pattern = segments.map((s) => (s.startsWith(':') ? ':' : s)).join('/')
    const peers = patterns.get(pattern) ?? []
    // An index child may share its parent's URL, but disjoint routes may not be ambiguous.
    if (
      peers.some(
        (peer) =>
          !chain.some((r) => r.id === peer.id) &&
          !routeChain(doc, peer.id).some((r) => r.id === route.id),
      )
    )
      fail('Another route already matches this path.')
    peers.push(route)
    patterns.set(pattern, peers)
  }
}
function validateTree(doc, node, ids, depth = 0) {
  if (
    !node ||
    depth > 64 ||
    !nodeId.test(node.id) ||
    ids.has(node.id) ||
    Number(node.id.slice(1)) >= doc.nextId ||
    !types.includes(node.type)
  )
    fail('Invalid or duplicate widget ID.')
  ids.add(node.id)
  if (
    typeof node.text !== 'string' ||
    !node.style ||
    Array.isArray(node.style) ||
    typeof node.style !== 'object' ||
    !Object.entries(node.style).every(
      ([key, value]) => styleFields.includes(key) && typeof value === 'string',
    ) ||
    !Array.isArray(node.children) ||
    (node.type !== 'Box' && node.children.length)
  )
    fail('Invalid widget properties.')
  if (node.type === 'RouterLink') {
    if (!routeById(doc, node.routeId)) fail('A RouterLink references a missing route.')
    if (
      !node.params ||
      Object.keys(node.params).some((key) => !parameterNames(doc, node.routeId).includes(key)) ||
      parameterNames(doc, node.routeId).some((key) => !validateParameter(node.params[key]))
    )
      fail('RouterLink parameters must be filled in.')
  }
  if (node.type === 'WidgetInstance' && !componentById(doc, node.componentId))
    fail('A widget instance references a missing definition.')
  if (node.type === 'RouteParam' && !/^[A-Za-z_]\w*$/.test(node.text))
    fail('Route parameter name must be an identifier.')
  for (const child of node.children) validateTree(doc, child, ids, depth + 1)
}
export function validateProject(doc) {
  if (
    doc?.version !== 2 ||
    !Number.isSafeInteger(doc.nextId) ||
    !Array.isArray(doc.routes) ||
    !Array.isArray(doc.components) ||
    ![
      'hash',
      'history',
    ].includes(doc.routerMode)
  )
    fail('Invalid Builder project.')
  const ids = new Set()
  for (const [items, pattern] of [
    [
      doc.routes,
      routeId,
    ],
    [
      doc.components,
      componentId,
    ],
  ]) {
    for (const item of items) {
      if (
        !item ||
        !pattern.test(item.id) ||
        ids.has(item.id) ||
        Number(item.id.slice(1)) >= doc.nextId
      )
        fail('Invalid or duplicate project ID.')
      ids.add(item.id)
    }
  }
  validateRoutes(doc)
  const names = new Set()
  for (const component of doc.components) {
    if (
      typeof component.name !== 'string' ||
      !identifier.test(component.name) ||
      reserved.has(component.name) ||
      names.has(component.name)
    )
      fail('Reusable widget names must be unique PascalCase class names.')
    names.add(component.name)
  }
  if (doc.root?.type !== 'Box' || doc.routes.some((route) => route.root?.type !== 'Box'))
    fail('Layouts and pages require a Box root.')
  for (const root of roots(doc)) validateTree(doc, root, ids)
  for (const root of [
    doc.root,
    ...doc.routes.map((r) => r.root),
  ]) {
    let count = 0
    visit(root, (node) => {
      if (node.type === 'RouterView') count++
    })
    if (count > 1) fail('A layout or page may contain only one RouterView.')
    const required =
      root === doc.root ||
      doc.routes.some(
        (route) => route.root === root && doc.routes.some((child) => child.parentId === route.id),
      )
    if (required && count === 0) fail('The app layout and parent pages require a RouterView.')
  }
  const done = new Set()
  const active = new Set()
  function checkComponent(id) {
    if (active.has(id))
      fail('Reusable widgets must not reference themselves, directly or indirectly.')
    if (done.has(id)) return
    active.add(id)
    visit(componentById(doc, id).root, (node) => {
      if (node.type === 'RouterView')
        fail('RouterView belongs in a layout or page, not a reusable widget.')
      if (node.type === 'WidgetInstance') checkComponent(node.componentId)
    })
    active.delete(id)
    done.add(id)
  }
  for (const component of doc.components) checkComponent(component.id)
  return doc
}
function wrapLegacy(old) {
  const doc = {
    version: 2,
    nextId: old.nextId,
    routerMode: 'hash',
    root: null,
    routes: [],
    components: [],
  }
  doc.routes.push({
    id: makeId(doc, 'r'),
    name: 'home',
    path: '/',
    parentId: null,
    root: old.root,
  })
  doc.root = createNode(
    doc,
    'Box',
    '',
    {
      padding: '0',
      gap: '0',
      width: '100%',
    },
    [
      createNode(doc, 'RouterView'),
    ],
  )
  return doc
}
export function decodeProject(doc) {
  return validateProject(doc?.version === 2 ? doc : wrapLegacy(decodeDocument(doc)))
}
export function starterProject() {
  const doc = wrapLegacy(starterDocument())
  const home = doc.routes[0]
  // The shared header replaces the old page-local header in the fresh starter only.
  home.root.children.shift()
  const palette = {
    '#f6f7f0': '#ffffff',
    '#e3ead7': '#e9dcf9',
    '#233323': '#30233c',
    '#496249': '#6b4195',
    '#50634f': '#5d4b70',
    '#536c53': '#6e5a80',
    '#24372a': '#30233c',
    '#637263': '#6e5a80',
    '#e3e7dd': '#e6dced',
  }
  visit(home.root, (node) => {
    for (const [key, value] of Object.entries(node.style)) {
      if (Object.hasOwn(palette, value)) node.style[key] = palette[value]
    }
  })
  Object.assign(home.root.style, {
    padding: '20px',
    minHeight: '0',
    borderRadius: '12px',
  })
  const projects = addRoute(doc, {
    name: 'projects',
    path: '/projects',
    parentId: null,
  })
  const detail = addRoute(doc, {
    name: 'project-detail',
    path: ':id',
    parentId: projects.id,
  })
  const layoutStyle = {
    padding: '20px',
    gap: '16px',
    backgroundColor: '#f5f0fa',
    color: '#30233c',
    fontFamily: 'system-ui, sans-serif',
    width: '100%',
    minHeight: '520px',
  }
  const header = addComponent(doc, 'AppHeader')
  header.root.style = {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    padding: '16px',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
  }
  const n = (type, text, style, children) => createNode(doc, type, text, style, children)
  const link = (text, route) => ({
    ...n('RouterLink', text, {
      color: 'rebeccapurple',
      fontWeight: '700',
      fontSize: '13px',
    }),
    routeId: route.id,
    params: parametersFor(doc, route.id),
  })
  header.root.children.push(
    n('Text', 'FIELDNOTE.', {
      fontWeight: '800',
      letterSpacing: '0.1em',
      color: 'rebeccapurple',
    }),
    n(
      'Box',
      '',
      {
        flexDirection: 'row',
        alignItems: 'center',
        padding: '0',
        gap: '12px',
      },
      [
        link('Home', home),
        link('Projects', projects),
      ],
    ),
  )
  doc.root.style = layoutStyle
  doc.root.children.unshift({
    ...n('WidgetInstance'),
    componentId: header.id,
  })
  projects.root.style = {
    ...layoutStyle,
    minHeight: '0',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    gap: '16px',
  }
  projects.root.children = [
    n('Heading', 'Projects'),
    n('Paragraph', 'Open a project to see a nested route and its parameter.'),
    link('Open project 1', detail),
    n('RouterView'),
  ]
  detail.root.style = {
    ...layoutStyle,
    minHeight: '0',
    borderRadius: '10px',
  }
  detail.root.children = [
    n('Heading', 'Project details'),
    n('Text', 'Project ID:'),
    n('RouteParam', 'id', {
      color: 'rebeccapurple',
      fontWeight: '700',
      fontSize: '24px',
    }),
    link('Back to projects', projects),
  ]
  return validateProject(doc)
}
export function addRoute(doc, { name, path, parentId = null }) {
  const route = {
    id: makeId(doc, 'r'),
    name,
    path,
    parentId,
    root: createNode(doc, 'Box', '', {}, [
      createNode(doc, 'Heading', name),
    ]),
  }
  doc.routes.push(route)
  ensureOutlet(doc, parentId)
  return route
}
function ensureOutlet(doc, parentId) {
  if (!parentId) return
  const parent = routeById(doc, parentId)
  if (!parent) fail('Unknown parent route.')
  let found = false
  visit(parent.root, (node) => {
    if (node.type === 'RouterView') found = true
  })
  if (!found) parent.root.children.push(createNode(doc, 'RouterView'))
}
export function updateRoute(doc, id, values) {
  const route = routeById(doc, id)
  if (!route) fail('Route not found.')
  Object.assign(route, values)
  validateRoutes(doc)
  ensureOutlet(doc, route.parentId)
  for (const root of roots(doc))
    visit(root, (node) => {
      if (node.type === 'RouterLink') node.params = parametersFor(doc, node.routeId, node.params)
    })
}
export function removeRoute(doc, id) {
  if (doc.routes.some((r) => r.parentId === id)) fail('Remove or reparent child routes first.')
  for (const root of roots(doc))
    visit(root, (node) => {
      if (node.type === 'RouterLink' && node.routeId === id)
        fail('Remove RouterLinks to this route first.')
    })
  const index = doc.routes.findIndex((r) => r.id === id)
  if (index < 0) fail('Route not found.')
  doc.routes.splice(index, 1)
}
export function addComponent(doc, name) {
  const component = {
    id: makeId(doc, 'c'),
    name,
    root: createNode(doc, 'Box', '', {}, [
      createNode(doc, 'Text', name),
    ]),
  }
  doc.components.push(component)
  return component
}
export function removeComponent(doc, id) {
  for (const root of roots(doc))
    visit(root, (node) => {
      if (node.type === 'WidgetInstance' && node.componentId === id)
        fail('Remove widget instances before deleting their definition.')
    })
  const index = doc.components.findIndex((c) => c.id === id)
  if (index < 0) fail('Widget not found.')
  doc.components.splice(index, 1)
}
export function extractComponent(doc, scope, nodeId, name) {
  const found = locate(rootFor(doc, scope), nodeId)
  if (!found?.parent) fail('Select a non-root widget to extract.')
  const component = {
    id: makeId(doc, 'c'),
    name,
    root: found.node,
  }
  doc.components.push(component)
  const instance = {
    ...createNode(doc, 'WidgetInstance'),
    componentId: component.id,
  }
  found.parent.children.splice(found.index, 1, instance)
  return {
    component,
    instance,
  }
}
export function insertProjectNode(doc, scope, target, type, reference) {
  const component = componentById(doc, scope)
  if (component?.root.id === target && component.root.type !== 'Box') {
    // Leaf definitions can grow into composite widgets without losing the existing node.
    component.root = createNode(doc, 'Box', '', {}, [
      component.root,
    ])
    target = component.root.id
  }
  const local = scoped(doc, scope)
  const id = insertNode(local, target, type)
  if (!id) return undefined
  const node = locate(local.root, id).node
  if (type === 'RouterLink') {
    node.routeId = reference ?? doc.routes[0].id
    node.params = parametersFor(doc, node.routeId)
  }
  if (type === 'WidgetInstance') node.componentId = reference
  return id
}
export function routeTree(doc, componentFor) {
  const children = (parentId) =>
    doc.routes
      .filter((r) => r.parentId === parentId)
      .map((route) => ({
        name: route.name,
        path: route.path,
        component: componentFor(route),
        children: children(route.id),
      }))
  return children(null)
}
