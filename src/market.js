import './market.css'
import {
  createElement,
  TrendingUp,
  ChartNoAxesCombined,
  ArrowLeft,
  Building2,
  CalendarDays,
  MapPin,
  Percent,
  ArrowRight,
  BookOpen,
  ExternalLink,
  ArrowDownUp,
  SlidersHorizontal,
  Home,
  BedDouble,
  Bath,
  Car,
  Maximize2,
} from 'lucide'
import {
  property as info,
  pricing,
  riskCases,
  listings,
  compareRows,
  packageStats,
  estimate,
} from './rent.js'

import {
  seed,
  mergeArchive,
  dateLabel,
  researchKey,
  demand,
  commentary,
  community,
  law,
  timing,
} from './research.js'

const el = (s) => document.querySelector(s)
const svg = (icon) => createElement(icon, { 'aria-hidden': true }).outerHTML
const fmt = (n, d = 2) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
const cash = (n) =>
  n.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2,
    maximumFractionDigits: 2,
  })
const pct = (n) => `${n > 0 ? '+' : ''}${fmt(n)}%`
const external = (href, label) =>
  `<a target="_blank" rel="noopener noreferrer" href="${href}">${label} ${svg(ExternalLink)}</a>`
const panel = (title, sub, body, cls = '') =>
  `<section class="sheet ${cls}"><h3>${title}</h3><p>${sub}</p>${body}</section>`
const pages = [
  ['overview', 'Overview', Home],
  ['listings', 'Comparables', Building2],
  ['simulator', 'Simulator', SlidersHorizontal],
  ['planner', 'Negotiation', CalendarDays],
  ['sources', 'Research & Sources', BookOpen],
]
const link = (path, title) =>
  `<a class="jump" href="#rental-market/${path}">${title}${svg(ArrowRight)}</a>`
const row = (label, v) => `<div class="metric"><span>${label}</span><strong>${v}</strong></div>`
const card = (icon, label, v, detail) =>
  `<div class="sheet kpi"><div>${svg(icon)} ${label}</div><strong>${v}</strong><small>${detail}</small></div>`

const page = el('#market-page')
const owner =
  location.protocol === 'file:' ? JSON.parse(el('#private-plan')?.textContent || 'null') : null
const scenarios = pricing(owner)
let archive = seed,
  assumptions,
  message = ''
try {
  const saved = localStorage.getItem(researchKey)
  if (saved) archive = mergeArchive(seed, JSON.parse(saved))
} catch {
  message = 'Saved data could not be loaded. Showing the built-in research.'
}
const reviewed = () =>
  dateLabel(
    archive.months
      .map((m) => m.reviewed)
      .sort()
      .at(-1),
  )
const amount = (n) => (n == null ? 'Unavailable' : `R$ ${fmt(n)}`)
const rate = (n) => (n == null ? 'Unavailable' : pct(n))
function reset() {
  const { median } = packageStats(listings())
  assumptions = {
    baseline: owner?.current ?? median,
    rent: owner?.target ?? scenarios.at(-2),
    vacancy: 0,
    condo: 0,
    tax: 0,
    maintenance: 0,
    management: 0,
    value: 0,
  }
}
function property() {
  const specs = [
    [Maximize2, `${fmt(info.area, 1)} m²`],
    [BedDouble, `${info.bedrooms} bedrooms · ${info.suites} suite`],
    [Bath, `${info.baths} baths`],
    [Car, `${info.parking} space`],
  ]
  return `<section class="property sheet">
   <div><div class="eyebrow">${svg(MapPin)} in Manaíra, João Pessoa</div>
   <h3>Apt Manaíra</h3>
   ${owner ? `<p>Contract since ${owner.start} · Next negotiation planned for ${owner.next}</p>` : ''}
   <div class="specs">${specs.map(([i, t]) => `<span>${svg(i)} ${t}</span>`).join('')}</div></div>
   <div class="rent-status">${
     owner
       ? `<div class="eyebrow">Current monthly package</div>
   <strong>${cash(owner.current)}</strong><p>Condo, water and gas included under the lease terms.</p>`
       : `<div class="eyebrow">Monthly reference package</div><strong>${cash(assumptions.baseline)}</strong><p>Simulation baseline · Editable example</p>`
   }</div>
   ${link('simulator', 'Simulate rent')}
   </section>`
}
function overview() {
  const months = archive.months,
    latest = months.at(-1)
  const comparison = months.findLast((m) => m.growth)
  const growth = [...Object.entries(comparison.growth), ['João Pessoa', comparison.yearly]].sort(
    (a, b) => b[1] - a[1],
  )
  const maxGrowth = Math.max(1, ...growth.map((g) => Math.abs(g[1])))
  const maxPrice = Math.max(...months.map((m) => Math.max(m.city, m.district ?? 0))) * 1.15
  const observed = months.filter((m) => m.district != null)
  const first = observed[0],
    last = observed.at(-1)
  const shift = pct(100 * (last.district / first.district - 1))
  page.innerHTML =
    property() +
    `<div class="source-line"><strong>Market snapshot · ${dateLabel(latest.period)}</strong>${external(latest.report, 'FipeZAP')}<span>${seed.months.some((m) => m.period === latest.period) ? 'Neighborhood figures from supplied research' : 'Imported research · Unverified'}</span></div>
  <div class="kpis">
    ${card(MapPin, 'Manaíra / m²', amount(latest.district), `<em>${rate(latest.growth?.Manaíra)}</em> over 12 months`)}
    ${card(Building2, 'João Pessoa / m²', amount(latest.city), `<em>${rate(latest.yearly)}</em> over 12 months`)}
    ${card(TrendingUp, 'Monthly city growth', rate(latest.monthly), `${rate(latest.ytd)} year to date`)}
    ${card(Percent, 'City gross yield', latest.yield == null ? 'Unavailable' : fmt(latest.yield) + '%', `Annual · ${latest.sample ? fmt(latest.sample, 0) + ' listings' : 'Sample unavailable'}`)}
  </div>
  <div class="market-cols">
    ${panel(
      'Advertised rents',
      'Monthly BRL per m² · Select a reported month.',
      `<div class="chart-key"><span>João Pessoa</span><span>Manaíra</span></div>
    <div class="history">${months
      .map(
        (
          m,
          i,
        ) => `<button type="button" data-month="${i}" aria-label="${dateLabel(m.period)}, city ${amount(m.city)}, Manaíra ${amount(m.district)}">
    <span class="pair">${[m.city, m.district].map((n) => (n === null ? '<span class="missing">N/A</span>' : `<span style="height:${(n / maxPrice) * 100}%">${fmt(n)}</span>`)).join('')}</span>
    <span>${dateLabel(m.period)}</span></button>`,
      )
      .join('')}</div>
    <div class="reading" id="reported" aria-live="polite"></div>
    <p>The change in Manaíra’s reported averages was ${shift} from ${dateLabel(first.period)} to ${dateLabel(last.period)}. Only observed months are shown. N/A marks missing neighborhood data.</p>`,
    )}
    ${panel(
      'Rent growth by neighborhood',
      `12 months to ${dateLabel(comparison.period)} · Select a row to compare.`,
      `<div class="growth">${growth.map(([place, n], i) => `<button data-area="${i}"><span>${place}</span><span><i class="${n < 0 ? 'loss' : ''}" style="width:${(Math.abs(n) / maxGrowth) * 100}%"></i></span><strong>${pct(n)}</strong></button>`).join('')}</div>
      <div class="reading" id="difference" aria-live="polite"></div><p>${external(demand.url, 'DataZAP')} · ${demand.text}</p>`,
    )}
  </div>
  <div class="sheet insight"><div><h3>What the averages tell you</h3><p>These are advertised prices. They do not establish signed rents or this flat’s fair value. Compare similar units and check which fees are included before negotiating.</p></div>${link('listings', 'Compare listings')}</div>
  <div class="market-cols">${panel(
    'Negotiation outlook',
    owner
      ? 'Preliminary plans · Subject to agreement'
      : 'Review contract terms and plan a conversation with the tenant.',
    owner
      ? row(`${owner.steps[0]} · Proposed adjustment`, cash(owner.adjustment)) +
          row(`${owner.next} · Preliminary target`, cash(owner.target)) +
          row('Opening proposal', cash(owner.ask)) +
          link('planner', 'Review timeline')
      : link('planner', 'See planning steps'),
  )}
    ${panel('Research snapshot', `Latest report period ${dateLabel(latest.period)} · Reviewed ${reviewed()}`, `<p>FipeZAP city reports, neighborhood research and advertised rentals. Availability remains unverified.</p>${link('sources', 'Explore research')}`)}</div>`
  function report(i) {
    const m = months[i]
    page.querySelectorAll('[data-month]').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
    el('#reported').innerHTML =
      `${external(m.report, dateLabel(m.period))} · City ${amount(m.city)} · Manaíra ${amount(m.district)}`
  }
  function difference(i) {
    page.querySelectorAll('[data-area]').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
    const [place, n] = growth[i],
      delta = n - comparison.yearly
    el('#difference').textContent =
      delta === 0
        ? 'Matches the João Pessoa benchmark.'
        : `${place} was ${fmt(Math.abs(delta))} percentage points ${delta > 0 ? 'above' : 'below'} the city.`
  }
  report(months.length - 1)
  difference(0)
  if (months.length > 4) el('.history').scrollLeft = el('.history').scrollWidth
  page.querySelectorAll('[data-month]').forEach((b) => (b.onclick = () => report(+b.dataset.month)))
  page.querySelectorAll('[data-area]').forEach((b) => (b.onclick = () => difference(+b.dataset.area)))
}

function sourceLink(l) {
  return l.url ? external(l.url, 'Original listing') : 'Link withheld for privacy'
}
function comparisons() {
  const entries = listings()
  const columns = {
    name: 'Location',
    area: 'Area',
    rooms: 'Beds',
    total: 'Monthly ask',
    perMeter: 'BRL / m²',
    includes: 'Inclusions',
  }
  page.innerHTML = panel(
    'Comparable rentals',
    `Manaíra · All six advertisements were reviewed on ${entries[0].reviewed}. Current availability is unverified.`,
    `<div class="filters"><input id="query" type="search" placeholder="Search location or notes" aria-label="Search listings">
 <select id="subset" aria-label="Filter listings"><option value="all">All listings</option><option value="close">Same building or street</option><option value="known">Known condo terms</option><option value="similar">Up to 85 m²</option></select>
 <select id="compact-order" aria-label="Sort listings">${Object.entries(columns)
   .map(
     ([key, label]) =>
       `<option value="${key}">Sort by ${label} ↑</option><option value="-${key}">Sort by ${label} ↓</option>`,
   )
   .join('')}</select>
 <span role="status" id="count"></span></div>
 <p class="reading">Prices include known condo fees. The street comparison has unknown terms and is excluded from the package median. Utilities, size and furnishings vary.</p>
 <div class="table-scroll" tabindex="0" role="region" aria-label="Comparable listings, scroll for more columns"><table>
 <thead><tr>${Object.entries(columns)
   .map(([k, v]) => `<th scope="col"><button data-sort="${k}">${v} ${svg(ArrowDownUp)}</button></th>`)
   .join('')}<th scope="col">Notes & availability</th><th scope="col">Reviewed</th></tr></thead>
 <tbody id="matches"></tbody></table></div>
 <p>Price per m² uses the displayed monthly ask. Confirm the full package and availability with the advertiser.</p>`,
  )
  let order = 'total',
    ascending = true
  function draw() {
    el('#compact-order').value = (ascending ? '' : '-') + order
    const rows = compareRows(entries, el('#query').value, el('#subset').value, order, ascending)
    const { median, count } = packageStats(rows)
    el('#count').textContent =
      `${rows.length} of ${entries.length}` +
      (count ? ` · Median ${cash(median)} (${count} packages)` : '')
    el('#matches').innerHTML =
      rows
        .map(
          (l) => `<tr class="${l.match ? 'related' : ''}">
  <td data-label="Location">${l.match ? `<span class="tag">${l.match}</span>` : ''}<strong>${l.name}</strong><small>${sourceLink(l)}</small></td>
  <td data-label="Area">${l.approx ? '≈ ' : ''}${l.area} m²</td><td data-label="Bedrooms">${l.rooms}</td>
  <td data-label="Monthly ask"><strong>${cash(l.total)}</strong><small>${l.fee ? `${cash(l.price)} base + ${cash(l.fee)} condo` : l.includes ? 'Package' : 'Unconfirmed fees'}</small></td>
  <td data-label="BRL / m²">${l.approx ? '≈ ' : ''}${fmt(l.perMeter)}</td><td data-label="Inclusions">${l.includes || 'Unknown'}</td>
  <td data-label="Availability"><strong>Unverified</strong><small>${l.note}</small></td><td data-label="Reviewed">${l.reviewed}</td></tr>`,
        )
        .join('') || '<tr><td colspan="8">No matches. Try another location or filter.</td></tr>'
    page
      .querySelectorAll('[data-sort]')
      .forEach((b) =>
        b.parentElement.setAttribute(
          'aria-sort',
          order === b.dataset.sort ? (ascending ? 'ascending' : 'descending') : 'none',
        ),
      )
  }
  el('#compact-order').onchange = (e) => {
    order = e.target.value.replace(/^-/, '')
    ascending = !e.target.value.startsWith('-')
    draw()
  }
  el('#query').oninput = el('#subset').onchange = draw
  page.querySelectorAll('[data-sort]').forEach(
    (b) =>
      (b.onclick = () => {
        ascending = b.dataset.sort !== order || !ascending
        order = b.dataset.sort
        draw()
      }),
  )
  draw()
}
const fields = [
  ...(owner ? [] : [['baseline', 'Reference monthly package', 'R$', 100000, 0.01]]),
  ['rent', 'Proposed monthly package', 'R$', 100000, 0.01],
  ['condo', 'Monthly condominium', 'R$', 100000, 0.01],
  ['tax', 'Monthly property tax (IPTU)', 'R$', 100000, 0.01],
  ['maintenance', 'Monthly maintenance', 'R$', 100000, 0.01],
  ['management', 'Management fee', '%', 100, 0.01],
  ['vacancy', 'Expected vacancy', 'months', 12, 0.01],
  ['value', 'Estimated property value', 'R$', 1e9, 0.01],
]
function simulator() {
  const slider = (key, label, max, step) =>
    `<input type="range" min="0" max="${max}" step="${step}" aria-label="${label} slider" data-slider="${key}">`
  page.innerHTML = `<div class="market-cols simulation">
 ${panel(
   'Rental assumptions',
   `${owner ? 'Current monthly package ' + cash(owner.current) : 'Example inputs · Reference starts at the median of known packages'}. Compare against 12 occupied months.`,
   `<form id="assumptions">${fields
     .map(
       ([
         key,
         label,
         unit,
         max,
         step,
       ]) => `<div><label>${label}<span class="input-unit">${unit}<input aria-label="${label}" inputmode="decimal" type="number" name="${key}" min="${key === 'baseline' ? 0.01 : 0}" max="${max}" step="${step}" value="${assumptions[key]}" ${['rent', 'baseline'].includes(key) ? 'required' : ''}></span></label>
 ${key === 'rent' ? slider(key, label, 6000, 0.01) : key === 'vacancy' ? slider(key, label, 12, 0.01) : ''}</div>`,
     )
     .join('')}
 <button type="reset" class="outline">Reset assumptions</button></form>`,
 )}
 ${panel(
   'Annual outlook',
   'BRL · Before income tax',
   `<div id="results" aria-live="polite"></div>
 <p>Monthly income averages the full year. Condo, tax and maintenance run for all 12 months, including vacancies. Management applies to collected income. Include unreimbursed water and gas in monthly costs once.</p>`,
 )}
 </div>
 ${panel(
   'Vacancy risk',
   'Annual income at different occupancy levels. The first three cases are fixed examples. Net amounts use your current expenses.',
   `<div class="chart-key"><span>Gross</span><span>Net before tax</span></div><div id="risk"></div><p id="tradeoff"></p>`,
 )}
 ${panel(
   'Pricing scenarios',
   'Select a monthly package to model it above. This comparison assumes 12 occupied months regardless of the vacancy slider.',
   `<div class="table-scroll"><table class="prices"><thead><tr><th>Monthly package</th><th>Increase</th><th>Annual gross</th></tr></thead><tbody>${scenarios
     .map((rent, i) => {
       return `<tr><td><button data-price="${rent}">${cash(rent)} ${svg(ArrowRight)}</button>${owner && i < 2 ? '<small>' + (i ? 'Proposed adjustment' : 'Current package') + '</small>' : ''}</td><td data-change></td><td>${cash(rent * 12)}</td></tr>`
     })
     .join('')}</tbody></table></div>`,
 )}`
  const form = el('#assumptions')
  form.onsubmit = (e) => e.preventDefault()
  function draw() {
    const valid = form.checkValidity(),
      baseline = assumptions.baseline
    page
      .querySelectorAll('[data-change]')
      .forEach(
        (cell, i) =>
          (cell.textContent = valid ? pct(estimate({ rent: scenarios[i] }, baseline).change) : '—'),
      )
    for (const node of form.querySelectorAll('[data-slider]')) {
      const key = node.dataset.slider
      if (key === 'rent') node.max = Math.max(6000, assumptions.rent)
      node.value = assumptions[key]
    }
    for (const b of page.querySelectorAll('[data-price]'))
      b.setAttribute('aria-pressed', valid && +b.dataset.price === assumptions.rent)
    if (!valid) {
      el('#results').textContent =
        'Check the highlighted fields. Use a positive reference, nonnegative amounts, 0–100% management and 0–12 months of vacancy.'
      el('#risk').replaceChildren()
      el('#tradeoff').replaceChildren()
      return
    }
    const a = assumptions,
      result = estimate(a, baseline)
    const yieldText = (n) => (n == null ? 'Enter a valuation' : fmt(n) + '%')
    el('#results').innerHTML =
      `<div class="result-highlight"><span>Annual net before tax</span><strong>${cash(result.net)}</strong><small>${fmt(12 - a.vacancy)} occupied months · ${pct(result.change)} monthly rate change</small></div>` +
      row('Occupied month gross', cash(a.rent)) +
      row('Avg. monthly gross', cash(result.monthlyGross)) +
      row('Avg. monthly net before tax', cash(result.monthlyNet)) +
      row('Annual gross', cash(result.gross)) +
      row('Additional annual gross', cash(result.extra)) +
      row('Gross yield', yieldText(result.grossYield)) +
      row('Net yield before tax', yieldText(result.netYield)) +
      row(
        'Break-even vacancy',
        result.breakEven === null ? 'Below baseline' : fmt(result.breakEven) + ' months',
      ) +
      `<p>Break-even is how long the flat can sit empty before annual gross falls below ${cash(baseline * 12)}. Blank expenses count as zero. Yields require a positive valuation.</p>`
    const cases = [...riskCases, [a.rent, a.vacancy]].map(([rent, vacancy]) => ({
      rent,
      vacancy,
      ...estimate({ ...a, rent, vacancy }, baseline),
    }))
    const top = Math.max(...cases.flatMap((c) => [c.gross, Math.abs(c.net)]))
    const bar = (n) =>
      `<div><span><i class="${n < 0 ? 'loss' : ''}" style="width:${(Math.abs(n) / top) * 100}%"></i></span><b>${cash(n)}</b></div>`
    el('#risk').innerHTML = cases
      .map(
        (c, i) =>
          `<div class="risk-case"><div>${i === 3 ? 'Your model · ' : ''}${cash(c.rent)}<small>${fmt(12 - c.vacancy, Number.isInteger(c.vacancy) ? 0 : 2)} occupied months</small></div><div>${bar(c.gross)}${bar(c.net)}</div></div>`,
      )
      .join('')
    el('#tradeoff').textContent =
      `One empty month at ${cash(cases[1].rent)} leaves ${cash(cases[0].gross - cases[1].gross)} less annual gross than keeping all 12 months at ${cash(cases[0].rent)}. Negative amounts are losses.`
  }
  form.oninput = (e) => {
    const input = e.target
    const name = input.dataset.slider || input.name
    if (input.dataset.slider) form.elements[name].value = input.value
    if (form.elements[name].validity.valid) assumptions[name] = Number(input.value)
    draw()
  }
  form.onreset = (e) => {
    e.preventDefault()
    reset()
    for (const [key] of fields) form.elements[key].value = assumptions[key]
    draw()
  }
  page.querySelectorAll('[data-price]').forEach(
    (b) =>
      (b.onclick = () => {
        assumptions.rent = +b.dataset.price
        form.elements.rent.value = assumptions.rent
        draw()
        el('#market').scrollTop = 0
        form.elements.rent.focus({ preventScroll: true })
      }),
  )
  draw()
}

const legislation = [
  [
    'Tenancy Law · 8.245',
    law,
    '18/10/1991',
    'Articles 17–19 and 47 cover rent, revision and residential terms.',
  ],
  ['Monetary policy · 10.192', timing, '14/02/2001', 'Article 2 sets limits on indexation frequency.'],
]
function planner() {
  const steps = owner?.steps ?? ['Start here', 'Two months before', 'One month before', 'On agreement']
  const actions = [
    [
      'Review the index clause',
      owner
        ? `Proposed adjustment to ${cash(owner.adjustment)} per month. Confirm the date and index. This proposal requires tenant agreement.`
        : 'Check the index, base date and last adjustment before discussing a change.',
    ],
    ['Refresh the research', 'Update advertised packages and confirm which units are still available.'],
    [
      'Start negotiations',
      'Compare vacancy costs with keeping the current tenant. Discuss the package and inclusions.',
    ],
    ['Document the agreement', 'Record the agreed rent, included fees and effective date in writing.'],
  ]
  page.innerHTML = `<div class="market-cols">${panel(
    'Negotiation timeline',
    owner ? 'Proposed schedule · No changes confirmed' : 'Suggested timing relative to your next review',
    `<ol class="timeline">${actions.map(([title, text], i) => `<li><small>${steps[i]}</small><strong>${title}</strong><p>${text}</p></li>`).join('')}</ol>`,
  )}
 ${panel(
   'Pricing strategy',
   owner
     ? 'Preliminary monthly proposals · Subject to agreement'
     : 'Use the simulator to compare three offers.',
   (owner
     ? row('Current contract', cash(owner.current)) +
       row('Conservative', cash(owner.conservative)) +
       row('Target', cash(owner.target)) +
       row('Opening ask', cash(owner.ask))
     : row('Conservative', 'Prioritize retention') +
       row('Target', 'Check comparable packages') +
       row('Opening ask', 'Test a longer vacancy')) +
     `<p>These planning scenarios carry no guarantee of market value or entitlement to a rent increase.</p>${link('simulator', 'Model vacancy risk')}`,
 )}</div>
 ${panel(
   'Adjustments and mutual agreement',
   'General information about Brazilian residential leases. Verify the contract and seek legal advice for specific decisions.',
   `<div class="law-grid">
 <div><strong>Contractual indexation</strong><p>An existing clause sets the index and base date. Check the last revision and the minimum annual interval under ${external(timing, 'Law 10.192, art. 2')}.</p></div>
 <div><strong>Negotiated changes · Arts. 17 and 18</strong><p>Parties can agree on rent in reais, subject to restrictions on foreign currency, exchange rates and minimum wage links. They can agree to a new amount or revise the adjustment clause.</p></div>
 <div><strong>Judicial review · Art. 19</strong><p>Without agreement, either party may seek judicial review after three years of the lease or the last rent agreement. A new price does not apply automatically.</p></div>
 <div><strong>Short residential terms · Art. 47</strong><p>An oral lease or one initially shorter than 30 months continues indefinitely at expiry. The landlord needs statutory grounds to recover the home. Expiry alone is insufficient.</p></div></div>
 ${external(law, 'Brazilian Tenancy Law · 8.245/1991')}`,
 )}`
}
const refs = (rows) =>
  rows
    .map(
      ([title, url, date, text]) =>
        `<div class="ref">${external(url, title)}<small>${date || 'Publication date unverified'}</small><p>${text}</p></div>`,
    )
    .join('')
function sources() {
  const reports = archive.months
    .toReversed()
    .map((m) => {
      const metrics = [
        ['Month', m.monthly],
        ['YTD', m.ytd],
        ['12 months', m.yearly],
        ['Annual gross yield', m.yield],
      ]
        .filter(([, n]) => n != null)
        .map(([k, n]) => `${k} ${fmt(n)}%`)
      if (m.sample) metrics.push(`${fmt(m.sample, 0)} listings`)
      const areas = Object.entries(m.growth ?? {}).map(([k, n]) => `${k} ${pct(n)}`)
      return `<div class="ref">${external(m.report, `FipeZAP · ${dateLabel(m.period)}`)}
   <small>${m.published ? 'Release ' + dateLabel(m.published) : 'Release unverified'} · Reviewed ${dateLabel(m.reviewed)} · ${seed.months.some((row) => row.period === m.period) ? 'Supplied snapshot' : 'Local import · Unverified'}</small>
   <p>João Pessoa ${amount(m.city)}/m² · Manaíra ${m.district == null ? 'unavailable' : amount(m.district) + '/m²'}</p>
   ${metrics.length ? `<p>City · ${metrics.join(' · ')}</p>` : ''}
   ${areas.length ? `<p>12 months · ${areas.join(' · ')}</p>` : ''}</div>`
    })
    .join('')
  page.innerHTML =
    panel(
      'Market archive',
      `${archive.months.length} monthly observations · Import adds months to this browser. Export includes monthly research and report links only.`,
      `<div class="filters"><button class="primary" id="export-data">Export JSON</button><button class="outline" id="import-data">Import JSON</button>
 <input hidden type="file" accept=".json,application/json" id="research-file"><span role="status" id="archive-message"></span></div>
 <p>Use the export as a template. Supply observed prices with a matching FipeZAP PDF, use null for missing district rent and omit unavailable growth fields. Conflicting months are rejected.</p>`,
    ) +
    `<div class="market-cols"><div>${panel('Primary market reports', 'FipeZAP tracks advertised rents. The supplied research provides neighborhood prices and growth, which have not been independently verified. Gaps remain blank.', reports)}
 ${panel('Listing evidence', 'Unverified advertisements from the supplied comparison set. Two identifying links are withheld.', link('listings', 'Review listings and dates'))}</div>
 <div>${panel('Analysis and expert opinions', 'Secondary reporting and pricing guidance.', refs(commentary))}
 ${panel('Community discussions', 'Anecdotes only. Excluded from market calculations.', refs(community))}
 ${panel('Official legislation', 'Brazilian federal law · Enactment dates', refs(legislation))}</div></div>`
  const status = el('#archive-message')
  status.textContent = message
  el('#export-data').onclick = () => {
    const a = document.createElement('a')
    a.download = `market-${archive.months.at(-1).period}.json`
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' }),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  const picker = el('#research-file')
  el('#import-data').onclick = () => picker.click()
  picker.onchange = async () => {
    const file = picker.files[0]
    picker.value = ''
    if (!file) return
    try {
      if (file.size > 1e6) throw Error('Choose a JSON snapshot smaller than 1 MB.')
      const next = mergeArchive(archive, JSON.parse(await file.text()))
      const count = next.months.length - archive.months.length
      message = count
        ? `Added ${count} monthly observation(s).`
        : 'These observations are already in the archive.'
      try {
        localStorage.setItem(researchKey, JSON.stringify(next))
      } catch {
        message += ' Browser storage unavailable. Export before leaving.'
      }
      archive = next
      updateDate()
      sources()
      el('#import-data').focus()
    } catch (error) {
      status.textContent =
        error instanceof SyntaxError ? 'Invalid JSON. No changes made.' : error.message
    }
  }
}
function updateDate() {
  el('#market-date').textContent = `${owner ? 'Private offline copy · ' : ''}Last updated ${reviewed()}`
}
function mountMarket(onChange) {
  const market = el('#market'),
    toggle = el('#market-toggle'),
    nav = el('#market-nav')
  const render = [overview, comparisons, simulator, planner, sources]
  reset()
  nav.innerHTML = pages
    .map(([path, label, icon]) => `<a href="#rental-market/${path}">${svg(icon)}${label}</a>`)
    .join('')
  toggle.onclick = () => (location.hash = market.hidden ? 'rental-market/overview' : 'studio')
  function route() {
    const [, path] = location.hash.split('/')
    const open = /^#rental-market(?:\/|$)/.test(location.hash)
    const index = Math.max(
      0,
      pages.findIndex((p) => p[0] === path),
    )
    const changed = open === market.hidden
    market.hidden = !open
    document.body.classList.toggle('market-open', open)
    toggle.innerHTML = open
      ? `${svg(ArrowLeft)} Flat studio`
      : `${svg(ChartNoAxesCombined)} Rental Market`
    document.title = open ? `Rental Market · ${pages[index][1]}` : 'Apt Manaíra · Flat studio'
    if (changed) onChange(open)
    if (!open) {
      if (changed) toggle.focus()
      return
    }
    updateDate()
    for (const [i, a] of [...nav.children].entries())
      a.setAttribute('aria-current', index === i ? 'page' : 'false')
    render[index]()
    market.scrollTop = 0

    if (!nav.contains(document.activeElement)) el('#market-title').focus({ preventScroll: true })
  }
  window.addEventListener('hashchange', route)
  route()
}

export { mountMarket }
