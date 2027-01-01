import type { Content, Reactive } from '../../dist/index.js'
import { ui } from '../components/index.js'

export type ControlValue = string | number | boolean | null | readonly ControlValue[]

export interface Control {
  initial: ControlValue
  values?: readonly ControlValue[]
  structural?: boolean | undefined
}

export interface PlaygroundDefinition {
  signature: string
  description: string
  controls: Record<string, Control>
  create: (props: never) => Content
  notes?: string | undefined
}

type PlaygroundProps<T extends Record<string, Control>> = {
  [K in keyof T]: T[K] extends { structural: true } ? T[K]['initial'] : Reactive<T[K]['initial']>
}

export const text = (initial: string) => ({
  initial,
})
interface Choice<T, Structural extends boolean> {
  initial: T
  values: readonly T[]
  structural: Structural
}

export function choice<const T extends ControlValue>(
  initial: T,
  values: readonly T[],
  structural: true,
): Choice<T, true>
export function choice<const T extends ControlValue>(
  initial: T,
  values: readonly T[],
  structural?: false,
): Choice<T, false>
export function choice<T extends ControlValue>(
  initial: T,
  values: readonly T[],
  structural = false,
): Choice<T, boolean> {
  return { initial, values, structural }
}

export function flag(initial: boolean, structural: true): Choice<boolean, true>
export function flag(initial?: boolean, structural?: false): Choice<boolean, false>
export function flag(initial = false, structural = false): Choice<boolean, boolean> {
  return { initial, values: [false, true], structural }
}

export const number: {
  <const T extends number>(initial: T, values: readonly T[], structural: true): Choice<T, true>
  (initial: number, values: readonly number[], structural?: false): Choice<number, false>
} = choice
export const keys = <T extends object>(recipe: T, initial: Extract<keyof T, string>) =>
  choice(initial, Object.keys(recipe) as Extract<keyof T, string>[])
export const colors = (initial: keyof typeof ui.tw.button.colors = 'primary') =>
  keys(ui.tw.button.colors, initial)
export const sizes = (initial: keyof typeof ui.tw.button.sizes = 'md') =>
  keys(ui.tw.button.sizes, initial)
export const orientation = (initial: 'horizontal' | 'vertical' = 'horizontal') =>
  choice(initial, ['horizontal', 'vertical'])
export const field = () => ({
  color: colors(),
  variant: keys(ui.tw.field.variants, 'outline'),
  size: sizes(),
  disabled: flag(),
  invalid: flag(),
  highlight: flag(),
})
export const define = <T extends Record<string, Control>>(
  signature: string,
  description: string,
  controls: T,
  create: (props: PlaygroundProps<T>) => Content,
  notes?: string,
): PlaygroundDefinition => ({
  signature,
  description,
  controls,
  create,
  notes,
})
