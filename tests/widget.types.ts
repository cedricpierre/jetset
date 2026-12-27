import { reactive } from '@jetset/core'
import { Application, Widget, type Content, type Value } from '@jetset/dom'
import { Box, Row, Column, Text, Button, Input, Checkbox, Link, Image, Form } from '@jetset/ui'
import { Checkbox as JetsetCheckbox, Form as JetsetForm } from '@jetset/jetset'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false
type Assert<T extends true> = T

class PrimaryButton extends Button {
  constructor(content: Content) {
    super(content)
    this.class('btn-primary')
  }

  primary() { return this }
}

class TextArea extends Widget<HTMLTextAreaElement> {
  constructor(value: Value<string>) {
    super([], 'textarea')
    this.bind(value, (element, next) => { element.value = next })
  }
}

const email = reactive('')
const loading = reactive(false)
const input = new Input(email).tag('input').type('email').required().autocomplete('email').disabled(loading).key('email')
const button = new PrimaryButton('Sign in').type('submit').disabled(() => loading.value).when(true)
  .on('click', event => { const mouse: MouseEvent = event; mouse.preventDefault() }).primary()
const form = new Form([new Text('Welcome back'), input, button, new TextArea(() => email.value)])
  .method('post').on('submit', event => { const submit: SubmitEvent = event; submit.preventDefault() })
const application = new Application(new Column([form])).class('app')

export type WidgetTypes = [
  Assert<Equal<typeof application, Application>>,
  Assert<Equal<typeof input, Input>>,
  Assert<Equal<typeof button, PrimaryButton>>,
  Assert<Equal<typeof form, Form>>,
  Assert<Equal<Box['element'], HTMLDivElement | undefined>>,
  Assert<Equal<Row['element'], HTMLDivElement | undefined>>,
  Assert<Equal<Column['element'], HTMLDivElement | undefined>>,
  Assert<Equal<Text['element'], HTMLSpanElement | undefined>>,
  Assert<Equal<Button['element'], HTMLButtonElement | undefined>>,
  Assert<Equal<Input['element'], HTMLInputElement | undefined>>,
  Assert<Equal<Checkbox['element'], HTMLInputElement | undefined>>,
  Assert<Equal<Link['element'], HTMLAnchorElement | undefined>>,
  Assert<Equal<Image['element'], HTMLImageElement | undefined>>,
  Assert<Equal<Form['element'], HTMLFormElement | undefined>>,
  Assert<Equal<TextArea['element'], HTMLTextAreaElement | undefined>>,
  Assert<Equal<typeof JetsetCheckbox, typeof Checkbox>>,
  Assert<Equal<typeof JetsetForm, typeof Form>>
]

input.element?.focus()
// @ts-expect-error The native element is owned by the widget.
input.element = document.createElement('input')
// @ts-expect-error An Input cannot be retagged to an incompatible native element.
input.tag('div')
// @ts-expect-error A typed native widget must declare its compatible tag.
new Widget<HTMLInputElement>()
// @ts-expect-error The former factory syntax is unsupported.
Button('Sign in')
// @ts-expect-error Disabled is specific to form controls.
new Widget().disabled()
// @ts-expect-error Anchor navigation modifiers are not input modifiers.
input.href('/login')
