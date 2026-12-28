import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cities, path, Property, short } from '../data'
import { useLive, useDB } from '../store'
import { Card, Img } from '../ui'
import { hero, P } from '../photos'

const Rise = ({ title, to, children }: { title: string; to?: string; children: React.ReactNode }) =>
  <motion.section initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .1 }} transition={{ duration: .7 }} className="wrap section !py-10">
    <div className="flex justify-between items-end gap-4 mb-5"><h2 className="h2">{title}</h2>{to && <Link className="underline text-sm shrink-0" to={to}>View all</Link>}</div>{children}</motion.section>
const Rail = ({ list }: { list: Property[] }) => <div className="rail">{list.map(p => <Card key={p.id} p={p} />)}</div>

export default function Home() {
  const all = useLive(); const d = useDB(); const go = useNavigate(); const [v, set] = useState<Record<string, string>>({ deal: 'Buy' }); const [joined, setJoined] = useState(false)
  const show = (q: string) => `${path('Property Showcase')}?${q}`
  const find = (e: FormEvent) => { e.preventDefault(); go(show(String(new URLSearchParams(Object.entries(v).filter(([, x]) => x))))) }
  const sel = (k: string, label: string, opts: [string, string][]) => <select aria-label={label} value={v[k] || ''} onChange={e => set({ ...v, [k]: e.target.value })}><option value="">{label}</option>{opts.map(([val, l]) => <option key={val} value={val}>{l}</option>)}</select>
  const budgets = v.deal === 'Rent' ? [30000, 60000, 100000, 250000] : [10000000, 25000000, 50000000, 80000000]
  return <>
    <section className="relative m-3 rounded-[2rem] overflow-hidden bg-forest-deep min-h-[34rem] grid place-items-center text-center text-white">
      <Img id={hero} alt="Modern villa with a swimming pool" w={2000} eager className="absolute inset-0 w-full h-full" />
      <span className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/75" />
      <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: .2 }} className="relative px-5 py-20">
        <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl leading-tight max-w-4xl mx-auto">Find a home that reflects your lifestyle.</h1>
        <p className="mt-5 text-lg text-white/90">Reveals the property truth.</p>
        <div className="flex flex-wrap justify-center gap-3 mt-7"><Link className="btn" to={path('Property Showcase')}>Explore properties</Link><Link className="btn-ghost !text-white !border-white/60 hover:!bg-white/20" to={path('Sell Property')}>List your property</Link></div>
      </motion.div>
    </section>
    <form onSubmit={find} className="relative wrap -mt-14">
      <div className="panel p-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6 !shadow-2xl">
        {sel('deal', 'Buy or rent', [['Buy','Buy'],['Rent','Rent']])}{sel('city', 'Location', Object.keys(cities).map(c => [c, c]))}
        {sel('type', 'Property type', d.categories.map(c => [c, c]))}{sel('beds', 'Bedrooms', ['1','2','3','4'].map(n => [n, `${n}+`]))}
        {sel('max', 'Budget up to', budgets.map(n => [String(n), short(n)]))}<button className="btn">Search</button></div>
    </form>
    <dl className="wrap grid grid-cols-3 text-center mt-10">{([[all.length, 'sample properties'], [Object.keys(cities).length, 'cities'], [d.categories.length, 'property types']] as [number, string][]).map(([n, l]) => <div key={l}><dt className="font-serif text-4xl sm:text-5xl text-gold">{n}</dt><dd className="text-sm text-muted">{l}</dd></div>)}</dl>
    <Rise title="Explore by city" to={path('Property Locations')}><CityTiles /></Rise>
    <Rise title="Featured homes" to={path('Property Showcase')}><Rail list={all.filter(p => p.verified).slice(0, 8)} /></Rise>
    <Rise title="Top rated" to={show('sort=rating')}><Rail list={[...all].sort((a, b) => b.rating - a.rating).slice(0, 8)} /></Rise>
    <Rise title="Just arrived" to={show('sort=new')}><Rail list={[...all].sort((a, b) => b.id - a.id).slice(0, 8)} /></Rise>
    <Rise title="Projects"><div className="grid gap-3">{['Ongoing','Upcoming','Completed'].map((s, i) => <Link key={s} to={path(`${s} Projects`)} className="panel flex items-center gap-4 p-3"><Img id={P.spare[i + 2]} alt="" w={400} className="w-28 h-20 rounded-xl" /><b className="font-serif text-xl">{s} projects</b><span className="ml-auto chip">{all.filter(p => p.status === s).length}</span></Link>)}</div></Rise>
    <Rise title="Why choose us"><div className="grid sm:grid-cols-2 gap-3">{[['Checked listings','A verification mark shows reviewed listings.'],['Compare homes','Line up price, area and amenities.'],['Guided visits','Pick a time and track its status.'],['Your shortlist','Saved homes stay with you.']].map(([t, x]) => <div key={t} className="border-l-4 border-gold bg-surface rounded-r-2xl p-5"><h3 className="font-serif text-lg">{t}</h3><p className="text-sm text-muted">{x}</p></div>)}</div></Rise>
    <Rise title="Stay updated"><div className="rounded-3xl bg-soft p-6">{joined ? <p role="status">Thank you. This is a demo, so no email will be sent.</p> : <form onSubmit={e => { e.preventDefault(); setJoined(true) }} className="flex flex-col sm:flex-row gap-3"><input type="email" required aria-label="Email" placeholder="Your email address" /><button className="btn">Subscribe</button></form>}</div></Rise>
  </>
}

export function CityTiles() {
  const all = useLive(); const shots = [P.spare[3], P.tower[11], P.spare[4], P.tower[6], P.spare[5]]
  return <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{Object.keys(cities).map((c, i) => <Link key={c} to={`${path('Property Showcase')}?city=${c}`} className="group relative rounded-3xl overflow-hidden aspect-[3/4]">
    <Img id={shots[i]} alt="" w={600} className="w-full h-full transition duration-700 group-hover:scale-110" /><span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
    <span className="absolute bottom-4 left-4 text-white"><b className="block font-serif text-xl">{c}</b><span className="text-xs">{all.filter(p => p.city === c).length} properties</span></span></Link>)}</div>
}
