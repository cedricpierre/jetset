import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Link extends Box {
  constructor(content, href, { external = false } = {}) {
    super(content, 'a')
    this.attr('href', href)
    if (external) this.attr('rel', 'noreferrer').attr('target', '_blank')
    this.class(ui.tw.typography.link)
  }
}
