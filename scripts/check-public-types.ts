// Compile against generated declarations, not the source alias in tsconfig.json.
import { Box, Button, Input, type Reactive, reactive, type Widget } from '../dist/index.js'

const name: Reactive<string> = reactive('')
const displayName = reactive(() => name.value.toUpperCase())
const button: Widget<HTMLButtonElement> = new Button(displayName).attr('disabled', false)
const input: Widget<HTMLInputElement> = new Input('name', name, 'text')
new Box([button, input])

// @ts-expect-error Derived values must remain read-only in the public declarations.
displayName.value = 'changed'
// @ts-expect-error Native input values are strings.
new Input('name', reactive(123))
// @ts-expect-error The native button type must not widen to an arbitrary element.
const invalid: Widget<HTMLDivElement> = new Button('Invalid')
void invalid
