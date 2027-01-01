import {
  Application,
  Box,
  Input,
  reactive,
  type Router,
  RouterView,
  watch,
  Widget,
} from '../../dist/index.js'
import { groups } from './catalog.js'
import { componentPath } from './component-pages.js'

export class DocsApp extends Widget {
  readonly router: Router
  readonly search = reactive('')
  readonly mobileNav = reactive(false)

  constructor(router: Router) {
    super()
    this.router = router
  }

  navigationLink(label: string, path: string) {
    const current = () => this.router.current.value.pathname === path
    return new Box(label, 'a')
      .attr('href', `#${path}`)
      .attr('aria-current', () => (current() ? 'page' : null))
      .class('docs-nav-link')
      .on('click', () => {
        this.mobileNav.value = false
      })
  }

  override render() {
    const home = () => this.router.current.value.pathname === '/'
    const sidebar = new Box(
      [
        new Box([
          new Box('Documentation', 'strong'),
          new Input('navigation-search', this.search, 'search')
            .attr('placeholder', 'Filter components…')
            .attr('aria-label', 'Filter navigation')
            .class('docs-search-input'),
        ]).class('docs-sidebar-search'),
        new Box(
          [
            this.navigationLink('All components', '/docs/components'),
            this.navigationLink('Typography guide', '/docs/typography'),
            () =>
              groups.map(({ title, names }) => {
                const matching = names.filter((name) =>
                  name.toLowerCase().includes(this.search.value.toLowerCase().trim()),
                )
                return matching.length
                  ? new Box([
                      new Box(title, 'h2'),
                      ...matching.map((name) => this.navigationLink(name, componentPath(name))),
                    ]).class('docs-nav-group')
                  : null
              }),
          ],
          'nav',
        )
          .attr('aria-label', 'Component documentation')
          .class('docs-nav'),
      ],
      'aside',
    ).class(['docs-sidebar', () => (this.mobileNav.value ? 'is-open' : '')])
    return new Box([
      new Box(
        [
          new Box(
            [
              new Box('J', 'span').class('docs-logo-icon'),
              new Box(['jetset', new Box('UI', 'small')], 'span').class('docs-logo-text'),
            ],
            'a',
          )
            .attr('href', '#/')
            .attr('aria-label', 'Jetset UI home')
            .class('docs-logo'),
          new Box(
            [
              new Box('Overview', 'a')
                .attr('href', '#/')
                .attr('aria-current', () => (home() ? 'page' : null)),
              new Box('Components', 'a')
                .attr('href', '#/docs/components')
                .attr('aria-current', () => (!home() ? 'page' : null)),
              new Box('Framework', 'a').attr('href', '../'),
            ],
            'nav',
          )
            .attr('aria-label', 'Main navigation')
            .class('docs-header-nav'),
          new Box([
            new Box('GitHub ↗', 'a')
              .attr('href', 'https://github.com/cedricpierre/jetset')
              .attr('target', '_blank')
              .attr('rel', 'noreferrer')
              .class('docs-github'),
            new Box('Menu', 'button')
              .attr('type', 'button')
              .attr('hidden', () => (home() ? '' : null))
              .attr('aria-expanded', this.mobileNav)
              .attr('aria-label', 'Toggle component navigation')
              .class('docs-mobile-toggle')
              .on('click', () => {
                this.mobileNav.value = !this.mobileNav.value
              }),
          ]).class('docs-header-actions'),
        ],
        'header',
      ).class('docs-header'),
      new Box([
        () => (home() ? null : sidebar),
        new Box(new RouterView()).class('docs-route'),
      ]).class(['docs-layout', () => (home() ? 'docs-layout-home' : '')]),
    ]).class('docs-shell')
  }

  override onMount() {
    watch(
      () => this.router.current.value.pathname,
      () => {
        this.mobileNav.value = false
        window.scrollTo({
          top: 0,
        })
      },
    )
  }

  override onUnmount() {
    this.router.dispose()
  }
}

export function mountDocs(router: Router, selector = '#app') {
  new Application(new DocsApp(router)).mount(selector)
}
