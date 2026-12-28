import { useState, FormEvent, ReactNode } from 'react'
import { Link, Navigate, useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Heart, Clock, MessageSquare, CalendarDays, Scale, Bell, UserCircle, PlusCircle, Building2, Users, BarChart3, CheckSquare, Tags, FileText, Settings, UserCheck, Target } from 'lucide-react'
import { inr, short, cities, amenityList, sections, residential, Property, Approval } from '../data'
import { useDB, useMe, useLive, save, get, make, notify, toast, User, Lead } from '../store'
import { Grid, Img } from '../ui'
import { CompareTable } from './Info'

type Tab = [string, string, typeof Bell]
const tabs: Record<string, Tab[]> = {
  customer: [['', 'Overview', LayoutDashboard], ['saved', 'Saved properties', Heart], ['recent', 'Recently viewed', Clock], ['enquiries', 'Enquiries', MessageSquare], ['visits', 'Scheduled visits', CalendarDays], ['compare', 'Comparison', Scale], ['notifications', 'Notifications', Bell], ['profile', 'Profile', UserCircle]],
  owner: [['', 'Overview', LayoutDashboard], ['add', 'Add property', PlusCircle], ['listings', 'Manage listings', Building2], ['enquiries', 'Enquiries', MessageSquare], ['leads', 'Buyer leads', Target], ['performance', 'Performance', BarChart3], ['notifications', 'Notifications', Bell], ['profile', 'Profile', UserCircle]],
  admin: [['', 'Overview', LayoutDashboard], ['customers', 'Customers', Users], ['owners', 'Owners', UserCheck], ['properties', 'Properties', Building2], ['approvals', 'Approvals', CheckSquare], ['enquiries', 'Enquiries', MessageSquare], ['categories', 'Categories', Tags], ['analytics', 'Analytics', BarChart3], ['reports', 'Reports', FileText], ['settings', 'Settings', Settings], ['notifications', 'Notifications', Bell], ['profile', 'Profile', UserCircle]] }

const Stats = ({ items }: { items: [string, string | number, string?][] }) => <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{items.map(([l, n, to]) => { const body = <><p className="text-xs uppercase tracking-widest text-muted">{l}</p><p className="font-serif text-3xl text-head mt-2">{n}</p></>; return to ? <Link key={l} to={to} className="panel p-5 border-t-4 !border-t-gold hover:-translate-y-1 transition">{body}</Link> : <div key={l} className="panel p-5 border-t-4 !border-t-gold">{body}</div> })}</div>
const Bars = ({ title, data }: { title: string; data: [string, number][] }) => { const max = Math.max(1, ...data.map(d => d[1])); return <section className="panel p-5"><h2 className="font-serif text-xl text-head mb-4">{title}</h2>{!data.length && <p className="text-muted text-sm">No data yet.</p>}<ul className="space-y-3">{data.map(([l, n]) => <li key={l} className="grid grid-cols-[7rem_1fr_2.5rem] gap-3 items-center text-sm"><span className="truncate" title={l}>{l}</span><span className="h-3 rounded-full bg-soft overflow-hidden"><span className="block h-full rounded-full bg-forest-2" style={{ width: `${n / max * 100}%` }} /></span><b className="text-right">{n}</b></li>)}</ul></section> }
const Table = ({ head, rows, empty }: { head: string[]; rows: ReactNode[][]; empty: string }) => rows.length ? <div className="panel overflow-x-auto"><table className="table"><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table></div> : <p className="panel p-8 text-center text-muted">{empty}</p>
const Status = ({ s }: { s: string }) => <span className={'chip !font-semibold ' + (['Approved','Visit confirmed','Visited','Active'].includes(s) ? '!text-forest-2' : ['Rejected','Suspended'].includes(s) ? '!text-red-600' : '!text-[#AE4A10]')}>{s}</span>
const count = <T,>(l: T[], key: (x: T) => string): [string, number][] => Object.entries(l.reduce((a, x) => ({ ...a, [key(x)]: (a[key(x)] || 0) + 1 }), {} as Record<string, number>)).sort((a, b) => b[1] - a[1])
const PropCell = ({ p }: { p: Property }) => <Link to={`/property/${p.id}`} className="flex items-center gap-3"><Img key={p.id} id={p.images[0].src} alt="" w={200} className="w-14 h-11 rounded-lg shrink-0" /><span><b className="block">{p.title}</b><span className="text-xs text-muted">{p.locality}, {p.city}</span></span></Link>

function Leads({ list, manage }: { list: Lead[]; manage?: boolean }) {
  const d = useDB()
  const change = (l: Lead, status: string) => { save({ leads: get().leads.map(x => x.id === l.id ? { ...x, status } : x) }); notify(l.email, `Your ${l.kind.toLowerCase()} is now “${status}”`) }
  return <Table empty="Nothing here yet." head={['Property','From','Type','Details','Status']} rows={list.map(l => { const p = d.props.find(x => x.id === l.pid); return [p ? <PropCell p={p} /> : 'General', <><b className="block">{l.name}</b><a className="text-xs underline" href={`tel:${l.phone}`}>{l.phone}</a></>, l.kind,
    <span className="block max-w-56 whitespace-normal">{l.visit && <span className="block">{new Date(l.visit).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>}{l.message || (!l.visit && '–')}</span>,
    manage ? <select aria-label="Status" className="!w-44" value={l.status} onChange={e => change(l, e.target.value)}>{['New','Contacted','Visit confirmed','Visited','Closed','Cancelled'].map(s => <option key={s}>{s}</option>)}</select>
      : <span className="flex gap-3 items-center"><Status s={l.status} />{!['Visited','Closed','Cancelled'].includes(l.status) && <button className="underline text-xs" onClick={() => { save({ leads: get().leads.map(x => x.id === l.id ? { ...x, status: 'Cancelled' } : x) }); toast('Cancelled') }}>Cancel</button>}</span>] })} />
}

function PropertyForm({ me }: { me: User }) {
  const d = useDB(); const [params] = useSearchParams(); const go = useNavigate()
  const old = d.props.find(p => p.id === Number(params.get('edit')) && (p.owner === me.email || me.role === 'admin'))
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = new FormData(e.currentTarget); const f = Object.fromEntries(form) as Record<string, string>
    const data = { title: f.title.trim(), city: f.city, locality: f.locality.trim(), type: f.type, deal: f.deal as 'Buy', price: +f.price, area: +f.area, beds: residential(f.type) ? +f.beds : 0, baths: f.type === 'Plot' ? 0 : +f.baths, furnished: f.furnished, status: f.status, description: f.description.trim(), amenities: form.getAll('amenities') as string[] }
    // any owner edit goes back to review unless auto-approve is on
    const approval: Approval = me.role === 'admin' ? old?.approval || 'Approved' : d.settings.autoApprove ? 'Approved' : 'Pending'
    if (old) save({ props: get().props.map(p => p.id === old.id ? { ...p, ...data, approval, verified: me.role === 'admin' ? p.verified : false } : p) })
    else save({ props: [...get().props, make({ ...data, owner: me.email, approval })] })
    if (approval === 'Pending') notify('admin@demo.in', `${data.title} is waiting for approval`)
    toast(approval === 'Pending' ? 'Submitted for approval' : 'Listing published'); go(me.role === 'admin' ? '/dashboard/properties' : '/dashboard/listings') }
  const sel = (n: keyof Property, label: string, opts: string[]) => <label className="text-sm">{label}<select name={n} className="mt-1" defaultValue={old ? String(old[n]) : opts[0]}>{opts.map(o => <option key={o}>{o}</option>)}</select></label>
  const inp = (n: keyof Property, label: string, type = 'text', req = true) => <label className="text-sm">{label}<input name={n} type={type} min={type === 'number' ? (n === 'beds' || n === 'baths' ? 0 : 1) : undefined} required={req} className="mt-1" defaultValue={old ? String(old[n]) : ''} /></label>
  return <form key={old?.id || 'new'} onSubmit={submit} className="panel p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {inp('title', 'Property title')}{sel('city', 'City', Object.keys(cities))}{inp('locality', 'Locality')}
    {sel('type', 'Property type', d.categories)}{sel('deal', 'Buy or rent', ['Buy','Rent'])}{sel('status', 'Project status', ['Completed','Ongoing','Upcoming'])}
    {inp('price', 'Price (₹)', 'number')}{inp('area', 'Area (sq.ft)', 'number')}{sel('furnished', 'Furnishing', ['Unfurnished','Semi-furnished','Furnished'])}
    {inp('beds', 'Bedrooms', 'number', false)}{inp('baths', 'Bathrooms', 'number', false)}
    <fieldset className="sm:col-span-2 lg:col-span-3 text-sm"><legend>Amenities</legend><div className="flex flex-wrap gap-4 mt-2">{amenityList.map(a => <label key={a} className="flex gap-2"><input type="checkbox" name="amenities" value={a} defaultChecked={old?.amenities.includes(a)} />{a}</label>)}</div></fieldset>
    <label className="text-sm sm:col-span-2 lg:col-span-3">Description<textarea name="description" rows={3} required className="mt-1" defaultValue={old?.description} /></label>
    <p className="text-xs text-muted sm:col-span-2 lg:col-span-3">Photo upload needs a backend, so new demo listings receive a representative photo.</p>
    <button className="btn">{old ? 'Save changes' : 'Submit listing'}</button></form>
}

function Listings({ list, admin }: { list: Property[]; admin?: boolean }) {
  const [q, setQ] = useState('')
  const remove = (p: Property) => { if (!confirm(`Delete “${p.title}”?`)) return
    const d = get(); save({ props: d.props.filter(x => x.id !== p.id), favs: d.favs.filter(x => x !== p.id), compare: d.compare.filter(x => x !== p.id), recent: d.recent.filter(x => x !== p.id) }); toast('Listing deleted') }
  return <><input type="search" aria-label="Search listings" placeholder="Search listings" value={q} onChange={e => setQ(e.target.value)} className="max-w-sm" />
    <Table empty="No listings found." head={['Property','Type','Price','Status', ...(admin ? ['Verified'] : []), 'Actions']} rows={list.filter(p => `${p.title} ${p.city} ${p.type}`.toLowerCase().includes(q.toLowerCase())).map(p => [<PropCell p={p} />, p.type, short(p.price), <Status s={p.approval} />,
      ...(admin ? [<input type="checkbox" aria-label={`Verified ${p.title}`} checked={p.verified} onChange={() => save({ props: get().props.map(x => x.id === p.id ? { ...x, verified: !x.verified } : x) })} />] : []),
      <span className="flex gap-3"><Link className="underline" to={`/dashboard/add?edit=${p.id}`}>Edit</Link><button className="underline text-red-600" onClick={() => remove(p)}>Delete</button></span>])} /></>
}

function Profile({ me }: { me: User }) {
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    save({ users: get().users.map(u => u.email === me.email ? { ...u, name: f.name.trim() || u.name, phone: f.phone, city: f.city, password: f.password || u.password } : u) }); toast('Profile saved'); (e.target as HTMLFormElement).password.value = '' }
  return <form key={me.email} onSubmit={submit} className="panel p-6 grid gap-4 sm:grid-cols-2 max-w-2xl">
    <label className="text-sm">Name<input name="name" required defaultValue={me.name} className="mt-1" /></label><label className="text-sm">Email<input value={me.email} disabled className="mt-1 opacity-60" /></label>
    <label className="text-sm">Mobile<input name="phone" pattern="[6-9][0-9]{9}" defaultValue={me.phone} className="mt-1" /></label><label className="text-sm">City<input name="city" defaultValue={me.city} className="mt-1" /></label>
    <label className="text-sm">New password<input name="password" type="password" minLength={6} placeholder="Leave blank to keep" className="mt-1" /></label><button className="btn self-end">Save profile</button></form>
}

function Notes({ me }: { me: User }) {
  const d = useDB(); const mine = d.notes.filter(n => n.to === me.email)
  return <>{mine.some(n => !n.read) && <button className="btn-ghost" onClick={() => save({ notes: get().notes.map(n => n.to === me.email ? { ...n, read: true } : n) })}>Mark all as read</button>}
    {mine.length ? <ul className="panel divide-y divide-line">{mine.map(n => <li key={n.id} className="p-4 flex gap-3 items-center"><span className={'w-2 h-2 rounded-full shrink-0 ' + (n.read ? 'bg-line' : 'bg-gold')} />{n.text}<span className="sr-only">{n.read ? '' : ' (unread)'}</span></li>)}</ul> : <p className="panel p-8 text-center text-muted">No notifications yet.</p>}</>
}

function Customer({ tab, me }: { tab: string; me: User }) {
  const d = useDB(); const live = useLive(); const mine = d.leads.filter(l => l.email === me.email); const visits = mine.filter(l => l.kind === 'Site visit')
  const saved = live.filter(p => d.favs.includes(p.id)); const recent = d.recent.map(id => live.find(p => p.id === id)).filter(Boolean) as Property[]
  if (tab === 'saved') return <Grid list={saved} cols={2} />
  if (tab === 'recent') return <Grid list={recent} cols={2} />
  if (tab === 'enquiries') return <Leads list={mine.filter(l => l.kind !== 'Site visit')} />
  if (tab === 'visits') return <Leads list={visits} />
  if (tab === 'compare') return <CompareTable />
  return <><Stats items={[['Saved', saved.length, '/dashboard/saved'], ['Recently viewed', recent.length, '/dashboard/recent'], ['Enquiries', mine.length - visits.length, '/dashboard/enquiries'], ['Visits', visits.length, '/dashboard/visits']]} />
    <h2 className="font-serif text-2xl text-head">{recent.length ? 'Continue where you left off' : 'Recommended for you'}</h2><Grid list={(recent.length ? recent : live).slice(0, 3)} cols={2} /></>
}

function Owner({ tab, me }: { tab: string; me: User }) {
  const d = useDB(); const mine = d.props.filter(p => p.owner === me.email); const leads = d.leads.filter(l => mine.some(p => p.id === l.pid))
  const views = (p: Property) => d.views[p.id] || 0; const interest = (p: Property) => leads.filter(l => l.pid === p.id).length
  if (tab === 'add') return <PropertyForm me={me} />
  if (tab === 'listings') return <Listings list={mine} />
  if (tab === 'enquiries') return <Leads manage list={leads} />
  if (tab === 'leads') return <Table empty="Buyer leads appear when someone enquires about your listings." head={['Buyer','Mobile','Email','Enquiries','Interested in']} rows={count(leads, l => l.email).map(([email, n]) => { const l = leads.filter(x => x.email === email); return [<b>{l[0].name}</b>, l[0].phone, email, n, [...new Set(l.map(x => mine.find(p => p.id === x.pid)?.title))].join(', ')] })} />
  if (tab === 'performance') return <><div className="grid lg:grid-cols-2 gap-4"><Bars title="Views in this browser" data={mine.map(p => [p.title, views(p)] as [string, number])} /><Bars title="Enquiries" data={mine.map(p => [p.title, interest(p)] as [string, number])} /></div>
    <Table empty="No listings yet." head={['Property','Views','Saved here','Enquiries']} rows={mine.map(p => [<PropCell p={p} />, views(p), d.favs.includes(p.id) ? 'Yes' : 'No', interest(p)])} /></>
  return <><Stats items={[['Listings', mine.length, '/dashboard/listings'], ['Approved', mine.filter(p => p.approval === 'Approved').length], ['Pending', mine.filter(p => p.approval === 'Pending').length], ['Enquiries', leads.length, '/dashboard/enquiries']]} />
    <div className="grid lg:grid-cols-2 gap-4"><Bars title="Listings by type" data={count(mine, p => p.type)} /><Bars title="Leads by status" data={count(leads, l => l.status)} /></div><Link className="btn" to="/dashboard/add">Add property</Link></>
}

function Admin({ tab, me }: { tab: string; me: User }) {
  const d = useDB(); const [name, setName] = useState('')
  const people = (role: string) => <Table empty="No accounts yet." head={['Name','Email','Mobile', role === 'owner' ? 'Listings' : 'Enquiries', 'Status', 'Action']} rows={d.users.filter(u => u.role === role).map(u => [<b>{u.name}</b>, u.email, u.phone || '–', role === 'owner' ? d.props.filter(p => p.owner === u.email).length : d.leads.filter(l => l.email === u.email).length, <Status s={u.blocked ? 'Suspended' : 'Active'} />,
    <button className="underline" onClick={() => save({ users: get().users.map(x => x.email === u.email ? { ...x, blocked: !x.blocked } : x) })}>{u.blocked ? 'Restore' : 'Suspend'}</button>])} />
  const decide = (p: Property, approval: Approval) => { save({ props: get().props.map(x => x.id === p.id ? { ...x, approval } : x) }); notify(p.owner, `${p.title} was ${approval.toLowerCase()}`); toast(`${p.title} ${approval.toLowerCase()}`) }
  const pending = d.props.filter(p => p.approval === 'Pending')
  const report = (file: string, rows: (string | number)[][]) => {
    // quote every cell and neutralise spreadsheet formulas typed into forms
    const csv = rows.map(r => r.map(c => { const s = String(c); return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"` }).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = file; a.click(); URL.revokeObjectURL(a.href) }
  const publish = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as { section: string; title: string }; save({ posts: [{ id: Date.now(), ...f }, ...get().posts] }); e.currentTarget.reset(); toast('Published') }
  if (tab === 'customers') return people('customer')
  if (tab === 'owners') return people('owner')
  if (tab === 'properties') return <Listings admin list={d.props} />
  if (tab === 'add') return <PropertyForm me={me} />
  if (tab === 'approvals') return <Table empty="Nothing is waiting for review." head={['Property','Owner','Price','Decision']} rows={pending.map(p => [<PropCell p={p} />, p.owner, short(p.price), <span className="flex gap-2"><button className="btn !py-2" onClick={() => decide(p, 'Approved')}>Approve</button><button className="btn-ghost !py-2" onClick={() => decide(p, 'Rejected')}>Reject</button></span>])} />
  if (tab === 'enquiries') return <Leads manage list={d.leads} />
  if (tab === 'categories') return <><form className="flex gap-2 max-w-md" onSubmit={e => { e.preventDefault(); const n = name.trim(); if (!n || d.categories.some(c => c.toLowerCase() === n.toLowerCase())) return toast('Enter a new category name'); save({ categories: [...d.categories, n] }); setName('') }}><input value={name} onChange={e => setName(e.target.value)} aria-label="New category" placeholder="New category" /><button className="btn">Add</button></form>
    <Table empty="No categories." head={['Category','Properties','Action']} rows={d.categories.map(c => { const n = d.props.filter(p => p.type === c).length; return [<b>{c}</b>, n, n ? <span className="text-muted text-xs">In use</span> : <button className="underline text-red-600" onClick={() => save({ categories: d.categories.filter(x => x !== c) })}>Remove</button>] })} /></>
  if (tab === 'analytics') return <div className="grid lg:grid-cols-2 gap-4"><Bars title="Properties by city" data={count(d.props, p => p.city)} /><Bars title="Properties by type" data={count(d.props, p => p.type)} /><Bars title="Sale and rent" data={count(d.props, p => p.deal === 'Buy' ? 'Sale' : 'Rent')} /><Bars title="Enquiries by kind" data={count(d.leads, l => l.kind)} /><Bars title="Most viewed" data={d.props.filter(p => d.views[p.id]).map(p => [p.title, d.views[p.id]] as [string, number]).sort((a, b) => b[1] - a[1]).slice(0, 6)} /></div>
  if (tab === 'reports') return <div className="grid sm:grid-cols-3 gap-4">{[['Properties', () => report('properties.csv', [['ID','Title','City','Type','Deal','Price','Approval'], ...d.props.map(p => [p.id, p.title, p.city, p.type, p.deal, p.price, p.approval])])],
    ['Enquiries', () => report('enquiries.csv', [['Property','Name','Email','Mobile','Kind','Status'], ...d.leads.map(l => [d.props.find(p => p.id === l.pid)?.title || '', l.name, l.email, l.phone, l.kind, l.status])])],
    ['Users', () => report('users.csv', [['Name','Email','Role'], ...d.users.map(u => [u.name, u.email, u.role])])]].map(([t, run]) => <div key={t as string} className="panel p-6 space-y-4"><h2 className="font-serif text-xl text-head">{t as string} report</h2><button className="btn" onClick={run as () => void}>Download CSV</button></div>)}</div>
  if (tab === 'settings') return <>
    <form key="s" onSubmit={e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; save({ settings: { phone: f.phone, email: f.email, autoApprove: !!f.auto } }); toast('Settings saved') }} className="panel p-6 grid gap-4 max-w-xl">
      <label className="text-sm">Contact phone<input name="phone" defaultValue={d.settings.phone} className="mt-1" /></label><label className="text-sm">Contact email<input name="email" type="email" defaultValue={d.settings.email} className="mt-1" /></label>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="auto" defaultChecked={d.settings.autoApprove} />Publish owner listings without review</label><button className="btn">Save settings</button></form>
    <section className="panel p-6 space-y-4"><h2 className="font-serif text-xl text-head">Publish a headline</h2><form onSubmit={publish} className="grid gap-2 sm:grid-cols-3"><select name="section" aria-label="Section">{sections.map(s => <option key={s}>{s}</option>)}</select><input name="title" required aria-label="Headline" placeholder="Headline" /><button className="btn">Publish</button></form>
      {d.posts.map(p => <div key={p.id} className="text-sm flex justify-between gap-3 border-t border-line pt-2"><span>{p.section}: {p.title}</span><button className="underline" onClick={() => save({ posts: get().posts.filter(x => x.id !== p.id) })}>Delete</button></div>)}</section>
    <button className="btn-ghost" onClick={() => { if (confirm('Reset all demo data in this browser?')) { localStorage.removeItem('rr2'); localStorage.removeItem('rr'); localStorage.removeItem('fav'); location.href = '/' } }}>Reset demo data</button></>
  const value = d.props.filter(p => p.deal === 'Buy').reduce((a, p) => a + p.price, 0)
  return <><Stats items={[['Properties', d.props.length, '/dashboard/properties'], ['Pending approval', pending.length, '/dashboard/approvals'], ['Enquiries', d.leads.length, '/dashboard/enquiries'], ['Users', d.users.length, '/dashboard/customers'], ['Listed sale value', short(value)], ['Verified', d.props.filter(p => p.verified).length], ['For rent', d.props.filter(p => p.deal === 'Rent').length], ['Categories', d.categories.length, '/dashboard/categories']]} />
    <div className="grid lg:grid-cols-2 gap-4"><Bars title="Properties by city" data={count(d.props, p => p.city)} /><Bars title="Approval status" data={count(d.props, p => p.approval)} /></div></>
}

export default function Dashboard() {
  const me = useMe(); const d = useDB(); const { tab = '' } = useParams()
  if (!me || me.blocked) return <Navigate to="/login" replace />
  const list = tabs[me.role]; const title = list.find(t => t[0] === tab)?.[1] || (tab === 'add' ? 'Edit property' : '')
  if (!title) return <Navigate to="/dashboard" replace />
  const unread = d.notes.filter(n => n.to === me.email && !n.read).length
  const View = me.role === 'admin' ? Admin : me.role === 'owner' ? Owner : Customer
  return <div className="lg:grid lg:grid-cols-[16rem_1fr] min-h-[80vh]">
    <aside className="bg-forest-deep text-white lg:py-8"><div className="hidden lg:block px-6 mb-6"><p className="font-serif text-xl">{me.name}</p><p className="text-xs uppercase tracking-widest text-gold">{me.role}</p></div>
      <nav aria-label="Dashboard" className="flex lg:flex-col overflow-x-auto p-2 lg:px-3 gap-1">{list.map(([id, label, Icon]) => <Link key={id} to={id ? `/dashboard/${id}` : '/dashboard'} aria-current={tab === id ? 'page' : undefined} className={'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm whitespace-nowrap ' + (tab === id ? 'bg-gold text-[#252525] font-semibold' : 'text-white/80 hover:bg-white/10')}><Icon size={17} />{label}{id === 'notifications' && unread > 0 && <span className="ml-auto rounded-full bg-red-600 text-white text-[10px] px-1.5">{unread}</span>}</Link>)}</nav></aside>
    <div className="p-5 sm:p-8 space-y-6 min-w-0"><div><p className="eyebrow">{me.role} dashboard</p><h1 className="h2">{title}</h1></div>
      {tab === 'notifications' ? <Notes me={me} /> : tab === 'profile' ? <Profile me={me} /> : <View tab={tab} me={me} />}</div>
  </div>
}
