import { Box, type Content, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface LinkItem {
  label: Content
  href: Value<string>
}

export class Link extends Box {
  constructor(content: Content, href: Value<string>, { external = false } = {}) {
    super(content, 'a')
    this.attr('href', href)
    if (external) this.attr('rel', 'noreferrer').attr('target', '_blank')
    this.class(ui.tw.typography.link)
  }
}
