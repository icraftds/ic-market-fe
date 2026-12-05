// Murni (tanpa dependensi Nuxt). Add-on produk: { id, type, name, description, price }. Harga final selalu dihitung server.
export const ADDON_TYPES = [
  { value: 'deploy', label: 'Deploy', icon: 'material-symbols:rocket-launch-outline', name: 'Jasa deploy' },
  { value: 'hosting', label: 'Hosting', icon: 'material-symbols:dns-outline', name: 'Hosting 1 tahun' },
  { value: 'domain', label: 'Custom domain', icon: 'material-symbols:public', name: 'Setup custom domain' },
  { value: 'other', label: 'Lainnya', icon: 'material-symbols:add-box-outline', name: '' }
]

export const addonIcon = (type) => (ADDON_TYPES.find((t) => t.value === type) || ADDON_TYPES[3]).icon

/** Terima array atau string JSON (baris keranjang dari server); buang baris tak valid. */
export function parseAddons(raw) {
  let list = raw
  if (typeof raw === 'string') {
    try { list = JSON.parse(raw) } catch { return [] }
  }
  return (Array.isArray(list) ? list : [])
    .filter((a) => a && a.name)
    .map((a) => ({ id: String(a.id || ''), type: a.type || 'other', name: String(a.name), description: String(a.description || ''), price: Math.max(0, Number(a.price) || 0) }))
}

export const selectedAddons = (product, ids) => (product?.addons || []).filter((a) => (ids || []).includes(a.id))

export const priceWithAddons = (product, ids) => selectedAddons(product, ids).reduce((sum, a) => sum + a.price, Number(product?.price) || 0)
