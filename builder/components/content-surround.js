import { PageColumns } from './page-columns.js'
import { PageLinks } from './page-links.js'

export class ContentSurround extends PageColumns {
  constructor(previous, next) {
    super([
      new PageLinks(
        previous
          ? [
              previous,
            ]
          : [],
      ),
      new PageLinks(
        next
          ? [
              next,
            ]
          : [],
      ),
    ])
    this.attr('aria-label', 'Previous and next pages')
  }
}
