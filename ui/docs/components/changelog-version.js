import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChangelogVersion(version, date, content)',
    'Show the changes published in a release.',
    {
      version: text('v0.1.0'),
      date: text('January 2027'),
      content: text('New components and improvements.'),
    },
    ({ version, date, content }) =>
      new UI.ChangelogVersion(version, date, new UI.Paragraph(content)),
  ),
}
