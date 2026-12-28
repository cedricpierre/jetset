const endpoint = 'https://api.jsoning.com/mock/public/products'

export async function fetchProducts({ signal } = {}) {
  const response = await fetch(endpoint, {
    signal,
  })
  if (!response.ok) throw new Error(`JSONing API returned ${response.status}`)
  return response.json()
}

export async function fetchProduct(id, { signal } = {}) {
  const response = await fetch(`${endpoint}/${encodeURIComponent(id)}`, {
    signal,
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`JSONing API returned ${response.status}`)
  return response.json()
}
