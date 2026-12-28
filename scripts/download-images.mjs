// Saves every photo used by the site into public/images/photos, so the site no longer depends on the CDN.
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises'
const src = await readFile(new URL('../src/photos.ts', import.meta.url), 'utf8')
const ids = [...new Set(src.match(/\d{10,}-[0-9a-f]{12}/g))]
const dir = new URL('../public/images/photos/', import.meta.url)
await mkdir(dir, { recursive: true })
const ok = [], bad = []
for (const id of ids) {
  const file = new URL(`${id}.jpg`, dir)
  try { if ((await stat(file)).size > 1000) { ok.push(id); continue } } catch {}
  try {
    const r = await fetch(`https://images.unsplash.com/photo-${id}?fm=jpg&q=75&w=1600&fit=max`)
    if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(r.status)
    await writeFile(file, Buffer.from(await r.arrayBuffer())); ok.push(id)
  } catch (e) { bad.push(`${id} (${e.message})`) }
  process.stdout.write(`\r${ok.length + bad.length}/${ids.length}`)
}
await writeFile(new URL('../src/local-photos.json', import.meta.url), JSON.stringify(ok))
console.log(`\nSaved ${ok.length} photos.` + (bad.length ? ` Failed:\n${bad.join('\n')}` : ''))
