import { Application, Box, RouterView, Widget } from '../../dist/index.js'
import { AppShell, designTokens, Header, installTheme, Link, Sidebar } from '../components/index.js'
import { groups } from './catalog.js'
import { componentPages, componentPath } from './component-pages.js'

export class DocsApp extends Widget {
  constructor(router) {
    super()
    this.router = router
    installTheme()
  }

  navigationLink(label, path) {
    const current = () => this.router.current.value.pathname === path
    return new Link(label, `#${path}`)
      .attr('aria-current', () => (current() ? 'page' : null))
      .class([
        'block rounded-control px-3 py-1.5 text-sm',
        () => (current() ? 'bg-primary-soft font-semibold' : ''),
      ])
  }

  render() {
    return new AppShell([
      new Header([
        new Link('JETSET UI', '#/docs/components').class('font-bold'),
        new Link('Typography', '#/docs/typography'),
      ]).style({
        position: 'sticky',
        top: '0',
        zIndex: '2',
        paddingInline: '1.25rem',
        backgroundColor: designTokens.color.canvas,
      }),
      new Box([
        new Sidebar(
          [
            new Box(
              [
                this.navigationLink('All components', '/docs/components'),
                ...groups.flatMap((group) => {
                  const names = group.names.filter((name) => Object.hasOwn(componentPages, name))
                  if (!names.length) return []
                  return [
                    new Box(group.title, 'h2').class('mt-4 px-3 text-xs font-semibold uppercase'),
                    ...names.map((name) => this.navigationLink(name, componentPath(name))),
                  ]
                }),
                this.navigationLink('Typography', '/docs/typography'),
              ],
              'nav',
            ).attr('aria-label', 'Documentation'),
          ],
          {
            width: '16rem',
          },
        ).class(
          'max-h-60 max-w-full overflow-y-auto md:max-h-[calc(100vh-4.1rem)] md:sticky md:top-[4.1rem]',
        ),
        new Box(new RouterView(), 'div').style({
          minWidth: '0',
          flex: '1',
        }),
      ])
        .class('flex flex-col items-stretch md:flex-row')
        .style({
          minHeight: 'calc(100vh - 4.1rem)',
        }),
    ])
  }

  onUnmount() {
    this.router.dispose()
  }
}

export function mountDocs(router, selector = '#app') {
  new Application(new DocsApp(router)).mount(selector)
}
