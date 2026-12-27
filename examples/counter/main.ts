import { Application, Widget, reactive, Column, Text, Button } from '../../src/index.js'

class Counter extends Widget {
  private count = reactive(0)

  override render() {
    return Column([
      Text('Jetset counter'),
      Text(this.count),
      Button('Increment').on('click', () => { this.count.value++ })
    ]).style({ gap: 12, padding: 24 })
  }
}

new Application(new Counter()).mount('#app')
