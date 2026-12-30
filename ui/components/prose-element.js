import { Box } from '../../dist/index.js'

export class ProseElement extends Box {
  constructor(content, tag, recipe) {
    super(content, tag)
    if (recipe) this.style(recipe)
  }
}
