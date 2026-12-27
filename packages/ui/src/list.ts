import type { Repeater } from '../../core/src/index.js'
import { type Value, Widget } from '../../dom/src/index.js'
import type { ListItem } from './list-item.js'

export class List extends Widget<HTMLUListElement | HTMLOListElement> {
  constructor(
    items: Value<
      ListItem | readonly ListItem[] | Repeater<unknown, ListItem | readonly ListItem[]>
    > = [],
    {
      ordered = false,
    }: {
      ordered?: boolean
    } = {},
  ) {
    super(items, ordered ? 'ol' : 'ul')
  }
}
