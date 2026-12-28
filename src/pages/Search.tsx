import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react'
import { cities, amenityList, Property, short } from '../data'
import { useLive, useDB } from '../store'
import { Grid } from '../ui'

const STEP = 9
export default function Search({ preset }: { preset?: (p: Property) => boolean }) {
  /* filters live in the URL, so links, back and refresh all keep them */
  const [params, setParams] = useSearchParams(); const [rows, setRows] = useState(false); const [shown, setShown] = useState(STEP); const [open, setOpen] = useState(false)
  const all = useLive(); const cats = useDB().categories
  const v = (k: string) => params.get(k) || ''; const amen = params.getAll('amenity'); const sort = v('sort') || 'new'
  const put = (k: string, x: string) => { const n = new URLSearchParams(params); x ? n.set(k, x) : n.delete(k); setParams(n, { replace: true }); setShown(STEP) }
  const flip = (a: string) => { const n = new URLSearchParams(params); n.delete('amenity'); (amen.includes(a) ? amen.filter(x => x !== a) : [...amen, a]).forEach(x => n.append('amenity', x)); setParams(n, { replace: true }); setShown(STEP) }
  const num = (k: string) => v(k) ? Number(v(k)) : null
  const list = all.filter(p => (!preset || preset(p)) && (!v('q') || `${p.title} ${p.locality} ${p.city}`.toLowerCase().includes(v('q').toLowerCase()))
    && (!v('city') || p.city === v('city')) && (!v('type') || p.type === v('type')) && (!v('deal') || p.deal === v('deal'))
    && p.price >= (num('min') ?? 0) && p.price <= (num('max') ?? Infinity) && p.beds >= (num('beds') ?? 0) && p.baths >= (num('baths') ?? 0)
    && p.area >= (num('amin') ?? 0) && p.area <= (num('amax') ?? Infinity) && (!v('furnished') || p.furnished === v('furnished'))
    && amen.every(a => p.amenities.includes(a)) && (!v('verified') || p.verified))
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'area' ? b.area - a.area : sort === 'rating' ? b.rating - a.rating : b.id - a.id)
  const sel = (k: string, label: string, opts: string[], plus = '') => <label className="block text-sm font-medium">{label}<select className="mt-1" value={v(k)} onChange={e => put(k, e.target.value)}><option value="">Any</option>{opts.map(o => <option key={o} value={o}>{o}{plus}</option>)}</select></label>
  const range = (label: string, a: string, b: string) => <fieldset className="text-sm font-medium"><legend>{label}</legend><div className="grid grid-cols-2 gap-2 mt-1">{[[a,'Min'],[b,'Max']].map(([k, ph]) => <input key={k} type="number" min="0" aria-label={`${ph} ${label}`} placeholder={ph} value={v(k)} onChange={e => put(k, e.target.value)} />)}</div></fieldset>
  const chips = [...params].filter(([k]) => k !== 'sort')
  return <div className="wrap !max-w-[86rem] py-10 grid lg:grid-cols-[18rem_1fr] gap-8 items-start">
    <button className="btn-ghost lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}><SlidersHorizontal size={16} />Filters{chips.length ? ` (${chips.length})` : ''}</button>
    <aside aria-label="Filters" className={'panel p-5 space-y-4 lg:block ' + (open ? '' : 'hidden')}>
      <div className="flex justify-between items-center"><h2 className="font-serif text-xl text-head">Refine</h2><button className="text-sm underline" onClick={() => { setParams({}, { replace: true }); setShown(STEP) }}>Clear all</button></div>
      <label className="block text-sm font-medium">Keyword<input className="mt-1" type="search" value={v('q')} onChange={e => put('q', e.target.value)} placeholder="Name or locality" /></label>
      {sel('city', 'Location', Object.keys(cities))}{sel('type', 'Property type', cats)}{sel('deal', 'Buy or rent', ['Buy','Rent'])}
      {range('Price (₹)', 'min', 'max')}
      <div className="grid grid-cols-2 gap-2">{sel('beds', 'Bedrooms', ['1','2','3','4','5'], '+')}{sel('baths', 'Bathrooms', ['1','2','3','4'], '+')}</div>
      {range('Area (sq.ft)', 'amin', 'amax')}
      {sel('furnished', 'Furnishing', ['Furnished','Semi-furnished','Unfurnished'])}
      <fieldset><legend className="text-sm font-medium mb-2">Amenities</legend><div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">{amenityList.map(a => <label key={a} className="flex gap-2 text-sm"><input type="checkbox" checked={amen.includes(a)} onChange={() => flip(a)} />{a}</label>)}</div></fieldset>
      <label className="flex gap-2 text-sm font-medium"><input type="checkbox" checked={!!v('verified')} onChange={e => put('verified', e.target.checked ? '1' : '')} />Verified listings only</label>
    </aside>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-3 mb-4"><p className="font-serif text-2xl text-head" aria-live="polite">{list.length} {list.length === 1 ? 'property' : 'properties'}</p>
        <select aria-label="Sort" className="!w-auto ml-auto" value={sort} onChange={e => put('sort', e.target.value)}><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="area">Largest area</option><option value="rating">Top rated</option></select>
        <div className="flex gap-1">{[[false, LayoutGrid, 'Grid view'], [true, List, 'List view']].map(([val, Icon, l]) => { const I = Icon as typeof List; return <button key={l as string} aria-label={l as string} aria-pressed={rows === val} onClick={() => setRows(val as boolean)} className={'p-2.5 rounded-xl border border-line ' + (rows === val ? 'bg-forest text-white' : 'bg-surface')}><I size={18} /></button> })}</div></div>
      <div className="flex flex-wrap gap-2 mb-5">{chips.map(([k, x]) => <button key={k + x} className="chip flex items-center gap-1 bg-surface" onClick={() => k === 'amenity' ? flip(x) : put(k, '')}>{k === 'verified' ? 'Verified' : ['min','max'].includes(k) ? `${k} ${short(+x)}` : ['beds','baths','amin','amax'].includes(k) ? `${k} ${x}` : x}<X size={12} /></button>)}</div>
      <Grid list={list.slice(0, shown)} rows={rows} cols={2} />
      {shown < list.length && <div className="text-center mt-8"><button className="btn-ghost" onClick={() => setShown(shown + STEP)}>Load more ({list.length - shown} left)</button></div>}
    </div>
  </div>
}
