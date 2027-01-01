import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ContentSearch(items, options)',
    'Render a list of documentation search actions.',
    {
      label: text('Getting started'),
    },
    ({ label }) =>
      new UI.ContentSearch([
        {
          label,
        },
        {
          label: 'Button',
        },
        {
          label: 'Input',
        },
      ]),
  ),
}
