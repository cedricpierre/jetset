import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseHr extends Box {
  constructor() {
    super('', 'hr')
    this.class(ui.tw.separator.horizontal)
  }
}
