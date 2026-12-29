import {
  Application,
  Box,
  Button,
  Footer,
  Header,
  Heading,
  Main,
  Navigation,
  Paragraph,
  reactive,
  Section,
  Text,
  Widget,
} from './dist/index.js'

const repository = 'https://github.com/cedricpierre/jetset'
const documentation = `${repository}/tree/main/docs`

function link(label, href, className = '') {
  return new Box(label).tag('a').attr('href', href).class(className)
}

class Counter extends Widget {
  count = reactive(0)

  render() {
    return new Section([
      new Paragraph('Live example').class('eyebrow'),
      new Text(this.count).class('count').attr('aria-live', 'polite'),
      new Box([
        new Button('−1').attr('aria-label', 'Decrease count').on('click', () => this.count.value--),
        new Button('+1').attr('aria-label', 'Increase count').on('click', () => this.count.value++),
      ]).class('counter-controls'),
      new Button('Reset').class('reset').on('click', () => {
        this.count.value = 0
      }),
    ]).class('counter')
  }
}

const counterCode = `const count = reactive(0)

new Box([
  new Text(count),
  new Button('+1')
    .on('click', () => count.value++),
])`

function feature(title, description) {
  return new Section([
    new Heading(title, 2),
    new Paragraph(description),
  ]).class('feature')
}

new Application([
  new Header([
    link('jetset.', './', 'brand'),
    new Navigation([
      link('Documentation', documentation),
      link('Live demo', './example/'),
      link('GitHub', repository),
    ])
      .attr('aria-label', 'Main navigation')
      .class('nav'),
  ]).class('site-header'),
  new Main([
    new Section([
      new Box([
        new Paragraph('TypeScript · Native DOM').class('eyebrow'),
        new Heading('Build interfaces, not markup.').class('headline'),
        new Paragraph(
          'A widget-based framework with fine-grained reactivity, native browser elements and explicit lifecycles. No JSX. No virtual DOM.',
        ).class('intro'),
        new Box([
          link('Explore the live demo', './example/', 'primary'),
          link('Read the guide', documentation, 'secondary'),
        ]).class('actions'),
        new Paragraph('Early prototype · Unpublished on npm').class('status'),
      ]).class('hero-copy'),
      new Box([
        new Box([
          new Text('counter.ts').class('filename'),
          new Text('TypeScript').class('language'),
        ]).class('editor-bar'),
        new Box(new Box(counterCode).tag('code')).tag('pre').class('code'),
        new Counter(),
      ]).class('editor'),
    ]).class('hero'),
    new Section([
      feature(
        'Fine-grained reactivity',
        'Bind state directly to widgets. Computed values update lazily, and changes reach only subscribed DOM nodes.',
      ),
      feature(
        'Composable native widgets',
        'Create persistent TypeScript classes with explicit lifecycles. Keep visual design and layout in CSS.',
      ),
      feature(
        'Routing and shared state',
        'Build real applications with named routes, reactive stores, two-way bindings and native browser history.',
      ),
    ]).class('features'),
  ]).class('content'),
  new Footer([
    new Text('Jetset'),
    new Paragraph('An experimental open-source TypeScript framework.'),
    link('Source code', repository),
  ]).class('site-footer'),
]).mount('#app')
