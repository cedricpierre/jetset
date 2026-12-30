import { Box, reactive, Widget } from '../dist/index.js'
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Card,
  ChatMessage,
  ChatPrompt,
  Checkbox,
  Chip,
  ColorModeSelect,
  ContentNavigation,
  DashboardPanel,
  designTokens,
  Editor,
  EditorToolbar,
  FormField,
  Heading,
  installTheme,
  PageHero,
  Paragraph,
  PricingPlan,
  Progress,
  ProseBlockquote,
  ProseCode,
  Radio,
  Select,
  Separator,
  Skeleton,
  Slider,
  Stepper,
  Switch,
  Table,
  Tabs,
  Textarea,
  TextInput,
  Timeline,
  Toggle,
  Tooltip,
  UIButton,
  User,
  ui,
} from './components/index.js'

export class StudioApp extends Widget {
  constructor() {
    super()
    installTheme()
    this.activeTab = reactive('Overview')
  }

  section(title, description, content) {
    return new Box(
      [
        new Heading(title, 2),
        new Paragraph(description),
        content,
      ],
      'section',
    ).style({
      display: 'grid',
      gap: designTokens.space.medium,
    })
  }

  render() {
    const palette = new Box(
      [
        ...[
          'primary',
          'secondary',
          'success',
          'info',
          'warning',
          'error',
        ].map((name) =>
          new Box(
            [
              new Box('', 'span').style({
                display: 'block',
                height: '3.2rem',
                borderRadius: designTokens.radius.control,
                backgroundColor: designTokens.color[name],
              }),
              new Box(name, 'strong').style(ui.text.label),
              new ProseCode(`--ui-color-${name}`),
            ],
            'div',
          ).style({
            display: 'grid',
            gap: '0.5rem',
          }),
        ),
      ],
      'div',
    ).style(ui.layout.grid)

    const controls = new Box(
      [
        new Box(
          [
            new UIButton('Primary action', {
              color: 'primary',
              variant: 'solid',
            }),
            new UIButton('Secondary', {
              color: 'secondary',
              variant: 'solid',
            }),
            new UIButton('Outline', {
              color: 'neutral',
              variant: 'outline',
            }),
            new UIButton('Quiet', {
              color: 'neutral',
              variant: 'ghost',
            }),
            new UIButton('Delete', {
              color: 'error',
              variant: 'solid',
            }),
          ],
          'div',
        ).style({
          display: 'flex',
          flexWrap: 'wrap',
          gap: designTokens.space.small,
        }),
        new FormField(
          'Email address',
          new TextInput('email', '', {
            placeholder: 'you@example.com',
          }),
          {
            hint: 'We only use this for account updates.',
          },
        ),
        new FormField(
          'Plan',
          new Select(
            'plan',
            [
              [
                'Starter',
                'starter',
              ],
              [
                'Pro',
                'pro',
              ],
              [
                'Team',
                'team',
              ],
            ],
            'pro',
          ),
        ),
        new FormField(
          'Message',
          new Textarea('', {
            placeholder: 'Write a message…',
          }),
        ),
        new Box(
          [
            new Checkbox(false, {
              label: 'Accept terms',
            }),
            new Radio('billing', 'monthly', 'monthly'),
            new Switch(true),
          ],
          'div',
        ).style({
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
        }),
        new Slider('volume', '42', {
          min: 0,
          max: 100,
        }),
      ],
      'div',
    ).style({
      display: 'grid',
      gap: designTokens.space.medium,
      maxWidth: '42rem',
    })

    const people = new Table(
      [
        'Name',
        'Role',
        'Status',
      ],
      [
        [
          'Olivia Rhye',
          'Product designer',
          'Active',
        ],
        [
          'Phoenix Baker',
          'Engineering',
          'Invited',
        ],
        [
          'Lana Steiner',
          'Marketing',
          'Active',
        ],
      ],
    )

    const content = new Box(
      [
        this.section(
          'Theme colors',
          'Semantic color aliases are centralized and shared by every component.',
          palette,
        ),
        new Separator(),
        this.section(
          'Element',
          'Buttons, badges, cards, avatars, alerts and status.',
          new Box(
            [
              new Box(
                [
                  new Badge('Primary'),
                  new Badge('Success', {
                    color: 'success',
                  }),
                  new Badge('Warning', {
                    color: 'warning',
                  }),
                  new Badge('Error', {
                    color: 'error',
                  }),
                ],
                'div',
              ).style(ui.layout.row),
              new Box(
                [
                  new Chip('Design system'),
                  new Chip('Removable', {
                    removable: true,
                  }),
                  new Avatar('Ada Lovelace'),
                  new User('Maya Chen', {
                    description: 'Design engineer',
                  }),
                ],
                'div',
              ).style({
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }),
              new Alert('Everything is up to date', 'Your design tokens are loaded and ready.', {
                color: 'success',
              }),
            ],
            'div',
          ).style({
            display: 'grid',
            gap: designTokens.space.medium,
          }),
        ),
        new Separator(),
        this.section(
          'Form',
          'Form controls use the same semantic field, focus and validation tokens.',
          controls,
        ),
        new Separator(),
        this.section(
          'Navigation',
          'Navigation patterns stay native and keyboard-accessible.',
          new Box(
            [
              new Breadcrumb([
                {
                  label: 'Components',
                  href: '#',
                },
                {
                  label: 'Navigation',
                  href: '#',
                },
                {
                  label: 'Tabs',
                },
              ]),
              new Tabs(
                [
                  {
                    label: 'Overview',
                    value: 'Overview',
                  },
                  {
                    label: 'Activity',
                    value: 'Activity',
                  },
                  {
                    label: 'Settings',
                    value: 'Settings',
                  },
                ],
                this.activeTab.value,
                (value) => {
                  this.activeTab.value = value
                },
              ),
              new Stepper(
                [
                  'Account',
                  'Profile',
                  'Finish',
                ],
                1,
              ),
            ],
            'div',
          ).style({
            display: 'grid',
            gap: designTokens.space.medium,
          }),
        ),
        new Separator(),
        this.section(
          'Data display',
          'Composable presentation patterns for records and progress.',
          new Box(
            [
              people,
              new Progress(68, {
                label: 'Project completion',
              }),
              new Timeline([
                {
                  time: '10:24',
                  title: 'Deployment complete',
                  description: 'The production build is ready.',
                },
                {
                  time: '09:48',
                  title: 'Checks passed',
                  description: 'All 205 tests passed.',
                },
              ]),
              new Accordion([
                {
                  title: 'How are tokens applied?',
                  content:
                    'Components read semantic style recipes from the central UI configuration.',
                },
                {
                  title: 'Can the theme be changed?',
                  content: 'Update the app config and token values once for a consistent change.',
                },
              ]),
            ],
            'div',
          ).style({
            display: 'grid',
            gap: designTokens.space.medium,
          }),
        ),
        new Separator(),
        this.section(
          'Typography',
          'A restrained type scale, readable prose and semantic code styles.',
          new Card([
            new Heading('Build interfaces with Jetset', 1),
            new Paragraph(
              'A small, native component system shaped by a shared theme. Components are individual classes and consume tokens instead of carrying utility classes.',
            ),
            new ProseBlockquote('Good defaults make consistent interfaces easier to build.'),
            new Tooltip('Design tokens', 'Shared values for color, spacing, typography and shape.'),
            new ProseCode('ui.button.colors.primary.solid'),
          ]),
        ),
        new Separator(),
        this.section(
          'Loading states',
          'Skeletons provide calm placeholders while content is loading.',
          new Box(
            [
              new Skeleton({
                width: '12rem',
                height: '1rem',
              }),
              new Skeleton({
                width: '100%',
                height: '5rem',
                radius: designTokens.radius.card,
              }),
            ],
            'div',
          ).style({
            display: 'grid',
            gap: designTokens.space.small,
            maxWidth: '30rem',
          }),
        ),
        new Separator(),
        this.section(
          'Page & dashboard',
          'Page sections, dashboard panels and theme selection compose from the same primitives.',
          new Box(
            [
              new PageHero(
                'Ship a clear interface',
                'Composable hero content and actions for product pages.',
                [
                  new UIButton('Get started', {
                    color: 'primary',
                    variant: 'solid',
                  }),
                ],
              ),
              new Box(
                [
                  new DashboardPanel([
                    new Heading('Monthly revenue', 3),
                    new Heading('$48,290', 2),
                    new Progress(72),
                  ]),
                  new DashboardPanel([
                    new Heading('Active users', 3),
                    new Heading('2,840', 2),
                    new Badge('+12.5%', {
                      color: 'success',
                    }),
                  ]),
                  new ColorModeSelect('dark'),
                ],
                'div',
              ).style(ui.layout.grid),
              new PricingPlan(
                'Pro',
                '$18 / month',
                [
                  'Unlimited projects',
                  'Team access',
                  'Priority support',
                ],
                new UIButton('Choose Pro', {
                  color: 'primary',
                  variant: 'solid',
                }),
              ),
            ],
            'div',
          ).style(ui.layout.stack),
        ),
        new Separator(),
        this.section(
          'Chat, editor & docs',
          'Integration-facing components expose native, composable building blocks without requiring a Vue runtime.',
          new Box(
            [
              new ChatMessage('The new component theme is ready.', {
                name: 'Jetset assistant',
              }),
              new ChatPrompt('', {
                placeholder: 'Ask a question…',
              }),
              new Editor('## Start writing\n\nUse the toolbar to format your content.'),
              new EditorToolbar([
                new Toggle('Bold'),
                new Toggle('Italic'),
                new Toggle('Code'),
              ]),
              new ContentNavigation([
                {
                  label: 'Getting started',
                },
                {
                  label: 'Design tokens',
                },
                {
                  label: 'Components',
                },
              ]),
            ],
            'div',
          ).style(ui.layout.stack),
        ),
      ],
      'main',
    ).style({
      display: 'grid',
      gap: '2rem',
      padding: '2rem 0 5rem',
    })

    return new Box(
      [
        new Box(
          [
            new Box('jetset', 'a').attr('href', '../').style({
              ...ui.text.heading,
              color: designTokens.color.primary,
              textDecoration: 'none',
            }),
            new Box('UI', 'span').style({
              ...ui.text.label,
              color: designTokens.color.muted,
            }),
            new Badge('v0 · Native components'),
          ],
          'header',
        ).style({
          ...ui.layout.page,
          display: 'flex',
          alignItems: 'center',
          gap: '0.8rem',
          minHeight: '4.5rem',
          borderBottom: `1px solid ${designTokens.color.line}`,
        }),
        new Box(
          [
            new Box(
              [
                new Badge('JETSET COMPONENT STUDIO', {
                  color: 'primary',
                }),
                new Heading('A design system,\nmade native.', 1),
                new Paragraph(
                  'Nuxt UI-inspired components rebuilt as Jetset widgets. One component per file, semantic tokens in one config, and no utility-class strings in component code.',
                ),
              ],
              'div',
            ).style({
              display: 'grid',
              justifyItems: 'start',
              gap: '1rem',
              maxWidth: '42rem',
            }),
            new Card([
              new Heading('Shared by every component', 3),
              new Box(
                [
                  'Color aliases',
                  'Typography',
                  'Radius',
                  'Spacing',
                  'Focus ring',
                ].map((label) => new Badge(label)),
                'div',
              ).style({
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }),
            ]),
          ],
          'section',
        ).style({
          ...ui.layout.page,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 22rem), 1fr))',
          alignItems: 'center',
          gap: '2rem',
          padding: '4rem 0 2rem',
        }),
        content.style(ui.layout.page),
      ],
      'div',
    ).style(ui.layout.app)
  }
}
