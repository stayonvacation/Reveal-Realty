import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { pages, path } from './data'
import './index.css'
import Header, { groups } from './components/Header'
import Intro from './components/Intro'
import { Careers, Legal, legal } from './pages/Extra'
import Home from './pages/Home'
import Detail from './pages/Detail'
import { Page, Article, Saved } from './pages/Info'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import { Toast } from './ui'

function App() {
  const { pathname } = useLocation()
  useEffect(() => { if (!pathname.startsWith('/dashboard')) scrollTo(0, 0) }, [pathname])
  return <>
    <Intro />
    <Header />
    {/* <div className="lg:pr-24 pb-20 lg:pb-0"> */}
    <div className="pb-20 lg:pb-0">
      <Toast />
      <main><Routes>
        <Route path="/" element={<Home />} />
        {pages.slice(1).map(p => <Route key={p} path={path(p)} element={p === 'Careers' ? <Careers /> : legal[p] ? <Legal key={p} name={p} /> : <Page key={p} name={p} />} />)}
        <Route path="/blog/:id" element={<Article />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth join />} />
        <Route path="/dashboard/:tab?" element={<Dashboard />} />
        <Route path="/property/:id" element={<Detail />} />
        <Route path="*" element={<div className="wrap section text-center space-y-4"><h1 className="h2">Page not found</h1><Link className="btn" to="/">Back home</Link></div>} />
      </Routes></main>
      {/* <footer className="m-3 rounded-3xl bg-forest-deep text-white p-8 text-center space-y-4">
      <p className="font-serif text-3xl">Reveal Realty</p><p className="text-gold">Reveals the property truth</p>
      <p className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">{['About Reveal Realty','Careers','Contact Us','FAQs','Privacy Policy','Terms and Conditions','Disclaimer','Sitemap'].map(p => <Link key={p} to={path(p)} className="underline">{p}</Link>)}</p>
      <p className="text-xs text-white/60">Demonstration site with sample listings. Photos are representative.</p>
    </footer> */}


      <footer className="mx-3 mt-12 bg-transparent text-[#202D34]">

        <div className="px-6 md:px-12 lg:px-20 pt-12">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12">

     
            <div className="md:col-span-7">

              <Link to={path('Home')} className="inline-block">
                <h2 className="font-serif text-4xl md:text-5xl tracking-tight">
                  Reveal<span className="text-[#F47B35]">.</span>
                  <span className="font-normal"> Realty</span>
                </h2>
                <p className="text-[9px] tracking-[0.4em] uppercase text-[#65777D] mt-1">
                  Property Intelligence
                </p>
              </Link>

              <h3 className="font-serif text-2xl md:text-3xl leading-snug max-w-xl mt-7">
                Real Estate, Revealed.
                <br />
                <span className="text-[#65777D]">
                  Clarity Beyond the Property.
                </span>
              </h3>

             
              <div className="mt-8">
                <h4 className="font-serif text-lg mb-5">
                  Contact Information
                </h4>

                <div className="grid grid-cols-2 gap-6 max-w-lg">

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-widest text-[#F47B35] mb-2">
                      Get in Touch
                    </p>
                    <Link
                      to={path('Contact Us')}
                      className="text-xs text-[#65777D] hover:text-[#F47B35] transition-colors"
                    >
                      Contact Reveal Realty
                    </Link>
                  </div>

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-widest text-[#F47B35] mb-2">
                      Our Approach
                    </p>
                    <p className="text-xs text-[#65777D] leading-relaxed">
                      Transparency, insight and informed property decisions.
                    </p>
                  </div>

                </div>
              </div>
            </div>

            
            <div className="md:col-span-5 grid grid-cols-2 gap-8 md:pt-3">

              <div>
                <h4 className="font-serif text-lg mb-5">
                  Pages
                </h4>

                <div className="flex flex-col gap-3">
                  {[
                    'About Reveal Realty',
                    'Careers',
                    'Properties',
                    'FAQs',
                    'Contact Us'
                  ].map(p => (
                    <Link
                      key={p}
                      to={path(p)}
                      className="text-xs text-[#65777D] hover:text-[#F47B35] transition-colors"
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-serif text-lg mb-5">
                  Information
                </h4>

                <div className="flex flex-col gap-3">
                  {[
                    'Privacy Policy',
                    'Terms and Conditions',
                    'Disclaimer',
                    'Sitemap'
                  ].map(p => (
                    <Link
                      key={p}
                      to={path(p)}
                      className="text-xs text-[#65777D] hover:text-[#F47B35] transition-colors"
                    >
                      {p}
                    </Link>
                  ))}
                </div>
              </div>

            </div>
          </div>

         
          {/* <div className="overflow-hidden mt-16 mb-5">
            <p className="font-serif text-[15vw] leading-[0.85] tracking-tight whitespace-nowrap text-[#202D34]/[0.035]">
              REVEAL REALTY
            </p>
          </div> */}

          
          <div className="border-t border-[#202D34]/15 py-5">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">

              <p className="text-[10px] text-[#65777D]">
                © {new Date().getFullYear()} Reveal Realty. All rights reserved.
              </p>

              <p className="text-[10px] text-[#65777D]">
                Demonstration website. Sample listings and representative photos.
              </p>

              <div className="flex gap-5 text-[10px]">
                <Link to={path('Privacy Policy')} className="hover:text-[#F47B35]">
                  Privacy Policy
                </Link>
                <Link to={path('Terms and Conditions')} className="hover:text-[#F47B35]">
                  Terms
                </Link>
              </div>

            </div>
          </div>

        </div>
      </footer>


    </div>
  </>
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>)
