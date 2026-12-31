import { expect, mock, test } from 'bun:test'

import { Store } from '../src/index.js'

test('restores saved state and writes one snapshot for a batched update', () => {
  const storage = {
    getItem: mock(() => '{"count":2,"label":"saved"}'),
    setItem: mock(),
  }
  const store = new Store(
    {
      count: 0,
      label: '',
    },
    {
      key: 'settings',
      storage,
    },
  )

  try {
    expect(storage.getItem).toHaveBeenCalledWith('settings')
    expect(store.state.value).toEqual({
      count: 2,
      label: 'saved',
    })
    expect(storage.setItem).not.toHaveBeenCalled()

    store.update((state) => {
      state.count++
      state.label = 'updated'
    })
    store.state.value = {
      count: 3,
      label: 'updated',
    }

    expect(storage.setItem).toHaveBeenCalledTimes(1)
    expect(storage.setItem).toHaveBeenCalledWith('settings', '{"count":3,"label":"updated"}')
  } finally {
    store.dispose()
  }
})

test('reports invalid JSON and falls back without overwriting it on restore', () => {
  const storage = {
    getItem: () => '{invalid',
    setItem: mock(),
  }
  const onError = mock()
  const store = new Store(
    {
      count: 0,
    },
    {
      key: 'settings',
      storage,
      onError,
    },
  )

  try {
    expect(store.state.value).toEqual({
      count: 0,
    })
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith(expect.any(SyntaxError))
    expect(storage.setItem).not.toHaveBeenCalled()
  } finally {
    store.dispose()
  }
})

test('keeps state usable after persistence is disposed', () => {
  const storage = {
    getItem: () => null,
    setItem: mock(),
  }
  const store = new Store(0, {
    key: 'counter',
    storage,
  })

  store.state.value = 1
  store.dispose()
  store.state.value = 2

  expect(store.state.value).toBe(2)
  expect(storage.setItem).toHaveBeenCalledTimes(1)
  expect(storage.setItem).toHaveBeenCalledWith('counter', '1')
})

test('keeps function-valued store state writable as ordinary data', () => {
  const initial = () => 'initial'
  const replacement = () => 'replacement'
  const store = new Store(initial)
  expect(store.state.value).toBe(initial)
  store.state.value = replacement
  expect(store.state.value()).toBe('replacement')
})
