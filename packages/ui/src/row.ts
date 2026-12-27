import type { Content } from '../../dom/src/index.js'
import { Box } from './box.js'

export class Row extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({
      display: 'flex',
      flexDirection: 'row',
    })
  }
}
