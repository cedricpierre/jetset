import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseHr extends Box {
  constructor() {
    super('', 'hr')
    this.style(ui.separator.horizontal)
  }
}
