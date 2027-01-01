import { Box, type Content, type Style } from '../../dist/index.js'

export class ProseElement extends Box {
  constructor(content: Content, tag: keyof HTMLElementTagNameMap, recipe?: string | Style) {
    super(content, tag)
    if (typeof recipe === 'string') this.class(recipe)
    else if (recipe) this.style(recipe)
  }
}
