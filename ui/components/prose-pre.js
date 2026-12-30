import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProsePre extends Box {
  constructor(content) {
    super(content, 'pre')
    this.class(ui.tw.typography.pre)
  }
}
