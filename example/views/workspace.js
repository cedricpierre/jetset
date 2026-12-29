import {
  Box,
  Button,
  Navigation,
  Paragraph,
  reactive,
  Text,
  Widget,
  when,
} from '../../dist/index.js'
import router from '../router.js'
import { resetDemo } from '../store.js'
import { message, panel, routeLink } from '../ui.js'

export class Settings extends Widget {
  confirm = reactive(false)
  saved = reactive('')

  render() {
    return panel(
      'Demo workspace',
      new Box([
        new Paragraph(
          'This workspace uses fictitious data stored locally in your browser. No backend or account is required.',
        ),
        new Button('Reset sample data').class('secondary').on('click', () => {
          this.confirm.value = true
        }),
        when(this.confirm, () =>
          new Box([
            new Paragraph('Reset all products, customers and orders to the original sample data?'),
            new Box([
              new Button('Reset demo').class('danger').on('click', () => {
                resetDemo()
                this.confirm.value = false
                this.saved.value = 'Demo data reset.'
              }),
              new Button('Keep changes').on('click', () => {
                this.confirm.value = false
              }),
            ]).class('form-actions'),
          ]).class('form'),
        ),
        message(this.saved),
      ]).class('form'),
    )
  }
}

export class Sidebar extends Widget {
  render() {
    const links = [
      {
        label: 'Overview',
        name: 'dashboard',
        path: '/',
      },
      {
        label: 'Inventory',
        name: 'products',
        path: '/products',
      },
      {
        label: 'Sales orders',
        name: 'orders',
        path: '/orders',
      },
      {
        label: 'Customers',
        name: 'customers',
        path: '/customers',
      },
      {
        label: 'Settings',
        name: 'settings',
        path: '/settings',
      },
    ]
    return new Box([
      new Box([
        new Text('Jetset').class('workspace-symbol'),
        new Box([
          new Text('Workspace ERP').class('workspace-name'),
          new Text('Demo company').class('muted'),
        ]).class('workspace-label'),
      ]).class('workspace-brand'),
      new Navigation(
        links.map((item) =>
          routeLink(item.label, item.name, undefined, 'nav-link').attr('aria-current', () => {
            const path = router.current.value.pathname
            return path === item.path || (item.path !== '/' && path.startsWith(`${item.path}/`))
              ? 'page'
              : undefined
          }),
        ),
      )
        .class('side-nav')
        .attr('aria-label', 'Workspace'),
      new Box([
        new Paragraph('Sample data · local workspace').class('muted'),
        new Box('Back to Jetset').tag('a').attr('href', '../').class('table-link'),
      ]).class('sidebar-footer'),
    ]).class('sidebar')
  }
}
