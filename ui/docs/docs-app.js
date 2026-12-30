import { Application, Box, RouterView, Widget } from '../../dist/index.js'
import {
  AppShell,
  Badge,
  Button,
  ContentNavigation,
  designTokens,
  Header,
  installTheme,
  Sidebar,
  ui,
} from '../components/index.js'

const navigation = [
  {
    label: 'Components',
    route: 'components',
  },
  {
    label: 'Alert',
    route: 'alert',
  },
  {
    label: 'Badge',
    route: 'badge',
  },
  {
    label: 'Button',
    route: 'button',
  },
  {
    label: 'Card',
    route: 'card',
  },
  {
    label: 'Input',
    route: 'input',
  },
  {
    label: 'Switch',
    route: 'switch',
  },
  {
    label: 'Typography',
    route: 'typography',
  },
]

export class DocsApp extends Widget {
  constructor(router) {
    super()
    this.router = router
    installTheme()
  }

  render() {
    return new AppShell([
      new Header([
        new Box([
          new Button('JETSET UI', {
            variant: 'ghost',
          }).on('click', () =>
            this.router.navigate({
              name: 'components',
            }),
          ),
          new Badge('Component docs', {
            color: 'primary',
          }),
        ]),
        new Box('Native components · token-driven documentation', 'span'),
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
            new Box('Documentation', 'h2'),
            new ContentNavigation(navigation, {
              onSelect: (item) =>
                this.router.navigate({
                  name: item.route,
                }),
            }),
          ],
          {
            width: '15rem',
          },
        ),
        new Box(new RouterView(), 'div').style({
          minWidth: '0',
          flex: '1',
        }),
      ]).style({
        display: 'flex',
        alignItems: 'stretch',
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
