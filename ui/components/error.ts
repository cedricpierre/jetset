import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export interface ErrorPageOptions {
  code?: Content
  title?: Content
  description?: Content
  action?: Content
}

export class ErrorPage extends Box {
  constructor({
    code = '404',
    title = 'Page not found',
    description = '',
    action,
  }: ErrorPageOptions = {}) {
    super(
      [
        new Box(code, 'strong').class(ui.tw.typography.h1),
        new Box(title, 'h1').class(ui.tw.typography.h2),
        new Box(description, 'p').class(ui.tw.typography.p),
        ...(action ? [action] : []),
      ],
      'main',
    )
    this.attr('role', 'alert')
    this.class(ui.tw.errorPage)
  }
}
