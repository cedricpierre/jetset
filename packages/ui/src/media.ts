import { type Value, Widget } from '../../dom/src/index.js'

export class Audio extends Widget<HTMLAudioElement> {
  constructor(source: Value<string>) {
    super([], 'audio')
    this.src(source).controls()
  }
  src(value: Value<string>): this {
    return this.attr('src', value)
  }
  controls(value: Value<boolean> = true): this {
    return this.attr('controls', value)
  }
}

export class Canvas extends Widget<HTMLCanvasElement> {
  constructor(width: Value<number> = 300, height: Value<number> = 150) {
    super([], 'canvas')
    this.attr('width', width).attr('height', height)
  }
}

export class IFrame extends Widget<HTMLIFrameElement> {
  constructor(source: Value<string>, title: Value<string>) {
    super([], 'iframe')
    this.attr('src', source).attr('title', title)
  }
}

export class Source extends Widget<HTMLSourceElement> {
  constructor(source?: Value<string>) {
    super([], 'source')
    if (source !== undefined) this.attr('src', source)
  }
  srcset(value: Value<string>): this {
    return this.attr('srcset', value)
  }
  type(value: Value<string>): this {
    return this.attr('type', value)
  }
  media(value: Value<string>): this {
    return this.attr('media', value)
  }
}

export class Track extends Widget<HTMLTrackElement> {
  constructor(source: Value<string>, kind: Value<string> = 'captions') {
    super([], 'track')
    this.attr('src', source).attr('kind', kind)
  }
  label(value: Value<string>): this {
    return this.attr('label', value)
  }
  srclang(value: Value<string>): this {
    return this.attr('srclang', value)
  }
}
