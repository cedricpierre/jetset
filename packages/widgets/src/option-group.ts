import { type Value, Widget } from '../../dom/src/index.js'
import type { NativeContent } from './native-content.js'
import type { Option } from './option.js'

export class OptionGroup extends Widget<HTMLOptGroupElement> {
  constructor(label: Value<string>, content: NativeContent<Option> = []) {
    super(content, 'optgroup')
    this.attr('label', label)
  }

  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
}
