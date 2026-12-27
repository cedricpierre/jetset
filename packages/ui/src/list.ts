import { type Content, Widget } from '../../dom/src/index.js'

export class List extends Widget<HTMLUListElement | HTMLOListElement> {
  constructor(
    content: Content = [],
    {
      ordered = false,
    }: {
      ordered?: boolean
    } = {},
  ) {
    super(content, ordered ? 'ol' : 'ul')
  }
}
