import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'BlogPost({ title, summary, author, date, content })',
    'Present a blog article with its metadata.',
    {
      title: text('A new way to build'),
      summary: text('An introduction to native reactive interfaces.'),
      author: text('Jetset Team'),
      date: text('January 2027'),
    },
    (props) =>
      new UI.BlogPost({
        ...props,
        content: new UI.Paragraph('Build with semantic widgets and native DOM.'),
      }),
  ),
}
