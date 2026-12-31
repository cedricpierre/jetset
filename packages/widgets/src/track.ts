import { type Value, Widget } from '../../dom/src/index.js'

export class Track extends Widget<HTMLTrackElement> {
  constructor(src: Value<string>) {
    super([], 'track')
    this.attr('src', src)
  }
}
