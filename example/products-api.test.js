import { expect, mock, test } from 'bun:test'
import { fetchProduct, fetchProducts } from './products-api.js'

const endpoint = 'https://api.jsoning.com/mock/public/products'
const product = {
  id: '1',
  name: 'Example product',
  price: 29.99,
}

test('loads the public product list and forwards the abort signal', async () => {
  const signal = new AbortController().signal
  const fetcher = mock(async () =>
    Response.json([
      product,
    ]),
  )
  expect(
    await fetchProducts({
      signal,
      fetcher,
    }),
  ).toEqual([
    product,
  ])
  expect(fetcher).toHaveBeenCalledWith(endpoint, {
    signal,
  })
})

test('loads a product by its encoded route parameter', async () => {
  const signal = new AbortController().signal
  const fetcher = mock(async () => Response.json(product))
  expect(
    await fetchProduct('item/1', {
      signal,
      fetcher,
    }),
  ).toEqual(product)
  expect(fetcher).toHaveBeenCalledWith(`${endpoint}/item%2F1`, {
    signal,
  })
})

test('returns null for a missing product', async () => {
  const fetcher = mock(
    async () =>
      new Response('Not found', {
        status: 404,
      }),
  )
  expect(
    await fetchProduct('missing', {
      fetcher,
    }),
  ).toBeNull()
})

test('reports non-successful HTTP responses', async () => {
  const fetcher = mock(
    async () =>
      new Response(null, {
        status: 503,
      }),
  )
  await expect(
    fetchProducts({
      fetcher,
    }),
  ).rejects.toThrow('JSONing API returned 503')
  await expect(
    fetchProduct('1', {
      fetcher,
    }),
  ).rejects.toThrow('JSONing API returned 503')
})
