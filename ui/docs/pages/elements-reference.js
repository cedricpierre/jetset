import { Box, reactive } from '../../../dist/index.js'
import { Avatar, Button, Collapsible, Progress, Skeleton, Toggle } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const AvatarDocsPage = componentPage({
  name: 'Avatar',
  category: 'Elements',
  description: 'A compact identity marker with an image, icon or initials.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box } from '@jetset/jetset'\nimport { Avatar } from './components/index.js'",
      create: () => {
        return new Box([
          new Avatar('Maya Chen'),
          new Avatar('Alex Rivera', {
            color: 'success',
            chip: true,
            size: 'lg',
          }),
          new Avatar('Guest', {
            icon: 'user',
            color: 'neutral',
          }),
        ]).class('flex flex-wrap items-center gap-3')
      },
    },
  ],
  api: [
    [
      'name',
      'string',
      'Used to derive up to two initials.',
    ],
    [
      'image / alt',
      'string',
      'Image URL and accessible description; alt defaults to name.',
    ],
    [
      'text / icon',
      'string',
      'Override initials or use a named icon.',
    ],
    [
      'color / size',
      'recipe keys',
      'Semantic color and preset dimensions.',
    ],
    [
      'chip',
      'boolean | color',
      'Optional status marker.',
    ],
  ],
  notes:
    'The fallback is used when no image is supplied; image-load failures do not automatically swap to initials. Use an accurate accessible name.',
  theme: 'ui.tw.avatar',
})

export const ProgressDocsPage = componentPage({
  name: 'Progress',
  category: 'Elements',
  description: 'A native progress indicator for measurable or pending work.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Button, Progress } from './components/index.js'",
      create: () => {
        const amount = reactive(35)
        return new Box([
          new Progress(amount, {
            label: 'Upload progress',
            color: 'success',
          }),
          new Button('Advance').on('click', () => {
            amount.value = Math.min(100, amount.value + 10)
          }),
          new Progress(0, {
            label: 'Waiting for response',
            indeterminate: true,
          }),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'value',
      'number | reactive value | getter',
      'Current progress.',
    ],
    [
      'max',
      'number (100)',
      'Upper bound.',
    ],
    [
      'label',
      'string',
      'Accessible name.',
    ],
    [
      'color / size',
      'recipe keys',
      'Color and height.',
    ],
    [
      'indeterminate',
      'boolean (false)',
      'Omit the native value while pending.',
    ],
  ],
  notes:
    'Use indeterminate progress when no meaningful completion fraction exists. The caller owns the progress value.',
  theme: 'ui.tw.progress',
})

export const ToggleDocsPage = componentPage({
  name: 'Toggle',
  category: 'Elements',
  description: 'A button that keeps track of a pressed or unpressed state.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Toggle } from './components/index.js'",
      create: () => {
        const pinned = reactive(false)
        return new Box([
          new Toggle('Pin item', {
            pressed: pinned,
          }),
          new Box(() => (pinned.value ? 'Pinned' : 'Not pinned'), 'p'),
          new Toggle('Unavailable', {
            disabled: true,
          }),
        ]).class('grid justify-items-start gap-3')
      },
    },
  ],
  api: [
    [
      'label',
      'Content',
      'Button content.',
    ],
    [
      'pressed',
      'boolean | reactive value | getter',
      'Initial or controlled pressed state; defaults to false.',
    ],
    [
      'onChange',
      '(pressed) => void',
      'Reports the requested next state.',
    ],
    [
      'color / variant / size',
      'recipe keys',
      'Button appearance.',
    ],
    [
      'disabled',
      'boolean',
      'Blocks user interaction.',
    ],
  ],
  notes:
    'A literal initial state is owned by the toggle. A writable reference is updated on click; a read-only source needs caller-managed updates through onChange.',
  theme: 'ui.tw.toggle + ui.tw.button',
})

export const CollapsibleDocsPage = componentPage({
  name: 'Collapsible',
  category: 'Elements',
  description: 'Reveal or hide a content region with native disclosure semantics.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box, reactive } from '@jetset/jetset'\nimport { Collapsible } from './components/index.js'",
      create: () => {
        const open = reactive(false)
        return new Box([
          new Collapsible('Shipping details', 'Delivery takes two business days.', {
            open,
          }),
          new Box(() => (open.value ? 'Expanded' : 'Collapsed'), 'p'),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'label',
      'Content',
      'Native summary content.',
    ],
    [
      'content',
      'Content',
      'Disclosure body.',
    ],
    [
      'open',
      'boolean | reactive value | getter',
      'Initial or bound open state.',
    ],
  ],
  notes:
    'The native details and summary elements provide disclosure behavior. Use a short, descriptive summary.',
  theme: 'ui.tw.collapsible',
})

export const SkeletonDocsPage = componentPage({
  name: 'Skeleton',
  category: 'Elements',
  description: 'Reserve space for content while it is being loaded.',
  examples: [
    {
      title: 'Usage',
      imports:
        "import { Box } from '@jetset/jetset'\nimport { Skeleton } from './components/index.js'",
      create: () => {
        return new Box([
          new Skeleton({
            width: '12rem',
            height: '1.25rem',
          }),
          new Skeleton({
            width: '100%',
            height: '0.75rem',
          }),
          new Skeleton({
            width: '70%',
            height: '0.75rem',
          }),
        ]).class('grid gap-3')
      },
    },
  ],
  api: [
    [
      'width',
      'CSS length (100%)',
      'Placeholder width.',
    ],
    [
      'height',
      'CSS length (1rem)',
      'Placeholder height.',
    ],
    [
      'radius',
      'CSS length',
      'Corner radius; defaults to the small radius token.',
    ],
  ],
  notes:
    'Skeletons are hidden from assistive technology. Announce loading on the containing region when necessary.',
  theme: 'ui.tw.skeleton',
})
