// Run manually after npm run build. Never run as part of a web deployment.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)))
if (!process.argv[2]) throw Error('Pass a local plan path outside the repository.')
const source = realpathSync(process.argv[2])
if (source.startsWith(root + sep)) throw Error('Keep local plans outside the repository.')
const plan = JSON.parse(readFileSync(source, 'utf8'))
const amounts = ['current', 'adjustment', 'conservative', 'target', 'ask']
const dates = ['start', 'next']
const isDate = (s) => typeof s === 'string' && /^\d\d\/\d\d\/\d{4}$/.test(s)
if (
  !amounts.every((k) => Number.isFinite(plan[k]) && plan[k] > 0 && plan[k] <= 100000) ||
  !dates.every((k) => isDate(plan[k])) ||
  !Array.isArray(plan.steps) ||
  plan.steps.length !== 4 ||
  !plan.steps.every((s) => isDate(s) || (typeof s === 'string' && /^\d\d\/\d{4}$/.test(s))) ||
  !Object.keys(plan).every((k) => [...amounts, ...dates, 'steps'].includes(k))
)
  throw Error('Check the plan keys, positive BRL amounts and Brazilian dates.')
const page = readFileSync(join(root, 'dist', 'Manaira.html'), 'utf8')
if (!page.includes('<body>') || !page.includes('id="market"'))
  throw Error('Rebuild the portable app first.')
const script = '<script type="application/json" id="private-plan">' + JSON.stringify(plan) + '</script>'
const open = '<script>if(!location.hash)history.replaceState(null,"","#rental-market/overview")</script>'
writeFileSync(
  join(dirname(source), 'Manaira-owner.html'),
  page.replace('<body>', () => '<body>' + script + open),
  { flag: 'wx', mode: 0o600 },
)
console.log('Created Manaira-owner.html beside the plan. Keep both files private.')
