import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Heart, Menu, X, User, Home, Building2, KeyRound, Tag, HardHat, Info, Phone, Briefcase, LogOut, UserPlus, LucideIcon } from 'lucide-react'
import { pages, path } from '../data'
import { useMe, useDB, save } from '../store'

const nav: [string, string, LucideIcon][] = [['Home', 'Home', Home], ['Buy', 'Buy Property', Building2],
// ['Rent','Rent Property',KeyRound],
['Sell', 'Sell Property', Tag], ['Projects', 'Ongoing Projects', HardHat], ['About', 'About Reveal Realty', Info], ['Careers', 'Careers', Briefcase], ['Contact', 'Contact Us', Phone]]
export const groups: [string, string[]][] = [['Discover', ['Property Showcase', 'Buy Property', 'Rent Property', 'Residential Properties', 'Commercial Properties', 'Luxury Properties', 'Property Locations', 'Ongoing Projects', 'Upcoming Projects', 'Completed Projects']],
['Company', ['About Reveal Realty', 'Our Story', 'Vision, Mission and Values', 'Why Choose Reveal Realty', 'Our Team', 'Our Clients', 'Developer and Builder Partnerships', 'Client Showcase', 'Success Stories', 'Customer Testimonials', 'Careers']],
['Services', ['Our Services', 'Residential Services', 'Commercial Services', 'Retail Property Services', 'Land and Property Advisory', 'Marketing and Consulting', 'NRI Property Services', 'Property Investment Advisory', 'Property Valuation', 'Property Management Assistance', 'Sell Property']]]
groups.push(['Media & support', pages.slice(1).filter(p => !groups.some(g => g[1].includes(p)))])

export default function Header() {
  const [open, setOpen] = useState(false); const me = useMe(); const d = useDB(); const here = useLocation().pathname; const go = useNavigate()
  const unread = d.notes.filter(n => n.to === me?.email && !n.read).length
  useEffect(() => setOpen(false), [here])
  useEffect(() => { const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', esc); document.body.style.overflow = open ? 'hidden' : ''; return () => removeEventListener('keydown', esc) }, [open])
  const account = <>
    <Link to={me ? '/dashboard' : '/login'} className="rail-link"><User size={18} />{me ? `Dashboard${unread ? ` (${unread})` : ''}` : 'Login'}</Link>
    {me ? <button className="rail-link" onClick={() => { go('/'); save({ me: '' }) }}><LogOut size={18} />Log out</button> : <Link to="/register" className="btn">Register</Link>}</>
  return <>
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="topbar">
        <Link to="/" className="flex items-center gap-2 shrink-0"><span className="bg-white rounded-full p-1"><img src="/logo.png" alt="" width={40} height={40} /></span><b className="font-serif text-lg">Reveal Realty</b></Link>
        <nav aria-label="Primary" className="hidden xl:flex mx-auto gap-1">{nav.map(([l, p, I]) => <NavLink key={l} to={path(p)} end className="rail-link !gap-1.5 !px-3"><I size={16} className="hidden 2xl:block" />{l}</NavLink>)}</nav>
        <div className="ml-auto xl:ml-0 flex items-center gap-1">
          <Link to="/saved" aria-label={`Saved properties: ${d.favs.length}`} className="rail-link !gap-1"><Heart size={19} />{d.favs.length}</Link>
          <div className="hidden md:flex items-center gap-1">{account}</div>
          <button className="rail-link" aria-label="Open all pages menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
        </div>
      </div>
    </header>
    {open && <nav aria-label="Main menu" className="fixed inset-0 z-50 bg-forest-deep text-white overflow-auto" onClick={e => (e.target as HTMLElement).closest('a') && setOpen(false)}>
      <div className="wrap py-6"><button className="btn-gold ml-auto !flex" onClick={() => setOpen(false)}><X size={18} />Close</button>
        <div className="grid gap-1 mt-4 sm:grid-cols-3 xl:hidden">{nav.map(([l, p, I]) => <Link key={l} to={path(p)} className="rail-link"><I size={19} />{l}</Link>)}{account}</div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 mt-8">{groups.map(([g, list]) => <div key={g}><h2 className="font-serif text-2xl mb-3 text-gold">{g}</h2><ul className="space-y-2 text-sm">{list.map(p => <li key={p}><Link to={path(p)}>{p}</Link></li>)}</ul></div>)}</div></div>
    </nav>}
  </>
}
