import {
  Application,
  Box,
  Button,
  Checkbox,
  Form,
  Heading,
  Input,
  Label,
  List,
  ListItem,
  Paragraph,
  reactive,
  Text,
  Widget,
  when,
} from '../dist/index.js'

class TaskApp extends Widget {
  tasks = reactive([
    {
      id: 1,
      title: 'Review purchase orders',
      done: true,
    },
    {
      id: 2,
      title: 'Update inventory',
      done: false,
    },
    {
      id: 3,
      title: 'Contact a customer',
      done: false,
    },
  ])
  nextId = 4
  draft = reactive('')
  filter = reactive('All')
  remaining = reactive(() => this.tasks.value.filter((task) => !task.done).length)
  visible = reactive(() =>
    this.tasks.value.filter(
      (task) => this.filter.value === 'All' || task.done === (this.filter.value === 'Done'),
    ),
  )

  addTask() {
    const title = this.draft.value.trim()
    if (!title) return
    this.tasks.value.push({
      id: this.nextId++,
      title,
      done: false,
    })
    this.draft.value = ''
  }

  render() {
    return new Box([
      new Heading('My tasks'),
      new Paragraph(() => `${this.remaining.value} tasks remaining`).attr('aria-live', 'polite'),
      new Form([
        new Input('task', this.draft)
          .attr('placeholder', 'Add a new task…')
          .attr('aria-label', 'New task'),
        new Button('Add').attr('type', 'submit').attr('disabled', () => !this.draft.value.trim()),
      ])
        .on('submit', (event) => {
          event.preventDefault()
          this.addTask()
        })
        .class('add-task'),
      new Box(
        [
          'All',
          'Active',
          'Done',
        ].map((filter) =>
          new Button(filter)
            .attr('aria-pressed', () => String(this.filter.value === filter))
            .on('click', () => {
              this.filter.value = filter
            }),
        ),
      ).class('filters'),
      new List(
        this.visible.map(
          (task) =>
            new ListItem([
              new Label([
                new Checkbox(task.done),
                new Text(task.title),
              ]).class(() => (task.done.value ? 'completed' : '')),
              new Button('Remove')
                .attr('aria-label', () => `Remove ${task.title.value}`)
                .on('click', () => {
                  const index = this.tasks.value.findIndex((item) => item.id === task.id.value)
                  if (index >= 0) this.tasks.value.splice(index, 1)
                }),
            ]),
        ),
      ),
      when(
        () => this.visible.value.length === 0,
        () => new Paragraph('No tasks match this filter.'),
      ),
    ]).class('task-app')
  }
}

new Application(new TaskApp()).mount('#app')
