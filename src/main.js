import './style.css'
import { mountMarket } from './market.js'
import {
  createElement,
  Building2,
  Trees,
  House,
  MapPin,
  SquareParking,
  PanelTop,
  Layers,
  SlidersHorizontal,
  Contrast,
  Monitor,
  Sun,
  Moon,
  Maximize,
  Minimize,
  Camera,
  Info,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Undo2,
  Redo2,
  RotateCcw,
  RotateCw,
  Scan,
  X,
  Copy,
  Trash2,
  ArrowRightLeft,
  Check,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
} from 'lucide'
import { home, levels, bays, ground, midZ, coreX } from './site.js'
import { Vector3 } from 'three'
import { Viewer } from './viewer.js'
import {
  upgradeRooms,
  withOffice,
  withNook,
  nookViews,
  officeRoom,
  studioViews,
  catalog,
  presets,
  rooms,
  center,
  item,
  survey,
} from './plan.js'

const $ = (s) => document.querySelector(s)
const icons = {
  Building2,
  Trees,
  House,
  MapPin,
  SquareParking,
  PanelTop,
  Layers,
  SlidersHorizontal,
  Contrast,
  Monitor,
  Sun,
  Moon,
  Maximize,
  Minimize,
  Camera,
  Info,
  ChevronRight,
  ChevronLeft,
  Plus,
  Minus,
  Undo2,
  Redo2,
  RotateCcw,
  RotateCw,
  Scan,
  X,
  Copy,
  Trash2,
  ArrowRightLeft,
  Check,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
}
const icon = (k) => createElement(icons[k]).outerHTML
const button = (act, label, ico = '', title = '', cls = '') =>
  '<button data-act="' +
  act +
  '" class="' +
  cls +
  '" title="' +
  (title || label) +
  '">' +
  (ico ? icon(ico) : '') +
  label +
  '</button>'
const title = (text, close = 'close') =>
  '<div class="title"><h2>' + text + '</h2>' + button(close, '', 'X', 'Close') + '</div>'
const rule = '<hr class="rule">'
const clean = (s) => s.replace(/[<>&"']/g, '')
const modes = ['3D view', 'Plan', 'Seated', 'Webcam', 'Third person', 'First person']

const hints = [
  'Drag to orbit · Scroll to zoom · Select furniture to edit',
  'Select a room to focus · Drag furniture to move',
  'Seated view · 120 cm eye height · Drag to look',
  'Simulated webcam · Click to toggle silhouette',
  'WASD to move · Drag to look · Click to walk · Esc to return',
]
const left = $('#left'),
  right = $('#right'),
  popup = $('#rooms'),
  canvas = $('#viewport'),
  modal = $('dialog')
const storage = 'manaira-studio-1.1'
let state = { layouts: presets(), active: 0 }
try {
  const s = JSON.parse(localStorage.getItem(storage))
  if (s?.layouts?.[s.active]) state = { ...s, layouts: upgradeRooms(s.layouts) }
} catch {}
let panel = '',
  selected = -1,
  presenting = false,
  category = 'All',
  timer,
  showSilhouette = true
const undo = [],
  redo = [],
  thumbs = {}
const layout = () => state.layouts[state.active]
const obj = () => layout().items[selected]
function toast(message) {
  clearTimeout(timer)
  $('#toast').textContent = message
  $('#toast').hidden = false
  timer = setTimeout(() => ($('#toast').hidden = true), 2400)
}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(state))
  } catch {
    toast('Storage unavailable. Changes are temporary.')
  }
  $('[data-act=undo]').disabled = !undo.length
  $('[data-act=redo]').disabled = !redo.length
  syncRoom()
  if (!left.hidden) layouts()
}
function startEdit() {
  undo.push(structuredClone(state))
  if (undo.length > 65) undo.shift()
  redo.length = 0
}
function history(back) {
  const [from, to] = back ? [undo, redo] : [redo, undo]
  if (!from.length) return
  to.push(state)
  const priorStudio = layout().studio
  state = from.pop()
  viewer.load(layout())
  if (viewer.room === officeRoom && priorStudio !== layout().studio) viewer.reset()
  close()
  save()
}
for (const i of document.querySelectorAll('[data-i]')) i.outerHTML = icon(i.dataset.i)
document.querySelectorAll('button[title]').forEach((b) => b.setAttribute('aria-label', b.title))
const root = document.documentElement
const systemTheme = matchMedia('(prefers-color-scheme: dark)')
const themes = $('#themes')

function applyTheme(preference) {
  root.dataset.preference = preference
  if (document.body.classList.contains('scenery')) viewer.pending = true
  const system = systemTheme.matches ? 'dark' : 'light'
  root.dataset.theme = preference === 'system' ? system : preference
  root.style.colorScheme = root.dataset.theme
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim()
  for (const choice of themes.querySelectorAll('button')) {
    choice.setAttribute('aria-pressed', String(choice.dataset.themeChoice === preference))
  }
}
applyTheme(root.dataset.preference || 'system')
systemTheme.addEventListener('change', () => {
  if (root.dataset.preference === 'system') applyTheme('system')
})
themes.addEventListener('click', (event) => {
  const preference = event.target.closest('button')?.dataset.themeChoice
  if (!preference) return
  applyTheme(preference)
  try {
    localStorage.setItem('manaira-theme', preference)
  } catch {
    toast('Appearance changed for this session')
  }
  themes.hidePopover()
  $('#appearance').focus({ preventScroll: true })
})
themes.addEventListener('toggle', () => {
  if (themes.matches(':popover-open')) themes.querySelector('[aria-pressed="true"]').focus()
})
$('nav').innerHTML =
  '<button data-act="mode:-1" title="Building" aria-label="Building">' +
  icon('Building2') +
  '<span>Building</span></button>' +
  modes.map((m, i) => button('mode:' + i, m)).join('')
$('#walkpad').innerHTML = ['Up', 'Left', 'Down', 'Right']
  .map((a) => button('walk', '', 'Arrow' + a, a))
  .join('')
for (const b of $('#walkpad').children) {
  const key = 'arrow' + b.title.toLowerCase()
  b.onpointerdown = (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    viewer.keys.add(key)
  }
  b.onpointerup = b.onpointercancel = () => viewer.keys.delete(key)
}
const roomName = (r) => (r.i === officeRoom && layout().studio ? 'Office & gym' : r.name)
const angles = $('#angles')
function roomViews() {
  if (viewer.room === officeRoom && layout().studio) return studioViews
  if (viewer.room === 1 && layout().nook) return nookViews
  return []
}
function syncRoom() {
  $('[data-act=rooms]').textContent = roomName(rooms[viewer.room])
  const views = roomViews()
  angles.hidden = !views.length || ![0, 2, 5].includes(viewer.mode)
  if (!angles.hidden)
    angles.innerHTML = views
      .map(([name], i) => button('angle:' + i, name, '', 'View · ' + name))
      .join('')
}
function labels(list) {
  $('#labels').innerHTML = list
    .filter(([x, z, r]) => !viewer.room || viewer.room === r.i)
    .map(
      ([x, y, r]) =>
        '<button data-act="room:' +
        r.i +
        '" style="left:' +
        x +
        'px;top:' +
        y +
        'px">' +
        roomName(r) +
        '</button>',
    )
    .join('')
}
function silhouette() {
  showSilhouette = !showSilhouette
  $('.silhouette').hidden = !showSilhouette || viewer.mode !== 3
}
const viewer = new Viewer(canvas, {
  save,
  startEdit,
  pick,
  pin,
  top: (active) => $('[data-act=top]').setAttribute('aria-pressed', String(active)),
  silhouette,
  labels,
  presenting: () => presenting,
  insets: () => [left.hidden ? 0 : left.offsetWidth + 20, right.hidden ? 0 : right.offsetWidth + 20],
})
$('main').addEventListener('transitionend', (e) => {
  if (e.target === $('main') && viewer.surroundings) viewer.pending = true
})
viewer.load(layout())
try {
  viewer.surroundings = localStorage.getItem('manaira-surroundings') === 'on'
} catch {}
function context() {
  $('#context').setAttribute('aria-pressed', String(viewer.surroundings))
  document.body.classList.toggle('scenery', viewer.surroundings && viewer.mode !== 1 && !viewer.outside)
  viewer.pending = true
}
$('#floors').innerHTML =
  [...levels]
    .reverse()
    .map((n) =>
      button(
        'floor:' + n,
        String(n),
        '',
        n === home ? 'Floor 4 · Your flat' : 'Floor ' + n,
        n === home ? 'home' : '',
      ),
    )
    .join('') + button('floor:0', 'G', '', 'Ground floor parking')

const place = bays.find((b) => b.featured)
function pin(camera) {
  const { view, level, top, yaw, pitch, zoom } = viewer.tower
  const parking = view === 'garage'
  const front = Math.sin(yaw) > 0.04
  const balcony = Math.cos(yaw) > 0.08
  const point = parking
    ? new Vector3(place.x, ground + 0.08, place.z)
    : front
      ? new Vector3(3.1, 1.6, midZ)
      : balcony
        ? new Vector3(-4.5, 1.15, 5.2)
        : new Vector3(-3.8, 1.91, -3.65)
  const el = $('#pin')
  const lift = $('#lift')
  el.hidden = true
  lift.hidden = true
  function anchor(b, p) {
    p.project(camera)
    const x = ((1 + p.x) * viewer.width) / 2,
      y = ((1 - p.y) * viewer.height) / 2
    if (Math.abs(p.z) > 1 || x < 4 || x > viewer.width - 4 || y < 78 || y > viewer.height - 86) return
    b.hidden = false
    b.style.left = x + 'px'
    b.style.top = y + 'px'
    b.classList.toggle('reverse', b === lift ? x > 125 : x > viewer.width - (parking ? 155 : 197))
  }
  if (parking && zoom < 1.4) {
    anchor(el, point)
    anchor(lift, new Vector3(coreX, ground + 2.5, midZ + 2))
  } else if (level === null && !top && pitch < 1.2 && (front || Math.abs(Math.cos(yaw)) > 0.44)) {
    anchor(el, point)
  }
}
function siteView(view, level = view === 'cut' ? home : view === 'garage' ? 0 : null) {
  viewer.tower.choose(view, level)
  viewer.pending = true
  const cut = view === 'cut',
    garage = view === 'garage'
  const top = $('[data-act=top]')
  top.hidden = view === 'street'
  viewer.events.top(viewer.tower.top)
  for (const b of $('#siteViews').children)
    b.setAttribute('aria-pressed', String(b.dataset.act === 'site:' + view))
  for (const b of $('#floors').children)
    b.setAttribute('aria-pressed', String(b.dataset.act === 'floor:' + level))
  $('#pin').classList.toggle('below', garage)
  $('#pin').textContent = garage ? 'Sample bay' : '4 · Your flat'
  const [heading, caption] = garage
    ? ['Ground floor', '18 bays · Sample allocation']
    : cut
      ? ['Floor ' + level, level === home ? 'Your flat · Street side' : 'Two illustrative flats']
      : [view === 'street' ? 'Street view' : 'Whole building', '9 floors · 18 flats']
  $('#siteInfo').innerHTML = '<strong>' + heading + '</strong><small>' + caption + '</small>'
  $('#hint').textContent = matchMedia('(pointer:coarse)').matches
    ? 'Drag to orbit · Pinch to zoom'
    : 'Drag to orbit · Scroll to zoom · Select a floor to reveal it'
}
function changeView(m, r = viewer.room) {
  close()
  hideLeft()
  const outside = m === -1
  if (outside) r = 0
  viewer.setMode(m, r)
  document.body.classList.toggle('outside', outside)
  $('#site').hidden = !outside
  $('#room').hidden = outside
  $('#context').hidden = outside || m === 1
  $('[data-act=enter]').hidden = !outside
  $('[data-act=top]').hidden = !outside
  context()
  if (outside) siteView('tower')
  document.body.classList.toggle('inside', m > 1)
  document.body.classList.toggle('plan', m === 1)
  $('nav')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.act === 'mode:' + m)))
  syncRoom()
  $('#toolbar').hidden = m > 1
  for (const a of ['ccw', 'cw']) $('[data-act=' + a + ']').disabled = m === 1
  $('#walkpad').hidden = m < 4
  $('.silhouette').hidden = m !== 3 || !showSilhouette
  if (outside) return
  $('#hint').textContent = matchMedia('(pointer:coarse)').matches
    ? m < 2
      ? 'Drag to explore · Pinch to zoom · Tap furniture to edit'
      : m >= 4
        ? 'Use arrows to move · Drag to look · Tap to walk'
        : hints[m]
    : hints[Math.min(m, 4)]
}
function hideLeft() {
  left.hidden = true
  $('[data-act=layouts]').hidden = false
  viewer.pending = true
}
function close() {
  selected = -1
  viewer.select(-1)
  panel = ''
  right.hidden = true
  $('[data-act=details]').hidden = false
  viewer.pending = true
}
function show(name, html) {
  if (innerWidth < 835) hideLeft()
  panel = name
  right.hidden = false
  $('[data-act=details]').hidden = true
  right.innerHTML = html
  right.scrollTop = 0
  viewer.pending = true
}
function mini(l) {
  const rects = l.items
    .map((o) => {
      const [, w, d] = catalog[o.kind]
      return (
        '<rect x="' +
        -w / 2 +
        '" y="' +
        -d / 2 +
        '" width="' +
        w +
        '" height="' +
        d +
        '" transform="translate(' +
        o.x +
        ' ' +
        o.z +
        ') rotate(' +
        (-o.rotation * 180) / Math.PI +
        ')" fill="' +
        o.color +
        '" stroke="#836347" stroke-width=".055"/>'
      )
    })
    .join('')
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-7.3 -3.8 10.6 9.4"><polygon points="' +
    survey.floor.join(' ') +
    '" fill="#efdbbc" stroke="#574837" stroke-width=".23"/>' +
    rects +
    '</svg>'
  return '<img alt="" src="data:image/svg+xml,' + encodeURIComponent(svg) + '">'
}
function layouts() {
  if (innerWidth < 835) close()
  left.hidden = false
  $('[data-act=layouts]').hidden = true
  left.innerHTML =
    title('Layouts', 'hideLeft') +
    rule +
    '<div class="layouts">' +
    state.layouts
      .map((l, i) =>
        button(
          'layout:' + i,
          mini(l) + '<div>' + clean(l.name) + '<small>' + l.description + '</small></div>',
          '',
          clean(l.name),
          i === state.active ? 'chosen' : '',
        ),
      )
      .join('') +
    '</div>' +
    rule +
    (layout().nook || state.active === 0
      ? button(
          'nook',
          layout().nook ? 'View dining nook' : 'Try new kitchen on a copy',
          '',
          '',
          'outline',
        )
      : '') +
    button(
      'studio',
      layout().studio ? 'Explore office & gym' : 'Try office & gym on a copy',
      '',
      '',
      'outline',
    ) +
    button('copy', 'Save a copy', 'Copy', '', 'outline') +
    (state.active >= 3
      ? button('removeLayout', 'Delete layout', 'Trash2')
      : button('restore', 'Restore original', 'RotateCcw'))
  viewer.pending = true
}
function details() {
  const l = layout()
  show(
    'details',
    title('Flat details') +
      '<small>' +
      clean(l.name) +
      '</small>' +
      rule +
      '<div class="row">Slab area<strong>75.3 m²</strong></div><div class="row"><p>Wall height</p><strong>2.48 m</strong></div>' +
      '<div class="row">Kitchen<strong>' +
      (l.open ? 'Open concept' : 'Existing wall') +
      '</strong></div>' +
      rule +
      button('objects', 'All objects (' + l.items.length + ')', 'Layers', '', 'outline') +
      '<h3>Explore rooms</h3><div class="list">' +
      rooms
        .map((r) => button('room:' + r.i, roomName(r), '', '', viewer.room === r.i ? 'chosen' : ''))
        .join('') +
      '</div>',
  )
}
function objects() {
  show(
    'objects',
    title('All objects') +
      rule +
      '<div class="list">' +
      layout()
        .items.map((o, i) =>
          button(
            'pick:' + i,
            catalog[o.kind][0] +
              '<small>' +
              Math.round(catalog[o.kind][1] * o.scale * 100) +
              ' cm</small>',
            '',
            'Select ' + catalog[o.kind][0],
          ),
        )
        .join('') +
      '</div>',
  )
}
const colors = [
  '#aca15a',
  '#713d2b',
  '#e4bb87',
  '#b67b4b',
  '#784330',
  '#f3ede0',
  '#ddc6a7',
  '#302e2b',
  '#83997b',
  '#6285a0',
  '#2b4654',
  '#ae4f36',
]
function pick(i) {
  if (i < 0) {
    close()
    return
  }
  if (viewer.mode > 1 || (!viewer.objects[i].visible && panel === 'objects')) changeView(0, 0)
  selected = i
  viewer.select(i)
  const o = obj(),
    [name, w, d] = catalog[o.kind]
  const swatches = colors.includes(o.color) ? colors : [o.color, ...colors.slice(1)]
  show(
    'edit',
    title(name) +
      '<small id="size"></small>' +
      rule +
      '<div class="line">' +
      button('replace', 'Replace', 'ArrowRightLeft') +
      button('duplicate', '', 'Copy', 'Duplicate') +
      button('remove', '', 'Trash2', 'Delete') +
      '</div>' +
      '<h3>Finish</h3><div class="swatches">' +
      swatches
        .map(
          (c) =>
            '<button title="' +
            c +
            '" aria-label="Finish ' +
            c +
            '" class="' +
            (c === o.color ? 'active' : '') +
            '" data-act="color:' +
            c +
            '" style="background:' +
            c +
            '"></button>',
        )
        .join('') +
      '</div>' +
      '<div class="row"><h3>Scale</h3><strong id="pct"></strong></div><input type="range" aria-label="Scale" min="50" max="150" value="' +
      Math.round(o.scale * 100) +
      '">' +
      '<h3>Rotate</h3><div class="line">' +
      button('rotate:-1', '45°', 'RotateCcw', 'Rotate left') +
      button('rotate:1', '45°', 'RotateCw', 'Rotate right') +
      '</div>' +
      rule +
      button('objects', 'All objects', 'Layers', '', 'outline'),
  )
  const size = () => {
    $('#size').textContent =
      [w * o.scale, d * o.scale, viewer.outline.box.max.y].map((n) => Math.round(n * 100)).join(' × ') +
      ' cm · W × D × H'
    $('#pct').textContent = Math.round(o.scale * 100) + '%'
  }
  size()
  let started = false
  const range = right.querySelector('input')
  range.oninput = () => {
    if (!started) {
      startEdit()
      started = true
    }
    o.scale = Number(range.value) / 100
    viewer.refresh(i)
    size()
  }
  range.onchange = () => {
    started = false
    save()
  }
}
function library(replace = false) {
  const list = Object.entries(catalog)
  const cats = ['All', ...new Set(list.map(([, v]) => v[3]))]
  show(
    replace ? 'replace' : 'library',
    title(replace ? 'Replace furniture' : 'Furniture & art') +
      rule +
      '<select aria-label="Category">' +
      cats.map((c) => '<option ' + (c === category ? 'selected' : '') + '>' + c + '</option>').join('') +
      '</select><div id="library"></div>',
  )
  const lib = $('#library')
  const render = () => {
    lib.innerHTML = list
      .filter(([, v]) => category === 'All' || category === v[3])
      .map(([k, v]) => button('insert:' + k, '<img alt="" data-kind="' + k + '">' + v[0], '', v[0]))
      .join('')
    const queue = [...lib.querySelectorAll('img')]
    function next() {
      const img = queue.shift()
      if (!img?.isConnected) return
      const k = img.dataset.kind
      img.src = thumbs[k] ??= viewer.thumbnail(k)
      if (queue.length) requestAnimationFrame(next)
    }
    next()
  }
  right.querySelector('select').onchange = (e) => {
    category = e.target.value
    render()
  }
  render()
}
function insert(kind, duplicate = false) {
  startEdit()
  const list = layout().items
  let i = list.length
  if (duplicate) list.push({ ...obj(), x: obj().x + 0.28, z: obj().z + 0.25 })
  else if (panel === 'replace') {
    i = selected
    list[i] = { ...item(kind, obj().x, obj().z), rotation: obj().rotation }
  } else {
    const [x, z] = viewer.room ? center(rooms[viewer.room].bounds) : [-3.87, 1.53]
    list.push(item(kind, x, z))
  }
  viewer.load(layout())
  pick(i)
  save()
}
function dialog(heading, body, accept, fn) {
  $('#dialog').innerHTML =
    title(heading, 'dismiss') +
    body +
    (accept ? '<button class="primary" id="accept">' + accept + '</button>' : '')
  modal.showModal()
  modal.querySelector('input')?.select()
  if (fn)
    $('#accept').onclick = () => {
      modal.close()
      fn()
    }
}
function download() {
  viewer.render()
  const c = document.createElement('canvas')
  c.width = canvas.width
  c.height = canvas.height
  const ctx = c.getContext('2d')
  ctx.fillStyle = getComputedStyle($('main')).backgroundColor
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(canvas, 0, 0)
  const a = document.createElement('a')
  a.download =
    'Manaira - ' +
    layout().name +
    ' - ' +
    (viewer.outside ? viewer.tower.view : modes[viewer.mode]) +
    '.png'
  a.href = c.toDataURL()
  a.click()
}
function roomMenu(open) {
  popup.hidden = !open
  $('[data-act=rooms]').setAttribute('aria-expanded', String(open))
  if (open)
    popup.innerHTML = rooms
      .map((r) => button('room:' + r.i, roomName(r), r.i === viewer.room ? 'Check' : ''))
      .join('')
}
function action(name, value) {
  const n = Number(value),
    m = viewer.mode,
    r = viewer.room
  if (name !== 'rooms') roomMenu(false)
  switch (name) {
    case 'context':
      viewer.surroundings = !viewer.surroundings
      context()
      try {
        localStorage.setItem('manaira-surroundings', viewer.surroundings ? 'on' : 'off')
      } catch {}
      break
    case 'site':
      siteView(value)
      break
    case 'floor':
      siteView(n === 0 ? 'garage' : 'cut', n)
      break
    case 'lobby':
      viewer.tower.target.set(coreX, ground + 1, midZ)
      viewer.tower.zoom = 3.1
      viewer.tower.yaw = 2.49
      viewer.tower.pitch = 0.73
      viewer.tower.top = false
      viewer.events.top(false)
      viewer.pending = true
      break
    case 'locate':
      if (viewer.tower.level === 0) {
        viewer.tower.target.set(place.x, ground + 0.5, place.z)
        viewer.tower.zoom = 2.25
        viewer.pending = true
      } else siteView('cut')
      break
    case 'top':
      viewer.tower.top = !viewer.tower.top
      viewer.events.top(viewer.tower.top)
      viewer.pending = true
      break
    case 'enter':
      changeView(0, 0)
      break
    case 'mode':
      changeView(n)
      break
    case 'room':
      changeView(m, n)
      break
    case 'next':
    case 'prev':
      changeView(m, (r + (name === 'next' ? 1 : -1) + rooms.length) % rooms.length)
      break
    case 'rooms':
      roomMenu(popup.hidden)
      break
    case 'layouts':
      layouts()
      break
    case 'hideLeft':
      hideLeft()
      break
    case 'nook':
    case 'studio': {
      const dining = name === 'nook'
      if (!layout()[name]) {
        startEdit()
        const l = (dining ? withNook : withOffice)(structuredClone(layout()))
        l.name = dining ? 'Bright boho' : 'Office + gym'
        l.description = 'Based on ' + clean(layout().name)
        state.active = state.layouts.push(l) - 1
        viewer.load(l)
        save()
        toast(dining ? 'Created a copy with the new kitchen' : 'Created a copy with the office & gym')
      }
      if (dining) changeView(5, 1)
      else changeView(0, officeRoom)
      break
    }
    case 'angle': {
      const view = roomViews()[n]
      const [, x, z] = view
      if (!viewer.allowed(x, z)) {
        toast('Furniture is blocking this viewpoint')
        break
      }
      if (m === 0) changeView(5, r)
      viewer.viewpoint(view)
      break
    }
    case 'layout':
      state.active = n
      viewer.load(layout())
      close()
      save()
      if (r === officeRoom || (m >= 4 && !viewer.allowed(viewer.person.x, viewer.person.z)))
        viewer.reset()
      if (innerWidth < 835) hideLeft()
      break
    case 'copy':
      dialog(
        'Save a copy',
        '<input aria-label="Layout name" maxlength="32" value="' + clean(layout().name) + ' copy">',
        'Save layout',
        () => {
          startEdit()
          const l = structuredClone(layout())
          l.name = clean(modal.querySelector('input').value).trim() || 'My layout'
          l.description = 'Saved on this device'
          state.active = state.layouts.push(l) - 1
          viewer.load(l)
          close()
          save()
          toast('Layout saved')
        },
      )
      break
    case 'removeLayout':
    case 'restore': {
      const remove = name === 'removeLayout'
      dialog(
        remove ? 'Delete this layout?' : 'Restore original layout?',
        '<p>' +
          clean(layout().name) +
          (remove
            ? ' will be removed from this browser.'
            : ' will return to its starting furniture and finishes.') +
          '</p>',
        remove ? 'Delete' : 'Restore',
        () => {
          startEdit()
          if (remove) {
            state.layouts.splice(state.active, 1)
            state.active = 0
          } else state.layouts[state.active] = presets()[state.active]
          viewer.load(layout())
          close()
          save()
        },
      )
      break
    }
    case 'details':
      details()
      break
    case 'objects':
      objects()
      break
    case 'close':
      close()
      break
    case 'add':
      close()
      category = r === officeRoom && layout().studio ? 'Gym' : 'All'
      library()
      break
    case 'replace':
      category = 'All'
      library(true)
      break
    case 'insert':
      insert(value)
      break
    case 'duplicate':
      insert(obj().kind, true)
      break
    case 'remove':
      if (obj()) {
        startEdit()
        layout().items.splice(selected, 1)
        viewer.load(layout())
        close()
        save()
      }
      break
    case 'pick':
      pick(n)
      break
    case 'rotate':
    case 'color':
      startEdit()
      if (name === 'rotate') obj().rotation += (n * Math.PI) / 4
      else obj().color = value
      viewer.refresh(selected, true)
      pick(selected)
      save()
      break
    case 'ccw':
    case 'cw':
      if (viewer.outside && viewer.tower.top) {
        viewer.leaveTopView()
      }
      viewer.orbit.yaw += ((name === 'cw' ? 1 : -1) * Math.PI) / 4
      viewer.pending = true
      break
    case 'reset':
      viewer.reset()
      if (viewer.outside) viewer.events.top(false)
      break
    case 'plus':
    case 'minus':
      viewer.adjustZoom(name === 'plus' ? 1.18 : 1 / 1.18)
      break
    case 'undo':
    case 'redo':
      history(name === 'undo')
      break
    case 'light':
      viewer.evening = !viewer.evening
      viewer.pending = true
      document.body.classList.toggle('evening', viewer.evening)
      $('[data-act=light]').innerHTML = icon(viewer.evening ? 'Moon' : 'Sun')
      $('[data-act=light]').setAttribute('aria-pressed', String(viewer.evening))
      break
    case 'photo':
      download()
      break
    case 'present':
      close()
      hideLeft()
      presenting = !presenting
      document.body.classList.toggle('present', presenting)
      $('#exit').hidden = !presenting
      break
    case 'dismiss':
      modal.close()
      break
    case 'help':
      dialog(
        'Exploring Apt Manaíra',
        '<h3>Appearance</h3><p>Use the half-filled circle to choose System, Light or Dark. The sun and moon button changes the lighting inside the flat.</p>' +
          '<h3>Dining nook</h3><p>In Light boho, choose View dining nook from Layouts. Switch between the table, coffee station and sink. Add another coffee station from Kitchen in the catalog.</p>' +
          '<h3>Office &amp; gym</h3><p>Choose Office &amp; gym in the room menu. Entry, Desk, TV wall and Door take you inside. In 3D, use Add furniture to mix Gym and Office pieces.</p>' +
          '<h3>Building</h3><p>Orbit the tower or choose Street. Pick a floor to hide the levels above it. Floor 4 contains your current layout. G reveals the garage. Other homes, parking spaces and streets are estimates. Use Surroundings in the flat to show or hide the street outside.</p>' +
          '<h3>3D view and plan</h3><p>Drag empty space to orbit. Shift-drag or right-drag to pan. Scroll or pinch to zoom. Choose a room above to focus on it.</p><h3>Walk through</h3><p>Choose First person or Third person. Drag to look, then use WASD, arrow keys or tap a clear spot on the floor. Press Esc to return.</p><h3>Try a remodel</h3><p>Open Layouts to compare the existing wall with two open kitchen ideas. Drag furniture to move it. Select a piece to change its finish or size. This browser saves edits automatically.</p>' +
          rule +
          '<p>The IFC supplies the slab area, walls and openings. Furniture, finishes, the balcony and the partition between the kitchen and bathroom are approximations. The kitchen opening is a design study.</p>',
      )
      break
  }
}
document.addEventListener('click', (e) => {
  if (!$('#market').hidden) return
  const b = e.target.closest('[data-act]')
  if (b) action(...b.dataset.act.split(':'))
  else if (!popup.contains(e.target)) roomMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (!$('#market').hidden || themes.matches(':popover-open')) return
  if (modal.open) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') $('#accept').click()
    return
  }
  const k = e.key.toLowerCase()
  if (k === 'escape') {
    if (presenting) action('present')
    else if (!popup.hidden) roomMenu(false)
    else if (panel) close()
    else if (!left.hidden) hideLeft()
    else changeView(0, viewer.mode ? viewer.room : 0)
  } else if ((e.ctrlKey || e.metaKey) && k === 'z') {
    e.preventDefault()
    if (!viewer.outside) history(!e.shiftKey)
  } else if (['INPUT', 'SELECT'].includes(e.target.tagName)) return
  else if (
    viewer.mode >= 4 &&
    ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)
  ) {
    e.preventDefault()
    viewer.keys.add(k)
  } else if (k === 'delete' || k === 'backspace') action('remove')
})
changeView(0)
save()
mountMarket((open) => {
  if (open && presenting) action('present')
  $('main').inert = open
  viewer.keys.clear()
  viewer.path = []
  viewer.pending = true
})
