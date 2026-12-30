import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Container extends Box {
  constructor(content) {
    super(content, 'div')
    this.class(ui.tw.layout.page)
  }
}
