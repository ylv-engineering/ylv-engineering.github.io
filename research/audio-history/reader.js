const dialog = document.getElementById('zoom')
for (const link of document.querySelectorAll('[data-zoom]')) {
  link.addEventListener('click', event => {
    if (!dialog?.showModal || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const img = dialog.querySelector('img')
    img.src = link.href
    img.alt = link.querySelector('img').alt
    dialog.querySelector('p').textContent = img.alt
    dialog.querySelector('a')?.remove()
    const original = document.createElement('a')
    original.href = link.href
    original.textContent = 'Open full resolution ↗'
    original.target = '_blank'
    original.rel = 'noopener'
    dialog.querySelector('p').after(original)
    dialog.showModal()
  })
}
if (dialog) dialog.querySelector('button').onclick = () => dialog.close()

for (const player of document.querySelectorAll('.take audio')) {
  const wave = player.parentElement.querySelector('.wave')
  const update = () => {
    if (Number.isFinite(player.duration) && player.duration > 0) {
      wave.style.setProperty('--position', (100 * player.currentTime / player.duration) + '%')
    }
  }
  player.addEventListener('timeupdate', update)
  player.addEventListener('loadedmetadata', update)
  wave.addEventListener('click', e => {
    const box = wave.getBoundingClientRect()
    const fraction = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
    const seek = () => { player.currentTime = fraction * player.duration }
    if (player.readyState) seek()
    else {
      player.addEventListener('loadedmetadata', seek, {once: true})
      player.load()
    }
  })
}

for (const button of document.querySelectorAll('[data-seek]')) {
  const player=button.closest('.sound-block').querySelector('audio')
  button.onclick=()=>{
    player.currentTime=Number(button.dataset.seek)
    player.play().catch(()=>player.focus())
  }
}

// A permalink to a reading level should land on its contents even on
// repeat visits or when the user collapsed it without changing the hash.
function revealLevel(){
 const node=document.getElementById(location.hash.slice(1))
 if(node?.matches('.levels details')){
   node.open=true
   requestAnimationFrame(()=>node.scrollIntoView({block:'start'}))
 }
}
window.addEventListener('hashchange',revealLevel)
for(const a of document.querySelectorAll('a[href="#engineering"],a[href="#reconstruction"]')){
 a.addEventListener('click',()=>{document.getElementById(a.hash.slice(1)).open=true})
}
revealLevel()

// Load after the catalogue and reader controls have initialized.
import('./notes.js')
