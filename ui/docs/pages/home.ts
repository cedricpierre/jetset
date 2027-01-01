import { Box, reactive, Widget } from '../../../dist/index.js'
import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  Progress,
  Switch,
  TextInput,
} from '../../components/index.js'
import { groups } from '../catalog.js'
import { CodeBlock } from '../code-block.js'
import { componentDetails, componentPath } from '../component-pages.js'

export class HomePage extends Widget {
  override render() {
    const checked = reactive(true)
    const email = reactive('')
    const saved = reactive(false)
    return new Box(
      [
        new Box(
          [
            new Box([
              new Box('JETSET / UI', 'p').class('docs-eyebrow'),
              new Box(['Native interfaces.', new Box('Naturally reactive.', 'span')], 'h1'),
              new Box(
                'A collection of styled Jetset widgets for building interfaces directly on the DOM. Explore every component, change its options, and copy working JavaScript.',
                'p',
              ).class('docs-hero-description'),
              new Box([
                new Box('Explore components  →', 'a')
                  .attr('href', '#/docs/components')
                  .class('docs-primary-link'),
                new Box('View source', 'a')
                  .attr('href', 'https://github.com/cedricpierre/jetset')
                  .attr('target', '_blank')
                  .attr('rel', 'noreferrer')
                  .class('docs-secondary-link'),
              ]).class('docs-hero-actions'),
              new Box([
                new Box(
                  [String(Object.keys(componentDetails).length), new Box('Components', 'span')],
                  'div',
                ),
                new Box(['Native', new Box('DOM rendering', 'span')], 'div'),
                new Box(['1 API', new Box('Reactivity', 'span')], 'div'),
              ]).class('docs-hero-facts'),
            ]).class('docs-hero-copy'),
            new Box([
              new Box([
                new Box([
                  new Avatar('Ada Lovelace', {
                    size: 'lg',
                    chip: true,
                  }),
                  new Box([new Box('Workspace', 'strong'), new Box('Acme Studio', 'small')]).class(
                    'docs-demo-person',
                  ),
                ]).class('docs-demo-row'),
                new Badge('Active', {
                  color: 'success',
                  dot: true,
                }),
              ]).class('docs-demo-top'),
              new Box([
                new Box('Project settings', 'h2'),
                new Box('Manage notifications and your account.', 'p').class('docs-muted'),
                new Box(
                  [
                    new Box('Email address', 'span'),
                    new TextInput('email', email, {
                      placeholder: 'you@example.com',
                      type: 'email',
                    }),
                  ],
                  'label',
                ).class('docs-demo-field'),
                new Switch(checked, undefined, {
                  label: 'Notifications',
                  description: 'Receive project updates.',
                }),
                new Box(
                  [
                    new Checkbox(true, {
                      label: 'Keep me informed',
                    }),
                    'Keep me informed',
                  ],
                  'label',
                ).class('docs-demo-row'),
                new Box([new Box('Onboarding', 'span'), new Box('72%', 'strong')]).class(
                  'docs-demo-top',
                ),
                new Progress(72, {
                  color: 'primary',
                }),
                new Box([
                  new Button('Reset', {
                    color: 'neutral',
                    variant: 'outline',
                  }).on('click', () => {
                    email.value = ''
                    checked.value = true
                    saved.value = false
                  }),
                  new Button(() => (saved.value ? 'Saved' : 'Save changes'), {
                    trailingIcon: 'arrow',
                  }).on('click', () => {
                    saved.value = true
                  }),
                ]).class('docs-demo-actions'),
              ]).class('docs-demo-body'),
              new Box([new Box('●', 'span'), 'Live Jetset widgets — try the controls.']).class(
                'docs-demo-footer',
              ),
            ]).class('docs-hero-demo'),
          ],
          'section',
        ).class('docs-hero'),
        new Box(
          [
            new Box([
              new Box('Build from the primitives you need', 'h2'),
              new Box(
                'Components are organized by purpose, with a matching reference for every public widget.',
                'p',
              ).class('docs-muted'),
            ]).class('docs-home-section-heading'),
            new Box(
              groups.map(({ title, description, names }) =>
                new Box(
                  [
                    new Box([
                      new Box(title, 'h3'),
                      new Box(String(names.length), 'span').class('docs-category-count'),
                    ]).class('docs-catalog-card-title'),
                    new Box(description, 'p'),
                    new Box(names.slice(0, 3).map((name) => new Box(name, 'span'))).class(
                      'docs-category-samples',
                    ),
                  ],
                  'a',
                )
                  .attr('href', `#${componentPath(names[0])}`)
                  .class('docs-catalog-card docs-category-card'),
              ),
            ).class('docs-catalog-grid'),
          ],
          'section',
        ).class('docs-home-section'),
        new Box(
          [
            new Box([
              new Box('One reactive API', 'h2'),
              new Box(
                'Pass a literal or a reactive reference directly to the constructor. The widget keeps its DOM identity and updates the bound values.',
                'p',
              ).class('docs-muted'),
            ]),
            new CodeBlock(
              "import { reactive } from '@jetset/jetset'\nimport { Button } from './components/index.js'\n\nconst loading = reactive(false)\n\nnew Button('Save', { loading })\n  .on('click', () => {\n    loading.value = true\n  })",
            ),
          ],
          'section',
        ).class('docs-home-code'),
      ],
      'main',
    ).class('docs-home')
  }
}
