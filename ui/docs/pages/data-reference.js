import { Accordion, AccordionItem } from '../../components/index.js'
import { componentPage } from './component-doc.js'

export const AccordionDocsPage = componentPage({
  name: 'Accordion',
  category: 'Data',
  description: 'A collection of native expandable sections.',
  examples: [
    {
      title: 'Usage',
      imports: "import { Accordion } from './components/index.js'",
      create: () => {
        return new Accordion(
          [
            {
              title: 'What is Jetset?',
              content: 'A native DOM framework.',
              open: true,
            },
            {
              title: 'How do I style widgets?',
              content: 'Use CSS and shared design tokens.',
            },
          ],
          {
            multiple: false,
          },
        )
      },
    },
  ],
  api: [
    [
      'items',
      'object[]',
      'Each item has title, content and optional open state.',
    ],
    [
      'multiple',
      'boolean (true)',
      'Allow several sections to remain expanded.',
    ],
    [
      'label',
      'string (Accordion)',
      'Accessible group name.',
    ],
  ],
  notes:
    'Sections use native details/summary. With multiple false, opening one closes its siblings.',
  theme: 'ui.tw.accordion',
})

export const AccordionItemDocsPage = componentPage({
  name: 'AccordionItem',
  category: 'Data',
  description: 'One native expandable section, usable alone or within Accordion.',
  examples: [
    {
      title: 'Usage',
      imports: "import { AccordionItem } from './components/index.js'",
      create: () => {
        return new AccordionItem('Advanced settings', 'Additional configuration.', {
          open: true,
        })
      },
    },
  ],
  api: [
    [
      'title',
      'Content',
      'Summary content.',
    ],
    [
      'content',
      'Content',
      'Expandable body.',
    ],
    [
      'open',
      'boolean | reactive value | getter',
      'Initial or bound disclosure state.',
    ],
  ],
  notes: 'Use a clear summary. Native disclosure behavior is supplied by Details.',
  theme: 'ui.tw.accordion',
})
