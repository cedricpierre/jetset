import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { Button, designTokens } from '../../components/index.js'
import { choice, colors, define, flag, keys, sizes, text } from '../playground-controls.js'

const imports =
  "import { Box, reactive } from '@jetset/jetset'\nimport { Button, designTokens } from './components/index.js'"

export default {
  playground: define(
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
  examples: [
    {
      title: 'Color and variant',
      description: 'Color describes intent; variant changes the visual treatment.',
      imports,
      create: () =>
        new Box([
          new Button('Primary', {
            color: 'primary',
            variant: 'solid',
          }),
          new Button('Outline', {
            color: 'neutral',
            variant: 'outline',
          }),
          new Button('Success', {
            color: 'success',
            variant: 'soft',
          }),
          new Button('Ghost', {
            color: 'neutral',
            variant: 'ghost',
          }),
        ]).style({
          display: 'flex',
          flexWrap: 'wrap',
          gap: designTokens.space.small,
        }),
    },
    {
      title: 'Loading and disabled',
      description:
        'A caller-owned reference can change loading or disabled without replacing the button.',
      imports,
      create: () => {
        const pending = reactive(false)
        return new Box([
          new Button('Save', {
            loading: pending,
          }),
          new Button(() => (pending.value ? 'Stop loading' : 'Start loading'), {
            variant: 'outline',
          }).on('click', () => {
            pending.value = !pending.value
          }),
          new Button('Unavailable', {
            disabled: true,
          }),
        ]).class('flex flex-wrap gap-3')
      },
    },
    {
      title: 'Size and icons',
      imports,
      create: () =>
        new Box([
          new Button('Small', {
            size: 'sm',
          }),
          new Button('Launch', {
            size: 'lg',
            icon: 'sparkle',
            trailingIcon: 'arrow',
          }),
          new Button('', {
            icon: 'search',
            label: 'Search',
          }),
        ]).class('flex flex-wrap items-center gap-3'),
    },
  ],
  api: [
    ['content', 'Content', 'Button label or composed content.'],
    ['label', 'string', 'Accessible label, especially for icon-only buttons.'],
    ['active', 'boolean | reactive value | getter', 'Active style and aria-pressed state.'],
    ['leading / trailing', 'string | Content', 'Optional leading or trailing content.'],
    [
      'color',
      'primary | secondary | success | info | warning | error | neutral',
      'Semantic color family; accepts a string or reactive value.',
    ],
    [
      'variant',
      'solid | outline | soft | subtle | ghost | link',
      'Visual treatment for the selected color; accepts a string or reactive value.',
    ],
    [
      'size',
      'xs | sm | md | lg | xl',
      'Control dimensions and spacing; accepts a string or reactive value.',
    ],
    [
      'icon / leadingIcon / trailingIcon',
      'string | Widget',
      'Optional leading, trailing or icon-only content.',
    ],
    [
      'loading',
      'boolean | reactive value | getter',
      'Shows a loading marker and disables the button.',
    ],
    ['disabled', 'boolean | reactive value | getter', 'Uses the native disabled state.'],
    ['events', ".on('click', handler)", 'Use the native event API to register handlers.'],
  ],
  notes:
    'Button is a native action control, not a link. Use native event handlers and attr() for HTML attributes. Give icon-only buttons an accessible label; loading disables interaction.',
  theme: 'ui.tw.button',
}
