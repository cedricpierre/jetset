import * as UI from '../../components/index.js'
import { define, number, text } from './controls.js'

export const typography = {
  Heading: define(
    'Heading(content, level?)',
    'A native heading with shared typography.',
    {
      content: text('Build with Jetset'),
      level: number(2, [1, 2, 3, 4, 5, 6], true),
    },
    ({ content, level }) => new UI.Heading(content, level),
  ),
  Paragraph: define(
    'Paragraph(content)',
    'A readable text paragraph.',
    {
      content: text('A simple, native component system.'),
    },
    ({ content }) => new UI.Paragraph(content),
  ),
}
