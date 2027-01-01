import type { Content } from '../../dist/index.js'
import { Card } from './card.js'

export class PageCard extends Card {
  constructor(title: Content, description: Content, content?: Content) {
    super([title, description, content])
    this.attr('data-ui', 'page-card')
  }
}
