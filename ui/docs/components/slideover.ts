import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'Slideover(content, options)',
    'A drawer-style panel for supplementary content.',
    {
      side: choice('right', ['left', 'right']),
      open: flag(false),
      content: text('Additional information'),
    },
    ({ content, open, side }) =>
      new Box([
        new UI.Button('Open slideover').on('click', () => {
          open.value = true
        }),
        new UI.Slideover(
          [
            new UI.Heading('Details', 3),
            new UI.Paragraph(content),
            new UI.Button('Close').on('click', () => {
              open.value = false
            }),
          ],
          {
            side,
            open,
          },
        ),
      ]),
  ),
}
