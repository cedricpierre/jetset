import type { Value } from '../../dom/src/index.js'
import { Media } from './media.js'
import type { NativeContent } from './native-content.js'
import type { Source } from './source.js'
import type { Track } from './track.js'

export class Audio extends Media<HTMLAudioElement> {
  constructor(source?: Value<string>, content: NativeContent<Source | Track> = []) {
    super(content, 'audio')
    if (source !== undefined) this.attr('src', source)
    this.attr('controls', true)
  }
}
