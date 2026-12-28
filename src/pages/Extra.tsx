import { useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { path } from '../data'
import { useDB } from '../store'

const jobs = [['Property Consultant','Sales','Nashik','Full time','Guide buyers from first call to site visit.'],['Site Visit Coordinator','Operations','Pune','Full time','Plan visits and keep owners and buyers informed.'],['Digital Marketing Executive','Marketing','Mumbai','Full time','Run listing campaigns and social pages.'],['Legal Documentation Associate','Legal','Thane','Full time','Check title and RERA paperwork with our advisers.'],['Sales Intern','Sales','Nagpur','Internship','Learn lead follow-up and property presentation.']]
const read = (): string[] => { try { return JSON.parse(localStorage.getItem('rr-jobs') || '[]') } catch { return [] } }
export function Careers() {
  const [q, setQ] = useState(''); const [city, setCity] = useState(''); const [role, setRole] = useState(''); const [done, setDone] = useState(read); const [err, setErr] = useState('')
  const posts = useDB().posts.filter(p => p.section === 'Careers')
  const list = jobs.filter(j => (!city || j[2] === city) && j.join(' ').toLowerCase().includes(q.toLowerCase()))
  const apply = (e: FormEvent<HTMLFormElement>) => { e.preventDefault()
    const f = new FormData(e.currentTarget).get('resume') as File
    if (!/\.(pdf|docx?)$/i.test(f.name) || f.size > 2e6) return setErr('Attach a PDF or Word file under 2 MB.')
    const next = [...done, role]; try { localStorage.setItem('rr-jobs', JSON.stringify(next)) } catch {} setDone(next); setErr('') }
  return <div className="wrap section space-y-6">
    <h1 className="h2">Careers at Reveal Realty</h1><p className="text-muted">Sample openings. Applications stay in this browser and are not sent.</p>
    <div className="grid sm:grid-cols-[2fr_1fr] gap-3"><input type="search" aria-label="Search jobs" placeholder="Search jobs" value={q} onChange={e => setQ(e.target.value)} />
      <select aria-label="City" value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{[...new Set(jobs.map(j => j[2]))].map(c => <option key={c}>{c}</option>)}</select></div>
    {!list.length && <p className="panel p-6">No openings match. Clear the search or pick another city.</p>}
    {list.map(([t, team, c, kind, about]) => <article key={t} className="panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-serif text-xl">{t}</h2><p className="text-sm text-muted">{team}, {c}, {kind}</p></div>
        {done.includes(t) ? <span role="status" className="chip">Application saved</span> : <button className="btn" onClick={() => { setRole(role === t ? '' : t); setErr('') }}>{role === t ? 'Close' : 'Apply'}</button>}</div>
      <p className="mt-2 text-sm">{about}</p>
      {role === t && !done.includes(t) && <form onSubmit={apply} className="grid sm:grid-cols-2 gap-3 mt-4">
        <input required aria-label="Full name" placeholder="Full name" /><input required type="email" aria-label="Email" placeholder="Email" />
        <input required pattern="[6-9][0-9]{9}" title="10-digit mobile number" aria-label="Mobile" placeholder="10-digit mobile" /><input required type="number" min="0" max="50" aria-label="Years of experience" placeholder="Years of experience" />
        <label className="text-sm sm:col-span-2">Resume<input required name="resume" type="file" accept=".pdf,.doc,.docx" /></label>
        {err && <p role="alert" className="text-red-700 text-sm sm:col-span-2">{err}</p>}<button className="btn sm:col-span-2">Send application</button></form>}
    </article>)}
    {posts.map(p => <p key={p.id} className="panel p-4">{p.title}</p>)}
  </div>
}

export const legal: Record<string, [string, string][]> = {
  'Privacy Policy': [['Information we collect','Name, email, mobile number and enquiry details that you type into forms.'],['How we use it','To show your saved homes, enquiries and visit requests.'],['Storage','In this demo, data stays in your browser and is not sent to us.'],['Sharing','We do not sell personal information.'],['Your choices','Clear your browser data to remove everything, or contact us with questions.']],
  'Terms and Conditions': [['Use of the site','Use the site lawfully and give accurate details.'],['Listings','Prices, areas and availability are sample values and are not an offer.'],['Accounts','Keep your login private. We may remove misleading listings.'],['Liability','Verify all facts independently before paying any money.'],['Governing law','Indian law applies, subject to courts in Nashik.']],
  'Disclaimer': [['Demonstration content','All listings, quotes and jobs are samples.'],['No professional advice','Consult a qualified lawyer or advisor before deciding.'],['Photographs','Images are representative and may not show the actual property.']] }
export const Legal = ({ name }: { name: string }) => <article className="wrap !max-w-3xl section space-y-6">
  <h1 className="h2">{name}</h1><p className="chip inline-block">Sample text. Have a lawyer review it before launch.</p>
  {legal[name].map(([t, d], i) => <section key={t}><h2 className="font-serif text-xl">{i + 1}. {t}</h2><p className="text-muted mt-2">{d}</p></section>)}
  <Link className="btn" to={path('Contact Us')}>Contact us</Link></article>
