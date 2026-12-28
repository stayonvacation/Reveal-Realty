import { useEffect, useState } from 'react'
const text = 'REVEALS THE PROPERTY TRUTH'
export default function Intro() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [n, setN] = useState(still ? text.length : 0); const [up, setUp] = useState(false); const [gone, setGone] = useState(false)
  useEffect(() => {
    if (up) { const t = setTimeout(() => setGone(true), 1000); return () => clearTimeout(t) }
    const t = setTimeout(() => n < text.length ? setN(n + 1) : setUp(true), n === 0 ? 600 : n < text.length ? 80 : 1100); return () => clearTimeout(t)
  }, [n, up])
  if (gone) return null
  return <div onClick={() => setUp(true)} className={'intro ' + (up ? 'intro-up' : '')}>
    <img src="/logo.png" alt="Reveal Realty" className="w-44 sm:w-60" />
    <p aria-label={text} className="font-serif font-bold text-lg sm:text-3xl tracking-wider text-center px-4"><span aria-hidden>{text.slice(0, n)}<span className="caret" /></span></p>
  </div>
}
