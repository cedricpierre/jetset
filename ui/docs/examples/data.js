import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, define, flag, number, text } from './controls.js'

export const data = {
  Accordion: define(
    'Accordion(items?, { multiple, label })',
    'Group expandable sections in an accordion.',
    {
      multiple: flag(true),
      firstOpen: flag(true),
      secondOpen: flag(),
    },
    ({ multiple, firstOpen, secondOpen }) =>
      new UI.Accordion(
        [
          {
            title: 'What is Jetset?',
            content: 'A native, fine-grained UI framework.',
            open: firstOpen,
          },
          {
            title: 'How does it work?',
            content: 'Bindings update the DOM directly.',
            open: secondOpen,
          },
        ],
        {
          multiple,
        },
      ),
  ),
  AccordionItem: define(
    'AccordionItem(title, content, { open })',
    'An individual expandable section.',
    {
      title: text('Read more'),
      content: text('This is the expanded content.'),
      open: flag(true),
    },
    ({ title, content, open }) =>
      new UI.AccordionItem(title, content, {
        open,
      }),
  ),
  Carousel: define(
    'Carousel(items?, { active, onSelect })',
    'Browse a collection of slides.',
    {
      active: number(0, [0, 1, 2]),
    },
    (props) =>
      new UI.Carousel(
        [new UI.Heading('Design', 3), new UI.Heading('Build', 3), new UI.Heading('Ship', 3)],
        props,
      ),
  ),
  Chart: define(
    'Chart(values?, { label })',
    'Show a simple comparison as vertical bars.',
    {
      value: number(68, [25, 50, 68, 80, 100], true),
      label: text('Weekly activity'),
    },
    ({ value, label }) =>
      new UI.Chart(
        [
          {
            label: 'Mon',
            value: 30,
          },
          {
            label: 'Tue',
            value: 85,
          },
          {
            label: 'Wed',
            value,
          },
          {
            label: 'Thu',
            value: 50,
          },
        ],
        {
          label,
        },
      ),
  ),
  Empty: define(
    'Empty(title, description, action, { icon })',
    'An empty state with a useful next action.',
    {
      title: text('No projects yet'),
      description: text('Create a project to get started.'),
    },
    ({ title, description }) =>
      new UI.Empty(
        title,
        description,
        new UI.Button('Create project', {
          icon: 'plus',
        }),
        {
          icon: new UI.Icon('sparkle'),
        },
      ),
  ),
  Marquee: define(
    'Marquee(items)',
    'A continuous row of repeated content.',
    {
      item: text('Jetset'),
    },
    ({ item }) => new UI.Marquee([item, 'Native DOM', 'Fine-grained', 'Composable']),
  ),
  ScrollArea: define(
    'ScrollArea(content, { maxHeight })',
    'Constrain content to a scrollable region.',
    {
      maxHeight: choice('8rem', ['5rem', '8rem', '12rem', '16rem']),
    },
    (props) =>
      new UI.ScrollArea(
        Array.from(
          {
            length: 10,
          },
          (_, i) => new UI.Card(`Activity ${i + 1}`),
        ),
        props,
      ),
  ),
  Table: define(
    'Table(columns, rows)',
    'Show tabular data with column headers.',
    {
      name: text('Ada Lovelace'),
      status: choice('Active', ['Active', 'Invited', 'Offline']),
    },
    ({ name, status }) =>
      new UI.Table(
        ['Name', 'Role', 'Status'],
        [
          [name, 'Engineering', status],
          ['Grace Hopper', 'Design', 'Active'],
          ['Alan Turing', 'Product', 'Invited'],
        ],
      ),
  ),
  Timeline: define(
    'Timeline(items?)',
    'Display chronological activity.',
    {
      title: text('Deployment complete'),
      description: text('All changes are live.'),
    },
    ({ title, description }) =>
      new UI.Timeline([
        {
          time: '10:24',
          title,
          description,
        },
        {
          time: '09:48',
          title: 'Checks passed',
          description: 'Build validated.',
        },
      ]),
  ),
  Tree: define(
    'Tree(items, { onSelect })',
    'Present a simple selectable tree-like list.',
    {
      selected: text(''),
    },
    ({ selected }) =>
      new Box([
        new UI.Tree(
          [
            {
              label: 'src',
            },
            {
              label: 'components',
            },
            {
              label: 'README.md',
            },
          ],
          {
            onSelect: (item) => {
              selected.value = item.label
            },
          },
        ),
        new UI.Paragraph(() => (selected.value ? `Selected: ${selected.value}` : 'Select an item')),
      ]).class('grid gap-3'),
    'The current component is a flat list of tree actions, not a nested expanding tree.',
  ),
  User: define(
    'User(name, { description, image })',
    'Show a user identity and supporting text.',
    {
      name: text('Ada Lovelace'),
      description: text('Software engineer'),
    },
    ({ name, ...options }) => new UI.User(name, options),
  ),
}
