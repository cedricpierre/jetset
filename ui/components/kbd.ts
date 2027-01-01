import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class Kbd extends Box {
  constructor(key: Content) {
    super(key, 'kbd')
    this.class(ui.tw.kbd)
  }
}
