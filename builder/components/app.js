import { AppShell } from './app-shell.js'

export class App extends AppShell {
  constructor(content) {
    super(content)
    this.attr('data-ui', 'app')
  }
}
