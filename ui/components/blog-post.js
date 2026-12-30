import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class BlogPost extends Box {
  constructor({ title, summary, author, date, content }) {
    super(
      [
        new Box(date, 'time').style(ui.text.body),
        new Box(title, 'h1').style(ui.typography.h1),
        new Box(summary, 'p').style(ui.typography.p),
        new Box(author, 'address').style(ui.text.body),
        content,
      ],
      'article',
    )
    this.style({
      display: 'grid',
      gap: '1rem',
      maxWidth: '70ch',
    })
  }
}
