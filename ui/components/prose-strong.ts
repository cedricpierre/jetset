import { Box, type Content } from '../../dist/index.js'

export class ProseStrong extends Box {
  constructor(content: Content) {
    super(content, 'strong')
    this.class('font-bold text-text')
  }
}
