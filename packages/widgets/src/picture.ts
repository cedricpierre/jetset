import { Widget } from '../../dom/src/index.js'
import type { Image } from './image.js'
import type { NativeContent } from './native-content.js'
import type { Source } from './source.js'

export class Picture extends Widget<HTMLPictureElement> {
  constructor(content: NativeContent<Source | Image>) {
    super(content, 'picture')
  }
}
