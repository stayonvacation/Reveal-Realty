import { useEffect, useState, ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MapPin, Share2, Heart, Scale, BedDouble, Bath, Maximize, Sofa, Check, ChevronLeft, ChevronRight, X, BadgeCheck, Images } from 'lucide-react'
import { cities, inr, residential, Property } from '../data'
import { useDB, useMe, viewed, toggleFav, toggleCompare, toast } from '../store'
import { Img, EnquiryForm, Grid, Heading } from '../ui'

function Gallery({ p }: { p: Property }) {
  const [at, set] = useState<number | null>(null); const n = p.images.length
  const step = (d: number) => set(i => i === null ? i : (i + d + n) % n)
  useEffect(() => { if (at === null) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') set(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [at])
  const thumbs = p.images.slice(1, 5)
  return <>
    <div className={'grid gap-2 rounded-3xl overflow-hidden ' + (thumbs.length ? 'lg:grid-cols-2' : '')}>
      <button onClick={() => set(0)} className="block"><Img id={p.images[0].src} alt={`${p.title}: ${p.images[0].label}`} w={1600} eager className="w-full h-72 sm:h-[30rem]" /></button>
      {thumbs.length > 0 && <div className={'grid gap-2 ' + (thumbs.length > 1 ? 'grid-cols-2' : '')}>{thumbs.map((im, i) => <button key={im.src} onClick={() => set(i + 1)} className={'relative ' + (thumbs.length === 3 && i === 0 ? 'col-span-2' : '')}>
        <Img id={im.src} alt={`${p.title}: ${im.label}`} w={800} className={'w-full h-full ' + (thumbs.length > 2 ? 'max-h-[14.75rem] min-h-32' : 'h-36 lg:h-[30rem]')} /><span className="absolute bottom-2 left-2 bg-black/60 text-white text-xs rounded-full px-2.5 py-1">{im.label}</span></button>)}</div>}
    </div>
    <button className="btn-ghost mt-3" onClick={() => set(0)}><Images size={16} />All {n} photos</button>
    {at !== null && <div role="dialog" aria-modal="true" aria-label="Photo gallery" className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col items-center justify-center p-4">
      <button autoFocus aria-label="Close gallery" className="absolute top-4 right-4 p-2" onClick={() => set(null)}><X /></button>
      <Img key={at} id={p.images[at].src} alt={p.images[at].label} w={2000} eager className="max-h-[80vh] max-w-full min-h-40 min-w-60 !object-contain !bg-transparent" />
      <div className="flex items-center gap-6 mt-4"><button aria-label="Previous photo" onClick={() => step(-1)}><ChevronLeft /></button><span className="text-sm">{p.images[at].label} · {at + 1} / {n}</span><button aria-label="Next photo" onClick={() => step(1)}><ChevronRight /></button></div></div>}
  </>
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => <section className="py-8 border-t border-line"><h2 className="font-serif text-2xl text-head mb-4">{title}</h2>{children}</section>

function FloorPlan({ p }: { p: Property }) {
  const beds = Math.max(p.beds, 1)
  const rooms: [number, number, number, number, string][] = p.type === 'Plot' ? [[20, 20, 560, 300, `Plot · ${p.area} sq.ft`]]
    : !residential(p.type) ? [[20, 20, 380, 300, p.type === 'Shop' ? 'Sales floor' : 'Open workspace'], [400, 20, 180, 150, p.type === 'Shop' ? 'Storage' : 'Meeting room'], [400, 170, 180, 150, 'Washroom']]
    : [[20, 20, 320, 180, 'Living & dining'], [340, 20, 240, 110, 'Kitchen'], [340, 130, 240, 70, 'Bath & utility'], ...Array.from({ length: beds }, (_, i) => [20 + i * 560 / beds, 200, 560 / beds, 120, `Bed ${i + 1}`] as [number, number, number, number, string])]
  return <svg viewBox="0 0 600 340" role="img" aria-label="Indicative floor plan" className="w-full panel p-3">{rooms.map(([x, y, w, h, l]) => <g key={l}><rect x={x} y={y} width={w} height={h} fill="none" stroke="currentColor" strokeWidth="2.5" /><text x={x + w / 2} y={y + h / 2 + 5} textAnchor="middle" fill="currentColor" fontSize={w < 130 ? 12 : 15}>{l}</text></g>)}</svg>
}

export default function Detail() {
  const id = Number(useParams().id); const d = useDB(); const me = useMe(); const [kind, setKind] = useState('Enquiry')
  const p = d.props.find(x => x.id === id && (x.approval === 'Approved' || me?.role === 'admin' || x.owner === me?.email))
  useEffect(() => { if (p) viewed(p.id); setKind('Enquiry') }, [id])
  if (!p) return <div className="wrap section text-center space-y-4"><h1 className="h2">Property not found</h1><Link className="btn" to="/property-showcase">Browse properties</Link></div>
  const saved = d.favs.includes(p.id); const owner = d.users.find(u => u.email === p.owner); const c = cities[p.city]; const lat = c.lat + (p.id % 7) * .002, lng = c.lng + (p.id % 5) * .002
  const share = async () => { const url = location.href; try { if (navigator.share) await navigator.share({ title: p.title, url }); else { await navigator.clipboard.writeText(url); toast('Link copied') } } catch (e) { if ((e as Error).name !== 'AbortError') toast('Could not share. Copy the address from your browser.') } }
  const similar = d.props.filter(x => x.approval === 'Approved' && x.id !== p.id).sort((a, b) => score(b) - score(a)).slice(0, 3)
  function score(x: Property) { return (x.type === p!.type ? 4 : 0) + (x.deal === p!.deal ? 2 : 0) + (x.city === p!.city ? 1 : 0) }
  return <div className="wrap !max-w-[82rem] py-8">
    <nav aria-label="Breadcrumb" className="text-sm text-muted mb-4"><Link to="/">Home</Link> / <Link to="/property-showcase">Properties</Link> / {p.title}</nav>
    <Gallery key={p.id} p={p} />
    <div className="grid lg:grid-cols-[1fr_23rem] gap-10 mt-8 items-start">
      <div className="min-w-0">
        <div className="pb-8">
          <p className="eyebrow">{p.type} · For {p.deal === 'Buy' ? 'sale' : 'rent'}{p.approval !== 'Approved' && ` · ${p.approval}`}</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-head font-semibold">{p.title}</h1>
          <p className="flex flex-wrap items-center gap-2 text-muted mt-2"><MapPin size={16} />{p.locality}, {p.city}{p.verified && <span className="chip flex gap-1 !text-forest-2"><BadgeCheck size={13} />Demo verified</span>}</p>
          <p className="font-serif text-3xl font-bold text-head mt-4">{inr(p.price)}{p.deal === 'Rent' && <span className="text-base font-sans font-normal text-muted"> / month</span>}</p>
          <div className="flex flex-wrap gap-3 mt-5"><button className="btn" aria-pressed={saved} onClick={() => toggleFav(p.id)}><Heart size={16} className={saved ? 'fill-current' : ''} />{saved ? 'Saved' : 'Save property'}</button>
            <button className="btn-ghost" onClick={share}><Share2 size={16} />Share</button><button className="btn-ghost" aria-pressed={d.compare.includes(p.id)} onClick={() => toggleCompare(p.id)}><Scale size={16} />{d.compare.includes(p.id) ? 'In comparison' : 'Compare'}</button></div>
        </div>
        <Block title="Overview"><dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">{[[BedDouble,'Bedrooms',p.beds || '–'],[Bath,'Bathrooms',p.baths || '–'],[Maximize,'Area',`${p.area.toLocaleString('en-IN')} sq.ft`],[Sofa,'Furnishing',p.furnished]].map(([I, l, val]) => { const Icon = I as typeof Bath; return <div key={l as string} className="panel p-4"><Icon className="text-gold mb-2" size={20} /><dt className="text-xs text-muted">{l as string}</dt><dd className="font-semibold">{val as string}</dd></div> })}</dl></Block>
        <Block title="Description"><p className="text-muted leading-relaxed">{p.description} Figures and ratings are sample data; verify title, approvals and RERA registration before any decision.</p></Block>
        <Block title="Property features"><ul className="grid sm:grid-cols-2 gap-x-8">{[['Property ID', `RR-${p.id}`], ['Transaction', p.deal === 'Buy' ? 'Sale' : 'Rental'], ['Project status', p.status], ['Price per sq.ft', p.deal === 'Buy' ? inr(Math.round(p.price / p.area)) : '–']].map(([k, x]) => <li key={k} className="flex justify-between py-2 border-b border-line text-sm"><span className="text-muted">{k}</span><b>{x}</b></li>)}</ul></Block>
        <Block title="Amenities"><ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">{p.amenities.map(a => <li key={a} className="fact"><Check size={16} className="text-forest-2" />{a}</li>)}</ul></Block>
        <Block title="Floor plan"><FloorPlan p={p} /><p className="text-xs text-muted mt-2">Indicative layout, not to scale.</p></Block>
        <Block title="Location"><iframe title={`Map of ${p.locality}, ${p.city}`} loading="lazy" className="w-full h-80 rounded-2xl border border-line" src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - .012}%2C${lat - .008}%2C${lng + .012}%2C${lat + .008}&layer=mapnik&marker=${lat}%2C${lng}`} /><p className="text-xs text-muted mt-2">Approximate locality for demonstration. <a className="underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`}>Open larger map</a></p></Block>
        <Block title="Nearby facilities"><ul className="grid sm:grid-cols-2 gap-3">{['School','Hospital','Shopping centre','Public transport','Park','Bank and ATM'].map((f, i) => <li key={f} className="panel px-4 py-3 flex justify-between text-sm"><span>{f}</span><span className="text-muted">{(0.4 + ((p.id + i * 3) % 9) * .3).toFixed(1)} km · sample</span></li>)}</ul></Block>
        <Block title="Owner"><div className="panel p-5 flex gap-4 items-center"><span className="w-14 h-14 rounded-full bg-forest text-white grid place-items-center font-serif text-xl">{(owner?.name || 'R')[0].toUpperCase()}</span><div><p className="font-semibold">{owner?.name || 'Reveal Realty partner'}</p><p className="text-sm text-muted">{p.owner === 'partner@demo.in' ? 'Listing partner' : 'Property owner'} · contact through the enquiry panel</p></div></div></Block>
      </div>
      <aside className="panel p-5 lg:sticky lg:top-24" aria-label="Enquiry">
        <h2 className="font-serif text-2xl text-head mb-4">Interested?</h2>
        <div className="grid grid-cols-2 gap-2 mb-4">{[['Contact','Contact owner'],['Site visit','Schedule visit'],['Callback','Request callback'],['Enquiry','Send enquiry']].map(([k, l]) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={(kind === k ? 'btn' : 'btn-ghost') + ' !px-2 !text-xs'}>{l}</button>)}</div>
        <EnquiryForm key={p.id + kind} pid={p.id} kind={kind} />
      </aside>
    </div>
    <section className="section"><Heading eyebrow="Keep exploring" title="Similar properties" /><Grid list={similar} /></section>
  </div>
}
