import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class BlogPosts extends Box {
  constructor(posts: Content) {
    super(posts)
    this.class(ui.tw.layout.grid)
  }
}
