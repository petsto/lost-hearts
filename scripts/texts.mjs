// Lists every text in both languages and flags missing or suspicious ones.
//   node scripts/texts.mjs [world...]      all texts:   --all     only problems: default
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parseSync } from 'vite'

const args = process.argv.slice(2), all = args.includes('--all'), only = args.filter((a) => !a.startsWith('--'))
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : f.endsWith('.ts') ? [join(d, f)] : []))
let n = 0, bad = 0
for (const file of walk('src')) {
  if (only.length && !only.some((o) => file.includes(`/${o}`))) continue
  const code = readFileSync(file, 'utf8')
  const raw = (e) => code.slice(e.start, e.end)
  const text = (e) => (e.type === 'Literal' && typeof e.value === 'string' ? e.value : e.type === 'TemplateLiteral' ? raw(e).slice(1, -1) : undefined)
  const visit = (node) => {
    if (node.type === 'ObjectExpression') {
      const get = (k) => node.properties.find((p) => p.type === 'Property' && (p.key.name ?? p.key.value) === k)?.value
      const E = get('en'), B = get('bg')
      if (E || B) {
        n++
        const en = E && text(E), bg = B && text(B), why = []
        if (!E || !B) why.push('one language missing')
        if (en !== undefined && bg !== undefined) {
          if (!en.trim() !== !bg.trim()) why.push('empty')
          const vars = (s) => (s.match(/\$?\{[^}]*\}/g) ?? []).sort().join()
          if (vars(en) !== vars(bg)) why.push('different {placeholders}')
          const plain = bg.replace(/\$?\{[^}]*\}/g, '')
          if (/[a-z]{2}/i.test(plain)) why.push('Latin letters in Bulgarian')
          if (/[а-я][a-z]|[a-z][а-я]/i.test(plain)) why.push('mixed alphabets')
          if (/[ыэё]/i.test(plain)) why.push('Russian letters')
          if (/[а-я]/i.test(en)) why.push('Cyrillic in English')
        }
        if (why.length) bad++
        if (all || why.length) console.log(`${file.replace('src/', '')}:${code.slice(0, node.start).split('\n').length} | ${en ?? (E && raw(E))} | ${bg ?? (B && raw(B))}${why.length ? '   <-- ' + why.join(', ') : ''}`)
      }
    }
    // helpers such as say('Hello', 'Здравей')
    if (node.type === 'CallExpression' || node.type === 'ArrayExpression') {
      const list = node.arguments ?? node.elements
      for (let i = 0; i + 1 < list.length; i++) {
        const en = list[i] && text(list[i]), bg = list[i + 1] && text(list[i + 1])
        if (en && bg && /[а-я]/i.test(bg) && !/[а-я]/i.test(en)) {
          n++
          if (all) console.log(`${file.replace('src/', '')}:${code.slice(0, node.start).split('\n').length} | ${en} | ${bg}`)
        }
      }
    }
    for (const v of Object.values(node)) {
      if (Array.isArray(v)) v.forEach((x) => x?.type && visit(x))
      else if (v?.type) visit(v)
    }
  }
  visit(parseSync(file, code).program)
}
console.log(`${n} texts, ${bad} to look at`)
