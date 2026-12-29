import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const docsDir = join(root, 'docs')

const forbidden = [
  { name: 'private IPv4 address', re: /\b(?:192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/ },
  { name: 'email address', re: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { name: 'sshpass usage', re: /sshpass/i },
  { name: 'password assignment', re: /(?:password|passwd|pwd)\s*[:=]\s*\S+/i },
  { name: 'internal dataset or site name', re: /tunnel1|office_0923|longhai3floor|outdoorfloor|tunnel-inspection/i },
  { name: 'internal git host or customer path', re: /mtgit|kevinYu|customer_file|bag_review/i }
]

// The Results section must stay relative: no absolute measurements.
const resultsHeading = /^##\s+(?:效果（只写相对值）|Results \(relative only\))\s*$/m
const absoluteMeasurement = /\d+(?:\.\d+)?\s*(?:ms|s|秒|毫秒|MB|GB|Hz|%)\b|\d+\s*倍/i

function walk(dir, base = dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full, base))
    else if (/\.(md|html|svg|ts|vue)$/.test(name)) out.push(full)
  }
  return out
}

const targets = [...walk(docsDir), join(root, 'README.md')].filter((path) => existsSync(path))
const errors = []

for (const path of targets) {
  const text = readFileSync(path, 'utf8')
  const shown = relative(root, path)

  for (const { name, re } of forbidden) {
    const target = name === 'private IPv4 address' ? text.replace(/\b192\.168\.1\.251\b/g, '') : text
    const match = re.exec(target)
    if (match) errors.push(`${shown}: ${name} -> "${match[0]}"`)
  }

  if (resultsHeading.test(text)) {
    const start = text.search(resultsHeading)
    const bodyStart = text.indexOf('\n', start) + 1
    const rest = text.slice(bodyStart)
    const next = rest.indexOf('\n## ')
    const section = next === -1 ? rest : rest.slice(0, next)
    const match = absoluteMeasurement.exec(section)
    if (match) {
      errors.push(`${shown}: Results section contains an absolute measurement -> "${match[0]}"`)
    }
  }
}

if (errors.length) {
  console.error(`check-secrets failed with ${errors.length} problem(s):\n`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}

console.log(`check-secrets OK: ${targets.length} files scanned, nothing sensitive, results stay relative.`)
