import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class Footer extends Box {
  constructor(content: Content) {
    super(content, 'footer')
    this.class(ui.tw.footer)
  }
}
