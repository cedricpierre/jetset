import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, flag, text } from '../playground-controls.js'

export default {
  playground: define(
    'Drawer(content, { side, open })',
    'Reveal an edge-aligned panel.',
    {
      side: choice('right', ['left', 'right']),
      open: flag(false),
      content: text('Drawer content'),
    },
    ({ content, open, side }) =>
      new Box([
        new UI.Button('Open drawer').on('click', () => {
          open.value = true
        }),
        new UI.Drawer(
          [
            new UI.Heading('Drawer', 3),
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
