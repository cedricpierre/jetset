import { type Content, Widget } from '../../dom/src/index.js'

export class Canvas extends Widget<HTMLCanvasElement> {
  constructor(content: Content = []) {
    super(content, 'canvas')
  }
}
