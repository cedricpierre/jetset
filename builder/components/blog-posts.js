import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class BlogPosts extends Box {
  constructor(posts) {
    super(posts)
    this.style(ui.layout.grid)
  }
}
