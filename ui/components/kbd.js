import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Kbd extends Box {
  constructor(key) {
    super(key, 'kbd')
    this.class(ui.tw.kbd)
  }
}
