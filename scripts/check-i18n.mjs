import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const docsDir = join(root, 'docs')
const locales = ['zh', 'en']
const errors = []

function walk(dir, base = dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full, base))
    else if (name.endsWith('.md')) out.push(relative(base, full).split(sep).join('/'))
  }
  return out.sort()
}

function parseFrontmatter(text) {
  if (!text.startsWith('---')) return { keys: [], values: {}, body: text }
  const end = text.indexOf('\n---', 3)
  if (end === -1) return { keys: [], values: {}, body: text }
  const block = text.slice(3, end)
  const keys = []
  const values = {}
  for (const line of block.split('\n')) {
    const match = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line)
    if (match) {
      keys.push(match[1])
      values[match[1]] = match[2].trim()
    }
  }
  return { keys, values, body: text.slice(end + 4) }
}

function headings(body) {
  const h1 = []
  const h2 = []
  let inFence = false
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    if (/^#\s+/.test(line)) h1.push(line.replace(/^#\s+/, '').trim())
    else if (/^##\s+/.test(line)) h2.push(line.replace(/^##\s+/, '').trim())
  }
  return { h1, h2 }
}

function missingLinkTarget(link, file) {
  if (/^(https?:|mailto:|#)/.test(link)) return null
  const clean = link.split('#')[0].split('?')[0]
  if (!clean) return null

  const bases = clean.startsWith('/')
    ? [join(docsDir, 'public', clean.replace(/^\/+/, '')), join(docsDir, clean.replace(/^\/+/, ''))]
    : [resolve(dirname(file), clean)]

  const candidates = bases.flatMap((base) => [base, `${base}.md`, join(base, 'index.md')])
  const found = candidates.some((candidate) => existsSync(candidate) && statSync(candidate).isFile())
  return found ? null : `${link} (looked for ${relative(root, bases[0])})`
}

const files = Object.fromEntries(locales.map((locale) => [locale, walk(join(docsDir, locale))]))

// 1. Both locales must contain the same files.
for (const file of files.zh) {
  if (!files.en.includes(file)) errors.push(`missing English page: en/${file}`)
}
for (const file of files.en) {
  if (!files.zh.includes(file)) errors.push(`missing Chinese page: zh/${file}`)
}

// 2. Paired pages must agree on structure.
for (const file of files.zh) {
  if (!files.en.includes(file)) continue
  const parsed = {}
  for (const locale of locales) {
    const path = join(docsDir, locale, file)
    const text = readFileSync(path, 'utf8')
    const { keys, values, body } = parseFrontmatter(text)
    parsed[locale] = { keys, values, body, head: headings(body), path, text }
  }

  const zhKeys = parsed.zh.keys.slice().sort().join(',')
  const enKeys = parsed.en.keys.slice().sort().join(',')
  if (zhKeys !== enKeys) {
    errors.push(`frontmatter keys differ in ${file}\n  zh: ${zhKeys}\n  en: ${enKeys}`)
  }

  for (const locale of locales) {
    const page = parsed[locale]
    if (page.values.layout === 'home') continue
    if (page.head.h1.length !== 1) {
      errors.push(`${locale}/${file} must have exactly one H1, found ${page.head.h1.length}`)
    } else if (page.values.title && page.head.h1[0] !== page.values.title) {
      errors.push(
        `${locale}/${file} H1 "${page.head.h1[0]}" does not match frontmatter title "${page.values.title}"`
      )
    }
  }

  if (parsed.zh.head.h2.length !== parsed.en.head.h2.length) {
    errors.push(
      `section count differs in ${file}: zh ${parsed.zh.head.h2.length}, en ${parsed.en.head.h2.length}`
    )
  }

  if (file.startsWith('entries/') && parsed.zh.head.h2.length !== 9) {
    errors.push(`entry ${file} must have exactly 9 sections, found ${parsed.zh.head.h2.length}`)
  }

  // 3. Internal links must resolve.
  for (const locale of locales) {
    const page = parsed[locale]
    const links = [...page.body.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)].map((match) => match[1])
    links.push(...[...page.body.matchAll(/\ssrc="([^"]+)"/g)].map((match) => match[1]))
    for (const value of Object.values(page.values)) {
      if (value.startsWith('/')) links.push(value)
    }
    for (const link of links) {
      const missing = missingLinkTarget(link, page.path)
      if (missing) errors.push(`broken link in ${locale}/${file}: ${missing}`)
    }
  }
}

// 4. Every entry in shared.ts must exist, and every entry page must be registered.
const shared = readFileSync(join(docsDir, '.vitepress', 'shared.ts'), 'utf8')
const entriesBlock = shared.slice(shared.indexOf('export const entries'))
const registered = [...entriesBlock.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1])

for (const slug of registered) {
  for (const locale of locales) {
    if (!existsSync(join(docsDir, locale, 'entries', `${slug}.md`))) {
      errors.push(`shared.ts registers "${slug}" but ${locale}/entries/${slug}.md is missing`)
    }
  }
}

for (const file of files.zh.filter((name) => name.startsWith('entries/'))) {
  const slug = file.replace(/^entries\//, '').replace(/\.md$/, '')
  if (!registered.includes(slug)) {
    errors.push(`entries/${slug}.md exists but is not registered in shared.ts`)
  }
}

if (errors.length) {
  console.error(`check-i18n failed with ${errors.length} problem(s):\n`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

console.log(`check-i18n OK: ${files.zh.length} pages per locale, structure and links consistent.`)
