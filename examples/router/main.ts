import { Application, Widget } from '@jetset/dom'
import { Router } from '@jetset/router'
import { Column, Link, Row } from '@jetset/ui'

const base = new URL('../', import.meta.url).pathname
const router = new Router([
  { path: base, name: 'home' },
  {
    path: `${base}projects`,
    name: 'projects',
    children: [{ path: ':id', name: 'project' }],
  },
])

const projects = [
  { id: 'atlas', title: 'Atlas', description: 'A field guide to the night sky.' },
  { id: 'beacon', title: 'Beacon', description: 'A notebook for coastal walks.' },
]

const navigation = new Widget(
  [
    new Link('Home', router)
      .to('home')
      .attr('aria-current', () => (router.current.value.name === 'home' ? 'page' : undefined)),
    new Link('Projects', router)
      .to('projects')
      .attr('aria-current', () => (router.current.value.name === 'projects' ? 'page' : undefined)),
  ],
  'nav',
)
  .attr('aria-label', 'Main navigation')
  .style({ display: 'flex', gap: 16 })

const outlet = new Widget(() => {
  const { name, params } = router.current.value
  if (name === 'home') {
    return [
      new Widget('Welcome', 'h2'),
      new Widget('Browse the project list, then try Back and Forward to revisit a page.', 'p'),
    ]
  }
  if (name === 'projects') {
    return [
      new Widget('Projects', 'h2'),
      new Widget(
        projects.map(
          ({ id, title }) =>
            new Widget(new Link(title, router).to('project', { params: { id } }), 'li'),
        ),
        'ul',
      ),
    ]
  }
  const project = name === 'project' ? projects.find(({ id }) => id === params.id) : undefined
  if (project) {
    return [
      new Widget(project.title, 'h2'),
      new Widget(project.description, 'p'),
      new Link('All projects', router).to('projects'),
    ]
  }
  return [new Widget('Page not found', 'h2'), new Link('Go home', router).to('home')]
}, 'section').attr('aria-live', 'polite')

new Application(
  new Column([
    new Widget('Jetset Router Example', 'h1'),
    navigation,
    new Row([new Link('Back', router).back(), new Link('Forward', router).forward()]).style({
      gap: 16,
    }),
    outlet,
  ]).style({ gap: 16 }),
).mount('#app')
