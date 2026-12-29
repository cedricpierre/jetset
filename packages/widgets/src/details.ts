import { type Content, type Value, Widget } from '../../dom/src/index.js'

export class Details extends Widget<HTMLDetailsElement> {
  constructor(content: Content = [], open?: Value<boolean>) {
    super(content, 'details')
    if (open !== undefined) {
      this.bind(
        open,
        (element, next) => {
          if (element.open !== next) element.open = next
        },
        {
          event: 'toggle',
          read: (element) => element.open,
        },
      )
    }
  }
}
