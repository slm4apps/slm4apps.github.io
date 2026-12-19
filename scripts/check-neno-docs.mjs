#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Checks the generated Neno docs: every internal link and image resolves to a file in the built site, every #fragment exists
// in its target page, and no Markdown leftovers (placeholders, raw ](..) or ** pairs) are in the text.
//   node scripts/check-neno-docs.mjs [dist-dir]      (default: dist)
import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const dist = path.resolve(process.argv[2] || 'dist')
const docsDir = path.join(dist, 'neno/docs')
const exists = async (p) => { try { return await stat(p) } catch { return null } }

async function walk(dir) {
  const out = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...await walk(p)); else if (p.endsWith('.html')) out.push(p)
  }
  return out
}
const idsCache = new Map()
async function idsOf(file) {
  if (!idsCache.has(file)) idsCache.set(file, new Set([...(await readFile(file, 'utf8')).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])))
  return idsCache.get(file)
}
async function resolve(urlPath) {
  let p = path.join(dist, decodeURIComponent(urlPath))
  const st = await exists(p)
  if (st?.isDirectory()) p = path.join(p, 'index.html')
  else if (!st) return null
  return (await exists(p)) ? p : null
}

const pages = await walk(docsDir)
let links = 0, ext = 0
const bad = []
for (const file of pages) {
  const html = await readFile(file, 'utf8')
  const rel = path.relative(dist, file)
  const body = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
  const text = body.replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code>[\s\S]*?<\/code>/g, '').replace(/<[^>]+>/g, ' ')
  if (/\u0000/.test(html)) bad.push(`${rel}: placeholder left over`)
  if (/\]\(/.test(text)) bad.push(`${rel}: raw Markdown link left in the text`)
  if (/\*\*\S/.test(text)) bad.push(`${rel}: raw ** left in the text`)
  for (const m of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    const u = m[1].replace(/&amp;/g, '&')
    if (/^(https?:|mailto:)/.test(u)) { ext++; continue }
    links++
    const [target, frag] = u.split('#')
    const f = target === '' ? file : await resolve(target.startsWith('/') ? target : path.posix.join(path.posix.dirname('/' + rel.split(path.sep).join('/')), target))
    if (!f) { bad.push(`${rel}: ${u} -> no such file`); continue }
    if (frag && f.endsWith('.html') && !(await idsOf(f)).has(frag)) bad.push(`${rel}: ${u} -> no id "${frag}"`)
  }
}
console.log(`neno docs check: ${pages.length} pages, ${links} internal links/assets, ${ext} external links (not fetched), ${bad.length} problems`)
for (const b of bad) console.log('  ' + b)
process.exit(bad.length ? 1 : 0)
