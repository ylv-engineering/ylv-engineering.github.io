// Run from this directory with Playwright and Chrome installed. Pass slugs to
// refresh a subset. The catalogue camera never draws DOM controls or labels.
const {chromium}=require('playwright')
const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const root=path.resolve(__dirname,'../..')
const {stories}=require('./catalogue.js')
const scenes=require('./_scenes.cjs')
const types={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml'}
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',types[file.split('.').pop()]||'application/octet-stream')
 if(file===path.join(__dirname,'viewer.js')){
   const hook='host.capturePlate='+capturePlate.toString()+';'
   return res.end(fs.readFileSync(file,'utf8').replace('host.render3D=render',hook+'host.render3D=render'))
 }
 fs.createReadStream(file).pipe(res)
})
// Render once to measure the silhouette and once with an orthographic camera
// fitted to that silhouette. Exclude the translucent floor from the bounds.
function capturePlate({yaw,pitch,part}){
 const w=581,h=421,gl=renderer.getContext()
 renderer.setPixelRatio(1)
 renderer.setSize(w,h,false)
 const aim=V(0,1.6,0)
 if(part){
   mechanism.visible=false
   assembly.root.visible=true
   assembly.isolate(part)
 }
 camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 camera.position.multiplyScalar(26).add(aim)
 camera.lookAt(aim)
 function take(x,y,size){
   camera.left=x-size*w/h;camera.right=x+size*w/h;camera.top=y+size;camera.bottom=y-size
   camera.updateProjectionMatrix()
   renderer.render(scene,camera)
 }
 take(0,0,9)
 const pixels=new Uint8Array(4*w*h)
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 let l=w,r=0,b=h,t=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>98){
  l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)
 }
 if(l>=r||b>=t||!l||!b||r>=w-1||t>=h-1)throw Error('Invalid framing')
 scene.background=new T.Color(0xeeeae3)
 take((l+r-w)*9/h,(t+b-h)*9/h,9*Math.max((r-l)/w/.92,(t-b)/h/.86))
 return renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1]
}
const featured={
 85:'right',88:'left',93:'right',98:'right',102:'left',104:'right',105:'left',106:'right',108:'left',
 110:'right',113:'left',114:'left',121:'right',122:'right',130:'right',140:'left',145:'left',
 150:'left',151:'left',154:'right',158:'right'
}
async function render(){
 const browser=await chromium.launch({channel:'chrome',chromiumSandbox:true,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1080,height:840}})
  page.on('pageerror',e=>{throw e})
  const args=process.argv.slice(2)
  for(const [i,{slug}] of stories.entries()){
   const n=i+1,part=featured[n],kind=scenes[slug]?.kind
   if(args.length&&!args.includes(slug)&&!(args.includes('--new')&&n>80||args.includes('--new')&&scenes[slug])&&!(args.includes('--core')&&!part&&(n>80||scenes[slug]))&&!(args.includes('--parts')&&part))continue
   await page.goto('http://127.0.0.1:'+server.address().port+'/research/audio-history/stories/'+slug+'.html')
   const turn=(n*.618034)%1
   const yaw=part?.29+turn*.49:kind==='cyl'?.19+.79*turn:kind==='reel'?(turn-.5)*1.3:(turn-.48)*1.42
   const pitch=kind==='disc'||kind==='press'?.51+.5*turn:kind==='reel'?.18+.36*turn:.22+.43*((n*.414)%1)
   const instant=({4:.83,29:.59,51:.49,63:.52,65:.96,94:.49,141:.65,155:.58,127:.49})[n]??.21+((n*.732)%1)*.58
   const data=await page.evaluate(options=>{
    const host=document.getElementById('mechanism'),bar=host.querySelector('.demo-bar input')
    if(!host.render3D)throw Error('No model at '+location.pathname)
    const button=host.querySelector('[data-mode=detail]')
    if(button)button.click()
    bar.value=Math.round(+bar.max*options.instant)
    bar.dispatchEvent(new Event('input'))
    return host.capturePlate(options)
   },{yaw,pitch,instant,part})
   fs.writeFileSync(path.join(__dirname,'media/model-'+slug+'.jpg'),Buffer.from(data,'base64'))
   console.log(n,slug)
  }
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>render().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
