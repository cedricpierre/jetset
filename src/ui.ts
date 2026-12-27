import { Widget, type Content, type Value } from './widget.js'
export function Box(content: Content = []): Widget { return new Widget(content) }
export function Column(content: Content = []): Widget {
  return Box(content).style({ display: 'flex', flexDirection: 'column' })
}
export function Row(content: Content = []): Widget {
  return Box(content).style({ display: 'flex', flexDirection: 'row' })
}
export function Text(content: Content = ''): Widget { return new Widget(content).tag('span') }
export function Button(content: Content = ''): Widget {
  return new Widget(content).tag('button').attr('type', 'button')
}
export function Input(): Widget { return new Widget().tag('input') }
export function Image(source: Value<string>): Widget {
  return new Widget().tag('img').attr('src', source)
}
export function Link(content: Content = ''): Widget { return new Widget(content).tag('a') }
