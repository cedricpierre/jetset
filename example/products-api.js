// Fetch static data asynchronously, so the example also works on GitHub Pages.
const endpoint = new URL('./products.json', import.meta.url)

export async function fetchProducts({ signal } = {}) {
  const response = await fetch(endpoint, {
    signal,
  })
  if (!response.ok) throw new Error(`Sample catalogue returned ${response.status}`)
  return response.json()
}

export async function fetchProduct(id, { signal } = {}) {
  const products = await fetchProducts({
    signal,
  })
  return products.find((product) => String(product.id) === String(id)) ?? null
}
