import { Application, Row, Button, Column, reactive, Text, Widget, Input } from '@jetset/jetset';

  const count = reactive(0);
  const min = reactive(0);

  const view = new Column([
      new Text('Jetset counter'),
      new Input('min',min).type('number').placeholder('min'),
      new Input('count',count).type('number').placeholder('value').attr('min',min),
      new Text(count),
      new Row([
          new Text('coucou'),
          new Text('ca va ?')
      ]).style({justifyContent: 'space-between'}),
      new Button('Increment').on('click', () => {
        count.value++
      }),
    ]).style({ gap: 12, padding: 24 })



new Application(view).mount('#app')
