import { expect, test } from 'bun:test'
import { batch, reactive, watch } from '../src/reactivity.js'

test('tracks nested mutations and follows replacement of the root value', () => {
  const state = reactive({
    user: {
      name: 'Ada',
    },
  })
  const changes: (string | undefined)[][] = []
  const stop = watch(
    () => state.value.user.name,
    (name, previous) =>
      changes.push([
        previous,
        name,
      ]),
  )

  try {
    const previousUser = state.value.user
    previousUser.name = 'Grace'
    state.value = {
      user: {
        name: 'Lin',
      },
    }
    previousUser.name = 'Ignored'
    state.value.user.name = 'Margaret'

    expect(changes).toEqual([
      [
        'Ada',
        'Grace',
      ],
      [
        'Grace',
        'Lin',
      ],
      [
        'Lin',
        'Margaret',
      ],
    ])
  } finally {
    stop()
  }
})

test('reactive preserves an existing reference instead of wrapping it', () => {
  const count = reactive(1)
  const sameReference = reactive(count)

  expect(Object.is(sameReference, count)).toBe(true)
  count.value = 2
  expect(count.value).toBe(2)
})

test('defers notifications until the outer batch completes', () => {
  const count = reactive(0)
  const changes: (number | undefined)[][] = []
  const stop = watch(count, (value, previous) =>
    changes.push([
      previous,
      value,
    ]),
  )

  try {
    batch(() => {
      count.value = 1
      batch(() => {
        count.value = 2
      })
      expect(changes).toEqual([])
      count.value = 3
    })

    expect(changes).toEqual([
      [
        0,
        3,
      ],
    ])
  } finally {
    stop()
  }
})

test('disposing a watcher also cancels a notification queued in a batch', () => {
  const count = reactive(0)
  const seen: number[] = []
  const stop = watch(() => seen.push(count.value))

  batch(() => {
    count.value = 1
    stop()
  })
  count.value = 2

  expect(seen).toEqual([
    0,
  ])
})
