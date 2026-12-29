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

const files = [
  {
    label: 'index.html',
    path: './quickstart/index.html',
  },
  {
    label: 'app.js',
    path: './quickstart/app.js',
  },
  {
    label: 'styles.css',
    path: './quickstart/styles.css',
  },
]

class Quickstart extends Widget {
  active = reactive('app.js')
  source = reactive('')
  status = reactive('')
  request

  async loadSource(file) {
    this.request?.abort()
    const request = new AbortController()
    this.request = request
    this.active.value = file.label
    this.source.value = ''
    this.status.value = 'Loading source…'
    try {
      const response = await fetch(file.path, {
        signal: request.signal,
      })
      if (!response.ok) throw new Error('Unable to load source')
      const source = await response.text()
      if (request.signal.aborted) return
      this.source.value = source
      this.status.value = ''
    } catch {
      if (!request.signal.aborted) this.status.value = 'Source unavailable. Use the download link.'
    }
  }

  onMount() {
    void this.loadSource(files.find((file) => file.label === this.active.value) ?? files[1])
  }

  onUnmount() {
    this.request?.abort()
  }

  async copySource() {
    try {
      await navigator.clipboard.writeText(this.source.value)
      this.status.value = 'Copied'
    } catch {
      this.status.value = 'Select the code or download the file instead.'
    }
  }

  render() {
    return new Section([
      new Box([
        new Heading('A complete application', 2),
        new Paragraph(
          'Try the task manager, then inspect the exact files that power it. No build step, JSX or templates.',
        ),
      ]).class('example-heading'),
      new Box([
        new Box([
          new Box([
            new Box(
              files.map((file) =>
                new Button(file.label)
                  .attr('aria-pressed', () => String(this.active.value === file.label))
                  .on('click', () => void this.loadSource(file)),
              ),
            ).class('file-tabs'),
            new Button('Copy')
              .disabled(() => !this.source.value)
              .on('click', () => void this.copySource())
              .class('copy-source'),
          ]).class('editor-bar'),
          new Box(new Box(this.source).tag('code')).tag('pre').class('code'),
          new Box([
            new Text(this.status).attr('aria-live', 'polite'),
            new Box('Download file')
              .tag('a')
              .attr('href', () => files.find((file) => file.label === this.active.value)?.path)
              .attr('download', true),
          ]).class('source-status'),
        ]).class('editor'),
        new Box([
          new Box([
            new Text('Live preview').class('filename'),
            link('Open separately', './quickstart/', ''),
          ]).class('editor-bar'),
          new Box()
            .tag('iframe')
            .attr('src', './quickstart/')
            .attr('title', 'Interactive task manager')
            .class('live-frame'),
        ]).class('editor'),
      ]).class('example-grid'),
      new Paragraph([
        'Run these three files in a folder served over HTTP, with the Jetset browser bundle at ../dist/index.js. ',
        link('Download the bundle', './dist/index.js').attr('download', 'index.js'),
        ' or build it from the repository.',
      ]).class('example-note'),
    ]).class('quickstart')
  }
}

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
      link('ERP demo', './example/'),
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
          link('Explore the ERP demo', './example/', 'primary'),
          link('Read the guide', documentation, 'secondary'),
        ]).class('actions'),
        new Paragraph('Early prototype · Unpublished on npm').class('status'),
      ]).class('hero-copy'),
    ]).class('hero'),
    new Quickstart(),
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
