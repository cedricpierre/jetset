import { Box } from '../../dist/index.js'

export class ColorModeImage extends Box {
  constructor(lightSrc, darkSrc, alt = '') {
    super('', 'img')
    this.attr('src', darkSrc)
      .attr('alt', alt)
      .attr('data-light-src', lightSrc)
      .attr('data-dark-src', darkSrc)
  }
}
