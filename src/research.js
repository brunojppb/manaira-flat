import data from './research.json' with { type: 'json' }
export const seed = data
export const researchKey = 'manaira-research-v1'
export const dateLabel = (s) => s.split('-').reverse().join('/')
export const law = 'https://www.planalto.gov.br/ccivil_03/leis/l8245compilado.htm'
export const timing = 'https://www.planalto.gov.br/ccivil_03/leis/leis_2001/l10192.htm'
export const demand = {
  url: 'https://foradoeixo.rec.br/bessa-lidera-pesquisa-por-compras-de-imoveis/',
  published: '22/09/2026',
  text: 'Manaíra ranked sixth with 5,72% of rental searches in João Pessoa in 08/2026.',
}
export const commentary = [
  [
    'DataZAP · Mariangela Silva, OLX',
    demand.url,
    demand.published,
    demand.text + ' Search share measures interest, separate from contract volume.',
  ],
  [
    'Paraíba Business',
    'https://paraibabusiness.com.br/joao-pessoa-aluguel-sobe-1033-em-12-meses-e-supera-preco-de-venda-651/',
    null,
    'Local coverage comparing rent and sale price growth. Reference period unconfirmed. Excluded from calculations.',
  ],
  [
    'QuintoAndar',
    'https://www.quintoandar.com.br/guias/como-alugar/aluguel-de-casa/',
    '11/02/2026',
    'Rental pricing guide. Compare nearby properties with similar sizes, amenities and condition.',
  ],
]
export const community = [
  [
    'Renting or buying',
    '1t6guua/aluguel_compra_de_apartamento_ou_casas',
    'Residents discuss renting versus buying locally.',
  ],
  ['Local rental prices', '1ri6qm2', 'Personal accounts of rental budgets and asking prices.'],
  ['Housing affordability', '1vssw2j', 'Community perspectives on the cost of housing.'],
].map(([title, slug, text]) => [
  title,
  'https://www.reddit.com/r/joaopessoa/comments/' + slug + '/',
  null,
  text,
])

const period = (s) => typeof s === 'string' && /^20\d\d-(0[1-9]|1[012])$/.test(s)
const date = (s) =>
  typeof s === 'string' &&
  /^20\d\d-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s)
const record = (o) => o && typeof o === 'object' && !Array.isArray(o)
const only = (o, keys) => record(o) && Object.keys(o).every((k) => keys.includes(k))
const rate = (n) => Number.isFinite(n) && n >= -100 && n <= 10000
const fields = ['monthly', 'ytd', 'yearly', 'yield']
const validPrice = (n) => Number.isFinite(n) && n > 0 && n <= 100000
function valid(m) {
  if (
    !only(m, [
      'period',
      'reviewed',
      'report',
      'published',
      'city',
      'district',
      'sample',
      'growth',
      ...fields,
    ])
  )
    return false
  if (
    !period(m.period) ||
    !date(m.reviewed) ||
    m.reviewed > new Date().toISOString().slice(0, 10) ||
    m.period > m.reviewed.slice(0, 7)
  )
    return false
  if (
    m.published != null &&
    (!period(m.published) || m.published < m.period || m.published > m.reviewed.slice(0, 7))
  )
    return false
  // Restrict report links to first-party PDFs. No arbitrary markup, redirects or query strings.
  if (
    typeof m.report !== 'string' ||
    !/^https:\/\/(?:downloads\.fipe\.org\.br\/indices\/fipezap\/|imoveis\.grupoolx\.com\.br\/media\/uploads\/)fipezap[-_][\w-]+\.pdf(?:#page=\d+)?$/.test(
      m.report,
    ) ||
    !m.report.includes(m.period.replace('-', ''))
  )
    return false
  if (
    !validPrice(m.city) ||
    !(m.district === null || validPrice(m.district)) ||
    !fields.every((k) => !(k in m) || rate(m[k]))
  )
    return false
  if ('sample' in m && (!Number.isSafeInteger(m.sample) || m.sample < 1)) return false
  return (
    !('growth' in m) ||
    (rate(m.yearly) &&
      record(m.growth) &&
      Object.entries(m.growth).every(
        ([name, n]) => /^\p{L}[\p{L} -]{0,39}$/u.test(name) && name !== 'João Pessoa' && rate(n),
      ))
  )
}
function canonical(o) {
  return JSON.stringify(o, (_, v) =>
    record(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  )
}
export function mergeArchive(base, addition) {
  if (
    !only(addition, ['version', 'months']) ||
    addition.version !== 1 ||
    !Array.isArray(addition.months) ||
    !addition.months.length
  )
    throw Error('Choose a version 1 market snapshot with a months array.')
  const months = new Map(base.months.map((m) => [m.period, m]))
  for (const m of addition.months) {
    if (!valid(m))
      throw Error(
        'Invalid observation. Check dates, numeric fields and the FipeZAP PDF link. Use null for a missing neighborhood rent.',
      )
    if (months.has(m.period) && canonical(months.get(m.period)) !== canonical(m))
      throw Error('Conflicting observations for ' + dateLabel(m.period) + '. History was preserved.')
    months.set(m.period, m)
  }
  return { version: 1, months: [...months.values()].sort((a, b) => a.period.localeCompare(b.period)) }
}
