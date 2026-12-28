import { useSyncExternalStore } from 'react'
import { seed, photosFor, Property, cities } from './data'
import { P } from './photos'

export type Role = 'customer' | 'owner' | 'admin'
export type User = { name: string; email: string; password: string; role: Role; phone?: string; city?: string; blocked?: boolean }
export type Lead = { id: number; pid: number; email: string; name: string; phone: string; visit: string; status: string; kind: string; message: string }
export type Note = { id: number; to: string; text: string; read: boolean }
export type Post = { id: number; section: string; title: string }
type DB = { users: User[]; me: string; props: Property[]; leads: Lead[]; posts: Post[]; notes: Note[]; favs: number[]; compare: number[]; recent: number[]; views: Record<number, number>; categories: string[]; theme: 'light' | 'dark'; settings: { autoApprove: boolean; phone: string; email: string } }

const demo = (role: Role): User => ({ name: `Demo ${role}`, email: `${role}@demo.in`, password: 'demo123', role })
const json = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } }

function initial(): DB {
  const base: DB = { users: [demo('customer'), demo('owner'), demo('admin')], me: '', props: seed, leads: [], posts: [], notes: [], favs: [], compare: [], recent: [], views: {},
    categories: ['Villa', 'Apartment', 'Penthouse', 'Plot', 'Office', 'Shop'], theme: 'light', settings: { autoApprove: false, phone: '+91 00000 00000', email: 'hello@example.com' } }
  const saved = json('rr2')
  if (saved) return { ...base, ...saved }
  // carry over data created with the previous version of the site
  const old = json('rr'); const favs = json('fav')
  if (old) {
    base.users = old.users || base.users; base.me = old.me || ''; base.posts = old.posts || []
    base.leads = (old.leads || []).map((l: Lead) => ({ ...l, kind: l.visit ? 'Site visit' : 'Enquiry', message: '' }))
    base.props = [...seed, ...(old.listings || []).map((l: Property) => make(l))]
  }
  if (Array.isArray(favs)) base.favs = favs
  return base
}
function make(l: Partial<Property>): Property {
  const type = l.type || 'Apartment'; const city = l.city || 'Nashik'; const id = l.id || Date.now()
  // owner submissions have no photo upload in this demo, so they get one unused library photo
  const spare = P.spare[id % P.spare.length]
  return { title: 'Untitled', deal: 'Buy', price: 0, area: 0, beds: 0, baths: 0, furnished: 'Unfurnished', status: 'Completed', amenities: ['Parking'], verified: false, rating: 0, owner: '', approval: 'Pending',
    description: 'Listing submitted by the owner.', images: [{ src: spare, label: 'Representative photo' }], ...l, id, type, city, locality: l.locality || cities[city].locality }
}
export { make, photosFor }

let db = initial()
const subs = new Set<() => void>()
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const get = () => db
export function save(p: Partial<DB>) { db = { ...db, ...p }; try { localStorage.setItem('rr2', JSON.stringify(db)) } catch {} subs.forEach(f => f()) }
export const useDB = () => useSyncExternalStore(sub, () => db)
export const useMe = () => { const d = useDB(); return d.users.find(u => u.email === d.me) }
export const useLive = () => useDB().props.filter(p => p.approval === 'Approved')

let msg = ''; let timer = 0
export function toast(m: string) { msg = m; subs.forEach(f => f()); clearTimeout(timer); timer = window.setTimeout(() => { msg = ''; subs.forEach(f => f()) }, 2600) }
export const useToast = () => useSyncExternalStore(sub, () => msg)

export const notify = (to: string, text: string) => save({ notes: [{ id: Date.now() + Math.random(), to, text, read: false }, ...db.notes].slice(0, 100) })
export function toggleFav(id: number) { const has = db.favs.includes(id); save({ favs: has ? db.favs.filter(x => x !== id) : [...db.favs, id] }); toast(has ? 'Removed from saved properties' : 'Saved to your properties') }
export function toggleCompare(id: number) {
  const has = db.compare.includes(id)
  if (!has && db.compare.length >= 4) return toast('You can compare up to four properties')
  save({ compare: has ? db.compare.filter(x => x !== id) : [...db.compare, id] }); toast(has ? 'Removed from comparison' : 'Added to comparison')
}
export const viewed = (id: number) => save({ recent: [id, ...db.recent.filter(x => x !== id)].slice(0, 8), views: { ...db.views, [id]: (db.views[id] || 0) + 1 } })
export function addLead(l: Omit<Lead, 'id' | 'status'>) {
  save({ leads: [{ ...l, id: Date.now(), status: 'New' }, ...db.leads] })
  const p = db.props.find(x => x.id === l.pid); const text = `New ${l.kind.toLowerCase()} from ${l.name}${p ? ` for ${p.title}` : ''}`
  if (p) notify(p.owner, text)
  notify('admin@demo.in', text)
}
