import { reactive } from '@jetset/core'
import { Application, Widget } from '@jetset/dom'
import { Button, Column, Text } from '@jetset/ui'

class Counter extends Widget {
  private count = reactive(0)

  override render() {
    return new Column([
      new Text('Jetset counter'),
      new Text(this.count),
      new Button('Increment').on('click', () => {
        this.count.value++
      }),
    ]).style({ gap: 12, padding: 24 })
  }
}

new Application(new Counter()).mount('#app')
