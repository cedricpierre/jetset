import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'BlogPosts(posts)',
    'Arrange blog posts in a responsive grid.',
    {
      title: text('Inside Jetset'),
    },
    ({ title }) =>
      new UI.BlogPosts([
        new UI.BlogPost({
          title,
          summary: 'A look behind the scenes.',
          author: 'Team',
          date: 'Jan 2027',
        }),
        new UI.BlogPost({
          title: 'Getting started',
          summary: 'Your first widget.',
          author: 'Team',
          date: 'Jan 2027',
        }),
      ]),
  ),
}
