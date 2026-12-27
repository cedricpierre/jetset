import type { Content } from '@jetset/dom'
import { Box } from './box.js'

export class Row extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ display: 'flex', flexDirection: 'row' })
  }
}
