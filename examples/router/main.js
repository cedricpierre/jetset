import {
  Application,
  Column,
  Link,
  List,
  ListItem,
  Navigation,
  PageTitle,
  Paragraph,
  Router,
  Row,
  Section,
  SectionTitle,
} from '@jetset/jetset'

const base = new URL(document.baseURI).pathname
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

const navigation = new Navigation([
  new Link('Home', router)
    .to('home')
    .attr('aria-current', () => (router.current.value.name === 'home' ? 'page' : undefined)),
  new Link('Projects', router)
    .to('projects')
    .attr('aria-current', () => (router.current.value.name === 'projects' ? 'page' : undefined)),
])
  .attr('aria-label', 'Main navigation')
  .style({ display: 'flex', gap: 16 })

const outlet = new Section(() => {
  const { name, params } = router.current.value
  if (name === 'home') {
    return [
      new SectionTitle('Welcome'),
      new Paragraph('Browse the project list, then try Back and Forward to revisit a page.'),
    ]
  }
  if (name === 'projects') {
    return [
      new SectionTitle('Projects'),
      new List(
        projects.map(
          ({ id, title }) =>
            new ListItem(new Link(title, router).to('project', { params: { id } })),
        ),
      ),
    ]
  }
  const project = name === 'project' ? projects.find(({ id }) => id === params.id) : undefined
  if (project) {
    return [
      new SectionTitle(project.title),
      new Paragraph(project.description),
      new Link('All projects', router).to('projects'),
    ]
  }
  return [new SectionTitle('Page not found'), new Link('Go home', router).to('home')]
}).attr('aria-live', 'polite')

new Application(
  new Column([
    new PageTitle('Jetset Router Example'),
    navigation,
    new Row([new Link('Back', router).back(), new Link('Forward', router).forward()]).style({
      gap: 16,
    }),
    outlet,
  ]),
).mount('#app')
