import { useState, FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, MapPin, Star, BadgeCheck, BedDouble, Bath, Maximize, Scale, ArrowRight, ImageOff } from 'lucide-react'
import { Property, inr, residential } from './data'
import { useDB, toggleFav, toggleCompare, useMe, addLead, useToast } from './store'
import local from './local-photos.json'
import { P } from './photos'

const cdn = (id: string, w: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w}`
/* Tries: local copy, CDN, a second photo of the same kind, then a designed panel, so a card is never an empty box. */
export function Img({ id, alt, w = 900, className = '', eager }: { id: string; alt: string; w?: number; className?: string; eager?: boolean }) {
  const backup = P.spare[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % P.spare.length]
  const sources = [...((local as string[]).includes(id) ? [`/images/photos/${id}.jpg`] : []), cdn(id, w), cdn(backup, w)]
  const [state, set] = useState({ id, n: 0 }); const n = state.id === id ? state.n : 0
  if (n >= sources.length) return <span role="img" aria-label={alt} className={'photo-fallback ' + className}><ImageOff size={22} />{alt}</span>
  return <img src={sources[n]} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => set({ id, n: n + 1 })} className={'photo ' + className} />
}

export const Heading = ({ eyebrow, title, text, to }: { eyebrow: string; title: string; text?: string; to?: string }) =>
  <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
    <div><p className="eyebrow">{eyebrow}</p><h2 className="h2">{title}</h2>{text && <p className="text-muted mt-2 max-w-xl">{text}</p>}</div>
    {to && <Link to={to} className="link-arrow">View all <ArrowRight size={16} /></Link>}
  </div>

export function HeartButton({ id, className = '' }: { id: number; className?: string }) {
  const on = useDB().favs.includes(id)
  return <motion.button whileTap={{ scale: .75 }} aria-label={on ? 'Remove from saved' : 'Save property'} aria-pressed={on} onClick={() => toggleFav(id)} className={'grid place-items-center w-11 h-11 rounded-full bg-white/95 text-forest shadow ' + className}>
    <motion.span key={String(on)} initial={{ scale: .5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }}><Heart size={20} className={on ? 'fill-red-600 text-red-600' : ''} /></motion.span></motion.button>
}

export function Card({ p, row }: { p: Property; row?: boolean }) {
  const compared = useDB().compare.includes(p.id); const to = `/property/${p.id}`
  return <article className={'card group ' + (row ? 'md:flex-row' : '')}>
    <div className={'relative overflow-hidden ' + (row ? 'md:w-2/5 shrink-0' : '')}>
      <Link to={to} tabIndex={-1} className="block h-full"><Img id={p.images[0]?.src} alt={`${p.title}, ${p.type} in ${p.city}`} className={'w-full transition duration-700 group-hover:scale-108 ' + (row ? 'h-60 md:h-full' : 'aspect-[4/3]')} /></Link>
      <span className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />
      <span className="absolute top-4 left-4 bg-white/95 text-forest text-xs font-semibold rounded-full px-3 py-1.5">{p.type}</span>
      <HeartButton id={p.id} className="absolute top-3 right-3" />
      <span className="absolute bottom-3 left-3 flex gap-2 text-xs font-semibold">
        <span className="rounded-full bg-forest text-white px-3 py-1">For {p.deal === 'Buy' ? 'sale' : 'rent'}</span>
        {p.amenities.includes('Swimming Pool') && <span className="rounded-full bg-gold text-forest px-3 py-1">Pool</span>}</span>
    </div>
    <div className="p-5 flex flex-col gap-3 flex-1">
      <div className="flex justify-between gap-3 items-start">
        <div className="min-w-0"><h3 className="font-serif text-xl text-head font-semibold"><Link to={to}>{p.title}</Link></h3>
          <p className="flex items-center gap-1 text-sm text-muted mt-1"><MapPin size={14} className="text-forest-2" />{p.locality}, {p.city}</p></div>
        {p.rating > 0 && <span className="flex items-center gap-1 text-sm font-semibold rounded-full bg-soft px-2.5 py-1" title="Sample rating"><Star size={14} className="fill-gold text-gold" />{p.rating}</span>}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {p.beds > 0 && <li className="fact"><BedDouble size={16} />{p.beds} Beds</li>}
        {p.baths > 0 && residential(p.type) && <li className="fact"><Bath size={16} />{p.baths} Baths</li>}
        <li className="fact"><Maximize size={15} />{p.area.toLocaleString('en-IN')} sq.ft</li>
        {p.verified && <li className="fact text-forest-2" title="Demo verification"><BadgeCheck size={16} />Verified</li>}
      </ul>
      <ul className="flex flex-wrap gap-1.5">{p.amenities.slice(0, 3).map(a => <li key={a} className="chip">{a}</li>)}{p.amenities.length > 3 && <li className="text-xs text-muted self-center">+{p.amenities.length - 3} more</li>}</ul>
      <div className="mt-auto pt-2 flex items-end justify-between gap-3">
        <p className="font-serif text-2xl font-bold text-head">{inr(p.price)}{p.deal === 'Rent' && <span className="text-sm font-sans font-normal text-muted"> / month</span>}</p>
        <Link to={to} className="btn shrink-0">View Details</Link>
      </div>
      <button onClick={() => toggleCompare(p.id)} aria-pressed={compared} className={'flex items-center gap-1.5 text-xs self-start ' + (compared ? 'text-forest-2 font-semibold' : 'text-muted')}><Scale size={14} />{compared ? 'Added to compare' : 'Compare'}</button>
    </div>
  </article>
}
export const Grid = ({ list, rows, cols = 3 }: { list: Property[]; rows?: boolean; cols?: 2 | 3 }) => !list.length
  ? <p className="panel p-10 text-center text-muted">No properties match yet. Try clearing a filter.</p>
  : <div className={rows ? 'grid gap-6' : `grid gap-7 sm:grid-cols-2 ${cols === 3 ? 'lg:grid-cols-3' : 'xl:grid-cols-3'}`}>{list.map(p => <Card key={p.id} p={p} row={rows} />)}</div>

export function EnquiryForm({ pid = 0, kind = 'Enquiry' }: { pid?: number; kind?: string }) {
  const me = useMe(); const [sent, set] = useState(false)
  if (!me) return <div className="space-y-3"><p className="text-sm text-muted">Log in to contact the owner or book a visit.</p><Link className="btn w-full" to="/login">Log in to continue</Link></div>
  if (sent) return <div role="status" className="space-y-3"><p>Your {kind.toLowerCase()} is saved. Demo mode: nothing is sent outside this browser.</p><Link className="link-arrow" to="/dashboard">Track it in your dashboard <ArrowRight size={16} /></Link><button className="btn-ghost w-full" onClick={() => set(false)}>Send another</button></div>
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    addLead({ pid, kind, email: me.email, name: f.name, phone: f.phone, visit: f.visit || '', message: f.message || '' }); set(true) }
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16)
  return <form onSubmit={submit} className="grid gap-3">
    <input name="name" required defaultValue={me.name} aria-label="Name" placeholder="Name" />
    <input name="phone" required pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" defaultValue={me.phone} aria-label="Mobile" placeholder="10-digit mobile" />
    {kind === 'Site visit' && <label className="text-sm">Preferred date and time<input name="visit" type="datetime-local" min={now} required /></label>}
    {kind !== 'Callback' && <textarea name="message" rows={3} aria-label="Message" placeholder="Message (optional)" />}
    <button className="btn">{kind === 'Site visit' ? 'Schedule visit' : kind === 'Callback' ? 'Request callback' : 'Send enquiry'}</button>
  </form>
}
export const Toast = () => { const m = useToast(); return <div role="status" className="fixed bottom-5 inset-x-4 z-50 flex justify-center pointer-events-none">{m && <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-forest-deep text-white rounded-full px-6 py-3 shadow-xl">{m}</motion.p>}</div> }
export const Banner = ({ photo, eyebrow, title, text, children }: { photo: string; eyebrow: string; title: string; text: string; children?: ReactNode }) =>
  <header className="grid md:grid-cols-[1fr_1.2fr] gap-3 p-3">
    <div className="rounded-3xl bg-forest-deep text-white p-8 flex flex-col justify-center"><p className="eyebrow">{eyebrow}</p><h1 className="font-serif text-4xl">{title}</h1><p className="mt-3 text-white/85">{text}</p>{children}</div>
    <Img key={photo} id={photo} alt="" w={1400} eager className="w-full h-64 rounded-3xl" />
  </header>
