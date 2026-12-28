import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { get, save, useMe, User } from '../store'
import { Img } from '../ui'
import { P } from '../photos'

export default function Auth({ join }: { join?: boolean }) {
  const [err, setErr] = useState(''); const go = useNavigate(); const me = useMe()
  const enter = (email: string) => { save({ me: email }); go('/dashboard') }
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as unknown as User; f.email = f.email.trim().toLowerCase()
    const found = get().users.find(u => u.email === f.email)
    if (join ? found : found?.password !== f.password) return setErr(join ? 'That email is already registered.' : 'Wrong email or password.')
    if (found?.blocked) return setErr('This account has been suspended by the admin.')
    if (join) save({ users: [...get().users, { ...f, role: f.role === 'owner' ? 'owner' : 'customer' }] })
    enter(f.email) }
  return <div className="wrap section"><div className="panel overflow-hidden grid md:grid-cols-2">
    <div className="relative hidden md:block min-h-[34rem]"><Img id={P.living[7]} alt="Warm living room with a fireplace" className="absolute inset-0 w-full h-full" /></div>
    <div className="p-8 sm:p-12"><p className="eyebrow">{join ? 'Join Reveal Realty' : 'Welcome back'}</p><h1 className="h2 mb-6">{join ? 'Create your account' : 'Log in'}</h1>
      {me && <p className="mb-4 text-sm">You are logged in as {me.name}. <Link className="underline" to="/dashboard">Go to dashboard</Link></p>}
      <form key={String(join)} onSubmit={submit} className="grid gap-3">
        {join && <><input name="name" required aria-label="Full name" placeholder="Full name" /><select name="role" aria-label="I am a"><option value="customer">Customer</option><option value="owner">Property owner</option></select></>}
        <input name="email" type="email" required aria-label="Email" placeholder="Email" /><input name="password" type="password" required minLength={6} aria-label="Password" placeholder="Password (6+ characters)" />
        {err && <p role="alert" className="text-red-600 text-sm">{err}</p>}<button className="btn">{join ? 'Register' : 'Log in'}</button></form>
      <p className="text-sm mt-4">{join ? 'Already registered?' : 'New here?'} <Link className="underline font-semibold" to={join ? '/login' : '/register'} onClick={() => setErr('')}>{join ? 'Log in' : 'Create an account'}</Link></p>
      <div className="mt-8 pt-6 border-t border-line"><p className="text-sm text-muted mb-3">One-click demo accounts (never use a real password here):</p><div className="flex flex-wrap gap-2">{['customer','owner','admin'].map(r => <button key={r} className="btn-ghost capitalize" onClick={() => get().users.find(u => u.email === `${r}@demo.in`)?.blocked ? setErr('That demo account is suspended.') : enter(`${r}@demo.in`)}>{r}</button>)}</div></div>
    </div></div></div>
}
