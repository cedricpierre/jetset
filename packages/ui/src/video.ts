import { type Value, Widget } from '../../dom/src/index.js'

export interface VideoCaption {
  src: string
  srclang: string
  label: string
  default?: boolean
}

export class Video extends Widget<HTMLVideoElement> {
  constructor(source: Value<string>, captions: readonly VideoCaption[] = []) {
    super([], 'video')
    this.src(source).controls()
    this.bind(captions, (element, items) => {
      for (const caption of items) {
        const track = element.ownerDocument.createElement('track')
        track.kind = 'captions'
        track.src = caption.src
        track.srclang = caption.srclang
        track.label = caption.label
        track.default = caption.default ?? false
        element.append(track)
      }
    })
  }

  src(value: Value<string>): this {
    return this.attr('src', value)
  }
  controls(value: Value<boolean> = true): this {
    return this.attr('controls', value)
  }
  poster(value: Value<string>): this {
    return this.attr('poster', value)
  }
  preload(value: Value<'none' | 'metadata' | 'auto'>): this {
    return this.attr('preload', value)
  }
}
