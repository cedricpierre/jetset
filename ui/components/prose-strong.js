import { Box } from '../../dist/index.js'

export class ProseStrong extends Box {
  constructor(content) {
    super(content, 'strong')
    this.class('font-bold text-text')
  }
}
