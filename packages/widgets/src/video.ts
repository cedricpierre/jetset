import type { Value } from '../../dom/src/index.js'
import { Media } from './media.js'
import type { NativeContent } from './native-content.js'
import type { Source } from './source.js'
import type { Track } from './track.js'

export class Video extends Media<HTMLVideoElement> {
  constructor(source?: Value<string>, content: NativeContent<Source | Track> = []) {
    super(content, 'video')
    if (source !== undefined) this.src(source)
    this.controls()
  }

  poster(value: Value<string>): this {
    return this.attr('poster', value)
  }
}
