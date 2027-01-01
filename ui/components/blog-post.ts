import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export interface BlogPostOptions {
  title?: Content
  summary?: Content
  author?: Content
  date?: Content
  content?: Content
}

export class BlogPost extends Box {
  constructor({ title, summary, author, date, content }: BlogPostOptions) {
    super(
      [
        new Box(date, 'time').class(ui.tw.text.body),
        new Box(title, 'h1').class(ui.tw.typography.h1),
        new Box(summary, 'p').class(ui.tw.typography.p),
        new Box(author, 'address').class(ui.tw.text.body),
        content,
      ],
      'article',
    )
    this.class(ui.tw.blogPost)
  }
}
