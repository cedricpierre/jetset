import { type Content, type Value, Widget } from '../../dom/src/index.js'

export class Summary extends Widget {
  constructor(content: Content = []) {
    super(content, 'summary')
  }
}

export class Picture extends Widget {
  constructor(content: Content = []) {
    super(content, 'picture')
  }
}

export class Figure extends Widget {
  constructor(content: Content = []) {
    super(content, 'figure')
  }
}

export class FigureCaption extends Widget {
  constructor(content: Content = []) {
    super(content, 'figcaption')
  }
}

export class Code extends Widget {
  constructor(content: Content = []) {
    super(content, 'code')
  }
}

export class Preformatted extends Widget<HTMLPreElement> {
  constructor(content: Content = []) {
    super(content, 'pre')
  }
}

export class DescriptionList extends Widget<HTMLDListElement> {
  constructor(content: Content = []) {
    super(content, 'dl')
  }
}

export class DescriptionTerm extends Widget {
  constructor(content: Content = []) {
    super(content, 'dt')
  }
}

export class DescriptionDetails extends Widget {
  constructor(content: Content = []) {
    super(content, 'dd')
  }
}

export class Time extends Widget<HTMLTimeElement> {
  constructor(content: Content = []) {
    super(content, 'time')
  }
  dateTime(value: Value<string>): this {
    return this.attr('datetime', value)
  }
}

export class Abbreviation extends Widget {
  constructor(content: Content = []) {
    super(content, 'abbr')
  }
  title(value: Value<string>): this {
    return this.attr('title', value)
  }
}

export class OptionGroup extends Widget<HTMLOptGroupElement> {
  constructor(content: Content = []) {
    super(content, 'optgroup')
  }
  label(value: Value<string>): this {
    return this.attr('label', value)
  }
  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
}

export class Quote extends Widget {
  constructor(content: Content = [], inline = false) {
    super(content, inline ? 'q' : 'blockquote')
  }
  cite(value: Value<string>): this {
    return this.attr('cite', value)
  }
}

export class Divider extends Widget<HTMLHRElement> {
  constructor() {
    super([], 'hr')
  }
}

export class LineBreak extends Widget<HTMLBRElement> {
  constructor() {
    super([], 'br')
  }
}

export class Details extends Widget<HTMLDetailsElement> {
  constructor(content: Content = [], open?: Value<boolean>) {
    super(content, 'details')
    if (open !== undefined) this.bind(open, 'open', 'toggle', { skipEqual: true })
  }
}

export class Dialog extends Widget<HTMLDialogElement> {
  constructor(content: Content = []) {
    super(content, 'dialog')
  }
  showModal(): void {
    this.element?.showModal()
  }
  show(): void {
    this.element?.show()
  }
  close(returnValue?: string): void {
    this.element?.close(returnValue)
  }
}

export class Progress extends Widget<HTMLProgressElement> {
  constructor(value?: Value<number>, max: Value<number> = 1) {
    super([], 'progress')
    this.attr('max', max)
    if (value !== undefined) this.attr('value', value)
  }
}

export class Meter extends Widget<HTMLMeterElement> {
  constructor(value: Value<number>, min: Value<number> = 0, max: Value<number> = 1) {
    super([], 'meter')
    this.attr('min', min).attr('max', max).attr('value', value)
  }
  low(value: Value<number>): this {
    return this.attr('low', value)
  }
  high(value: Value<number>): this {
    return this.attr('high', value)
  }
  optimum(value: Value<number>): this {
    return this.attr('optimum', value)
  }
}

export class Option extends Widget<HTMLOptionElement> {
  constructor(value: Value<string>, label: Value<string> = value) {
    super(label, 'option')
    this.attr('value', value)
  }
  disabled(value: Value<boolean> = true): this {
    return this.attr('disabled', value)
  }
  selected(value: Value<boolean> = true): this {
    return this.attr('selected', value)
  }
}
