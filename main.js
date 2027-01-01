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
  toValue,
  Widget,
} from './dist/index.js'
import { highlight } from './ui/vendor/highlight.js'

class HighlightedSource extends Box {
  constructor(source, language = 'javascript') {
    super(undefined, 'code')
    this.class('hljs')
    this.bind(
      () => highlight(toValue(source), toValue(language)),
      (element, html) => {
        element.innerHTML = html
      },
    )
  }
}

const repository = 'https://github.com/cedricpierre/jetset'
const documentation = `${repository}/tree/main/docs`

function link(label, href, className = '') {
  return new Box(label, 'a').attr('href', href).class(className)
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
              .attr('disabled', () => !this.source.value)
              .on('click', () => void this.copySource())
              .class('copy-source'),
          ]).class('editor-bar'),
          new Box(
            new HighlightedSource(this.source, () => this.active.value.split('.').pop()),
            'pre',
          ).class('code'),
          new Box([
            new Text(this.status).attr('aria-live', 'polite'),
            new Box('Download file', 'a')
              .attr('href', () => files.find((file) => file.label === this.active.value)?.path)
              .attr('download', true),
          ]).class('source-status'),
        ]).class('editor'),
        new Box([
          new Box([
            new Text('Live preview').class('filename'),
            link('Open separately', './quickstart/', ''),
          ]).class('editor-bar'),
          new Box(undefined, 'iframe')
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

function counter() {
  const count = reactive(0)
  return new Box([
    new Heading(count),
    new Button('Increment').on('click', () => count.value++),
    new Button('Reset').on('click', () => (count.value = 0)),
  ])
}

function computed() {
  const quantity = reactive(1)
  const total = reactive(() => quantity.value * 12)
  return new Box([
    new Text(() => `Quantity: ${quantity.value}`),
    new Paragraph(() => `Total: €${total.value}`),
    new Button('Add one').on('click', () => quantity.value++),
  ])
}

function toggle() {
  const enabled = reactive(false)
  return new Box([
    new Paragraph(() => (enabled.value ? 'Enabled' : 'Disabled')),
    new Button('Toggle')
      .attr('aria-pressed', enabled)
      .on('click', () => (enabled.value = !enabled.value)),
  ])
}

function example(title, description, create) {
  return new Section([
    new Heading(title, 2),
    new Paragraph(description).class('example-note'),
    new Box([
      new Box(new Box(new HighlightedSource(create.toString()), 'pre').class('code')).class(
        'editor',
      ),
      new Box(create()).class('editor example-preview'),
    ]).class('example-grid'),
  ]).class('quickstart')
}

function codeExample(source) {
  return new Box([
    new Box('app.js', 'span').class('filename'),
    new Box(new HighlightedSource(source), 'pre').class('code'),
  ]).class('editor concept-code')
}

function concept(title, description, source, explanation) {
  return new Section([
    new Box([
      new Heading(title, 2).class('section-title'),
      new Paragraph(description).class('section-copy'),
    ]),
    codeExample(source),
    new Paragraph(explanation).class('example-note'),
  ]).class('concept-section')
}

const comparison = [
  [
    'UI definition',
    'Widget constructors',
    'Function components',
    'Components / setup()',
    'Compiled components',
    'Function components',
  ],
  [
    'Reactive state',
    'reactive(value)',
    'useState()',
    'ref() / reactive()',
    '$state',
    'createSignal()',
  ],
  [
    'Derived values',
    'reactive(getter)',
    'useMemo() / render calculations',
    'computed()',
    '$derived',
    'createMemo()',
  ],
  [
    'Watchers / effects',
    'watch()',
    'useEffect()',
    'watch() / watchEffect()',
    '$effect',
    'createEffect() / on()',
  ],
  [
    'Dependency tracking',
    'Automatic for reactive reads',
    'Explicit effect dependencies (or compiler optimizations)',
    'Automatic in computed() / watchEffect(); explicit watch sources',
    'Automatic in runes',
    'Automatic in reactive scopes',
  ],
  [
    'Callback memoization',
    'Ordinary functions; no render-driven memoization required',
    'useCallback() / React Compiler',
    'Ordinary functions in setup()',
    'Ordinary functions',
    'Ordinary functions',
  ],
  [
    'Initialization',
    'Constructor / widget lifecycle',
    'Component function and hooks',
    'setup() / <script setup>',
    'Component script',
    'Component function',
  ],
  [
    'Rendering model',
    'Persistent widgets',
    'Component re-render + reconciliation',
    'Component render effects + virtual DOM patching',
    'Compiled fine-grained updates',
    'Fine-grained reactive updates',
  ],
  ['Virtual DOM', 'No', 'Yes', 'Yes (standard renderer)', 'No', 'No'],
  [
    'Templates / markup',
    'None; standard JS / TS',
    'JSX (optional)',
    'HTML templates or JSX / render functions',
    'Svelte HTML-like templates',
    'JSX (usual)',
  ],
  [
    'Conditional UI',
    'when() / JavaScript',
    'JavaScript expressions in JSX',
    'v-if / v-else',
    '{#if}',
    '<Show> / JavaScript',
  ],
  [
    'Lists',
    'Reactive .map() with optional key',
    'Array.map() + key',
    'v-for + :key',
    '{#each}',
    '<For> / <Index>',
  ],
  ['Events', '.on() / native events', 'onClick / JSX props', '@click / v-on', 'onclick', 'onClick'],
  [
    'Build tooling',
    'Optional for JavaScript',
    'Typical for JSX; optional without it',
    'Typical for SFCs; optional with browser build',
    'Compiler required',
    'Typical for JSX',
  ],
]

function frameworkComparison() {
  const columns = ['Concept', 'Jetset', 'React', 'Vue', 'Svelte', 'Solid']
  return new Section([
    new Heading('How does Jetset compare?', 2).class('section-title'),
    new Paragraph(
      'Different approaches to the same problem. This table compares default programming models, not speed, maturity or ecosystem size. React Compiler can reduce manual memoization; Vue is shown with its Composition API, and Svelte with Svelte 5 runes. APIs in the same row serve similar purposes but do not necessarily have identical semantics.',
    ).class('section-copy'),
    new Box(
      new Box(
        [
          new Box(
            columns.map((name) => new Box(name, 'th').attr('scope', 'col')),
            'tr',
          ),
          ...comparison.map(
            (cells) =>
              new Box(
                cells.map((value, index) =>
                  index === 0 ? new Box(value, 'th').attr('scope', 'row') : new Box(value, 'td'),
                ),
                'tr',
              ),
          ),
        ],
        'table',
      ).class('comparison-table'),
    ).class('comparison-scroll'),
    new Paragraph(
      'Jetset trades templates and compiler transformations for explicit JavaScript composition. React, Vue, Svelte and Solid offer more mature ecosystems and tooling; choose according to the application, not a fictional universal winner.',
    ).class('example-note'),
  ]).class('comparison-section')
}

function feature(title, description) {
  return new Section([new Heading(title, 2), new Paragraph(description)]).class('feature')
}

const principles = [
  [
    'Native DOM',
    'Real browser elements, events and attributes. No virtual DOM or reconciliation pass.',
  ],
  [
    'Persistent widgets',
    'Real JavaScript classes and explicit lifecycles. State changes update bindings, not the entire component. No React-style hooks.',
  ],
  [
    'Fine-grained reactivity',
    'One API for writable state and lazy, cached derived values. Deep watchers, batching and identity-aware lists.',
  ],
  [
    'Pure JavaScript',
    'No JSX, TSX, template syntax or framework-specific compiler. JavaScript and TypeScript are the interface.',
  ],
  [
    'Zero external dependencies',
    'The framework needs no third-party runtime or type dependencies. Development tools stay development-only.',
  ],
  [
    'Build optional',
    'Use the ready-to-run ES module over HTTP. Your JavaScript application needs no bundler; TypeScript still needs transpilation.',
  ],
  [
    'CSS agnostic',
    'Native, unstyled primitives. Use your own CSS, utility library or design system.',
  ],
  [
    'Interoperable by design',
    'Access real DOM elements and integrate browser-native JavaScript libraries. Framework-specific components may need adapters.',
  ],
  [
    'Explicit by design',
    'Predictable widget composition, native events and managed reactive subscriptions. No hidden render loop or proprietary markup.',
  ],
]
new Application([
  new Header([
    link('jetset.', './', 'brand'),
    new Navigation([
      link('Documentation', documentation),
      link('UI', './ui/'),
      link('GitHub', repository),
    ])
      .attr('aria-label', 'Main navigation')
      .class('nav'),
  ]).class('site-header'),
  new Main([
    new Section([
      new Box([
        new Paragraph('JavaScript · TypeScript · Native DOM').class('eyebrow'),
        new Heading('Build reactive interfaces. Just JavaScript or TypeScript.').class('headline'),
        new Paragraph(
          'Jetset keeps UI simple: create widgets, connect reactive values, and let the framework update only what changed. No second language to learn.',
        ).class('intro'),
        new Paragraph(
          'No virtual DOM. No mandatory bundler. No JSX. Zero runtime dependencies.',
        ).class('hero-promise'),
        new Box([
          link('Explore Jetset UI', './ui/', 'primary'),
          link('Read the guide', documentation, 'secondary'),
        ]).class('actions'),
        new Paragraph('Early prototype · Unpublished on npm').class('status'),
      ]).class('hero-copy'),
    ]).class('hero'),
    new Section([
      new Heading('What Jetset does not require', 2).class('section-title'),
      new Paragraph(
        'Use the web platform directly. Jetset adds widgets and reactivity without imposing another language, rendering layer or application toolchain.',
      ).class('section-copy'),
      new Box([
        feature(
          'No virtual DOM',
          'Bindings update real DOM nodes directly. No virtual tree or general reconciliation pass.',
        ),
        feature(
          'No mandatory bundler',
          'Load the prebuilt ES module over HTTP and write standard browser JavaScript. Bundling is optional.',
        ),
        feature(
          'JavaScript or TypeScript',
          'Use either language with the same API. TypeScript adds static types and requires transpilation; JavaScript runs directly.',
        ),
        feature(
          'No JSX or templates',
          'Compose widgets with constructors, arrays, functions and ordinary JavaScript expressions.',
        ),
        feature(
          'No framework-specific compiler',
          'No custom syntax or compile-time transformations are required to make reactivity work.',
        ),
        feature(
          'Zero runtime dependencies',
          'The framework relies on JavaScript and browser APIs, not third-party runtime packages.',
        ),
        feature(
          'No component render loop',
          'Reactive changes update subscribed bindings. Structural changes mount or unmount the relevant widgets.',
        ),
        feature(
          'No imposed styling',
          'Use native CSS, utility classes or Jetset UI. Core widgets do not impose a visual theme.',
        ),
        feature(
          'Not a full-stack meta-framework',
          'Jetset is client-side, with routing and an optional persistent store. SSR and hydration are not implemented yet.',
        ),
      ]).class('principles-grid'),
    ]).class('principles'),
    concept(
      'The core concept: everything is a widget.',
      'A widget is an ordinary JavaScript object representing a real browser element. Construct it, compose it, and mount the application. No JSX or template markup.',
      `import { Application, Box, Button, Text } from '@jetset/jetset'

const app = new Box([
  new Text('Hello, Jetset!'),
  new Button('Say hello').on('click', () => alert('Hello!')),
])

new Application(app).mount('#app')`,
      'Each native widget owns its DOM element. Custom widgets can extend Widget and implement render(), without adding unnecessary wrapper elements.',
    ),
    concept(
      'One reactive() API. Two kinds of state.',
      'Pass a value for writable state. Pass a getter for a read-only, cached derived value. Dependencies are discovered automatically.',
      `import { Application, Box, Button, reactive, Text } from '@jetset/jetset'

const count = reactive(0)
const doubled = reactive(() => count.value * 2)

new Application(new Box([
  new Text(() => \`Count: \${count.value}\`),
  new Text(() => \`Double: \${doubled.value}\`),
  new Button('+1').on('click', () => count.value++),
])).mount('#app')`,
      'Updating count invalidates doubled and refreshes the subscribed text bindings. The widget tree is not rendered again. Derived values are computed on demand and cached until their dependencies change.',
    ),
    concept(
      'Reactivity follows the data, not a render cycle.',
      'Use ordinary objects, arrays, JavaScript expressions and native events. Widget modifiers accept plain values, reactive references or getters without asking the component to create extra state.',
      `import { Box, Button, reactive, Text } from '@jetset/jetset'\n\nconst user = reactive({ name: 'Ada', active: true })
const users = reactive([{ id: 1, name: 'Ada' }])

const view = new Box([
  new Text(user.name),
  new Button('Toggle').attr('aria-pressed', user.active)
    .on('click', () => user.active.value = !user.active.value),
  new Box(users.map((item) => new Text(item.name), 'id')),
])

user.name.value = 'Grace'
users.value.push({ id: 2, name: 'Lin' })`,
      'Changing a field updates its dependents. Reactive map() preserves widgets for retained keys, and when() handles conditional content without a wrapper. Both are part of Jetset, not additional rendering libraries.',
    ),
    frameworkComparison(),
    new Section([
      new Box([
        new Box([
          new Heading('Easy for humans. Easy for AI agents.', 2).class('section-title'),
          new Paragraph(
            'Jetset gives coding agents a small, explicit vocabulary. Generate ordinary JavaScript, edit the widgets that matter, and run the result directly in a browser.',
          ).class('section-copy'),
          link('Read the agent reference (llms.txt)', './llms.txt', 'secondary'),
        ]).class('agent-intro'),
        new Box([
          feature(
            'Generate',
            'Use familiar classes, native CSS, events and a single reactive API. No templates, hooks, compiler configuration or external runtime dependencies to learn.',
          ),
          feature(
            'Understand & edit',
            'UI structure, state, bindings and lifecycle are expressed in regular code. Agents can inspect a widget and change a targeted behavior without translating another syntax.',
          ),
          feature(
            'Run & verify',
            'Load the ES module over HTTP, inspect real DOM nodes, trigger native events and test visible changes. No mandatory application build pipeline.',
          ),
        ]).class('agent-workflow'),
      ]).class('agent-layout'),
    ]).class('agent-section'),
    new Section([
      new Heading('Less abstraction. More control.', 2).class('section-title'),
      new Box(principles.map(([title, description]) => feature(title, description))).class(
        'principles-grid',
      ),
    ]).class('principles'),
    new Section([
      new Heading('A component library built with Jetset.', 2).class('section-title'),
      new Paragraph(
        'Jetset UI is a token-driven component library built on Jetset. Explore its components, examples and typography through documentation composed from the library itself.',
      ).class('section-copy'),
      new Box([link('Explore Jetset UI', './ui/', 'primary')]).class('actions'),
    ]).class('ui-showcase'),
    example('Counter', 'Update a reactive value with native events.', counter),
    example('Computed values', 'Derive state without manual synchronization.', computed),
    example('Reactive attributes', 'Bind native attributes directly to reactive state.', toggle),
    new Quickstart(),
  ]).class('content'),
  new Footer([
    new Text('Jetset'),
    new Paragraph('An experimental open-source TypeScript framework.'),
    link('Source code', repository),
  ]).class('site-footer'),
]).mount('#app')
