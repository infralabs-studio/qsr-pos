import { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { addCustomItem, type MenuCategory } from '@pos/sync'
import { fileToDataUrl } from '../lib/image'
import { btnGhost, btnPrimary, inputCls } from '../ui'

/** Add a food item to the menu from this tablet. Stays on this device until the backend has a menu-item endpoint. */
export function AddItemDialog({ categories, defaultCategoryId, onClose }: { categories: MenuCategory[]; defaultCategoryId?: string; onClose: () => void }) {
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? categories[0]?.id ?? '')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState<string>()
  const [error, setError] = useState<string | null>(null)

  const priceMinor = Math.round((parseFloat(price) || 0) * 100)
  const valid = name.trim().length > 0 && priceMinor > 0 && categoryId !== ''

  async function pick(file?: File) {
    if (!file) return
    try { setImage(await fileToDataUrl(file)); setError(null) } catch (e) { setError(e instanceof Error ? e.message : 'Could not read image') }
  }
  async function save() {
    if (!valid) return
    await addCustomItem({ name: name.trim(), categoryId, price: priceMinor, imageUrl: image })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-6">
      <div role="dialog" aria-label="Add menu item" className="rise w-full max-w-lg rounded-3xl bg-paper p-6 shadow-2xl">
        <h2 className="text-2xl font-bold">Add menu item</h2>
        <div className="mt-5 space-y-4">
          <label className="block text-base font-semibold">
            Name
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} mt-1`} placeholder="e.g. Samaki wa nazi" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-base font-semibold">
              Category
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={`${inputCls} mt-1`}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block text-base font-semibold">
              Price (KES)
              <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ''))} className={`${inputCls} mt-1 tabular-nums`} placeholder="0" />
            </label>
          </div>
          <label className={`${btnGhost} h-24 w-full cursor-pointer gap-3 overflow-hidden p-0`}>
            {image ? <img src={image} alt="Selected food" className="h-full w-full object-cover" /> : <><ImagePlus size={26} /> Add a photo</>}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => void pick(e.target.files?.[0])} />
          </label>
          {error && <p role="alert" className="text-base font-semibold text-chili">{error}</p>}
        </div>
        <div className="mt-6 grid grid-cols-[1fr_1.6fr] gap-3">
          <button type="button" onClick={onClose} className={`${btnGhost} h-16`}>Cancel</button>
          <button type="button" disabled={!valid} onClick={() => void save()} className={`${btnPrimary} h-16 text-xl font-bold`}>Save item</button>
        </div>
      </div>
    </div>
  )
}
