import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageColumns extends Box {
  constructor(columns) {
    super(columns, 'div')
    this.class(ui.tw.page.columns)
  }
}
