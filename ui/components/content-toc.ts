import type { LinkItem } from './link.js'
import { PageAnchors } from './page-anchors.js'

export class ContentToc extends PageAnchors {
  constructor(items: readonly LinkItem[]) {
    super(items)
    this.attr('aria-label', 'Table of contents')
  }
}
