import type { LinkItem } from './link.js'
import { PageColumns } from './page-columns.js'
import { PageLinks } from './page-links.js'

export class ContentSurround extends PageColumns {
  constructor(previous?: LinkItem, next?: LinkItem) {
    super([new PageLinks(previous ? [previous] : []), new PageLinks(next ? [next] : [])])
    this.attr('aria-label', 'Previous and next pages')
  }
}
