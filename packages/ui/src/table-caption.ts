import { type Value, Widget } from '../../dom/src/index'

export class TableCaption extends Widget<HTMLTableCaptionElement> {
  // Other table elements can structurally match HTMLTableCaptionElement.
  declare private readonly caption: never

  constructor(text: Value<string | number> = '') {
    super(text, 'caption')
  }
}
