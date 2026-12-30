import { Box } from '../../dist/index.js'

export class ProseElement extends Box {
  constructor(content, tag, recipe) {
    super(content, tag)
    if (typeof recipe === 'string') this.class(recipe)
    else if (recipe) this.style(recipe)
  }
}
