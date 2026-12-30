import { isReactive, type Value } from '../../core/src/index.js'
import { isReactiveProxy } from '../../core/src/reactivity.js'
import type { BindingOptions } from './binding.js'

type ClassCondition = Value<boolean | null | undefined>
type ClassInput =
  | string
  | boolean
  | null
  | undefined
  | readonly ClassValue[]
  | Readonly<Record<string, ClassCondition>>
export type ClassValue = Value<ClassInput>

type ClassOwner = {
  count: number
  added: boolean
}
const classOwners = new WeakMap<Element, Map<string, ClassOwner>>()

export function isDynamicClass(value: ClassValue): boolean {
  if (typeof value === 'function') return true
  if (!value || typeof value !== 'object') return false
  if (isReactive(value) || isReactiveProxy(value)) return true
  if (Array.isArray(value)) {
    for (const key of Object.keys(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key)
      if (descriptor && ('get' in descriptor || isDynamicClass(descriptor.value))) return true
    }
    return false
  }
  return Object.values(Object.getOwnPropertyDescriptors(value)).some(
    (descriptor) =>
      descriptor.enumerable &&
      ('get' in descriptor ||
        typeof descriptor.value === 'function' ||
        isReactive(descriptor.value)),
  )
}

function visitClasses(value: ClassValue, add: (name: string) => void): void {
  if (typeof value === 'string') {
    for (const name of value.split(/[\t\n\f\r ]+/)) {
      if (name) add(name)
    }
  } else if (isReactive(value)) {
    visitClasses(value.value as ClassInput, add)
  } else if (typeof value === 'function') {
    visitClasses(value(), add)
  } else if (Array.isArray(value)) {
    for (const entry of value) visitClasses(entry, add)
  } else if (value && typeof value === 'object') {
    for (const [name, condition] of Object.entries(
      value as Readonly<Record<string, ClassCondition>>,
    )) {
      const enabled = isReactive(condition)
        ? condition.value
        : typeof condition === 'function'
          ? condition()
          : condition
      if (enabled) visitClasses(name, add)
    }
  }
}

function addStaticClass(el: Element, name: string): void {
  // A permanent class can be added after a forwarded root's reactive binding.
  const owner = classOwners.get(el)?.get(name)
  if (owner) owner.added = false
  el.classList.add(name)
}

export function addStaticClasses(el: Element, value: ClassValue): void {
  if (typeof value === 'string' && !/[\t\n\f\r ]/.test(value)) {
    if (value) addStaticClass(el, value)
  } else visitClasses(value, (name) => addStaticClass(el, name))
}

function classWriter(el: Element): (next?: Set<string>) => void {
  // Only reactive classes require ownership counts on a shared root.
  const classes = classOwners.get(el) ?? new Map<string, ClassOwner>()
  classOwners.set(el, classes)
  let previous: Set<string> | undefined
  return (next) => {
    const updateOwner = (name: string, delta: -1 | 1) => {
      const owner = classes.get(name)
      if (owner) {
        owner.count += delta
        if (owner.count === 0) {
          if (owner.added) el.classList.remove(name)
          classes.delete(name)
        }
        return
      }
      if (delta < 0) return

      const added = !el.classList.contains(name)
      if (added) el.classList.add(name)
      classes.set(name, {
        count: 1,
        added,
      })
    }
    if (previous)
      for (const name of previous) {
        if (next?.has(name)) continue
        updateOwner(name, -1)
      }
    if (next)
      for (const name of next) {
        if (previous?.has(name)) continue
        updateOwner(name, 1)
      }
    previous = next
  }
}

export function dynamicClasses(value: ClassValue): BindingOptions<Element, Set<string>> & {
  source: () => Set<string>
} {
  let write: ReturnType<typeof classWriter> | undefined
  return {
    source: () => {
      const names = new Set<string>()
      visitClasses(value, (name) => names.add(name))
      return names
    },
    write: (el, names) => {
      write ??= classWriter(el)
      write(names)
    },
    reset: () => {
      write?.()
      write = undefined
    },
  }
}
