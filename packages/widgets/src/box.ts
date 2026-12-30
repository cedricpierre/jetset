import { type Content, Widget } from '../../dom/src/index.js'

/** Generic native container. Defaults to div and imposes no styles or layout. */
export class Box extends Widget {
  constructor(content: Content = [], tag = 'div') {
    super(content, tag)
  }
}
