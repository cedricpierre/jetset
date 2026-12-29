import { test } from 'bun:test'
import assert from 'node:assert/strict'
import { generateProjectFiles, zipFiles } from '../export.js'
import { createNode, locate, starterDocument } from '../model.js'
import {
  addComponent,
  addRoute,
  decodeProject,
  extractComponent,
  fullPath,
  insertProjectNode,
  parameterNames,
  parametersFor,
  removeComponent,
  removeRoute,
  routeTree,
  starterProject,
  updateRoute,
  validateProject,
} from '../project.js'

test('legacy saved design migrates without rewriting its page tree', () => {
  const legacy = starterDocument()
  const original = JSON.stringify(legacy.root)
  const project = decodeProject(legacy)
  assert.equal(project.version, 2)
  assert.equal(JSON.stringify(project.routes[0].root), original)
  assert.equal(project.root.children[0].type, 'RouterView')
  assert.equal(validateProject(project), project)
})

test('starter project has reusable navigation and inherited route parameters', () => {
  const doc = starterProject()
  assert.equal(validateProject(doc), doc)
  const detail = doc.routes.find((route) => route.name === 'project-detail')
  assert.equal(fullPath(doc, detail.id), '/projects/:id')
  assert.deepEqual(parameterNames(doc, detail.id), [
    'id',
  ])
  assert.deepEqual(parametersFor(doc, detail.id), {
    id: '1',
  })
  const tree = routeTree(doc, (route) => route.name)
  assert.equal(tree.find((r) => r.name === 'projects').children[0].component, 'project-detail')
})

test('adding a nested route creates an outlet in the parent and accepts an index route', () => {
  const doc = starterProject()
  const route = addRoute(doc, {
    name: 'teams',
    path: '/teams',
  })
  const child = addRoute(doc, {
    name: 'team-index',
    path: '',
    parentId: route.id,
  })
  assert.equal(fullPath(doc, child.id), '/teams')
  assert.ok(route.root.children.some((node) => node.type === 'RouterView'))
  assert.equal(validateProject(doc), doc)
})

test('rejects duplicate names, ambiguous parameter paths and invalid route nesting', () => {
  const doc = starterProject()
  addRoute(doc, {
    name: 'duplicate-detail',
    path: '/projects/:project',
  })
  assert.throws(() => validateProject(doc), /already matches/)
  const duplicate = starterProject()
  addRoute(duplicate, {
    name: 'home',
    path: '/other',
  })
  assert.throws(() => validateProject(duplicate), /unique/)
  const cycle = starterProject()
  const parent = cycle.routes[1]
  assert.throws(
    () =>
      updateRoute(cycle, parent.id, {
        parentId: cycle.routes[2].id,
        path: 'projects',
      }),
    /cycle/,
  )
  const invalid = starterProject()
  addRoute(invalid, {
    name: 'bad',
    path: 'relative',
  })
  assert.throws(() => validateProject(invalid), /Root paths/)
})

test('route IDs keep links intact on rename and parameter schema changes', () => {
  const doc = starterProject()
  const detail = doc.routes[2]
  const link = doc.routes[1].root.children.find((node) => node.type === 'RouterLink')
  assert.equal(link.routeId, detail.id)
  updateRoute(doc, detail.id, {
    name: 'detail',
    path: ':projectId',
  })
  assert.deepEqual(link.params, {
    projectId: '1',
  })
  const code = generateProjectFiles(doc, {
    single: true,
  })['app.js']
  assert.ok(code.includes('.to("detail", { params: {"projectId":"1"} })'))
  assert.throws(() => removeRoute(doc, detail.id), /RouterLinks/)
  assert.throws(() => removeRoute(doc, doc.routes[1].id), /child routes/)
})

test('extracting a node replaces it with an instance and retains the original subtree', () => {
  const doc = starterProject()
  const home = doc.routes[0]
  const original = home.root.children[0]
  const { component, instance } = extractComponent(doc, home.id, original.id, 'HeroSection')
  assert.equal(component.root, original)
  assert.equal(home.root.children[0], instance)
  assert.equal(instance.componentId, component.id)
  assert.equal(validateProject(doc), doc)
  const secondId = insertProjectNode(doc, 'layout', doc.root.id, 'WidgetInstance', component.id)
  assert.equal(locate(doc.root, secondId).node.componentId, component.id)
  assert.throws(() => removeComponent(doc, component.id), /instances/)
  const code = generateProjectFiles(doc, {
    single: true,
  })['app.js']
  assert.equal(code.match(/class HeroSection extends Widget/g).length, 1)
  assert.equal(code.match(/new HeroSection\(/g).length, 2)
})

test('rejects cyclic reusable widgets and outlets inside a definition', () => {
  const doc = starterProject()
  const a = addComponent(doc, 'AlphaWidget')
  const b = addComponent(doc, 'BetaWidget')
  insertProjectNode(doc, a.id, a.root.id, 'WidgetInstance', b.id)
  insertProjectNode(doc, b.id, b.root.id, 'WidgetInstance', a.id)
  assert.throws(() => validateProject(doc), /must not reference themselves/)
  const other = starterProject()
  const component = addComponent(other, 'OutletWidget')
  component.root.children.push(createNode(other, 'RouterView'))
  assert.throws(() => validateProject(other), /RouterView belongs/)
})

test('exports native reusable classes, nested routes and valid ESM source files', () => {
  const doc = starterProject()
  doc.routerMode = 'history'
  const files = generateProjectFiles(doc)
  assert.ok(files['index.html'].includes('src="./app.js"'))
  assert.ok(files['widgets/AppHeader.js'].includes('export class AppHeader extends Widget'))
  assert.ok(files['router.js'].includes('children: ['))
  assert.ok(files['router.js'].includes('mode: "history"'))
  assert.ok(files['widgets/AppLayout.js'].includes('new AppHeader()'))
  assert.ok(files['widgets/AppLayout.js'].includes('new RouterView()'))
  const single = generateProjectFiles(doc, {
    single: true,
  })
  assert.deepEqual(Object.keys(single), [
    'index.html',
    'app.js',
  ])
  assert.ok(single['app.js'].includes('router.current.value.params["id"]'))
  assert.ok(single['app.js'].includes('new RouterLink("Projects")'))
  assert.ok(single['app.js'].includes("new Application(new AppLayout()).mount('#app')"))
  assert.doesNotThrow(
    () =>
      new Function(
        single['app.js']
          .replace(/^import .*\n/, '')
          .replace('import.meta.url', '"https://test.example/app.js"'),
      ),
  )
})

test('ZIP export produces a valid stored local header and central directory', async () => {
  const blob = zipFiles({
    'app.js': 'hello',
    'widgets/Card.js': 'test',
  })
  const view = new DataView(await blob.arrayBuffer())
  assert.equal(view.getUint32(0, true), 0x04034b50)
  const end = view.byteLength - 22
  assert.equal(view.getUint32(end, true), 0x06054b50)
  assert.equal(view.getUint16(end + 10, true), 2)
  assert.equal(view.getUint32(view.getUint32(end + 16, true), true), 0x02014b50)
})

test('layout and parent page outlets are required for an application to remain navigable', () => {
  const doc = starterProject()
  doc.root.children = doc.root.children.filter((node) => node.type !== 'RouterView')
  assert.throws(() => validateProject(doc), /require a RouterView/)
  const nested = starterProject()
  nested.routes[1].root.children = nested.routes[1].root.children.filter(
    (node) => node.type !== 'RouterView',
  )
  assert.throws(() => validateProject(nested), /require a RouterView/)
})

test('an extracted leaf definition can grow into a composite widget', () => {
  const doc = starterProject()
  const component = addComponent(doc, 'LabelWidget')
  const original = component.root.children[0]
  component.root = original
  const id = insertProjectNode(doc, component.id, original.id, 'Button')
  assert.equal(component.root.type, 'Box')
  assert.equal(component.root.children[0], original)
  assert.equal(component.root.children[1].id, id)
  assert.equal(validateProject(doc), doc)
})
