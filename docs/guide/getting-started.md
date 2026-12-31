# Getting started

Jetset applications use native DOM elements and do not require a framework-specific compilation step. Use the existing repository build while the package is unpublished.

## Run the examples

Install the Bun version pinned in `package.json` and run these commands from the repository root.

```sh
bun install --frozen-lockfile
bun run build:pages
python3 -m http.server 8000 --bind 127.0.0.1 --directory pages-dist
```

Open [Jetset UI](http://127.0.0.1:8000/ui/) or the [quickstart](http://127.0.0.1:8000/quickstart/) in a browser. The generated browser bundle is located at `dist/index.js`.

## Your first widget

The public entry point is `@jetset/jetset`. The repository examples import the built browser bundle using relative paths.

```ts
import { Application, Box, Button, reactive, Text, Widget } from '@jetset/jetset'

class Counter extends Widget {
  count = reactive(0)

  override render() {
    return new Box([
      new Text(this.count),
      new Button('Increment').on('click', () => this.count.value++),
    ]).style({
      display: 'flex',
      flexDirection: 'column',
    })
  }
}

const app = new Application(new Counter()).mount('#app')
```

Provide an element with the ID `app` in the host HTML. The mount target may also be an existing DOM element.

Pressing the button increments the reactive count. Jetset updates the text in the browser without running the entire widget's `render()` again.

Call `app.unmount()` to remove the application and dispose of its mounted reactive subscriptions.

Continue with [widgets and composition](widgets.md) and [reactivity](reactivity.md).
