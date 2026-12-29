import type { Mapped, Reactive } from '../../core/src/index.js'
import type { Widget } from '../../dom/src/index.js'

/** Composable children constrained to native widget types, including reactive projections. */
export type NativeContent<W extends Widget> =
  | W
  | Mapped<NativeContent<W>>
  | Readonly<Reactive<NativeContent<W>>>
  | (() => NativeContent<W>)
  | readonly NativeContent<W>[]
  | boolean
  | null
  | undefined
