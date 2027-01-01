import type { Value } from '../../dist/index.js'
import { Tree } from './tree.js'

export class ContentNavigation<T extends { label: Value<string> }> extends Tree<T> {
  constructor(items: readonly T[], options?: { onSelect?: (item: T) => void }) {
    super(items, options)
    this.attr('aria-label', 'Documentation navigation')
  }
}
