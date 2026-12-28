import { useState, FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { pages, path, sections, inr, Property } from '../data'
import { useDB, useLive, toggleCompare } from '../store'
import { Banner, Grid, Heading, Img } from '../ui'
import { CityTiles } from './Home'
import Search from './Search'
import { groups } from '../components/Header'
import { P } from '../photos'

const photo = (n: number) => { const all = [...P.spare, ...P.living, ...P.outdoor]; return all[n % all.length] }
const blocks = [['Understand your needs','We begin with your budget, preferred locality and timeline, so the shortlist fits how you live or work.'],['Check the facts','Compare carpet area, approvals, title documents and total cost. Ask for the MahaRERA registration where it applies.'],['Visit and decide','See the property at different times of day, review the paperwork with a qualified lawyer, then negotiate.']]
export const articles = [['Reading a carpet area figure','Carpet area is the usable floor inside your walls; compare prices on this basis.'],['Before paying a booking amount','Ask for the cancellation and refund terms in writing.'],['How to check a RERA listing','Match the project name, promoter and completion date on the official portal.'],['Planning a home loan','Include stamp duty, registration and moving costs in your budget.'],['Questions for a site visit','Check water supply, parking, ventilation and road access.'],['Renting with confidence','Record the condition of the home and register the agreement.'],['Preparing to sell','Gather title documents, tax receipts and society papers early.'],['Buying land','Verify the land use zone, boundaries and access before anything else.'],['Ready or under construction','Weigh immediate use against payment stages and delay risk.'],['Choosing a locality','Time your commute at peak hours.'],['NRI purchase basics','Confirm banking, tax and power of attorney requirements with a professional.'],['Judging an office space','Look at loading, power backup, lifts and lease lock-in.']]
const Articles = () => <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">{articles.map(([t, d], i) => <Link key={t} to={`/blog/${i}`} className="card group"><div className="overflow-hidden"><Img id={photo(i + 8)} alt="" className="w-full aspect-[3/2] transition duration-700 group-hover:scale-110" /></div><div className="p-5"><h2 className="font-serif text-xl text-head">{t}</h2><p className="text-sm text-muted mt-2">{d}</p><p className="text-xs text-[#AE4A10] mt-3 font-semibold">Sample guide · 1 min read</p></div></Link>)}</div>
export function Article() {
  const i = Number(useParams().id); const a = articles[i]
  return a ? <><Banner photo={photo(i + 8)} eyebrow="Guide" title={a[0]} text={a[1]} /><article className="wrap !max-w-3xl section space-y-8">{blocks.map(([t, d]) => <section key={t}><h2 className="font-serif text-2xl text-head">{t}</h2><p className="text-muted mt-2">{d}</p></section>)}<Link className="btn" to={path('Real Estate Blog')}>All articles</Link></article></> : <p className="wrap section">Article not found.</p>
}

const faq: [string, string][] = [['What is Reveal Realty?','A property discovery and advisory platform. This version is a demonstration.'],['Are the listings real?','No. Every listing shown is sample data and the photographs are representative.'],['Where do you operate?','The demo covers Nashik, Mumbai, Pune, Thane and Nagpur.'],['How do I shortlist?','Filter, then tap the heart to save. Use Compare to line homes up side by side.'],['What should I verify before buying?','Title, approvals, RERA registration and total cost.'],['How do I find rentals?','Open Rent from the top menu.'],['How do I list a property?','Register as a property owner and add it from your dashboard. An admin reviews it first.'],['How do I book a visit?','Open a property, choose Schedule visit and pick a date.'],['Do you take payments?','No. There are no payments on this site.'],['Is my enquiry sent anywhere?','Not in this demo; data stays in your browser.'],['Can NRIs buy property in India?','Generally yes for residential and commercial property, with restrictions on agricultural land. Take professional advice.']]
function Faq() {
  const [q, setQ] = useState(''); const list = faq.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase()))
  return <div className="max-w-3xl mx-auto space-y-3"><input type="search" aria-label="Search questions" placeholder="Search questions" value={q} onChange={e => setQ(e.target.value)} />{list.map(([a, b]) => <details key={a} className="panel p-5"><summary className="font-semibold cursor-pointer">{a}</summary><p className="pt-3 text-muted">{b}</p></details>)}{!list.length && <p>No match. <Link className="underline" to={path('Contact Us')}>Ask us</Link>.</p>}</div>
}
function Contact() {
  const [sent, set] = useState(false); const s = useDB().settings
  return <div className="grid md:grid-cols-[1fr_1.4fr] gap-8">
    <div className="space-y-4">{[['Phone', s.phone], ['Email', s.email], ['Office', 'Office address to be added, Nashik'], ['Hours', 'Sample: Mon–Sat, 10 am – 6 pm']].map(([t, d]) => <div key={t} className="panel p-5"><p className="eyebrow !mb-1">{t}</p><p>{d}</p></div>)}</div>
    {sent ? <p role="status" className="panel p-8">Thank you. This demo does not send or store your details.</p> :
      <form onSubmit={(e: FormEvent) => { e.preventDefault(); set(true) }} className="panel p-7 grid sm:grid-cols-2 gap-4">
        <select required aria-label="Reason" defaultValue="" className="sm:col-span-2"><option value="" disabled>Reason for contacting</option>{['Buying','Renting','Selling','Consultation','Support'].map(x => <option key={x}>{x}</option>)}</select>
        <input required aria-label="Name" placeholder="Name" /><input required aria-label="City" placeholder="City" /><input type="email" required aria-label="Email" placeholder="Email" /><input required aria-label="Phone" pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" placeholder="Phone" />
        <textarea required aria-label="Message" rows={4} placeholder="Message" className="sm:col-span-2" /><label className="flex gap-2 text-sm sm:col-span-2"><input type="checkbox" required />I agree to be contacted.</label><button className="btn sm:col-span-2">Send message</button></form>}
  </div>
}

const filters: Record<string, (p: Property) => boolean> = { 'Buy Property': p => p.deal === 'Buy', 'Rent Property': p => p.deal === 'Rent', 'Residential Properties': p => p.beds > 0, 'Commercial Properties': p => ['Office','Shop'].includes(p.type), 'Luxury Properties': p => p.price > 20000000 && p.beds > 0, 'Property Showcase': () => true }
export function Page({ name }: { name: string }) {
  const posts = useDB().posts.filter(p => p.section === name); const all = useLive()
  const status = name.match(/^(Ongoing|Upcoming|Completed)/)?.[1]; const n = pages.indexOf(name)
  const banner = <Banner photo={photo(n)} eyebrow="Reveal Realty" title={name} text={filters[name] ? 'Refine by location, budget and the details that matter to you.' : `Explore ${name.toLowerCase()} with Reveal Realty. Demonstration content.`} />
  if (filters[name]) return <>{banner}<Search preset={filters[name]} /></>
  return <>{banner}<div className="wrap section space-y-12">
    {status ? <><nav className="flex flex-wrap gap-2">{['Ongoing','Upcoming','Completed'].map(s => <Link key={s} to={path(`${s} Projects`)} className={s === status ? 'btn' : 'btn-ghost'}>{s}</Link>)}</nav><Grid list={all.filter(p => p.status === status)} /></>
      : name === 'Property Locations' ? <CityTiles />
      : name === 'Sitemap' ? <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">{groups.map(([g, l]) => <div key={g}><h2 className="font-serif text-xl text-head mb-2">{g}</h2><ul className="space-y-1 text-sm">{l.map(p => <li key={p}><Link className="hover:underline" to={path(p)}>{p}</Link></li>)}</ul></div>)}</div>
      : name === 'Contact Us' || name === 'Schedule a Consultation' || name === 'Customer Support' ? <Contact />
      : name === 'FAQs' ? <Faq />
      : name === 'Real Estate Blog' ? <><Articles />{posts.length > 0 && <Posts l={posts} />}</>
      : <>
        {name === 'Sell Property' && <div className="panel p-8 flex flex-wrap items-center justify-between gap-4"><div><h2 className="h2">List your property</h2><p className="text-muted mt-2">Register as a property owner, add your listing and track its enquiries.</p></div><Link className="btn" to="/dashboard/add">Add property</Link></div>}
        <div className="grid md:grid-cols-3 gap-7">{blocks.map(([t, d], i) => <article key={t} className="card"><Img id={photo(n + i + 1)} alt="" className="w-full aspect-[4/3]" /><div className="p-6"><h2 className="font-serif text-xl text-head">{t}</h2><p className="text-sm text-muted mt-2">{d}</p></div></article>)}</div>
        {sections.includes(name) && <Posts l={posts} />}
        <div className="rounded-3xl bg-forest-deep text-white p-8 sm:p-12 flex flex-wrap gap-4 items-center justify-between"><h2 className="font-serif text-3xl">Talk to us about {name.toLowerCase()}</h2><Link className="btn-gold" to={path('Contact Us')}>Book a consultation</Link></div>
      </>}
  </div></>
}
const Posts = ({ l }: { l: { id: number; title: string }[] }) => <section><h2 className="h2 mb-4">Latest updates</h2>{l.length ? <ul className="panel divide-y divide-line">{l.map(p => <li key={p.id} className="p-4">{p.title}</li>)}</ul> : <p className="text-muted">Headlines published from the admin dashboard appear here.</p>}</section>

export function CompareTable() {
  const d = useDB(); const list = useLive().filter(p => d.compare.includes(p.id))
  const rows: [string, (p: Property) => string][] = [['Price', p => inr(p.price) + (p.deal === 'Rent' ? ' /month' : '')], ['Location', p => `${p.locality}, ${p.city}`], ['Type', p => p.type], ['Bedrooms', p => String(p.beds || '–')], ['Bathrooms', p => String(p.baths || '–')], ['Area (sq.ft)', p => String(p.area)], ['Furnishing', p => p.furnished], ['Status', p => p.status], ['Amenities', p => p.amenities.join(', ')]]
  if (!list.length) return <p className="panel p-8 text-center text-muted">Choose “Compare” on up to four properties to see them side by side.</p>
  return <div className="panel overflow-x-auto"><table className="table !whitespace-normal min-w-[40rem]"><thead><tr><th />{list.map(p => <th key={p.id} className="w-56 align-top"><Img id={p.images[0].src} alt={p.title} w={400} className="w-full h-28 rounded-xl mb-2" /><Link to={`/property/${p.id}`} className="font-serif text-base normal-case tracking-normal text-head">{p.title}</Link><button className="block underline normal-case mt-1" onClick={() => toggleCompare(p.id)}>Remove</button></th>)}</tr></thead>
    <tbody>{rows.map(([n, f]) => <tr key={n}><td className="font-semibold">{n}</td>{list.map(p => <td key={p.id}>{f(p)}</td>)}</tr>)}</tbody></table></div>
}
export function Saved() {
  const d = useDB(); const list = useLive().filter(p => d.favs.includes(p.id))
  return <div className="wrap section"><Heading eyebrow="Your shortlist" title="Saved properties" />{list.length ? <Grid list={list} /> : <div className="panel p-12 text-center space-y-4"><p>You haven’t saved anything yet.</p><Link className="btn" to={path('Property Showcase')}>Browse properties</Link></div>}
    <div className="mt-14"><Heading eyebrow="Side by side" title="Compare" /><CompareTable /></div></div>
}
