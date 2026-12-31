import {
  Box,
  Heading,
  Input,
  Label,
  Paragraph,
  RouterLink,
  Section,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  when,
} from '../dist/index.js'
import { money, orderTotal } from './model.js'
import { state } from './store.js'

export const customerName = (id) =>
  state.value.customers.find((customer) => customer.id === id)?.name ?? 'Unknown customer'
export const productName = (id) =>
  state.value.products.find((product) => product.id === id)?.name ?? 'Unknown product'
export const getOrder = (id) => state.value.orders.find((order) => order.id === id)
export const getProduct = (id) =>
  state.value.products.find((product) => product.id === id || product.id === `P${id}`)
export const getCustomer = (id) => state.value.customers.find((customer) => customer.id === id)

export function routeLink(label, name, params, className = 'table-link') {
  return new RouterLink(label)
    .to(name, {
      params,
    })
    .class(className)
}

export function searchInput(binding, label) {
  return new Input('search', binding, 'search')
    .attr('placeholder', label)
    .attr('aria-label', label)
    .class('search')
}

export function badge(value) {
  return new Box(value, 'span').class(() => {
    const status = typeof value === 'string' ? value : value.value
    return `badge status-${String(status).toLowerCase().replaceAll(' ', '-')}`
  })
}

export function table(headers, rows, empty) {
  return new Box([
    new Table([
      new TableHead(
        new TableRow(headers.map((label) => new TableHeaderCell(label).attr('scope', 'col'))),
      ),
      new TableBody(rows),
    ]),
    ...(empty
      ? [
          when(empty, () => new Paragraph('No matching records.').class('empty')),
        ]
      : []),
  ]).class('table-wrap')
}

export function panel(title, content, action) {
  return new Section([
    new Box([
      new Heading(title, 2),
      action,
    ]).class('panel-header'),
    content,
  ]).class('panel')
}

export function pageActions(...children) {
  return new Box(children).class('toolbar')
}

export function field(label, binding, type = 'text', attrs = {}) {
  const name = label.toLowerCase().replaceAll(' ', '-')
  const control = new Input(name, binding, type).attr('required', true)
  for (const [key, value] of Object.entries(attrs)) control.attr(key, value)
  return new Label([
    new Text(label),
    control,
  ]).class('field')
}

export function selectField(label, binding, options) {
  return new Label([
    new Text(label),
    new Select(label.toLowerCase(), options, binding),
  ]).class('field')
}

export function message(error) {
  return when(
    () => Boolean(error.value),
    () => new Paragraph(error).attr('role', 'status').class('form-message'),
  )
}

export function attempt(error, action) {
  error.value = ''
  try {
    action()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason)
  }
}

export function searchMatch(search, values) {
  const query = search.trim().toLowerCase()
  return values.some((value) => String(value).toLowerCase().includes(query))
}

export function orderRows(orders) {
  return orders.map(
    (order) =>
      new TableRow([
        new TableCell(
          routeLink(order.id, 'order-detail', {
            id: order.id.value,
          }),
        ),
        new TableCell(() => customerName(order.customerId.value)),
        new TableCell(order.date),
        new TableCell(badge(order.status)),
        new TableCell(() =>
          money(
            orderTotal(
              getOrder(order.id.value) ?? {
                lines: [],
              },
            ),
          ),
        ).class('numeric'),
      ]),
  )
}
