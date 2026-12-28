import { Box, Button, Link, reactive, Widget, watch } from '../dist/index.js'
import { styles } from './styles.js'

class Menu extends Widget {
  #mode = reactive('light')

  #navLink(label, name) {
    return new Link(label).to(name).class(styles.link.nav)
  }

  onMount() {
    watch(this.#mode, (value) => {
      window.document.documentElement.classList.toggle('dark', value === 'dark')
    })
  }

  render() {
    return new Box([
      new Box('Jetset · JavaScript Example')
        .tag('p')
        .class(styles.text.accent)
        .class('font-semibold'),
      new Box([
        this.#navLink('Profile', 'profile'),
        this.#navLink('Products', 'products'),
      ])
        .tag('nav')
        .attr('aria-label', 'Main navigation')
        .class('flex flex-wrap gap-2'),
      new Button('Dark mode')
        .class(styles.button.secondary)
        .attr('aria-pressed', () => String(this.#mode.value === 'dark'))
        .on('click', () => {
          this.#mode.value = this.#mode.value === 'light' ? 'dark' : 'light'
        }),
    ]).class('mb-6 flex flex-wrap items-center justify-between gap-3')
  }
}

export default Menu
