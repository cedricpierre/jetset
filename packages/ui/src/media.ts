import { type Content, type Value, Widget } from '../../dom/src/index.js'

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

export class Icon extends Widget<HTMLSpanElement> {
  constructor(path: Value<string>, label?: Value<string>) {
    super([], 'span')
    if (label === undefined) this.attr('aria-hidden', 'true')
    else this.attr('role', 'img').attr('aria-label', label)
    this.bind(path, (element, next) => {
      const ns = 'http://www.w3.org/2000/svg'
      const svg = element.ownerDocument.createElementNS(ns, 'svg')
      svg.setAttribute('viewBox', '0 0 24 24')
      svg.setAttribute('width', '1em')
      svg.setAttribute('height', '1em')
      svg.setAttribute('fill', 'currentColor')
      const shape = element.ownerDocument.createElementNS(ns, 'path')
      shape.setAttribute('d', next)
      svg.append(shape)
      element.replaceChildren(svg)
    })
  }
}

export function Fragment(content: Content = []): Content {
  return content
}
