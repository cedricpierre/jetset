import type { Content } from '../../dist/index.js'
import { AppShell } from './app-shell.js'

export class App extends AppShell {
  constructor(content: Content) {
    super(content)
    this.attr('data-ui', 'app')
  }
}
