import { Application, Button, Column, Input, reactive, Text } from '@jetset/jetset'

const count = reactive('0')
const min = reactive('0')

const view = new Column([
  new Text('Jetset counter'),
  new Input('min', min, 'number').placeholder('min'),
  new Input('count', count, 'number')
    .placeholder('value')
    .attr('min', () => min.value || undefined),
  new Text(count),
  new Button('Increment').on('click', () => {
    count.value = String(Number(count.value) + 1)
  }),
])
new Application(view).mount('#app')
