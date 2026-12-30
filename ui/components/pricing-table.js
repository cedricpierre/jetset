import { Table } from './table.js'

export class PricingTable extends Table {
  constructor(columns, rows) {
    super(columns, rows)
    this.attr('aria-label', 'Pricing comparison')
  }
}
