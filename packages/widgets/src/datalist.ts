import { type Value, Widget } from '../../dom/src/index.js'
import type { Box } from './box.js'
import type { NativeContent } from './native-content.js'

export class Datalist extends Widget<HTMLDataListElement> {
  constructor(id: Value<string>, options: NativeContent<Box> = []) {
    super(options, 'datalist')
    this.id(id)
  }
}
