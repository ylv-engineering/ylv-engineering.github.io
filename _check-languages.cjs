// Run after rebuilding the archive or editing either language.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
process.chdir(__dirname)
const archive = 'research/audio-history/'
const pages = [
  'index.html', 'about/index.html', 'products/index.html', 'services/index.html',
  'research/index.html', archive+'index.html',
  ...['stories','recordings'].flatMap(dir => fs.readdirSync(archive+dir)
    .filter(name => name.endsWith('.html')).map(name => archive+dir+'/'+name))
]

function check(file, language, other) {
  const html = fs.readFileSync(file,'utf8')
  assert(html.includes('<html lang="'+language+'">'),file)
  const switches = [...html.matchAll(/<a class="lang-switch"[^>]*href="([^"]+)"/g)]
  assert.equal(switches.length,1,file)
  const resolve = url => path.join(path.dirname(file), url.endsWith('/') ? url+'index.html' : url)
  assert.equal(resolve(switches[0][1]), other, file)
  const links = []
  for (const [,url] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    if (/^(?:https?:|mailto:|data:|#)/.test(url) || url===switches[0][1]) continue
    const [relative,fragment] = url.split('#')
    const target = resolve(relative)
    assert(fs.existsSync(target),file+' → '+url)
    if (target.endsWith('.html')) assert.equal(target.startsWith('zh/'),language==='zh-CN',file+' → '+url)
    links.push([target.replace(/^zh\//,''),fragment])
  }
  return links.filter(([name]) => !['controls.js','catalogue-zh.js'].includes(path.basename(name)))
}
for(const file of pages) {
  const zh = 'zh/'+file
  assert.deepEqual(check(zh,'zh-CN',file),check(file,'en',zh),file)
}
const source = require('./'+archive+'catalogue.js')
const DATA = structuredClone(source)
vm.runInNewContext(fs.readFileSync('zh/'+archive+'catalogue-zh.js','utf8'),{DATA})
for (const [i,story] of DATA.stories.entries()) {
  assert.equal(story.slug,source.stories[i].slug)
  assert.equal(story.body.length,source.stories[i].body.length,story.slug)
  assert(/[\u3400-\u9fff]/.test(DATA.records[i][5]),story.slug)
}
for (const track of DATA.tracks) assert(/[\u3400-\u9fff]/.test(track[4]),track[0])
console.log(pages.length+' bilingual page pairs checked')
