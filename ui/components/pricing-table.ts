import { Table } from './table.js'

export class PricingTable extends Table {
  constructor(columns: readonly Content[], rows: readonly (readonly Content[])[]) {
    super(columns, rows)
    this.attr('aria-label', 'Pricing comparison')
  }
}
import type { Content } from '../../dist/index.js'
