import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageColumns extends Box {
  constructor(columns: Content) {
    super(columns, 'div')
    this.class(ui.tw.page.columns)
  }
}
