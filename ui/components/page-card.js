import { Card } from './card.js'

export class PageCard extends Card {
  constructor(title, description, content) {
    super([title, description, content])
    this.data('ui', 'page-card')
  }
}
