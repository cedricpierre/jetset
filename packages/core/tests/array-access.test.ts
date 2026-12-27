import { expect, test } from 'bun:test'
import { isReactive, reactive, watch } from '../src/index.js'

test('native map exposes stable bindings and tracks structure separately from fields', () => {
  interface User {
    name: string
  }
  const users = reactive<User[]>([
    {
      name: 'Ada',
    },
    {
      name: 'Bob',
    },
  ])
  expect(Array.isArray(users)).toBe(true)
  expect(users.map === Array.prototype.map).toBe(true)
  expect(isReactive(users)).toBe(true)
  const bob = users[1]
  if (!bob) throw new Error('Missing user')
  const name = bob.name
  if (!isReactive(name)) throw new Error('Expected a binding')
  let runs = 0
  const stop = watch(() => {
    users.map((user) => user.name)
    runs++
  })
  const seen: string[] = []
  const unsubscribe = watch(() => seen.push(name.value))
  bob.name = 'Robert'
  expect(users.value[1]?.name).toBe('Robert')
  expect(runs).toBe(1)
  users.reverse()
  expect(runs).toBe(2)
  expect(users[0]).toBe(bob)
  expect(users[0]?.name).toBe(name)
  name.value = 'Rob'
  expect(users.value[0]?.name).toBe('Rob')
  expect(seen).toEqual([
    'Bob',
    'Robert',
    'Rob',
  ])
  stop()
  unsubscribe()
})

test('direct array writes and whole-array replacement share one tracked source', () => {
  const values = reactive<number[]>([])
  const seen: string[] = []
  const stop = watch(() => seen.push(values.join(',')))
  values.push(3, 1)
  values.sort((a, b) => a - b)
  values[1] = 4
  values.splice(0, 1)
  values.value = [
    5,
    6,
  ]
  values.length = 1
  expect(Object.keys(values)).toEqual([
    '0',
  ])
  expect(values.length).toBe(1)
  expect(seen).toEqual([
    '',
    '3,1',
    '1,3',
    '1,4',
    '4',
    '5,6',
    '5',
  ])
  stop()
})

test('a row binding follows its object across arrays and direct replacements', () => {
  const ada = {
    name: 'Ada',
  }
  const users = reactive([
    ada,
    ada,
  ])
  const first = users[0]
  if (!first) throw new Error('Missing user')
  expect(users[1]).toBe(first)
  const binding = first.name
  users.value = [
    {
      name: 'Bob',
    },
    ada,
  ]
  expect(users[1]?.name).toBe(binding)
  users[0] = first
  expect(users.value[0] === users.value[1]).toBe(true)
  expect(users.value[0]?.name).toBe('Ada')
})

test('keeps sparse indices and read-only arrays observable', () => {
  const values = reactive<number[]>([])
  values[2] = 4
  expect(0 in values).toBe(false)
  expect(values.map((value) => value * 2)[2]).toBe(8)
  delete values[2]
  expect(2 in values).toBe(false)
  const frozen = reactive(
    Object.freeze([
      1,
      2,
    ]),
  )
  expect(Object.keys(frozen)).toEqual([
    '0',
    '1',
  ])
})
