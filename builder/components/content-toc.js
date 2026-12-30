import { PageAnchors } from './page-anchors.js'

export class ContentToc extends PageAnchors {
  constructor(items) {
    super(items)
    this.attr('aria-label', 'Table of contents')
  }
}
