import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageHeader(title, description?, actions?)',
    'Introduce a page with a title and optional actions.',
    {
      title: text('Components'),
      description: text('Build native interfaces with Jetset.'),
    },
    ({ title, description }) =>
      new UI.PageHeader(title, description, [new UI.Button('Get started')]),
  ),
}
