import {
  Box,
  Paragraph,
  Progress,
  reactive,
  TableCell,
  TableRow,
  Text,
  Widget,
} from '../../dist/index.js'
import { money, statistics, statuses } from '../model.js'
import { state } from '../store.js'
import { orderRows, panel, routeLink, table } from '../ui.js'

export class Dashboard extends Widget {
  summary = reactive(() => statistics(state.value))
  recent = reactive(() => state.value.orders.slice(0, 5))
  low = reactive(() => state.value.products.filter((product) => product.stock <= product.reorder))

  render() {
    const metric = (label, value, note) =>
      new Box([
        new Paragraph(label).class('metric-label'),
        new Text(value).class('metric-value'),
        new Paragraph(note).class('metric-note'),
      ]).class('metric')

    return new Box([
      new Box([
        metric(
          'Sales order value',
          () => money(this.summary.value.sales),
          'Excludes cancelled orders',
        ),
        metric('Open orders', () => this.summary.value.openOrders, 'Draft or confirmed'),
        metric(
          'Inventory value',
          () => money(this.summary.value.inventoryValue),
          'Available units at cost',
        ),
        metric(
          'Low-stock products',
          () => this.summary.value.lowStock,
          'At or below reorder level',
        ),
      ]).class('metrics'),
      new Box([
        panel(
          'Recent orders',
          table(
            [
              'Order',
              'Customer',
              'Date',
              'Status',
              'Total',
            ],
            orderRows(this.recent),
          ),
          routeLink('All orders', 'orders'),
        ),
        panel(
          'Order pipeline',
          new Box(
            statuses.map((status) =>
              new Box([
                new Box([
                  new Text(status),
                  new Text(
                    () => state.value.orders.filter((order) => order.status === status).length,
                  ),
                ]).class('pipeline-label'),
                new Progress(
                  () => state.value.orders.filter((order) => order.status === status).length,
                ).attr('max', () => Math.max(1, state.value.orders.length)),
              ]).class('pipeline-row'),
            ),
          ).class('pipeline'),
        ),
      ]).class('dashboard-grid'),
      panel(
        'Stock alerts',
        table(
          [
            'Product',
            'SKU',
            'Available',
            'Reorder threshold',
            'Action',
          ],
          this.low.map(
            (product) =>
              new TableRow([
                new TableCell(product.name),
                new TableCell(product.sku),
                new TableCell(() => product.stock.value).class('numeric'),
                new TableCell(product.reorder).class('numeric'),
                new TableCell(
                  routeLink('Adjust stock', 'product-detail', {
                    id: product.id.value,
                  }),
                ),
              ]),
          ),
          () => this.low.value.length === 0,
        ),
        routeLink('View inventory', 'products'),
      ),
    ]).class('page-stack')
  }
}
