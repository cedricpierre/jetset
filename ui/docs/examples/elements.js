import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, colors, define, flag, keys, number, orientation, sizes, text } from './controls.js'

const badgeVariants = () => keys(UI.ui.tw.badge.colors.primary, 'subtle')
const alertVariants = () => keys(UI.ui.tw.alert.colors.primary, 'soft')

export const elements = {
  Alert: define(
    'Alert(title, description?, { color, variant, icon, action, onClose, closeLabel })',
    'Communicate important status or feedback.',
    {
      title: text('Deployment complete'),
      description: text('Your changes are now live.'),
      color: colors('success'),
      variant: alertVariants(),
      icon: flag(true),
    },
    ({ title, description, ...options }) => new UI.Alert(title, description, options),
  ),
  Avatar: define(
    'Avatar(name, { image, alt, text, icon, color, size, chip })',
    'Show an identity with initials, an icon, or an image.',
    {
      name: text('Ada Lovelace'),
      color: colors(),
      size: keys(UI.ui.tw.avatar.sizes, 'lg'),
      chip: choice('success', [false, 'primary', 'success', 'warning', 'error']),
    },
    ({ name, ...options }) => new UI.Avatar(name, options),
  ),
  AvatarGroup: define(
    'AvatarGroup(avatars)',
    'Display a collection of overlapping avatars.',
    {
      size: keys(UI.ui.tw.avatar.sizes, 'md'),
    },
    ({ size }) =>
      new UI.AvatarGroup([
        new UI.Avatar('Ada Lovelace', {
          size,
        }),
        new UI.Avatar('Grace Hopper', {
          size,
          color: 'secondary',
        }),
        new UI.Avatar('Alan Turing', {
          size,
          color: 'info',
        }),
      ]),
  ),
  Badge: define(
    'Badge(content, { color, variant, size, icon, dot, leading, trailing })',
    'A compact label for status, tags or metadata.',
    {
      content: text('In progress'),
      color: colors(),
      variant: badgeVariants(),
      size: keys(UI.ui.tw.badge.sizes, 'md'),
      dot: flag(true),
      icon: choice('', ['', 'check', 'sparkle', 'warning']),
    },
    ({ content, ...options }) => new UI.Badge(content, options),
  ),
  Banner: define(
    'Banner(content, { color, variant, label, icon, action, onClose })',
    'Display an announcement across a section.',
    {
      content: text('A new version is available.'),
      color: colors(),
      variant: alertVariants(),
    },
    ({ content, ...options }) =>
      new UI.Banner(content, {
        ...options,
        icon: new UI.Icon('sparkle'),
      }),
  ),
  Button: define(
    'Button(content?, { color, variant, size, disabled, loading, active, icon, leading, trailing, leadingIcon, trailingIcon, label })',
    'Trigger an action with a native button.',
    {
      content: text('Get started'),
      color: colors(),
      variant: keys(UI.ui.tw.button.colors.primary, 'solid'),
      size: sizes(),
      disabled: flag(),
      loading: flag(),
      active: flag(),
      icon: choice('', ['', 'plus', 'check', 'search', 'sparkle']),
      trailingIcon: choice('arrow', ['', 'arrow', 'check']),
    },
    ({ content, ...options }) => new UI.Button(content, options),
  ),
  Calendar: define(
    'Calendar({ month, days, selected, onSelect })',
    'Choose a day from a simple month grid.',
    {
      month: text('January 2027'),
      days: number(31, [28, 29, 30, 31], true),
      selected: number(
        18,
        Array.from(
          {
            length: 31,
          },
          (_, i) => i + 1,
        ),
      ),
    },
    (props) => new UI.Calendar(props),
    'A simple day grid, not a complete date-range picker.',
  ),
  Card: define(
    'Card(content, { inset, variant, title, description, header, footer })',
    'Group related content with optional header and footer.',
    {
      content: text('Your project is ready for its next milestone.'),
      title: text('Project overview'),
      description: text('Workspace settings'),
      inset: flag(),
      variant: keys(UI.ui.tw.card.variants, 'outline'),
    },
    ({ content, ...options }) => new UI.Card(content, options),
  ),
  Chip: define(
    'Chip(label, { removable, onRemove, color, variant, disabled })',
    'A compact tag with an optional removal action.',
    {
      label: text('TypeScript'),
      removable: flag(true, true),
      color: colors('neutral'),
      variant: badgeVariants(),
      disabled: flag(),
    },
    (props) =>
      new UI.Chip(props.label, {
        ...props,
        onRemove: () => {
          props.label.value = 'Removed'
        },
      }),
  ),
  Collapsible: define(
    'Collapsible(label, content, { open })',
    'Reveal or hide content with native details.',
    {
      label: text('Show details'),
      content: text('Additional information lives here.'),
      open: flag(true),
    },
    ({ label, content, open }) =>
      new UI.Collapsible(label, content, {
        open,
      }),
  ),
  FieldGroup: define(
    'FieldGroup(fields, { direction })',
    'Arrange related inputs together.',
    {
      direction: orientation('vertical'),
    },
    ({ direction }) =>
      new UI.FieldGroup(
        [
          new UI.Input('first', '', {
            placeholder: 'First name',
          }),
          new UI.Input('last', '', {
            placeholder: 'Last name',
          }),
        ],
        {
          direction,
        },
      ),
  ),
  Icon: define(
    'Icon(name, { label, size })',
    'Display a lightweight built-in glyph or custom text.',
    {
      name: choice('sparkle', [
        'check',
        'close',
        'plus',
        'arrow',
        'search',
        'sparkle',
        'info',
        'warning',
        'loading',
      ]),
      size: keys(UI.ui.tw.icon.sizes, 'lg'),
      label: text('Symbol'),
    },
    ({ name, ...options }) => new UI.Icon(name, options),
  ),
  Kbd: define(
    'Kbd(key)',
    'Render a keyboard key or shortcut.',
    {
      key: choice('⌘ K', ['⌘ K', 'Ctrl K', 'Enter', 'Esc', 'Tab']),
    },
    ({ key }) => new UI.Kbd(key),
  ),
  Progress: define(
    'Progress(value, { max, label, color, size, indeterminate })',
    'Visualize completion with a native progress element.',
    {
      value: number(60, [0, 20, 40, 60, 80, 100]),
      max: number(100, [100, 200]),
      color: colors(),
      size: keys(UI.ui.tw.progress.sizes, 'md'),
      indeterminate: flag(),
    },
    ({ value, ...options }) => new UI.Progress(value, options),
  ),
  ProgressGroup: define(
    'ProgressGroup(items)',
    'Group several labeled progress indicators.',
    {
      value: number(75, [0, 25, 50, 75, 100]),
    },
    ({ value }) =>
      new UI.ProgressGroup([
        {
          label: 'Design',
          value,
        },
        {
          label: 'Development',
          value: 55,
        },
      ]),
  ),
  Separator: define(
    'Separator({ orientation })',
    'Divide related regions horizontally or vertically.',
    {
      orientation: orientation(),
    },
    (props) => new Box(new UI.Separator(props)).class('grid h-20 w-full place-items-center'),
  ),
  Skeleton: define(
    'Skeleton({ width, height, radius })',
    'A placeholder while content is loading.',
    {
      width: choice('100%', ['25%', '50%', '75%', '100%']),
      height: choice('3rem', ['1rem', '2rem', '3rem', '6rem']),
      radius: choice('0.5rem', ['0', '0.5rem', '1rem', '9999px']),
    },
    (props) => new UI.Skeleton(props),
  ),
  Toggle: define(
    'Toggle(label, { pressed, onChange, color, variant, size, disabled })',
    'A button with a persistent pressed state.',
    {
      label: text('Favourite'),
      pressed: flag(true),
      color: colors(),
      variant: keys(UI.ui.tw.button.colors.primary, 'soft'),
      size: sizes(),
      disabled: flag(),
    },
    ({ label, ...options }) => new UI.Toggle(label, options),
  ),
  ToggleGroup: define(
    'ToggleGroup(toggles, { label, type, orientation, disabled })',
    'Group toggle buttons visually and semantically.',
    {
      orientation: orientation(),
      disabled: flag(),
      type: choice('single', ['single', 'multiple']),
    },
    (props) =>
      new UI.ToggleGroup(
        [
          new UI.Toggle('Bold', {
            pressed: true,
          }),
          new UI.Toggle('Italic'),
          new UI.Toggle('Code'),
        ],
        props,
      ),
    'The group exposes its type as metadata; selection ownership stays with the individual toggles.',
  ),
}
