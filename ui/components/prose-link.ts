import { Box, type Content, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseLink extends Box {
  constructor(content: Content, href: Value<string>) {
    super(content, 'a')
    this.attr('href', href)
    this.class(ui.tw.typography.link)
  }
}
