import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Footer extends Box {
  constructor(content) {
    super(content, 'footer')
    this.class(ui.tw.footer)
  }
}
