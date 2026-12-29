import { type Value, Widget } from '../../dom/src/index.js'
import type { NativeContent } from './native-content.js'
import type { Option } from './option.js'

export class Datalist extends Widget<HTMLDataListElement> {
  constructor(id: Value<string>, options: NativeContent<Option> = []) {
    super(options, 'datalist')
    this.id(id)
  }
}
