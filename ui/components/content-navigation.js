import { Tree } from './tree.js'

export class ContentNavigation extends Tree {
  constructor(items, options) {
    super(items, options)
    this.attr('aria-label', 'Documentation navigation')
  }
}
