import { Card } from './card.js'

export class PageCard extends Card {
  constructor(title, description, content) {
    super([
      title,
      description,
      content,
    ])
    this.attr('data-ui', 'page-card')
  }
}
