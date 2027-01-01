import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, keys, orientation, text } from './controls.js'

export const layout = {
  App: define(
    'App(content)',
    'Root layout for a styled Jetset application.',
    {
      content: text('Application content'),
    },
    ({ content }) =>
      new UI.App(new UI.Card(content)).style({
        minHeight: '0',
        padding: '1rem',
      }),
  ),
  AppShell: define(
    'AppShell(content)',
    'Application shell with the shared canvas and typography.',
    {
      content: text('Your workspace'),
    },
    ({ content }) =>
      new UI.AppShell(new UI.Card(content)).style({
        minHeight: '0',
        padding: '1rem',
      }),
  ),
  Container: define(
    'Container(content)',
    'Centers content within the shared page width.',
    {
      content: text('Centered content'),
    },
    ({ content }) => new UI.Container(new UI.Card(content)),
  ),
  ErrorPage: define(
    'ErrorPage({ code, title, description, action })',
    'Present an error with an optional recovery action.',
    {
      code: choice('404', ['403', '404', '500']),
      title: text('Page not found'),
      description: text('The requested resource is unavailable.'),
    },
    (props) =>
      new UI.ErrorPage({
        ...props,
        action: new UI.Button('Go back'),
      }),
  ),
  Footer: define(
    'Footer(content)',
    'A semantic footer for secondary information and links.',
    {
      content: text('© Jetset Studio'),
    },
    ({ content }) => new UI.Footer(content),
  ),
  Header: define(
    'Header(content)',
    'A semantic header for identity and primary navigation.',
    {
      content: text('Jetset Studio'),
    },
    ({ content }) =>
      new UI.Header([new UI.Heading(content, 3), new UI.Badge('Workspace')]).class('px-4'),
  ),
  Main: define(
    'Main(content)',
    'The main content landmark of an application.',
    {
      content: text('Main content'),
    },
    ({ content }) => new UI.Main(new UI.Card(content)).class('min-h-0'),
  ),
  Sidebar: define(
    'Sidebar(content, { width })',
    'A sidebar with preset widths.',
    {
      content: text('Navigation'),
      width: keys(UI.ui.tw.sidebar.sizes, '16rem'),
    },
    ({ content, ...options }) =>
      new UI.Sidebar(
        [
          new UI.Heading(content, 3),
          new UI.Button('Overview', {
            variant: 'ghost',
          }),
        ],
        options,
      ),
  ),
  Splitter: define(
    'Splitter(start, end, { orientation })',
    'Arrange two content areas in a row or column.',
    {
      orientation: orientation(),
      start: text('First panel'),
      end: text('Second panel'),
    },
    ({ orientation, start, end }) =>
      new UI.Splitter(new UI.Card(start), new UI.Card(end), {
        orientation,
      }),
    'This layout does not implement draggable resizing.',
  ),
  Theme: define(
    'Theme(content, { mode, primary })',
    'Apply a scoped mode class and primary color token.',
    {
      mode: choice('dark', ['dark', 'light']),
      primary: choice('#34d399', ['#34d399', '#60a5fa', '#f59e0b', '#a78bfa']),
      content: text('Themed content'),
    },
    ({ content, ...options }) =>
      new UI.Theme(
        new Box([new Box(content, 'p'), new UI.Button('Action')]).class('grid gap-3 p-4'),
        options,
      ),
  ),
}
