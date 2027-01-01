import { type Value, Widget } from '../../dom/src/index.js'
import type { Box } from './box.js'
import type { NativeContent } from './native-content.js'

export class OptionGroup extends Widget<HTMLOptGroupElement> {
  constructor(label: Value<string>, content: NativeContent<Box> = []) {
    super(content, 'optgroup')
    this.attr('label', label)
  }
}
