// All amounts are BRL. Package income includes any fees paid on behalf of the tenant.
export const prices = [2500, 2750, 2800, 2900, 3000, 3200]
export const property = { area: 75.3, bedrooms: 3, baths: 2, suites: 1, parking: 1 }
export function pricing(owner) {
  return owner
    ? [
        owner.current,
        owner.adjustment,
        prices[1],
        owner.conservative,
        owner.target,
        owner.ask,
        prices.at(-1),
      ]
    : prices
}
export const riskCases = [
  [2800, 0],
  [3000, 1],
  [3200, 2],
]

export function estimate(
  { rent, condo = 0, tax = 0, maintenance = 0, management = 0, vacancy = 0, value = 0 },
  current,
) {
  const numbers = [rent, condo, tax, maintenance, management, vacancy, value, current]
  if (
    !numbers.every((n) => Number.isFinite(n) && n >= 0) ||
    !current ||
    vacancy > 12 ||
    management > 100
  )
    throw new RangeError('Invalid rental assumptions')
  const gross = rent * (12 - vacancy)
  const net = gross * (1 - management / 100) - 12 * (condo + tax + maintenance)
  return {
    change: (100 * (rent - current)) / current,
    monthlyGross: gross / 12,
    monthlyNet: net / 12,
    gross,
    net,
    grossYield: value ? (100 * gross) / value : null,
    netYield: value ? (100 * net) / value : null,
    extra: gross - current * 12,
    breakEven: rent >= current ? (12 * (rent - current)) / rent : null,
  }
}

// Original listings can identify the home. Omit identifying URLs and names.
export function listings() {
  const utilities = 'Condo, water & gas'
  return [
    {
      name: 'Manaíra',
      area: 76,
      price: 1900,
      includes: utilities,
      match: 'Same building',
      note: 'May be outdated. Confirm before using this close size match.',
    },
    {
      name: 'Near Manaíra Shopping',
      area: 85,
      price: 2300,
      includes: utilities,
      url: 'https://www.buskaza.com.br/imoveis/apartamento-3-quartos-2-banheiros-1-vagas-85-m2-435f34bf-426f-481d-abc8-d24d4bf9c3b3',
      note: 'Larger, with similar inclusions.',
    },
    {
      name: 'Furnished in Manaíra',
      area: 80,
      approx: true,
      price: 2800,
      includes: 'Condo & internet',
      url: 'https://pedrosoaresimoveis.com.br/apartamento-com-3-quartos-para-locacao-manaira-joao-pessoa-c5r',
      note: 'Approximate area. Furniture and internet may affect pricing.',
    },
    {
      name: 'Larger unit in Manaíra',
      area: 100,
      price: 2900,
      includes: utilities,
      url: 'https://pb.mgfimoveis.com.br/manaira-alugo-amplo-apartamento-100m2-34-sendo-2-suites-dce-completa-301992086',
      note: 'Larger floor plan with similar inclusions.',
    },
    {
      name: 'Manaíra',
      area: 80,
      price: 3200,
      includes: null,
      match: 'Same street',
      note: 'Similar area. Verify fees before comparing totals.',
    },
    {
      name: 'Near shopping center',
      area: 94,
      price: 2500,
      fee: 650,
      includes: 'Condo added',
      url: 'https://deztop.com/br/imovel/309687165/apartamento-3-quartos-manaira-joao-pessoa-pb-piscina',
      note: 'Water and gas terms unknown.',
    },
  ].map((row) => {
    const total = row.price + (row.fee ?? 0)
    return { ...row, total, perMeter: total / row.area, rooms: 3, reviewed: '18/12/2026' }
  })
}

export function compareRows(rows, query, filter, key, ascending) {
  const normalize = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  return rows
    .filter(
      (row) =>
        normalize([row.name, row.match, row.includes, row.note].join(' ')).includes(
          normalize(query.trim()),
        ) &&
        (filter === 'all' ||
          (filter === 'close' && row.match) ||
          (filter === 'known' && row.includes) ||
          (filter === 'similar' && row.area <= 85)),
    )
    .sort(
      (a, b) =>
        (ascending ? 1 : -1) *
        (typeof a[key] === 'number'
          ? a[key] - b[key]
          : String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'pt-BR')),
    )
}
export function packageStats(rows) {
  const totals = rows
    .filter((l) => l.includes)
    .map((l) => l.total)
    .sort((a, b) => a - b)
  const mid = Math.floor(totals.length / 2)
  return { count: totals.length, median: totals.length ? (totals[mid] + totals.at(-mid - 1)) / 2 : null }
}
