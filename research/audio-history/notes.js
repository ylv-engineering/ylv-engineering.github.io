// One review per permanent History path, independent of catalogue numbering.
// Drafts stay local. Only the reviewer's explicit handoff opens the issue form.
const prefix = 'ylv.history.review.v1:'
const repo = 'ylv-engineering/ylv-engineering.github.io'
const issues = 'https://github.com/' + repo + '/issues'
const query = 'repo:' + repo + ' is:issue in:title "History review"'
const root = new URL(document.documentElement.lang === 'zh-CN' ? '../../zh/research/audio-history/' : './', import.meta.url)
const here = location.pathname.replace(/\/index\.html$/, '/')
const year = document.querySelector('.story-title .label')?.textContent.match(/(?:18|19)\d\d/)?.[0]
const pageTitle = [year, here===root.pathname ? 'History catalogue' : document.querySelector('h1').textContent.trim()].filter(Boolean).join(' · ')
const drafts = new Map()
const unsaved = new Set()
const selected = new Set()
const pathOK = path => path === root.pathname ||
  (path.startsWith(root.pathname) && /^(stories|recordings)\/[a-z0-9-]+\.html$/i.test(path.slice(root.pathname.length)))

function read(key) {
  if (!key?.startsWith(prefix)) return
  const path = key.slice(prefix.length)
  if (!pathOK(path) || unsaved.has(path)) return
  try {
    const item = JSON.parse(localStorage.getItem(key))
    if (item?.path === path && typeof item.text === 'string' && item.text.trim() &&
      typeof item.title === 'string' && Number.isFinite(Date.parse(item.date))) {
      drafts.set(path, item)
    } else drafts.delete(path)
  } catch { /* Skip an unreadable record without touching other drafts. */ }
}
function load() {
  try {
    for (const path of drafts.keys()) if (!unsaved.has(path)) drafts.delete(path)
    for (let i=0; i<localStorage.length; i++) read(localStorage.key(i))
  } catch { /* Storage may be disabled. Saving reports this on first input. */ }
}
function save(path, value) {
  if (value) drafts.set(path, value)
  else {
    drafts.delete(path)
    selected.delete(path)
  }
  try {
    if (value) localStorage.setItem(prefix+path, JSON.stringify(value))
    else localStorage.removeItem(prefix+path)
    unsaved.delete(path)
  } catch { unsaved.add(path) }
  indicators()
}
function pageURL(note) {
  const url = new URL(note.path,root)
  if (/^#(mechanism|take-\d+|y(?:18|19)\d\d|listen|film|photos|catalogue|sources|field)$/.test(note.anchor)) url.hash = note.anchor
  return url.href
}
function markdown(items) {
  return items.map(note => [
    '## '+note.title, pageURL(note), 'Reviewed '+note.date.slice(0,10), '', note.text.trim()
  ].join('\n')).join('\n\n---\n\n')
}

const widget = document.createElement('div')
widget.id='reviews'
widget.innerHTML = `
  <button class="notes-open" aria-expanded="false" aria-controls="notebook">
    <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">
      <path d="M3 13 14.5 1.5l4 4L7 17l-5 1 1-5ZM12 4l4 4M3 13l4 4"/>
    </svg>Notes
  </button>
  <aside id="notebook" aria-label="Review notes" hidden>
    <div class="notes-head">
      <h2>Review notes</h2>
      <button class="notes-move" aria-label="Move notes to the left" title="Move notes to the left">←</button>
      <button class="notes-close" aria-label="Close notes">×</button>
    </div>
    <div class="notes-nav" role="group" aria-label="Review views">
      <button data-view="editor">This page</button>
      <button data-view="all">All notes <span class="notes-count"></span></button>
      <button data-view="github">GitHub</button>
    </div>
    <div class="notes-editor">
      <label for="note-text"></label>
      <textarea id="note-text" rows="6" placeholder="What should change on this page?" spellcheck="true"></textarea>
      <div class="notes-line">
        <span class="notes-status" role="status"></span>
        <button class="notes-delete">Delete</button>
      </div>
      <button class="notes-here" hidden>Back to this page</button>
    </div>
    <div class="notes-all" hidden>
      <div class="notes-line">
        <label><input type="checkbox" class="notes-select"> Select all</label>
        <button class="notes-export">Export Markdown</button>
      </div>
      <div class="notes-list"></div>
    </div>
    <div class="notes-github" hidden>
      <div class="notes-line">
        <span>Recent public reviews</span>
        <button class="notes-reload">Refresh</button>
      </div>
      <div class="notes-results" aria-live="polite"></div>
      <a class="notes-search" target="_blank" rel="noopener noreferrer">View all on GitHub ↗</a>
    </div>
    <div class="notes-send">
      <button class="notes-submit">Send to GitHub ↗</button>
      <p class="notes-hint">Confirm with <b>Create issue</b> on GitHub to make the note public. Your local copy stays here.</p>
      <div class="notes-long" hidden>
        <p>Too long to prefill. Copy the text, open GitHub and paste it into the issue body.</p>
        <textarea readonly rows="4" aria-label="Issue text"></textarea>
        <div class="notes-line"><button>Copy text</button><a target="_blank" rel="noopener noreferrer">Open GitHub ↗</a></div>
      </div>
      <p class="notes-message" role="status"></p>
    </div>
  </aside>`
document.body.append(widget)
window.localizeReview?.(widget)
const get = s => widget.querySelector(s)
const open = get('.notes-open'), panel = get('aside'), field = get('#note-text')
const nav = [...widget.querySelectorAll('[data-view]')]
const submit = get('.notes-submit'), all = get('.notes-select'), message = get('.notes-message')
const longNote = get('.notes-long')
let editing = here
let view = 'editor'
const chosen = () => (view==='editor' ? [editing] : [...selected]).map(path=>drafts.get(path)).filter(Boolean)

function indicators() {
  get('.notes-count').textContent = '('+drafts.size+')'
  open.classList.toggle('has-note',drafts.has(here))
  for (const link of document.querySelectorAll('.record, #tracks a[href^="recordings/"]')) {
    const hasNote = drafts.has(link.pathname)
    const dot = link.querySelector('.note-dot')
    if (!hasNote) dot?.remove()
    else if (!dot) {
      const mark = document.createElement('span')
      mark.className='note-dot'
      mark.setAttribute('role','img')
      mark.setAttribute('aria-label','Has a local review note')
      mark.title='Has a local review note'
      const title=link.querySelector('.name') || link
      title.append(mark)
    }
  }
}
function actions() {
  const count = chosen().length
  submit.disabled = !count
  submit.textContent = view==='all' ? 'Send selected ('+count+') to GitHub ↗' : 'Send to GitHub ↗'
  get('.notes-export').disabled = !drafts.size
  get('.notes-export').textContent = view==='all' && count ? 'Export selected' : 'Export Markdown'
  all.disabled = !drafts.size
  all.checked = count>0 && count===drafts.size
  all.indeterminate = count>0 && count<drafts.size
  message.textContent=''
  get('.notes-hint').hidden=false
  longNote.hidden=true
  submit.hidden=false
  get('.notes-delete').hidden = !drafts.has(editing)
  const status=get('.notes-status')
  status.textContent = unsaved.has(editing)
    ? 'Storage unavailable. Copy or export before leaving.'
    : drafts.has(editing) ? 'Saved in this browser' : 'Autosaves in this browser'
}
function element(tag, text) {
  const el=document.createElement(tag)
  el.textContent=text
  return el
}
function listDrafts() {
  const list = get('.notes-list')
  list.replaceChildren()
  if (!drafts.size) list.append(element('p','No drafts in this browser yet.'))
  for (const path of selected) if (!drafts.has(path)) selected.delete(path)
  for (const note of [...drafts.values()].sort((a,b)=>b.date.localeCompare(a.date))) {
    const row=element('div','')
    const box=document.createElement('input')
    box.type='checkbox'
    box.checked=selected.has(note.path)
    box.setAttribute('aria-label','Select '+note.title)
    box.onchange=()=>{
      if (box.checked) selected.add(note.path)
      else selected.delete(note.path)
      actions()
    }
    const link=element('a',note.title)
    link.href=pageURL(note)
    const edit=element('button','Edit')
    edit.onclick=()=>show('editor',note.path)
    const preview=element('p',note.text)
    row.append(box,link,edit,preview)
    list.append(row)
  }
}
function show(next, path=here) {
  view=next
  nav[0].textContent='This page'
  panel.hidden=false
  open.hidden=true
  open.setAttribute('aria-expanded','true')
  for (const button of nav) {
    button.setAttribute('aria-pressed',String(button.dataset.view===view))
    get('.notes-'+button.dataset.view).hidden=button.dataset.view!==view
  }
  get('.notes-send').hidden=view==='github'
  if (view==='editor') {
    editing=path
    nav[0].textContent=editing===here?'This page':'Edit draft'
    const item=drafts.get(path)
    get('.notes-editor label').textContent=item?.title || pageTitle
    get('.notes-here').hidden=editing===here
    field.value=item?.text || ''
    field.focus({preventScroll:true})
  } else if (view==='all') listDrafts()
  else loadReviews()
  actions()
  panel.scrollTop=0
}
function close() {
  panel.hidden=true
  open.hidden=false
  open.setAttribute('aria-expanded','false')
  open.focus({preventScroll:true})
}
open.onclick=()=>show('editor')
get('.notes-close').onclick=close
get('.notes-move').onclick=event=>{
  const left=widget.classList.toggle('dock-left')
  const button=event.currentTarget
  button.textContent=left?'→':'←'
  button.title=left?'Move notes to the right':'Move notes to the left'
  button.setAttribute('aria-label',button.title)
}
get('.notes-here').onclick=()=>show('editor')
for (const button of nav) button.onclick=()=>show(button.dataset.view)
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && !panel.hidden && !document.querySelector('dialog[open]')) close()
})
field.oninput=()=>{
  const old=drafts.get(editing)
  const data={path:editing,title:old?.title || get('.notes-editor label').textContent,
    anchor:old?.anchor || (editing===here ? location.hash : ''), text:field.value,date:new Date().toISOString()}
  save(editing,field.value.trim()?data:null)
  actions()
}
get('.notes-delete').onclick=()=>{
  if (!confirm('Delete this local draft? GitHub issues will be unaffected.')) return
  save(editing,null)
  show(editing===here?'editor':'all')
}
all.onchange=()=>{
  selected.clear()
  if (all.checked) for (const path of drafts.keys()) selected.add(path)
  listDrafts()
  actions()
}
get('.notes-export').onclick=()=>{
  const items=chosen()
  const text=markdown(items.length ? items : [...drafts.values()])
  const file=URL.createObjectURL(new Blob([text+'\n'],{type:'text/markdown;charset=utf-8'}))
  const link=document.createElement('a')
  link.download='history-notes-'+new Date().toISOString().slice(0,10)+'.md'
  link.href=file
  link.click()
  setTimeout(()=>URL.revokeObjectURL(file),30000)
}
submit.onclick=()=>{
  const items=chosen()
  if (!items.length) return
  const url=new URL(issues+'/new')
  const title=items.length===1 ? items[0].title : items.length+' pages · '+new Date().toISOString().slice(0,10)
  url.searchParams.set('title','[History review] '+title)
  const body=markdown(items)
  url.searchParams.set('body',body)
  // Keep long drafts (including percent-encoded Unicode) intact across sign-in redirects.
  if (url.href.length>5600) {
    url.searchParams.delete('body')
    longNote.querySelector('a').href=url.href
    longNote.querySelector('textarea').value=body
    longNote.querySelector('button').textContent='Copy text'
    submit.hidden=true
    longNote.hidden=false
    longNote.scrollIntoView({block:'nearest'})
    return
  }
  window.open(url.href,'_blank','noopener,noreferrer')
  get('.notes-hint').hidden=true
  message.textContent='Choose Create issue on GitHub to finish. Your draft stays here.'
}
longNote.querySelector('button').onclick=async e=>{
  const button=e.currentTarget, text=longNote.querySelector('textarea')
  try {
    await navigator.clipboard.writeText(text.value)
    button.textContent='Copied'
  } catch {
    text.select()
    message.textContent='Copy the selected text manually.'
  }
}

// Only fetch public reviews on request. No draft data is included in the query.
get('.notes-search').href=issues+'?q='+encodeURIComponent(query)
const reload=get('.notes-reload')
reload.onclick=loadReviews
async function loadReviews() {
  if (reload.disabled) return
  reload.disabled=true
  const results=get('.notes-results')
  results.textContent='Checking GitHub…'
  try {
    const url=new URL('https://api.github.com/search/issues')
    url.search=new URLSearchParams({q:query,sort:'created',per_page:'20'})
    const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)})
    if (!response.ok) throw Error('Search unavailable')
    const {items}=await response.json()
    results.replaceChildren()
    if (!items.length) results.textContent='No public reviews found. New issues may take a moment to appear.'
    for (const item of items) {
      if (!Number.isSafeInteger(item.number)) continue
      const link=element('a','#'+item.number+' · '+item.state+' · '+item.title.replace(/^\[History review\]\s*/i,''))
      link.href=issues+'/'+item.number
      link.target='_blank'
      link.rel='noopener noreferrer'
      results.append(link)
    }
  } catch {
    results.textContent='Couldn’t load recent issues. Use the GitHub link below.'
  } finally {reload.disabled=false}
}
function sync() {
  load()
  indicators()
  if (!panel.hidden && view!=='github') show(view, drafts.has(editing)?editing:here)
}
window.addEventListener('storage',event=>{
  if (event.key===null) return sync()
  if (!event.key.startsWith(prefix)) return
  read(event.key)
  indicators()
  if (panel.hidden) return
  if (view==='all') {listDrafts();actions()}
  if (view==='editor' && event.key===prefix+editing) show('editor',drafts.has(editing)?editing:here)
})
window.addEventListener('pageshow',event=>{if (event.persisted) sync()})
sync()
