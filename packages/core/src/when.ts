import { isReactive, type Reactive } from './index.js'

type Condition = boolean | Reactive<boolean> | (() => boolean)
type Branch<T> = T | (() => T)

function resolve<T>(branch: Branch<T>): T {
  return typeof branch === 'function' ? (branch as () => T)() : branch
}

/** Lazily evaluates the selected branch. The caller decides when to observe it. */
export function when<T>(condition: Condition, then: Branch<T>): () => T | undefined
export function when<T, F>(
  condition: Condition,
  then: Branch<T>,
  otherwise: Branch<F>,
): () => T | F
export function when<T, F = undefined>(
  condition: Condition,
  then: Branch<T>,
  otherwise?: Branch<F>,
): () => T | F | undefined {
  return () => {
    const active = isReactive(condition) ? condition.value : resolve(condition)
    return active ? resolve(then) : resolve(otherwise)
  }
}
