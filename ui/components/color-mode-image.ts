import { Box, type Value } from '../../dist/index.js'

export class ColorModeImage extends Box {
  constructor(lightSrc: Value<string>, darkSrc: Value<string>, alt: Value<string> = '') {
    super('', 'img')
    this.attr('src', darkSrc)
      .attr('alt', alt)
      .attr('data-light-src', lightSrc)
      .attr('data-dark-src', darkSrc)
  }
}
