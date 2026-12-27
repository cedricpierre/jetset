import { Application, Button, Column, reactive, Text, Widget } from '@jetset/jetset'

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
