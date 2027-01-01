import { Box, type Content, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface BreadcrumbItem {
  label: Content
  href?: Value<string>
}

export interface BreadcrumbOptions {
  label?: Value<string>
  separator?: Content
  separatorIcon?: Content
}

export class Breadcrumb extends Box {
  constructor(
    items: readonly BreadcrumbItem[] = [],
    { label = 'Breadcrumb', separator = '/', separatorIcon }: BreadcrumbOptions = {},
  ) {
    super(
      items.flatMap((item, index) => [
        ...(index
          ? [
              separatorIcon ??
                new Box(separator, 'span')
                  .attr('aria-hidden', 'true')
                  .class(ui.tw.breadcrumb.separator),
            ]
          : []),
        new Box(item.label, item.href && index < items.length - 1 ? 'a' : 'span')
          .attr(
            item.href && index < items.length - 1 ? 'href' : 'aria-current',
            item.href && index < items.length - 1 ? item.href : 'page',
          )
          .attr('aria-current', index === items.length - 1 ? 'page' : null)
          .class([
            ui.tw.breadcrumb.item,
            index === items.length - 1 ? ui.tw.breadcrumb.current : '',
          ]),
      ]),
      'nav',
    )
    this.attr('aria-label', label)
    this.class(ui.tw.breadcrumb.base)
  }
}
