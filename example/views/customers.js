import {
  Box,
  Button,
  Form,
  Paragraph,
  reactive,
  TableCell,
  TableRow,
  Text,
  Widget,
} from '../../dist/index.js'
import { addCustomer } from '../model.js'
import router from '../router.js'
import { state, store } from '../store.js'
import {
  attempt,
  field,
  getCustomer,
  message,
  orderRows,
  pageActions,
  panel,
  routeLink,
  searchInput,
  searchMatch,
  table,
} from '../ui.js'

export class Customers extends Widget {
  search = reactive('')
  filtered = reactive(() =>
    state.value.customers.filter((customer) =>
      searchMatch(this.search.value, [
        customer.name,
        customer.contact,
        customer.email,
        customer.city,
      ]),
    ),
  )

  render() {
    return new Box([
      pageActions(
        searchInput(this.search, 'Search customers…'),
        routeLink('New customer', 'customer-new', undefined, 'primary'),
      ),
      panel(
        'Customers',
        table(
          [
            'Company',
            'Contact',
            'Email',
            'City',
            'Orders',
          ],
          this.filtered.map(
            (customer) =>
              new TableRow([
                new TableCell(
                  routeLink(customer.name, 'customer-detail', {
                    id: customer.id.value,
                  }),
                ),
                new TableCell(customer.contact),
                new TableCell(customer.email),
                new TableCell(customer.city),
                new TableCell(
                  () =>
                    state.value.orders.filter((order) => order.customerId === customer.id.value)
                      .length,
                ).class('numeric'),
              ]),
          ),
          () => this.filtered.value.length === 0,
        ),
        new Text(() => `${this.filtered.value.length} customers`).class('muted'),
      ),
    ]).class('page-stack')
  }
}

export class NewCustomer extends Widget {
  draft = reactive({
    name: '',
    contact: '',
    email: '',
    city: '',
  })
  error = reactive('')

  render() {
    return panel(
      'Customer information',
      new Form([
        new Box([
          field('Company', this.draft.name),
          field('Contact', this.draft.contact),
          field('Email', this.draft.email, 'email'),
          field('City', this.draft.city),
        ]).class('fields'),
        message(this.error),
        new Box([
          new Button('Create customer').attr('type', 'submit').class('primary'),
          routeLink('Cancel', 'customers'),
        ]).class('form-actions'),
      ])
        .class('form')
        .on('submit', (event) => {
          event.preventDefault()
          attempt(this.error, () => {
            let customer
            store.update((data) => {
              customer = addCustomer(data, this.draft.value)
            })
            router.navigate({
              name: 'customer-detail',
              params: {
                id: customer.id,
              },
            })
          })
        }),
      routeLink('Back to customers', 'customers'),
    )
  }
}

export class CustomerDetail extends Widget {
  customer = reactive(() => getCustomer(router.current.value.params.id))
  orders = reactive(() =>
    state.value.orders.filter((order) => order.customerId === router.current.value.params.id),
  )

  render() {
    return new Box([
      () => {
        const customer = this.customer.value
        if (!customer) return new Paragraph('Customer not found.')
        return panel(
          customer.name,
          new Box([
            new Paragraph('Contact').class('metric-label'),
            new Text(customer.contact),
            new Paragraph('Email').class('metric-label'),
            new Text(customer.email),
            new Paragraph('City').class('metric-label'),
            new Text(customer.city),
          ]).class('detail-grid'),
          routeLink('Back to customers', 'customers'),
        )
      },
      panel(
        'Order history',
        table(
          [
            'Order',
            'Customer',
            'Date',
            'Status',
            'Total',
          ],
          orderRows(this.orders),
          () => this.orders.value.length === 0,
        ),
      ),
    ]).class('page-stack')
  }
}
