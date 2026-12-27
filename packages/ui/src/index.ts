import { isReactive } from '@jetset/core'
import { Widget, type Content, type Value } from '@jetset/dom'

export class Box extends Widget<HTMLDivElement> {
  constructor(content: Content = []) {
    super(content, 'div')
  }
}

export class Column extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ display: 'flex', flexDirection: 'column' })
  }
}

export class Row extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ display: 'flex', flexDirection: 'row' })
  }
}

export class Text extends Widget<HTMLSpanElement> {
  constructor(content: Content = '') {
    super(content, 'span')
  }
}

export class Button extends Widget<HTMLButtonElement> {
  constructor(content: Content = '') {
    super(content, 'button')
    this.type('button')
  }

  type(value: Value<HTMLButtonElement['type']>): this { return this.attr('type', value) }
  disabled(value: Value<boolean> = true): this { return this.attr('disabled', value) }
  name(value: Value<string>): this { return this.attr('name', value) }
  value(value: Value<string>): this { return this.attr('value', value) }
}

type InputType = 'button' | 'checkbox' | 'color' | 'date' | 'datetime-local' | 'email' | 'file'
  | 'hidden' | 'image' | 'month' | 'number' | 'password' | 'radio' | 'range' | 'reset'
  | 'search' | 'submit' | 'tel' | 'text' | 'time' | 'url' | 'week'

export class Input extends Widget<HTMLInputElement> {
  constructor(value?: Value<string>) {
    super([], 'input')
    if (value === undefined) return

    this.bind(value, (element, next) => {
      if (element.value !== next) element.value = next
    })
    if (typeof value === 'object' && isReactive(value)) {
      this.on('input', () => { if (this.element) value.value = this.element.value })
    }
  }

  type(value: Value<InputType>): this { return this.attr('type', value) }
  name(value: Value<string>): this { return this.attr('name', value) }
  placeholder(value: Value<string>): this { return this.attr('placeholder', value) }
  autocomplete(value: Value<string>): this { return this.attr('autocomplete', value) }
  required(value: Value<boolean> = true): this { return this.attr('required', value) }
  disabled(value: Value<boolean> = true): this { return this.attr('disabled', value) }
  readOnly(value: Value<boolean> = true): this { return this.attr('readonly', value) }
}

export class Checkbox extends Widget<HTMLInputElement> {
  constructor(checked?: Value<boolean>) {
    super([], 'input')
    this.attr('type', 'checkbox')
    if (checked === undefined) return

    this.bind(checked, (element, next) => { element.checked = next })
    if (typeof checked === 'object' && isReactive(checked)) {
      this.on('change', () => { if (this.element) checked.value = this.element.checked })
    }
  }

  name(value: Value<string>): this { return this.attr('name', value) }
  value(value: Value<string>): this { return this.attr('value', value) }
  required(value: Value<boolean> = true): this { return this.attr('required', value) }
  disabled(value: Value<boolean> = true): this { return this.attr('disabled', value) }
}

export class Link extends Widget<HTMLAnchorElement> {
  constructor(content: Content = '') {
    super(content, 'a')
  }

  href(value: Value<string>): this { return this.attr('href', value) }
  target(value: Value<string>): this { return this.attr('target', value) }
  rel(value: Value<string>): this { return this.attr('rel', value) }
}

export class Image extends Widget<HTMLImageElement> {
  constructor(source: Value<string>) {
    super([], 'img')
    this.src(source)
  }

  src(value: Value<string>): this { return this.attr('src', value) }
  alt(value: Value<string>): this { return this.attr('alt', value) }
  loading(value: Value<HTMLImageElement['loading']>): this { return this.attr('loading', value) }
}

export class Form extends Widget<HTMLFormElement> {
  constructor(content: Content = []) {
    super(content, 'form')
  }

  action(value: Value<string>): this { return this.attr('action', value) }
  method(value: Value<'get' | 'post' | 'dialog'>): this { return this.attr('method', value) }
  autocomplete(value: Value<'on' | 'off'>): this { return this.attr('autocomplete', value) }
  noValidate(value: Value<boolean> = true): this { return this.attr('novalidate', value) }
}
