import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProsePre extends Box {
  constructor(content: Content) {
    super(content, 'pre')
    this.class(ui.tw.typography.pre)
  }
}
