import { type Value, Widget } from '../../dom/src/index.js'

export class Track extends Widget<HTMLTrackElement> {
  constructor(src: Value<string>) {
    super([], 'track')
    this.attr('src', src)
  }

  kind(value: Value<'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata'>): this {
    return this.attr('kind', value)
  }
  srclang(value: Value<string>): this {
    return this.attr('srclang', value)
  }
  label(value: Value<string>): this {
    return this.attr('label', value)
  }
  default(value: Value<boolean> = true): this {
    return this.attr('default', value)
  }
}
