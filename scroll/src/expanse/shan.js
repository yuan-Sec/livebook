window.Shan=(()=>{
'use strict'
const {min,max,hypot,abs,cos,sin,exp,log,PI,round}=Math
const {scroll,eras,spots,lookup,at,pose,forWork}=ShanPlaces
const limit=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k)
const copy=s=>({...s}),between=(a,b,t)=>a+(b-a)*t
const loop=a=>Math.atan2(sin(a),cos(a))
const node=(tag,cls,html='')=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=html;return el}
let world=null,elapsed=0,soundOn=false,manualSound=false,spare=null
const quality=ShanQuality()
// An explicit viewing preference for this visit. A saved scene cannot turn it on.
let guided=false,openingError
function unavailable(container,message){
 const note=node('div','shan-alt','<p>'+message+'</p><a href="#river">浏览二维江卷选段</a><button data-do="books">课本</button><button class="retry">重新载入</button>')
 note.setAttribute('role','alert')
 note.querySelector('.retry').onclick=()=>location.reload()
 container.replaceChildren(note)
}
function surface(){
 const can=node('canvas','mountains')
 can.setAttribute('aria-label','横拖展卷，上下游历，滚轮推近或拉远。走近后拖动环顾，按方向键行走。')
 return can
}
function openingView(w,h,crop){
 return crop?pose([-176,15,min(1960,ShanCourse.width(w,h))]):ShanCourse.whole(w,h)
}
function placePose(s,cue,p){
  const to=pose(s.glances?.[cue?.key]||s.view)
  if(s.id.startsWith('west')&&s.id!=='westLotus'){
    to.wet=cue?.id==='westWeather'?Number(cue.key.startsWith('山色')):p?.at.wet||0
  }
  if(window.ShanChannel?.sites.includes(s.id))ShanChannel.setLevel(to,cue?.key)
  if(cue?.id==='moon')to.setting=({'江水流春':.57,'斜月沉沉':.88,'不知乘月':1})[cue.key]||0
  if(s.id==='market')to.overArch=1
  if(s.id==='stars'){to.cosmos=cue?.key==='日月之行'?.39:1;to.swell=.43}
  if(s.id==='foam')to.swell=1
  if(s.object==='nut')ShanHold.compose(to,cue,p?.goal?.piece)
  if(s.object==='clay')window.ShanClay?.compose(to,cue,p?.goal?.piece)
  if(s.desk){to.desk=1;to.deskName=s.id}
  if(s.hand)Object.assign(to,{hand:s.hand,instrument:s.id,contact:1,detail:0})
  return to
}
function focusPanel(p,data){
 p.entire=data.entire||data.focus==='all'
 if(data.focus==='unroll'){
   p.at=ShanUnroll.view(-1455,innerWidth/innerHeight);p.goal=copy(p.at)
 }else if(p.entire||ShanCourse.eraId(data.focus)>=0){
   p.at=p.entire?ShanCourse.whole(innerWidth,innerHeight):ShanCourse.era(ShanCourse.eraId(data.focus))
   p.goal=copy(p.at)
 }else if(data.focus){
   const a=lookup[data.focus]||forWork(data.focus)
   if(a){
     if(data.focus!==a.id&&!a.object)p.choice=ShanRead.cues[data.focus]?.find(v=>v.place===a.id)||null
     p.at=placePose(a,p.choice);p.goal=copy(p.at);p.chosen=a.id
   }
 }
}
// Resolve the same cameras as mount(), including both sides of a shared
// fold. A link to a street needs different geometry than the whole scroll.
function openingCamera(data){
 if(data.focus==='first')return openingView(innerWidth,innerHeight,innerWidth/innerHeight<1.1)
 const p={at:copy(data.at||ShanCourse.frame(innerWidth,innerHeight)),choice:data.choice}
 focusPanel(p,data)
 return p.at
}
// In Chromium a cold output device can block pointerdown for >100 ms.
// Reserve only the empty context, disconnected and suspended. Other
// engines (especially iOS audio sessions) still start on a user gesture.
function reserveSound(){
 if(!window.AudioContext?.prototype.setSinkId||document.hidden||window.Listening?.isPlaying())return
 try{
   const context=new AudioContext()
   spare=context
   if(context.state!=='suspended')context.suspend().catch(()=>{
     if(spare===context)releaseSound()
   })
 }catch{/* An embedded reader can deny audio until a real gesture. */}
}
function releaseSound(){
 spare?.close().catch(()=>{})
 spare=null
}
async function prepare(step,initial={focus:'first'}){
 if(world||openingError||!ShanWorld.steps)return
 const can=surface()
 // Yield to input and animation between batches without paying a full
 // display frame per mesh. MessageChannel avoids nested timer throttling.
 const channel=new MessageChannel()
 const pause=()=>new Promise(resolve=>{
   channel.port1.onmessage=resolve
   channel.port2.postMessage(null)
 })
 try{
   step('正在绘制山河')
   await pause()
   const cameras=(initial.views||[initial]).map(openingCamera)
   const steps=ShanWorld.steps(can,cameras)
   let end=performance.now()+10
   for(;;){
     const next=steps.next()
     if(next.done){
       if(next.value.vision.renderer.getContext().isContextLost())throw Error('三维画面已中断')
       world=ShanWorld(can,next.value)
       break
     }
     if(next.value)step(next.value)
     if(performance.now()>=end){
       await pause()
       end=performance.now()+10
     }
   }
   await pause()
   // Creating the audio context can block the main thread for a second or
   // more on some systems. Let the scroll appear first, then warm it up.
   setTimeout(reserveSound,1600)
   await pause()
 }catch(error){openingError=error}
 finally{channel.port1.close();channel.port2.close()}
}
function mount(host,initial={}){
 const container=node('section','shan')
 container.setAttribute('aria-label','山河人间 · 可走入的历史长卷')
 host.append(container)
 if(!world){
   try{
     if(openingError)throw openingError
     world=ShanWorld(surface())
   }catch(error){
     console.error(error)
     unavailable(container,'实时山河未能展开')
     return {}
   }
 }
 const {canvas,vision}=world,boarding=ShanBoarding(world)
 const foot=ShanFoot(world)
 const origin=ShanCourse.frame(innerWidth,innerHeight)
 container.append(canvas)
 const observer=new AbortController(),{signal}=observer
 const listen=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal})
 const viewMarks={
   wide:'<path d="M5 5Q18 6.4 31 5M5 21Q16 19.8 31 21"/><path d="M2.4 3.4Q3.8 2.8 5.1 3.4L5 22.5Q3.7 23 2.3 22.5ZM30.9 3.5Q32.1 2.8 33.6 3.4L33.7 22.6Q32.5 23.1 31 22.5Z"/><path stroke-width="1.6" d="M8.3 16.7Q11.4 14.4 14.1 10.5L19.3 16M17.2 13.85L20.1 11.75Q23.3 15 27.6 16.5"/><circle cx="24.6" cy="10.2" r="1.55" fill="currentColor" stroke="none"/>',
   fold:'<path d="M2.9 4.1Q9 3.55 15.5 4L15.35 21.8Q9 21.25 2.75 22ZM20.4 4Q27.2 3.6 33.1 4L33.25 22Q27.5 21.5 20.3 21.84Z"/><path d="M3.2 17.7L9.3 10.45L14.9 16.2M20.9 17.6Q24.45 16.35 27.75 12.7L32.9 17.2" stroke-width="1.6"/><circle cx="24.95" cy="9.25" r="1.55" fill="currentColor" stroke="none"/>',
   merge:'<path d="M9.4 4Q18 3.5 26.6 4L26.7 21.9Q18 21.25 9.25 22ZM10 18L15.45 11.15L20.5 16.8L22.8 14.65L26.2 18.15"/><path d="M2 9L5.9 13L2 17M34 9L30.1 13L34 17"/><circle cx="21.8" cy="9.15" r="1.55" fill="currentColor" stroke="none"/>',
   return:'<path stroke-width="1.74" d="M10.3 4Q7.3 7.5 3.1 10.65L10.5 16.1M4 10.6Q28 4.4 31.1 20.6Q23.6 17.85 17.1 20.6"/>'
 }
 function setViewLabel(el,mark,text,title){
   el.innerHTML='<svg aria-hidden="true" viewBox="0 0 36 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+viewMarks[mark]+'</svg>'+text
   el.title=title
 }
 const findHint='找诗文、人物、名画、乐曲'
 const top=node('div','shan-top shan-ink',
   '<button data-do="find" aria-label="寻访" aria-description="'+findHint+'" aria-keyshortcuts="/"><span>寻访</span><small aria-hidden="true">'+findHint+'</small></button>'+
   '<button data-shan="sound"></button>'+
   '<button data-shan="tools" title="展开书案" aria-label="展开书案" aria-expanded="false">'+icon('book')+'</button>'+
   '<div class="shan-views" role="group" aria-label="看画方式"><button data-shan="wide"></button><button data-shan="fold"></button></div>')
 const button=k=>top.querySelector('[data-shan="'+k+'"]')
 const wideButton=button('wide'),foldButton=button('fold')
 const tools=node('div','shan-tools shan-ink',
  [['books','课本'],['network','文脉'],['desk','书案'],['about','题记与作者'],['zen','净观'],['full','全屏']].map(([a,b])=>'<button data-do="'+a+'">'+b+'</button>').join('')+'<button data-shan="link">复制此处</button><button data-shan="home">卷首</button>')
 const level=node('label','shan-quality','<span></span><select aria-label="长卷画质"><option value="auto">自动</option><option value="full">原画</option><option value="balanced">均衡</option><option value="light">轻量</option></select>')
 const select=level.querySelector('select')
 const tour=node('button','shan-tour')
 tour.dataset.shan='tour'
 function showTour(){
   tour.setAttribute('aria-pressed',String(guided))
   tour.title=guided?'恢复自由拖动画卷':'悬停或按住看景，横拖循景游览'
   tour.textContent='循景 · '+(guided?'开':'关')
 }
 showTour()
 tools.append(tour,level)
 function qualityLabel(){
   const auto=quality.mode==='auto'
   const text=auto?(quality.tier?'自动 · '+quality.name:'画质 · 自动'):'画质 · '+quality.name
   level.firstChild.textContent=text
   select.value=quality.mode
   select.setAttribute('aria-label','长卷画质，'+(auto?'自动，':'')+'当前为'+quality.name)
   container.dataset.quality=String(quality.tier)
 }
 quality.reset()
 qualityLabel()
 listen(select,'change',()=>{
   quality.choose(select.value)
   qualityLabel();buffer();touch()
   toggleTools(false)
   button('tools').focus({preventScroll:true})
   toast(quality.mode==='auto'?'已启用自动画质':'已切换到'+quality.name+'画质')
 })
 const legend=node('div','shan-inscription shan-ink','<h1>山河人间</h1><small>让课本活起来</small>')
 // 卷尾头像。鼠标可从头像移入小笺，触屏和键盘用同一个按钮展开。
 const {desk,authorCode,project,scan}=authorInfo()
 const avatar='assets/gzh-avatar.jpg'
 const profile=node('aside','shan-profile shan-ink',`
  <button type="button" class="shan-avatar" aria-label="德里克未来，其他学科、公众号和 GitHub" aria-expanded="false" aria-controls="shan-profile-links">
   <img width="38" height="38" src="${avatar}" alt="" decoding="async" fetchpriority="low"><span>德里克未来</span>
  </button>
  <nav id="shan-profile-links" aria-label="作品与作者" hidden>
   <div class="shan-profile-paper">
    <div id="shan-profile-code" hidden>
     <img width="130" height="130" src="${authorCode}" loading="lazy" alt="德里克的 AI 教学实验室公众号二维码">
     <small>德里克的 AI 教学实验室</small>
    </div>
    <a href="${desk}" target="_blank" rel="noopener noreferrer">其他学科${icon('external',14)}</a>
    <button type="button" aria-controls="shan-profile-code" aria-expanded="false">公众号${scan}</button>
    <a href="${project}" target="_blank" rel="noopener noreferrer" aria-label="GitHub，LiveBook 项目源码"><span lang="en">GitHub</span>${icon('external',14)}</a>
   </div>
  </nav>`)
 const face=profile.querySelector('.shan-avatar'),links=profile.querySelector('nav')
 const wechat=links.querySelector('button'),code=links.querySelector('#shan-profile-code')
 let profileTimer
 function showCode(open){
   code.hidden=!open
   wechat.setAttribute('aria-expanded',String(open))
 }
 function showProfile(open){
   clearTimeout(profileTimer)
   if(open)toggleTools(false)
   else showCode(false)
   links.hidden=!open
   face.setAttribute('aria-expanded',String(open))
 }
 listen(profile,'pointerenter',e=>{
   if(e.pointerType==='mouse'&&!e.buttons&&!host.inert)showProfile(true)
 })
 listen(profile,'pointerleave',e=>{
   if(e.pointerType==='mouse'&&!links.hidden)profileTimer=setTimeout(()=>showProfile(false),180)
 })
 signal.addEventListener('abort',()=>clearTimeout(profileTimer),{once:true})
 listen(face,'click',e=>showProfile(e.pointerType==='mouse'||links.hidden))
 listen(wechat,'click',()=>showCode(code.hidden))
 listen(profile,'focusout',e=>{if(e.relatedTarget&&!profile.contains(e.relatedTarget))showProfile(false)})
 listen(profile,'keydown',e=>{
   if(e.key==='Escape'){
     e.stopPropagation();showProfile(false);face.focus({preventScroll:true})
   }else if(e.key==='ArrowUp'&&e.target===face){
     e.preventDefault();showProfile(true);links.querySelector('a').focus()
   }
 })
 const help=node('div','shan-help shan-ink')
 const bellPair=node('div','shan-bell-pair shan-ink','<span class="bell-source"></span>')
 bellPair.hidden=true
 bellPair.setAttribute('role','group')
 bellPair.setAttribute('aria-label','同一口钟，分别敲击')
 const strikeKeys=['正鼓音','侧鼓音'].map((label,i)=>{
   const key=node('button','','<svg aria-hidden="true" viewBox="0 0 32 35" fill="none" stroke="currentColor" stroke-width="1.3">'+
     '<path d="M14 9V2h4v7M6 11Q16 7 26 11l3 20Q16 26 3 31ZM5 19h22"/>'+
     '<circle cx="'+(i?23:16)+'" cy="24" r="2.4" fill="currentColor"/></svg>'+label+' <span></span>')
   key.dataset.shan='drumFace:'+i
   bellPair.append(key)
   return key
 })
 const across=node('button','shan-brush-note')
 across.hidden=true;across.dataset.shan='glance'
 const crestNote=node('button','shan-crest shan-ink')
 crestNote.dataset.shan='glance';crestNote.hidden=true;container.append(crestNote)
 const seam=node('div','shan-seam')
 const ink=node('div','shan-art')
 tools.hidden=true
 container.append(legend,across,help,bellPair,seam,ink,top,tools,profile)
 const silk=ShanSilk.create(ink,container)
 const sounding=node('div','shan-sounding shan-ink')
 sounding.hidden=true;container.append(sounding)
 let ear=null,dirty=true,keys=new Set(),artwork=null
 let previous=performance.now(),raf,lastAction=previous,intro=!initial.views&&initial.focus==='first'
 let W=0,H=0,DPR=1,stacked=false,paneW=0,paneH=0,first=0,rendering=true,activeIndex=initial.activeIndex||0
 // Contacts belong to the view where they first touched the paper.
 // A pinch in one fold must not recruit another reader's hand.
 const hands=new Map(),onInk=new Map()
 // Coarse pointers get the first hint. On a mouse-first laptop, wait for actual touch.
 const walkpad=new URLSearchParams(location.search).get('walkpad')
 let pad=walkpad==='1'||walkpad!=='0'&&matchMedia('(pointer:coarse)').matches?foot.stepPad(container):null
 function onFoot(p){
   const a=p.goal
   return views.length===1&&!artwork&&!host.inert&&!document.hidden&&tools.hidden&&
     !gather.active&&!beside.active&&!p.entire&&!p.flight&&!p.reading&&!p.leaf&&!p.ride&&
     !p.el.classList.contains('in-museum')&&!a.desk&&!a.piece&&a.craft==null&&
     !p.at.hand&&!p.at.piece&&!p.at.desk&&!p.at.seat&&foot.can(a)
 }
 function handOf(id){
   for(const c of hands.values())if(c.pointers.has(id))return c
 }
 function endHand(c){
   if(!c)return
   pad?.stop(c)
   c.puppet?.release(false)
   if(c.sort)moveType(c,'cancel')
   ShanMast.release(c.rig)
   c.p.el.classList.remove('strolling')
   hands.delete(c.p)
   if(!hands.size)container.classList.remove('dragging')
 }
 function getEar(){
   if(ear)return ear
   try{
     if(spare?.state==='closed')spare=null
     spare??=new AudioContext()
     ear=ShanEar(ring,spare)
     spare=null
     return ear
   }catch{
     releaseSound()
     manualSound=true
     toast('暂时无法开启声音，可点右上角声音图标重试。')
   }
 }
 const playing=ShanPlaying.create(world,()=>getEar()?.strings())
 const maple=()=>world.zones.find(a=>a.name==='夜泊').model
 const ring=()=>maple()?.chime(elapsed)
 function toastCup(){
   world.zones.find(a=>a.name==='渭城').model?.toast(elapsed)
 }
 function echo(which){
   const stage=world.zones.find(z=>z.name==='赤壁')?.model
   if(!stage)return
   if(which==='flute'&&!soundOn)sound(true)
   stage[which](elapsed)
   if(soundOn)ear?.red(which)
 }
 function answer(cue){
   if(!cue)return null
   if(cue.key.startsWith('两岸猿声')||cue.key.startsWith('空谷传响'))return ()=>{if(soundOn)ear?.echoValley()}
   if(cue.id==='frontier'&&cue.key.startsWith('征蓬'))return ()=>world.geese?.call(elapsed)
   if(cue.id==='west'&&cue.place==='farewell')return toastCup
   if(cue.id==='lamp')return gust
   if(cue.id==='maple'&&cue.key.startsWith('姑苏'))return ()=>{if(soundOn)bell()}
   if(cue.id==='red'){
     if(cue.key.startsWith('扣舷'))return ()=>echo('knock')
     if(cue.key.startsWith('客有吹'))return ()=>echo('flute')
     if(cue.key.startsWith('苏子愀然'))ear?.red('end')
   }
   return null
 }
 function gust(){
   maple()?.ripple(elapsed)
   if(soundOn)ear?.rustle()
 }
 function bell(){
   if(!soundOn)sound(true)
   if(ear?.toll())ring()
 }
 function sound(on){
   if(on&&!getEar())on=false
   ear?.enable(on)
   soundOn=on
   const b=button('sound')
   b.title=on?'关闭环境声':'听山河 · 开启环境声'
   b.setAttribute('aria-label',b.title)
   b.innerHTML=icon(on?'sound':'muted',20)
 }
 function wake(){if(!soundOn&&!manualSound&&!window.Listening?.isPlaying())sound(true)}
 function touch(){lastAction=performance.now();dirty=true}
 // A gesture updates the current address once it rests. Each tap which
 // deliberately visits another subject keeps its own browser Back stop.
 let writeAt=0
 function changed(){writeAt=performance.now()+420}
 listen(container,'scroll',e=>{
   if(e.target.closest?.('.shan-scroll'))changed()
 },{capture:true,passive:true})
 listen(container,'pointerup',changed,{capture:true})
 listen(container,'keyup',changed)

 function toggleTools(show){tools.hidden=!show;button('tools').setAttribute('aria-expanded',String(show))}
 const gather=ShanGather(container,world,signal,arrival)
 const beside=ShanBeside(container,world,signal,placePose)
 function arrival({site,kind,key,part},p){
   const cue=kind==='verse'?ShanRead.cues[key]?.find(c=>c.key===part&&c.place===site.id):null
   return {cue,eye:placePose(site,cue,p)}
 }
 const held=a=>a?.piece?.kind==='clay'?ShanClay:ShanHold
 function panel(data={}){
   const el=node('div','shan-pane shan-ink')
   const pins=node('div','shan-pins'),current=node('div','shan-position')
   const poem=node('button','shan-verse'),works=node('div','shan-works')
   const bar='M1.9 12.3Q8 11.8 18.7 10.85Q21 10.7 22.6 12.3Q21 12.77 18.4 12.6Q9.5 12.74 4.4 13.8Q3.1 14 1.9 12.3Z'
   const stem='M10.36 2.25Q12 2.3 13.5 3.7Q12.89 6 12.83 9.7L12.42 18.7Q12.4 20.6 11.7 22.2Q11 20.8 11 18.4L10.95 5.3Q10.94 3.7 10.36 2.25Z'
   const zoomKey=(cmd,label,path)=>'<button data-shan="'+cmd+'" title="'+label+'" aria-label="'+label+'"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="'+path+'"/></svg></button>'
   const levels=node('div','shan-steps',zoomKey('out','拉远',bar)+zoomKey('in','推近',bar+stem))
   const date=node('div','shan-dates',eras.map((a,i)=>'<button data-shan="era:'+i+'">'+a[1]+'</button>').join(''))
   const margin=node('nav','shan-resonance')
   margin.hidden=true;margin.setAttribute('aria-label','在别的年代重逢')
   const paper=node('div','shan-scroll')
   el.append(pins,current,poem,works,levels,date,margin,paper);container.insertBefore(el,ink)
   const labels=spots.map(s=>{
     const b=node('button','shan-pin','<span>'+s.name+'</span><i></i>')
     b.dataset.shan='spot:'+s.id
     b.setAttribute('aria-label','前往'+s.name);b.hidden=true;pins.append(b);return b
   })
   const paintings=ShanPlaces.worksInView.map(f=>{
     const caption=f.caption||DB[f.id].name
     const b=node('button','shan-pin shan-folio','<span>'+caption+'</span><i></i>')
     b.dataset.shan='unfold:'+f.id
     b.setAttribute('aria-label','入画 · '+DB[f.id].name);b.hidden=true;pins.append(b);return b
   })
   const p={paintings,inscriptions:[...labels,...paintings],at:copy(data.at||origin),goal:copy(data.at||origin),history:data.history||[],chosen:data.chosen||'',el,pins,labels,current,poem,works,levels,date,margin,paper,flight:null,stamp:'',mark:'',wait:0}
   p.edges=Array.from({length:2},()=>{
     const b=node('button','shan-bearing');b.hidden=true;pins.append(b);return b
   })
   paper.hidden=poem.hidden=true
   p.bookmarks={...data.bookmarks}
   p.choice=data.choice||null
   p.readingAnchor=data.anchor||''
   p.hush=data.hush||0
   p.period=data.period??4;p.bank=data.bank??1;p.traceEra=!!data.traceEra
   p.weft=data.weft??null;p.inEcho=!!data.inEcho
   focusPanel(p,data)
   p.museumEntry=data.museumEntry
   // On approach the boat can already be in view, but the observer
   // still has an independent position. Only attach once on board.
   p.ride=data.at&&!data.ride?null:ShanMotion.begin(p.chosen,data.ride)
   if(p.ride)for(const v of [p.at,p.goal])ShanMotion.attach(p.ride,v,elapsed)
   boarding.restore(p,elapsed)
   return p
 }
 const opening=initial.views||[initial]
 let views=opening.map(panel)
 const active=()=>views[activeIndex]||views[0]
 let folded=initial.folded||null
 function keepPane(p){
   return {at:copy(p.at),period:p.period,bank:p.bank,traceEra:!!p.traceEra,weft:p.weft,inEcho:!!p.inEcho,entire:!!p.entire,chosen:p.chosen,ride:p.ride&&copy(p.ride),history:p.history.slice(-20),
     leaf:p.leaf?.id,reading:p.reading||'',position:p.body?.scrollTop||0,bookmarks:{...p.bookmarks},
     mark:p.body&&ShanRead.bookmark(p.body),choice:p.choice,hush:p.hush}
 }
 function snapshot(destination=false){
   const panes=views.map(p=>{
     const state=keepPane(p)
     if(destination){
       state.at=copy(p.goal)
     }
     return state
   })
   return {fromSource:initial.fromSource,views:panes,folded,activeIndex,art:silk.snapshot(),silent:!soundOn}
 }
 // Changing only the drawing buffer keeps hands, camera, text, music
 // and the original artwork independent of the number of shaded pixels.
 function buffer(){
   DPR=min(devicePixelRatio||1,1.7,Math.sqrt(2350000/max(1,W*H)))*quality.scale
   const cols=stacked?1:views.length,rows=stacked?2:1
   const w=max(1,round(paneW*DPR))*cols,h=max(1,round(paneH*DPR))*rows
   vision.resize(w,h,quality.tier)
   views.forEach((p,i)=>{
     p.width=w/cols;p.height=h/rows
     p.left=stacked?0:p.width*i;p.top=stacked?i*p.height:0
     p.bottom=h-p.top-p.height
   })
   return {w,h}
 }
 function resize(){
   // A split, merge or device rotation changes the local axes.
   for(const c of hands.values())endHand(c)
   onInk.clear()
   const marks=views.map(p=>p.body&&p.placeInText)
   W=container.clientWidth;H=container.clientHeight
   // Use equally sized halves. An odd buffer would resize the shared GPU
   // targets on every pass, especially on high-DPI portrait displays.
   stacked=views.length===2&&W/H<.98
   const cols=stacked?1:views.length,rows=stacked?2:1
   paneW=W/cols;paneH=H/rows
   const {w,h}=buffer()
   container.classList.toggle('stacked',stacked)
   Object.assign(origin,ShanCourse.frame(W,H))
   silk.resize(W,H)
   views.forEach((p,i)=>{
    if(p.entire||intro){
      // A narrow sheet opens on a reachable part of the same landscape.
      // Its own far stop, the shareable all address, keeps all nine marks.
      const crop=intro&&paneW/paneH<1.1
      p.entire=!crop
      p.goal=openingView(paneW,paneH,crop)
      if(!p.flight)p.at=copy(p.goal)
    }else if(p.goal.ribbon&&!p.flight){
      p.at.span=p.goal.span=ShanUnroll.width(p.goal.x,w/h)/(w/h)
    }
    Object.assign(p.el.style,{
      width:(100/cols)+'%',height:(100/rows)+'%',left:(p.left/w*100)+'%',top:(p.top/h*100)+'%'
    })
   })
   seam.hidden=views.length===1
   if(views.length===1)setViewLabel(foldButton,'fold','并看','折卷并看两处景色（F）')
   else setViewLabel(foldButton,'merge','合卷','合卷，保留刚才看的一侧（F）')
   container.classList.toggle('split',views.length>1)
   views.forEach((p,i)=>{if(marks[i]){
     ShanRead.restore(p.body,marks[i])
     p.placeInText=ShanRead.bookmark(p.body)
   }})
   touch()
 }
 const bounds=p=>{
   p.x=limit(p.x,-1700,scroll.east);p.z=limit(p.z,-300,490)
   p.span=limit(p.span,p.hand?.89:1.18,Math.max(1350,Math.min(3700+scroll.extra+scroll.coast,scroll.width*paneH/paneW)))
   p.pitch=limit(p.pitch,-.86,1.05)
   return p
 }
 // Leave the little boat under the departing eye. Each fold can keep a
 // different river instant, even if both look back from the same bank.
 function moor(p){
   if(p.ride?.id==='skiff')p.moored={...p.ride,still:true}
 }
 function commit(p){
   p.after=null;p.listenFor=null;p.entire=false;p.restoreOnArrival=null;p.weft=null;p.inEcho=false
   if(p.flight){
     if(p.flight.inlay?.dominant){
       const m=p.flight.inlay
       p.at=copy(m.dominant)
       if((m.dominant===m.carrier)!==m.returning){
         p.chosen=m.source;p.choice=m.sourceCue
       }
     }
     if(p.flight.fromRidge&&p.ridgeAt)p.at=copy(p.ridgeAt)
     if(p.flight.fromLife&&p.glimpse?.eye)p.at=copy(p.glimpse.eye)
     p.flight=null;p.goal=copy(p.at);p.goal.lift=0
     if(p.ride||p.goal.onDeck&&p.goal.craft==null){moor(p);p.ride=null;p.chosen='';p.goal.onDeck=0}
   }
   intro=false;touch()
 }
 function save(p,includeText=false){
   const previous=p.history.at(-1),last=previous?.at
   const prior={at:copy(p.at),chosen:p.chosen,choice:p.choice,ride:p.ride&&copy(p.ride),entire:p.entire,period:p.period,bank:p.bank,traceEra:!!p.traceEra,weft:p.weft,inEcho:!!p.inEcho}
   if(includeText&&p.body){
     prior.reading=p.reading
     prior.mark=ShanRead.bookmark(p.body)
   }
   if(!last||prior.reading||previous.art||previous.reading||previous.chosen!==prior.chosen||!!last.highWater!==!!p.goal.highWater||
     hypot(p.at.x-last.x,p.at.z-last.z)>.5||abs(log(p.at.span/last.span))>.04||
     abs(loop(p.at.yaw-last.yaw))>.2||abs(p.at.pitch-last.pitch)>.04||previous.choice?.key!==p.choice?.key)p.history.push(prior)
   if(p.history.length>20)p.history.shift()
 }
 function fly(p,to,id='',remember=true,choice=null,ride=undefined){
   ShanThreads.close(p)
   p.peeling=null;p.lastZoom=0;p.pullback=null;p.ribbon=null
   moor(p)
   const oldTrain=p.ride?.id==='train'?p.ride:null
   const leaveText=!!(p.reading&&(to.hand||!id&&to.span>=120))
   if(remember)save(p,leaveText)
   if(leaveText)read(p,'')
   commit(p)
   if(p.at.hand&&p.at.hand!==to.hand)playing.stop(p)
   if(to.hand){
     p.fretMode='open'
     if(window.Listening?.isPlaying())Listening.close()
     if(p.reading)read(p,'')
   }
   const onStreet=p.at.span<9&&(p.stamp==='guLane'||p.stamp==='guBridge')
   const source=onStreet||p.stamp?.startsWith('zhao')?p.stamp:p.chosen,sourceCue=p.choice
   const path=ShanPlaces.passage(p.chosen,id)
   p.choice=choice
   p.listenFor=answer(choice)
   p.latch=null
   p.goal=bounds({...origin,...to,seat:to.seat||0});p.chosen=id
   p.ride=ride===null?null:ShanMotion.begin(id,ride)
   if(p.ride?.id==='skiff')p.moored=null
   if(p.ride)ShanMotion.attach(p.ride,p.goal,elapsed)
   const a=p.at,b=p.goal,d=hypot(a.x-b.x,a.z-b.z)
   // Lift over the ridgeline between distant settings. Only people and
   // objects within a shared scene can turn directly to face each other.
   const away=ShanTime.apart(source||p.stamp,id)
   const peak=min(1200,max(a.span,b.span,d*(d<100?1.25:.59),away?254:0))
   const len=abs(log(peak/a.span))+abs(log(peak/b.span))
   const same=!a.piece&&!b.piece&&d<.001&&abs(a.span-b.span)+abs(loop(a.yaw-b.yaw))+abs(a.pitch-b.pitch)<.001
   const duration=reduce||same?0:min(6100,1100+len*471+d*.39)
   if(!duration){p.at=copy(p.goal);p.flight=null}
   else{
     const f=p.flight={start:performance.now(),duration,from:copy(a),peak,sight:id||source}
     f.train=p.ride?.id==='train'?p.ride:oldTrain
     // Across a pair of moored boats turn at eye level. The altitude used
     // for flying over a city would take both people out of the picture.
     const localEra=!id&&b.span>=165&&b.span<=225
     if(p.incline>.75&&p.ridgeAt&&!p.panTo&&(id===p.gaze?.id||localEra&&at(b.x)===eras[p.period])){
       f.fromRidge=copy(p.ridgeAt);f.duration=localEra?1860:1390
     }else if(p.glimpse?.opacity>.41&&!p.glimpse.pan&&id&&id===p.glimpse.site?.id){
       f.fromLife=copy(p.glimpse.eye);f.duration=1320
     }
     if(!f.fromRidge&&!f.fromLife&&d>260&&max(a.span,b.span)>=560&&min(a.span,b.span)<165&&peak<=max(a.span,b.span)){
       f.openCountry=true
       f.duration=min(6100,duration+560)
     }
     if(views.length===1&&!artwork){
       const passage=ShanThrough.make(f.from,b,world)
       if(passage){
         f.inlay={...passage,source,sourceCue}
         f.duration=passage.returning?1790:2520
       }
     }
     // A wall has only one opening. Follow the line of the gate until
     // both jambs have passed, then turn towards the seat. Reversible.
     const yardSite=name=>['hutong','locust','morning','beiping'].includes(name)
     if(yardSite(source)&&yardSite(id)&&source!==id&&(source==='hutong'||id==='hutong'||source==='beiping'||id==='beiping')){
       const roof=source==='beiping'||id==='beiping'
       const enter=source===(roof?'beiping':'hutong')
       const start=enter?a:b,end=enter?b:a
       f.yard={roof,enter,start:copy(start),end:copy(end),left:world.frame(start),right:world.frame(end)}
       f.duration=roof?3000:3420;f.peak=max(a.span,b.span)
     }
     if((source==='ya'&&id==='yaLook')||(source==='yaLook'&&id==='ya')){
       f.boat={a:world.frame(a),b:world.frame(b),seated:true}
       f.peak=max(a.span,b.span);f.duration=2780
     }
     if((source==='zhao'&&id==='zhaoDeck')||(source==='zhaoDeck'&&id==='zhao')){
       // Ease over the balustrade. Water and road occupy the same XZ
       // coordinates, so a floor lookup alone produces a vertical step.
       f.overStone={left:world.frame(a),right:world.frame(b)}
       f.duration=3120
     }
     if((source==='zhaoArch'&&id==='zhao')||(source==='zhao'&&id==='zhaoArch')){
       f.underStone={left:world.frame(a),right:world.frame(b),inward:id==='zhaoArch'}
       f.peak=max(a.span,b.span);f.duration=3200
     }
     if((source==='zhaoArch'&&id==='zhaoDeck')||(source==='zhaoDeck'&&id==='zhaoArch')){
       // Pass round the near parapet, never through the deck. The same
       // three-dimensional arc works backwards on a return visit.
       f.crossing={left:world.frame(a),right:world.frame(b),descend:source==='zhaoDeck'}
       f.peak=max(a.span,b.span);f.duration=3410
     }
     const lane=source==='guLane'||source==='guBridge',arrive=id==='guLane'||id==='guBridge'
     if(!away&&((source==='gusu'&&arrive)||(lane&&id==='gusu')||(lane&&arrive&&source!==id))){
       const walk=lane&&arrive,inward=walk?id==='guBridge':arrive
       const start=inward?a:b,finish=inward?b:a
       f.su={walk,inward,start:copy(start),end:copy(finish),left:world.frame(start),right:world.frame(finish)}
       f.duration=walk?6250:3760
       f.peak=max(a.span,b.span)
     }
     if(a.piece&&b.piece&&held(a)===held(b))f.duration=965
     const onRiver=v=>v.span<23&&hypot(v.x+58,v.z-110)<24
     const onSkiff=v=>v.span<19&&hypot(v.x-585,v.z-107)<5
     if(window.ShanShadow?.sites.includes(source)&&ShanShadow.sites.includes(id)){
       ShanShadow.transit(world,f,a,b)
     }else if(window.ShanBorder?.sites.includes(source)&&ShanBorder.sites.includes(id)){
       ShanBorder.transit(world,f,a,b)
     }else if(window.ShanChannel?.sites.includes(source)&&ShanChannel.sites.includes(id)){
       ShanChannel.transit(world,f,a,b)
     }else if(!away&&path&&max(a.span,b.span)<14&&d<40){
       if(abs(a.x+820)<35&&abs(b.x+820)<35)f.shore=true
       f.boat={a:world.frame(a),b:world.frame(b),seated:true,path}
       f.peak=max(a.span,b.span)
       f.duration=min(3200,1280+d*48+abs(loop(b.yaw-a.yaw))*305)
       if(f.shore&&abs((a.cosmos||0)-(b.cosmos||0))>.27)f.duration=2520
     }else if(!away&&(onRiver(a)&&onRiver(b)||onSkiff(a)&&onSkiff(b))){
       f.boat={a:world.frame(a),b:world.frame(b),seated:max(a.span,b.span)<4}
       f.peak=max(a.span,b.span)
       f.duration=min(2850,880+abs(loop(b.yaw-a.yaw))*420+abs(log(a.span/b.span))*470)
     }
   }
   touch()
 }
 function bearing(p){
   return p.entire?'all':p.flight?p.chosen:p.stamp||p.chosen||at(p.at.x)[1]
 }
 function fold(pair){
   if(artwork)closeArt()
   if(pair&&views.length===2){
     const other=views[1-activeIndex]
     if(other.body)read(other,'')
     const to=lookup[pair.id]
     fly(other,placePose(to,pair.cue,other),to.id,true,pair.cue)
     return
   }
   let restore=null
   if(views.length===1){
     const q=active()
     if(!pair&&folded&&folded.here===bearing(q)){
       // Retain the reader's own pairing, side, gaze, and reading position.
       restore=panel(folded.other)
       views=folded.side?[restore,q]:[q,restore]
       activeIndex=folded.side
     }else{
       const to=pair?lookup[pair.id]:ShanCourse.facing(q)
       const other=panel({at:q.at,period:q.period})
       views.push(other);activeIndex=pair||q.ride?.id==='barge'?0:1
       if(pair)fly(other,placePose(to,pair.cue,other),to.id,true,pair.cue)
       else if(['westBoat','westCup'].includes(to.id)){
         const wet=q.at.wet>.5?0:1
         const cue={...ShanRead.cues.westWeather[wet],place:to.id}
         fly(other,{...q.at,wet},to.id,true,cue)
       }else if(to.id==='barge'&&q.chosen==='wake')fly(other,placePose(to),to.id,true,null,{m:-8})
       else fly(other,placePose(to),to.id)
     }
   }else{
     const keep=active(),other=views[1-activeIndex]
     folded={here:bearing(keep),side:activeIndex,other:keepPane(other)}
     window.ShanMusicEar?.stop(other.el);window.ShanMusicRoom?.close(other)
     other.el.remove()
     views=[keep];activeIndex=0
   }
   intro=false;resize()
   if(restore&&folded.other.reading)read(restore,folded.other.reading,folded.other.mark)
   if(restore&&folded.other.leaf)ShanThreads.unfold(restore,folded.other.leaf)
   if(views.length===2)folded=null
   if(pair){
     // A two-line poem may have fit entirely on the larger leaf. When
     // folding around a specific line, keep that particular line in view.
     const body=active().body,line=body?.querySelector('[aria-current]')
     if(line){
       const row=line.getBoundingClientRect(),box=body.getBoundingClientRect()
       body.scrollTop+=row.top-box.top+(row.height-box.height)*.5
       active().placeInText=ShanRead.bookmark(body)
     }
   }
   views.forEach(p=>ShanThreads.offer(p,views[1-views.indexOf(p)]))
 }
 function keepBeside({p,eye,id,cue,ride,button}){
   if(views.length!==1||p!==active()||p.entire||artwork)return
   const mark=p.body&&ShanRead.bookmark(p.body)
   // The original reader stays where they are. Do not advance the text
   // or consume a visit in its history on a sideways gesture.
   const other=panel({at:eye,chosen:id,choice:cue,period:eras.indexOf(at(eye.x)),ride})
   views.push(other);intro=false;folded=null
   activeIndex=0;resize()
   ShanThreads.offer(p,other)
   if(mark){
     ShanRead.restore(p.body,mark)
     ShanRead.expose(p.body,button)
     p.placeInText=ShanRead.bookmark(p.body)
   }
   touch()
 }
 function pairOf(targets){
   const a=active(),b=panel({at:a.at,period:a.period,entire:true,bank:a.bank})
   b.history=a.history.slice()
   views=[a,b];folded=null;intro=false;activeIndex=1
   for(const [i,p] of views.entries()){
     const {site,index,bank=1,echo}=targets[i]
     ShanCourse.point(p,index,bank,!!echo&&!!ShanResonance.find(p.weft,index))
     save(p)
     commit(p)
     const {cue,eye}=arrival(targets[i],p)
     p.choice=cue;p.at=eye;p.goal=copy(p.at);p.chosen=site.id
     p.stamp='';p.glimpse=p.ridgeAt=p.panTo=p.gaze=null;p.incline=0
     p.ride=ShanMotion.begin(site.id)
   }
   resize()
 }
 function distant(p){
   return ShanCourse.width(paneW,paneH)
 }
 function clearStage(p){
   p.traceEra=p.inEcho=false;p.weft=p.glimpse=p.ridgeAt=p.panTo=p.gaze=p.sliding=null
   p.incline=0
 }
 function homeView(p,remember=true){
   if(!p.entire)fly(p,ShanCourse.whole(paneW,paneH),'',remember)
   p.entire=true;p.period=4;p.bank=1;p.traceEra=false;p.weft=null;p.inEcho=false
 }
 function wide(p){
   if(p.entire){
     if(p.history.length)return retreat(p)
     return homeView(p,false)
   }
   const when=ShanTime.period(p.stamp||p.chosen)
   p.period=when>=0?when:eras.indexOf(at(p.at.x));p.bank=1;p.traceEra=false
   // A visit can return to the very same fold, including its depth into
   // the mountains. Never exchange an off-axis place for an era homepage.
   const bank=ShanCourse.windows[p.period].findIndex(([id])=>id===p.chosen)
   if(guided&&bank>=0){p.bank=bank;p.traceEra=true}
   const trace=guided&&views.length===1&&ShanResonance.recall(p)
   fly(p,ShanCourse.whole(paneW,paneH))
   p.entire=true
   if(!guided)clearStage(p)
   if(trace){
     p.weft=trace.id
     if(ShanResonance.find(trace.id,trace.index))ShanCourse.point(p,trace.index,p.bank,true)
   }
 }
 function encounter(p,i){
   const mark=ShanResonance.find(p.weft,i)
   if(!mark)return
   const {site,kind,key,part}=mark
   ShanCourse.point(p,i,p.bank,true)
   if(kind==='audio'){
     Listening.listen(DB[key]);touch();return
   }
   if(kind==='place')return go(p,key||site.id)
   if(kind==='verse'){
     const cue=ShanRead.cues[key].find(c=>c.key===part&&c.place===site.id)
     return fly(p,placePose(site,cue,p),site.id,true,cue)
   }
   go(p,site.id)
   if(kind==='read')read(p,key)
   if(kind==='art'){
     const chosen=homeArt[key].points.findIndex(o=>o[0]===part)
     const [,x,y,zoom]=homeArt[key].points[chosen]
     p.after={pin:site.pin,id:key,state:{id:key,chosen,x,y,zoom,reveal:1}}
   }
 }
 function enterView(p){
   const m=p.incline>.5?null:p.glimpse
   if(!m&&p.incline<=.5)return
   if(m?m.echo:p.inEcho)return encounter(p,m?.index??p.period)
   if(m)ShanCourse.point(p,m.index,m.bank)
   go(p,(m?.site||ShanCourse.portrait(p)).id)
 }
 function visitEra(p,i,to=ShanCourse.era(i)){
   // When returning to the overview its place agrees with the era
   // one has just visited. The upper scene continues if already there.
   const selected=p.period===i
   fly(p,to)
   const record=p.history.at(-1)
   if(record?.entire&&record.period!==i){record.period=i;record.bank=1;record.inEcho=false}
   if(selected||!p.flight)p.period=i
 }
 function go(p,id){
   const s=lookup[id];if(!s)return
   const ride=id==='skiff'&&p.moored&&p.moored.m<ShanChannel.ride.end&&p.chosen==='tarn'?
     {m:p.moored.m}:id==='train'&&!p.ride&&Math.abs(p.at.x-scroll.bridge)<230&&p.at.span<180?
     ShanRail.board(elapsed):undefined
   fly(p,placePose(s,null,p),id,true,null,ride)
 }
 function unfurl(p,dx,dy,u=.5){
   const a=p.goal
   if(views.length!==1||p.ride||p.chosen||p.reading||a.hand||a.piece||a.desk||a.craft!=null)return false
   const aspect=p.width/p.height
   if(!p.ribbon&&!a.ribbon&&(!guided||abs(dx)<abs(dy)*1.22))return false
   p.ribbon??=ShanUnroll.begin(a,aspect,u)
   if(!p.ribbon)return false
   p.pullback=p.latch=null;boarding.release(p)
   ShanUnroll.slide(a,p.ribbon,dx,dy,aspect)
   bounds(a);touch()
   return true
 }
 function leaveSheet(p){
   p.ribbon=null
   delete p.goal.ribbon;delete p.at.ribbon
 }
 function shift(p,dx,dz){
   let distance=0
   if(p.ride){turn(p,dx*.41,-dz*.26);return}
   if(dx||dz){p.goal.highWater=0;p.pullback=null;boarding.release(p);p.latch=null;p.goal.rampDeck=0}
   const a=p.goal,rx=cos(a.yaw),rz=sin(a.yaw)
   const x=a.x+rx*dx+rz*dz,z=a.z+rx*dz-rz*dx
   if(!guided&&a.span>810){
     // Pan at the same scale. Allow a little paper past either edge even at full fit.
     const center=scroll.center,room=max(200,scroll.width*.57-a.span*paneW/paneH*.5)
     a.x=limit(x,center-room,center+room);a.z=limit(z,-245,340)
   }else if(a.span>810){
     // At the far stop, pull the sheet under the finger as it opens.
     // The lateral movement draws more of the same land into the frame.
     const extent=distant(p)
     a.span=min(a.span,max(min(1250,extent*.64),a.span-hypot(dx,dz)*1.06))
     const width=a.span*max(1.075,paneW/paneH)
     const edge=max(120,2070-width*.44)
     a.x=limit(x,-edge,edge+45+scroll.extra+scroll.coast);a.z=limit(z,-245,340)
   }else if(a.span<7){
     const dist=world.frame(a).reach
     if(a.seat&&p.chosen==='zhaoArch'){
       // The lower viewpoint stays in open water; there is no walking
       // surface between it and the deck directly above the same point.
       const [cx,,cz]=lookup.zhao.pin
       a.x=limit(x+dist*rz,cx-11,cx+11)-dist*rz
       a.z=limit(z+dist*rx,cz-4,cz+7)-dist*rx
     }else distance=foot.move(a,x+dist*rz,z+dist*rx)
   }else{a.x=x;a.z=z}
   if(p.chosen!=='zhaoArch')a.seat=0
   bounds(a)
   return distance
 }
 function turn(p,dx,dy){
   if(dx||dy)leaveSheet(p)
   p.pullback=null
   const a=p.goal,j=a.yaw
   a.yaw-=dx;a.pitch+=dy
   if(a.span<7){
     const reach=world.frame(a).reach
     a.x+=reach*(sin(j)-sin(a.yaw))
     a.z+=reach*(cos(j)-cos(a.yaw))
   }
   bounds(a)
 }
 function localPoint(p,e){
   const rect=p.el.getBoundingClientRect()
   return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]
 }
 function pick(p,u,v){
   world.pose(p.at,p.left,p.width,p.height,DPR)
   return world.pick(u*2-1,1-2*v)
 }
 function playBone(hz){
   if(hz){
     if(!soundOn)sound(true)
     ear?.flute(hz)
   }
   touch()
 }
 function deskAt(p){return (p.chosen==='boneFlute'?world.jiahu:p.chosen==='grainMeasure'?world.grain:world.shop)?.model}
 function setDesk(p,dx,dy,ratio,aim){
   if(!p.goal.desk||p.flight)return
   deskAt(p)?.pan?.(p.goal,dx,dy,p.width/DPR,p.height/DPR,ratio,...(aim||[.5,.5]))
   touch()
 }
 function moveType(c,kind,e){
   const p=c.p
   if(!p.at.desk||p.flight)return false
   const pt=localPoint(p,e||{clientX:c.startX,clientY:c.startY})
   world.pose(p.at,p.left,p.width,p.height,DPR)
   return deskAt(p)?.drag?.(world.vision.camera,...pt,kind)||false
 }
 // An explicit selection can be entered from the corresponding view.
 function sameSight(p,u,v){
   const m=p.glimpse
   if(!p.entire||p.incline>.4||p.flight||!m?.site||m.pan||m.echo||m.opacity<=.67||
      v<.305||v>.808||u<.018||u>.982)return false
   if(!p.traceEra||m.index!==p.period||m.bank!==p.bank||m.bank!==ShanCourse.bankAt(p,v,m.bank))return false
   world.pose(p.at,p.left,p.width,p.height,DPR,p.incline)
   return m.index===ShanCourse.region(world,u)
 }
 function zoom(p,k,aim){
   recite.release(p)
   if(k>=1&&p.entire)return
   if(p.goal.desk)return setDesk(p,0,0,1/k,aim)
   // A continuous pinch or wheel movement has one departure point.
   // Pausing to look around makes the next movement a separate visit.
   const time=performance.now()
   if(!p.flight&&!p.at.piece&&!p.at.hand&&(k>1||!p.ride&&p.at.craft==null)&&
      (!p.lastZoom||time-p.lastZoom>590)&&abs(log(k))>.0002&&
      !(k>1&&p.entire)&&!(k<1&&p.at.span<=1.181))save(p,!!p.body)
   p.lastZoom=time
   if(k<1)p.pullback=null
   else if(k>1&&!p.pullback&&views.length===1&&!p.goal.hand&&!p.goal.piece){
     const sourcePeriod=ShanTime.period(p.stamp||p.chosen)
     const index=sourcePeriod>=0?sourcePeriod:eras.indexOf(at(p.at.x))
     const bank=ShanCourse.windows[index].findIndex(([id])=>id===(p.stamp||p.chosen))
     p.pullback={sight:p.stamp||p.chosen,period:index,bank:max(bank,0),traced:guided&&bank>=0,line:guided&&ShanResonance.recall({...p,period:index})}
   }
   if(p.entire&&p.glimpse?.eye&&!p.glimpse.pan&&aim&&
      (ShanCourse.leafPoint(p,...aim)||k<1&&sameSight(p,...aim)&&boarding.pick(p,aim[0],aim[1],elapsed,DPR)==null)){
     if(k>=1)return
     const from=copy(p.at)
     const m=p.glimpse
     ShanCourse.point(p,m.index,m.bank,m.echo)
     if(p.history.at(-1)?.entire)Object.assign(p.history.at(-1),{period:m.index,bank:m.bank,traceEra:true,inEcho:m.echo})
     commit(p);p.choice=m.echo?arrival(m,p).cue:null;p.latch=null
     p.at=copy(m.eye);p.goal=copy(m.eye);p.chosen=m.site.id
     if(!reduce)p.peeling={from,life:true,progress:0,start:time}
     p.growFromTop=true
   }
   // At the top of the folded sheet the visitor already sees an eye-level
   // live camera. Continue from that lens when the fingers spread over it.
   if(p.incline>.74&&p.ridgeAt&&!p.peeling&&!p.flight&&p.at.span>2000&&(!aim||aim[1]<.482)){
     if(k>=1)return
     const site=ShanCourse.portrait(p),from=copy(p.at),current=copy(p.ridgeAt)
     const echo=p.inEcho&&ShanResonance.find(p.weft,p.period)
     commit(p);p.panTo=null;p.choice=echo?arrival(echo,p).cue:null;p.latch=null
     p.at=current;p.goal=copy(current);p.chosen=site.id
     if(!reduce)p.peeling={from,progress:0,start:performance.now()}
     p.growFromTop=true
     p.fromBridge=null
     if(site.id==='arch'){
       p.fromBridge={u:aim?.[0]??.5,v:(aim?.[1]??.275)/.549}
       const b=p.fromBridge
       if(b.v>=.44&&b.v<=.586)b.v=.49
     }
   }
   commit(p)
   if(p.peeling||p.growFromTop){
     p.growFromTop=false
     if(p.fromBridge){
       const point=p.fromBridge
       const aim=[point.u,point.v]
       const next=ShanCourse.advance(p,world,k,aim,performance.now(),pick,DPR)
       p.goal.span=next;bounds(p.goal)
       if(!p.peeling)p.fromBridge=null
       return
     }
     p.goal.span*=k;bounds(p.goal);return
   }
   const a=p.goal,old=a.span
   let next=old*k
   if(a.piece){held(a).gesture(a,0,0,k);return}
   if(a.hand){a.detail=limit((a.detail||0)-log(k),0,1);return}
   if(!p.ride&&boarding.zoom(p,k,aim,elapsed,DPR)){bounds(a);return}
   if(p.ride&&next>7){moor(p);p.ride=null;p.chosen='';a.onDeck=0;p.stamp='';delete a.channelYaw;delete p.at.channelYaw}
   if(p.ride)a.pitch=limit(a.pitch,-.86,.84)
   const standing=!p.ride&&old<7&&foot.can(a)?world.frame(a):null
   if(k<1&&!p.ride&&aim&&p.at.span>2.72)
     next=ShanCourse.advance(p,world,k,aim,performance.now(),pick,DPR)
   if(p.reading&&next>150)read(p,'')
   if(next>44)a.overArch=0
   if((old<=48)!==(next<=48)&&p.stamp==='zhao')p.stamp=''
   if(next>48||next<12)a.highWater=0
   if(k>1||!p.latch?.vessel)a.rampDeck=0
   leaveSheet(p);a.span=next
   if(p.chosen==='zhaoArch'&&a.seat){
     // Pull away through the open face before releasing the lower floor.
     const out=k=>ease(limit((k-3.46)/7,0,1))
     a.z+=10*(out(next)-out(old))
     if(next>10.46)a.seat=0
   }else if(next>=4)a.seat=0
   if(k>1){p.latch=null;a.pitch*=.85;if(next>62)a.yaw=loop(a.yaw)*.73}
   if(next>115)p.chosen=''
   // Widening the lens progressively lays this same stretch of river
   // back into place. A reverse wheel gesture is free to interrupt it.
   const extent=distant(p)
   if(k>1&&next>290&&p.pullback&&!p.ride&&views.length===1){
     const target=ShanCourse.whole(paneW,paneH)
     const curve=h=>ease(limit(log(h/290)/log(extent/290),0,1))
     const t=curve(old),u=limit((curve(next)-t)/max(1e-6,1-t),0,1)
     a.x=between(a.x,target.x,u);a.z=between(a.z,target.z,u)
     if(next>=extent*.989){
       const pull=p.pullback
       p.pullback=null;p.at.seat=0
       Object.assign(a,target)
       p.choice=null;p.entire=true;p.period=pull.period;p.bank=pull.traced?pull.bank:1;p.traceEra=pull.traced
       if(!guided)clearStage(p)
       if(guided&&pull.line){
         p.weft=pull.line.id
         if(ShanResonance.find(p.weft,pull.line.index))ShanCourse.point(p,pull.line.index,p.bank,true)
       }
     }
   }
   bounds(a)
   // A close zoom moves the eye as well as the target. When that move
   // would end inside a wall, use the same swept path as a walking step.
   if(standing&&a.span<7){
     const goal=world.frame(a)
     if(world.blocks(goal.eyeX,goal.eyeZ)&&!world.blocks(standing.eyeX,standing.eyeZ)){
       a.x=standing.eyeX-goal.reach*sin(a.yaw)
       a.z=standing.eyeZ-goal.reach*cos(a.yaw)
       foot.move(a,goal.eyeX,goal.eyeZ)
     }
   }
 }
 // A bookmark belongs to a work at a particular place, separately on
 // each half of a fold. Merely looking at a different line never navigates.
 function readingKey(p,id){
   return id+'@'+(p.flight?p.chosen:p.stamp||p.chosen)
 }
 // Short comparison clips belong to the open text. Keep them separate
 // from the boat's improvised music and from long-form recordings.
 const recite=ShanRecite(()=>{
   stillWind();playing.stop()
   if(window.Listening?.now())Listening.close()
   ear?.red('end')
   ear?.cadenceNow()&&ear.cadence().stop()
 },toast,{
   available:p=>!artwork&&views.length===1&&p===active(),
   cancel(p,audio){
     if(p.flight?.voice===audio)commit(p)
     p.lastChoice=undefined
   },
   move(p,{cue,place,seconds,pose},audio){
     if(artwork||p!==active()||views.length!==1||p.paper.inert)return
     const to=Object.assign(placePose(lookup[place],cue,p),pose)
     if(to.hand)return
     const from=copy(p.at)
     fly(p,to,place,false,cue)
     // A narrated move should not trigger a second, competing sound.
     p.listenFor=null
     // fly() snaps identical poses. The weather can still be in motion.
     if(!reduce&&!p.flight&&to.wet!=null&&from.wet!==to.wet){
       p.at.wet=from.wet
       p.flight={from,peak:p.at.span,sight:place}
     }
     if(p.flight){
       const f=p.flight
       f.start=performance.now()
       f.duration=seconds*1000
       if(!audio.paused){f.voice=audio;f.voiceStart=audio.currentTime}
     }
   }
 })
 let wind=null
 function stillWind(){
   if(!wind)return
   const {audio,button}=wind
   wind=null
   audio.pause()
   button.removeAttribute('aria-busy')
   button.setAttribute('aria-pressed','false')
 }
 function hearWind(button,key){
   const stop=wind?.button===button
   stillWind()
   if(stop)return
   if(window.Listening?.now())Listening.close()
   playing.stop()
   ear?.red('end')
   const audio=new Audio(key==='dizi'?'sound/dizi.mp3':'sound/dongxiao.mp3')
   wind={button,audio}
   button.setAttribute('aria-busy','true')
   button.setAttribute('aria-pressed','true')
   audio.onended=()=>{if(wind?.audio===audio)stillWind()}
   audio.onplaying=()=>{if(wind?.audio===audio)button.removeAttribute('aria-busy')}
   audio.play().catch(()=>{
     if(wind?.audio!==audio)return
     stillWind();toast('听例未能打开，请点按重试')
   })
 }
 function read(p,id,restore){
   if(p.reading==='harbourLights')window.ShanMusicEar?.stop(p.paper)
   recite.stop(p)
   if(wind&&p.paper.contains(wind.button))stillWind()
   ShanThreads.close(p)
   const hadFocus=p.paper.contains(document.activeElement)
   if(p.body)p.bookmarks[readingKey(p,p.reading)]=ShanRead.bookmark(p.body)
   p.reading=id
   // Opening a work takes effect before the next landscape frame.
   if(id)help.hidden=true
   p.el.classList.toggle('reading-verse',!!id)
   p.readNote=null;p.placeInText=null;p.restoreOnArrival=null
   if(!id){
     p.paper.hidden=true;p.paper.replaceChildren();p.body=null;p.placeInText=null
     if(hadFocus&&!p.poem.hidden)p.poem.focus({preventScroll:true})
     return
   }
   const entry=ShanRead.inscription(lookup[p.flight?p.chosen:p.stamp||p.chosen],p.choice)
   const cue=id===entry?.id?entry.cue:null
   const mark=restore||p.bookmarks[readingKey(p,id)]
   keys.clear()
   p.body=ShanWitness.current(id)?ShanWitness.mount(p.paper,id,mark,p.flight?p.chosen:p.stamp||nearest(p)?.id||p.chosen):ShanRead.mount(p.paper,id,cue,mark)
   recite.controls(p,id)
   if(id==='fastPavilion'||id==='red'){
     const row=node('div','shan-winds')
     const pair=[['dizi','竹笛'],['dongxiao','洞箫']]
     if(id==='red')pair.reverse()
     row.innerHTML='<span>今声对听</span>'+pair.map(([key,name])=>
       '<button type="button" data-shan="wind:'+key+'" aria-pressed="false" title="'+name+' · 三秒听例，见题记的声音来源">'+name+'</button>').join('')
     p.paper.querySelector('.shan-proof').before(row)
   }
   if(p!==silk.page){
     ShanThreads.offer(p,views[1-views.indexOf(p)])
     p.readNote=node('span','shan-context')
     p.paper.querySelector('.shan-byline').append(p.readNote)
     contextNote(p,lookup[p.stamp||p.chosen])
   }
   if(p===silk.page&&artwork?.id==='zhiyin'&&id==='boya'){
     p.paper.querySelector('.shan-byline').append(node('span','shan-context','先秦故事里的锺子期，元代画家让他低头交手，身后又添了两位侍童。'))
   }
   if(p===silk.page&&artwork?.id==='shenlong'&&id==='lanting'){
     p.paper.querySelector('.shan-byline').append(node('span','shan-context','东晋王羲之作序，传唐冯承素摹。正文依教材，与摹本有异文。'))
   }
   if(p===silk.page&&artwork?.id==='banquet'&&id==='pipa'){
     p.paper.querySelector('.shan-byline').append(node('span','shan-context','唐诗和南唐夜宴相隔百余年。《六幺》同名，画中听不到当年的曲调。'))
   }
   // A borrowed-place caption can change the byline height. Resolve the
   // bookmark against the final reading box, including when the note hides.
   if(mark)ShanRead.restore(p.body,mark)
   p.placeInText=ShanRead.bookmark(p.body)
   p.body.onscroll=()=>{if(p.body)p.placeInText=ShanRead.bookmark(p.body)}
   if(!restore)p.body.focus({preventScroll:true})
 }
 function contextNote(p,s){
   if(!p.reading||!p.readNote||p.flight)return
   const value=ShanAddress.context(p.reading,s,p)
   if(value===p.readNote.textContent&&!!value===!p.readNote.hidden)return
   const position=p.placeInText||p.body&&ShanRead.bookmark(p.body)
   // An extra line of provenance may shorten the text viewport on arrival.
   // Only hold a selection that the reader has not scrolled away from.
   const chosen=p.body?.querySelector('[data-cue][aria-current]')
   const rect=chosen?.getBoundingClientRect(),box=chosen&&p.body.getBoundingClientRect()
   const keep=rect&&rect.bottom<=box.bottom+1&&rect.top>=box.top-1
   p.readNote.textContent=value;p.readNote.hidden=!value
   if(p.body&&position)ShanRead.restore(p.body,position)
   if(keep)ShanRead.expose(p.body,chosen)
 }
 function follow(p,button){
   const cue=ShanRead.cues[p.reading]?.find(c=>c.key===button.dataset.cue)
   if(!cue)return
   ShanRead.select(p.body,cue)
   recite.point(p,button)
   if(cue.hush)window.Listening?.pauseTrack('pipa')
   else if(cue.place==='player')ear?.invite()
   if(p===silk.page)return stepOut(cue.place,cue)
   ShanThreads.offer(p,views[1-views.indexOf(p)])
   ShanRead.expose(p.body,button)
   p.placeInText=ShanRead.bookmark(p.body)
   const place=lookup[cue.place]
   fly(p,placePose(place,cue,p),cue.place,true,cue)
 }
 function retreat(p){
   const record=p.history.pop()
   if(record?.art){
     if(p.reading)read(p,'')
     fly(p,record.at,record.chosen,false,record.choice,record.ride||null)
     if(record.reading){
       read(p,record.reading,record.mark)
       if(p.flight)p.restoreOnArrival=record.mark
     }
     art(record.art.id,record.art)
     return true
   }
   if(record){
     if(record.period!=null)p.period=record.period
     p.bank=record.bank??1;p.traceEra=!!record.traceEra
     const target=record.entire?ShanCourse.whole(paneW,paneH):record.at
     fly(p,target,record.chosen,false,record.choice,record.ride||null)
     p.entire=!!record.entire;p.weft=record.weft??null;p.inEcho=!!record.inEcho
     if(!guided&&p.entire)clearStage(p)
     if(record.reading){
       read(p,record.reading,record.mark)
       if(record.mark&&p.flight)p.restoreOnArrival=record.mark
     }
     return true
   }
   if(initial.fromSource&&views.length===1)return resumeSource()
   if((p.at.hand||p.at.piece||p.at.desk)&&lookup[p.chosen]?.source){
     const id=lookup[p.chosen].source
     fly(p,placePose(lookup[id]),id,false)
     return true
   }
   if(p.at.span<122){fly(p,pose([p.at.x,p.at.z,211]),'',false);return true}
   const start=ShanCourse.whole(paneW,paneH)
   if(abs(p.at.x-start.x)>8||abs(p.at.span-start.span)>5){homeView(p,false);return true}
   return false
 }
 function back(){
   if(!links.hidden){showProfile(false);return true}
   if(window.ShanMusicRoom?.close(active()))return true
   if(beside.active){beside.cancel();touch();return true}
   if(gather.active){gather.reset();touch();return true}
   if(artwork){
     if(silk.page.reading){read(silk.page,'');silk.draw()}
     else leaveSilk()
     return true
   }
   if(!tools.hidden){toggleTools(false);return true}
   if(active().leaf){ShanThreads.close(active(),true);return true}
   if(active().reading){read(active(),'');return true}
   if(active().at.hand||active().at.piece||active().at.desk)return retreat(active())
   if(views.length===2){fold();return true}
   return retreat(active())
 }
 function change(p,now,dt){
   const a=p.at,b=p.goal,f=p.flight
   let t=1-exp(-dt*10.3),from=a
   if(f){
     // Pause, buffering and playback speed also govern a narrated move.
     if(f.voice)f.start=now-(f.voice.currentTime-f.voiceStart)*1000
     from=f.from;t=ease(limit((now-f.start)/max(1,f.duration),0,1))
     if(t>=1){
       p.flight=null
       // The book may have opened while passing a nearer site. Update
       // its selected line once with the final camera and destination.
       if(p.body)p.lastChoice=undefined
     }
   }
   const start=from.span,end=b.span,rise=f&&f.peak>max(start,end)*1.015
   let u=t
   if(rise)u=ease(limit((t-.12)/.76,0,1))
   else if(f?.openCountry)u=ShanCourse.approachShare(start,end,t)
   else if(f&&end<start)u=1-(1-t)**2.65
   else if(f&&end>start)u=t**2.37
   const pieceDelta=a.piece&&b.piece?
     abs(a.piece.scale-b.piece.scale)+abs(a.piece.spin-b.piece.spin)+abs(a.piece.tip-b.piece.tip)+abs((a.piece.water||0)-(b.piece.water||0)):0
   const deskDelta=b.desk?hypot((a.pressZoom||1)-(b.pressZoom||1),(a.pressX||0)-(b.pressX||0),(a.pressZ||0)-(b.pressZ||0)):0
   if(!f&&hypot(deskDelta,pieceDelta,a.x-b.x,a.z-b.z,a.span-b.span,a.pitch-b.pitch,a.yaw-b.yaw,(a.detail||0)-(b.detail||0))<.0009)t=u=1
   if(from.piece&&b.piece&&held(from)!==held(b)){
     if(t<.5)held(from).interpolate(a,{},2*t,f,from)
     else held(b).interpolate(a,b,2*t-1,f,{})
   }else held(b.piece?b:from).interpolate(a,b,t,f,from)
   a.wet=f?.voice?between(from.wet||0,b.wet||0,t):between(a.wet||0,b.wet||0,reduce?1:1-exp(-dt*1.81))
   if(abs(a.wet-(b.wet||0))<.001)a.wet=b.wet||0
   const level=b.highWater||0
   a.highWater=between(from.highWater||0,level,reduce?1:f?t:1-exp(-dt*1.35))
   if(abs(a.highWater-level)<.002)a.highWater=level
   a.overArch=between(from.overArch||0,b.overArch||0,t)
   a.rampDeck=between(from.rampDeck||0,b.rampDeck||0,t)
   a.setting=between(from.setting||0,b.setting||0,t)
   a.cosmos=between(from.cosmos||0,b.cosmos||0,t)
   a.swell=between(from.swell||0,b.swell||0,t)
   a.gorgeSeason=b.gorgeSeason||0
   for(const name of ['rise','chill','clearStream'])a[name]=between(from[name]||0,b[name]||0,t)
   if(t>=1){
     if(b.channelYaw!=null)a.channelYaw=b.channelYaw
     else delete a.channelYaw
   }
   a.desk=between(from.desk||0,b.desk||0,f?ease(limit(b.desk?(t-.54)/.46:t/.45,0,1)):t)
   a.x=between(from.x,b.x,u);a.z=between(from.z,b.z,u)
   if(b.ribbon)a.ribbon=1;else delete a.ribbon
   a.seat=between(from.seat||0,b.seat||0,t)
   if(b.hand||from.hand){
     a.hand=b.hand||from.hand;a.instrument=b.instrument||from.instrument
     const u=b.hand?ease(limit((t-.28)/.72,0,1)):ease(limit(t/.76,0,1))
     a.contact=between(from.contact||0,b.contact||0,u)
     a.detail=between(from.detail||0,b.detail||0,reduce?1:t)
     if(t===1&&!b.hand){delete a.hand;delete a.instrument;delete a.contact;delete a.detail}
   }
   if(a.desk)a.deskName=b.deskName||from.deskName;else delete a.deskName
   if(a.desk||from.desk||b.desk){
     for(const field of ['pressZoom','pressX','pressZ']){
       const def=field==='pressZoom'?1:0
       a[field]=between(from[field]??def,b[field]??def,reduce?1:t)
     }
   }
   if(from.onDeck||b.onDeck){
     a.onDeck=between(from.onDeck||0,b.onDeck||0,f?ease(limit(t*3-(b.onDeck?2:0),0,1)):t)
     a.deckY=b.deckY??from.deckY
   }
   a.lift=f&&b.span<16&&from.span<45?sin(PI*t)**2*min(7,hypot(b.x-from.x,b.z-from.z)*.3+abs(loop(b.yaw-from.yaw))*2.6):between(from.lift||0,0,t)
   const yaw=from.yaw+loop(b.yaw-from.yaw)*t
   a.yaw=t===1?b.yaw:yaw;a.pitch=between(from.pitch,b.pitch,t)
   a.span=rise?exp(t<.5?between(log(start),log(f.peak),ease(t*2)):between(log(f.peak),log(end),ease(t*2-1))):exp(between(log(start),log(end),t))
   if(f?.theatre&&t<1){
     ShanShadow.travel(world,a,f,t)
   }else if(f?.valley&&t<1){
     ShanBorder.travel(world,a,f,t)
   }else if(f?.yard&&t<1){
     const {roof,enter,start,end,left,right}=f.yard
     const h=enter?t:1-t
     const across=roof?1-(1-h)**2:ease(limit((h-.39)/.61,0,1))
     const along=roof?across:1-(1-h)**2.65
     const turn=roof?h:ease(limit((h-.24)/.76,0,1))
     a.yaw=start.yaw+loop(end.yaw-start.yaw)*turn
     a.pitch=between(start.pitch,end.pitch,turn)-(roof?.24:.063)*sin(PI*h)
     const {reach}=world.frame(a)
     a.x=between(left.eyeX,right.eyeX,across)-reach*sin(a.yaw)
     a.z=between(left.eyeZ,right.eyeZ,along)-reach*cos(a.yaw)
     a.lift=0
     const level=roof?h**1.5:ease(limit((h-.66)/.34,0,1))
     a.lift=between(left.eyeY,right.eyeY,level)-world.frame(a).eyeY
   }else if(f?.su&&t<1){
     // Keep the approach on the street axis until there is a clear
     // sightline over the parapet. The return retraces this same path.
     const {walk,inward,start,end,left,right}=f.su
     const h=inward?t:1-t
     const turn=walk?ease(limit((h-.74)/.26,0,1)):h
     const track=walk?ease(limit((h-.82)/.18,0,1)):1-(1-h)**2.65
     const x=between(left.eyeX,right.eyeX,track),z=between(left.eyeZ,right.eyeZ,h)
     a.yaw=start.yaw+loop(end.yaw-start.yaw)*turn
     a.pitch=between(start.pitch,end.pitch,turn)+(walk?.215*sin(PI*limit((h-.31)/.64,0,1)):-.28*sin(PI*h))
     a.lift=0
     const {reach}=world.frame(a)
     a.x=x-reach*sin(a.yaw);a.z=z-reach*cos(a.yaw)
     if(walk){
       const deck=z=>ShanGusu.road(z-8)+1.62
       const bias=between(left.eyeY-deck(left.eyeZ),right.eyeY-deck(right.eyeZ),h)
       a.lift=deck(z)+bias+.021*sin(PI*h)*cos(h*130)-world.frame(a).eyeY
     }else a.lift=between(left.eyeY,right.eyeY,h**1.37)-world.frame(a).eyeY
   }else if(f?.boat&&t<1){
     const {a:left,b:right,seated}=f.boat
     const arc=sin(PI*t)**2*(f.shore?.035:seated?min(.26,abs(loop(b.yaw-from.yaw))*.12):1.55)
     a.lift=0
     const {reach,eyeY}=world.frame(a)
     if(seated){
       a.x=between(left.eyeX,right.eyeX,t)-reach*sin(a.yaw)
       a.z=between(left.eyeZ,right.eyeZ,t)-reach*cos(a.yaw)
       if(f.boat.path){
         a.x+=f.boat.path[2]*sin(PI*t)
         a.z+=f.boat.path[3]*sin(PI*t)
       }
     }
     a.lift=between(left.eyeY,right.eyeY,t)+arc-(seated?world.frame(a).eyeY:eyeY)
     a.pitch-=Math.atan2(arc,reach+.36)
   }
   if(f?.overStone&&t<1){
     const {left,right}=f.overStone
     const {reach}=world.frame(a)
     a.x=between(left.eyeX,right.eyeX,t)-reach*sin(a.yaw)
     a.z=between(left.eyeZ,right.eyeZ,t)-reach*cos(a.yaw)
     const arc=sin(PI*t)
     a.lift=0
     a.lift=between(left.eyeY,right.eyeY,t)+7.26*arc-world.frame(a).eyeY
     a.pitch-=.51*arc
   }
   if(f?.underStone&&t<1){
     const {left,right,inward}=f.underStone
     const h=inward?t:1-t
     const turn=ease(limit((h-.54)/.46,0,1)),lift=ease(limit((h-.63)/.37,0,1))
     a.yaw=from.yaw+loop(b.yaw-from.yaw)*(inward?turn:1-turn)
     a.pitch=between(from.pitch,b.pitch,inward?lift:1-lift)
     const {reach}=world.frame(a)
     a.x=between(left.eyeX,right.eyeX,t)-reach*sin(a.yaw)
     a.z=between(left.eyeZ,right.eyeZ,t)-reach*cos(a.yaw)
     a.lift=0
     a.lift=between(left.eyeY,right.eyeY,t)-world.frame(a).eyeY
   }
   if(f?.crossing&&t<1){
     const {left,right,descend}=f.crossing
     const h=descend?1-t:t,arc=sin(PI*h)
     const {reach}=world.frame(a)
     a.x=between(left.eyeX,right.eyeX,t)-reach*sin(a.yaw)
     a.z=between(left.eyeZ,right.eyeZ,t)+12*arc-reach*cos(a.yaw)
     a.lift=0
     const clear=1.48*ease(limit((1-h)/.045,0,1))*ease(limit((h-.64)/.2,0,1))
     const y=between(left.eyeY,right.eyeY,t)+5.4*arc*arc+clear
     a.lift=y-world.frame(a).eyeY
     a.pitch-=.83*arc*arc+.167*clear
   }
   if(f?.channel&&t<1)f.channel(a,t)
   if(f?.train&&t<1)ShanRail.transfer?.(a,from,b,t,f.train,world.frame,p.ride?.id==='train')
   return t!==1||a.highWater!==level
 }
 function stroll(c,now,dt){
   if(c.step){
     const {p,step}=c
     if(!onFoot(p)){endHand(c);return}
     if(!step.moving){
       if(!step.ready&&now-c.down>=250)pad.rest(c)
       return
     }
     if(!step.dx&&!step.dz)return
     const speed=2.72*dt
     step.travel+=shift(p,step.dx*speed,step.dz*speed)
     const snd=foot.cadence(step,p.goal.x,p.goal.z)
     if(snd&&soundOn)ear?.footstep(...snd)
     touch();return
   }
   if(c.puppet||c.pointers.size!==1||artwork||c.p.at.piece||c.p.at.desk||c.p.at.hand||c.p.ride||c.p.goal.craft!=null||c.p.flight||c.p.leaf||c.p.reading||host.inert)return
   if(c.foot==null&&(!c.move&&now-c.down>=323&&c.rotate&&!c.secondary)){
     c.foot=foot.start(c.p.goal)
     if(!c.foot){c.down=Infinity;return}
     save(c.p);c.move=true
     c.p.el.classList.add('strolling')
   }
   if(!c.foot)return
   const snd=foot.tick(c.foot,c.p.goal,dt)
   if(snd&&soundOn&&c.p===active())ear?.footstep(...snd)
   touch()
 }
 function walk(dt){
   if(!keys.size||(keys.size===1&&keys.has('shift'))||artwork||host.inert||active().at.hand||active().at.piece)return
   const p=active(),a=p.at
   const key=(k,alt)=>Number(keys.has(k)||keys.has(alt))
   const dx=key('d','arrowright')-key('a','arrowleft'),dz=key('s','arrowdown')-key('w','arrowup')
   recite.release(p);commit(p)
   const speed=dt*(a.span>7?max(6,a.span*.67):keys.has('shift')?6:2.72)
   if(!a.ribbon||!unfurl(p,dx*dt*.52,dz*dt*.61))shift(p,dx*speed,dz*speed)
   turn(p,dt*(key('q')-key('e')),0)
 }
 function nearest(p){
   if(p.goal.craft!=null)return null
   if(lookup[p.chosen]?.desk||lookup[p.chosen]?.hand||lookup[p.chosen]?.object)return lookup[p.chosen]
   if(p.ride&&!p.flight)return lookup[p.ride.id]
   const destination=lookup[p.chosen]
   if(destination&&!ShanMotion.rides[p.chosen]){
     const [x,z,span]=destination.view
     if(hypot(x-p.at.x,z-p.at.z,span-p.at.span)<.05)return destination
     const glance=destination.glances?.[p.choice?.key]
     if(glance&&hypot(glance[0]-p.at.x,glance[1]-p.at.z,glance[2]-p.at.span)<.05)return destination
   }
   if(p.at.span<9&&hypot(p.at.x-1724,p.at.z+117)<6){
     const eye=world.frame(p.at)
     return eye.eyeZ<-117?lookup.wings:p.at.span<2.58?lookup.shadow:lookup.curtain
   }
   // A deck and the water beneath it occupy the same plan position.
   // Locate the traveller by their feet, not by the nearest pin.
   if(p.at.span<9&&abs(p.at.x+109.375)<52&&abs(p.at.z-243.75)<16){
     const eye=world.frame(p.at)
     if(p.at.seat>.001)return lookup.zhaoArch
     if(abs(eye.eyeX+109.375)<40&&abs(eye.eyeZ-243.75)<5.8&&eye.eyeY>3)return lookup.zhaoDeck
   }
   if(p.at.span<9&&abs(p.at.x-1336)<17&&abs(p.at.z-8)<49){
     const {eyeX,eyeZ}=world.frame(p.at)
     const x=abs(eyeX-1336),z=eyeZ-8
     if(x<2.53&&abs(z)<9.45)return lookup.guBridge
     if(x<3.72&&z>=9.45&&z<41)return lookup.guLane
   }
   let item=null,best=3.3
   for(const s of spots){
     if(ShanMotion.rides[s.id])continue
     if((s.id==='zhao'&&p.at.span<12)||s.id==='zhaoArch'&&!p.at.seat)continue
     if(s.id==='market'&&p.at.span<8&&world.frame(p.at).eyeY<3.3)continue
     const dist=hypot(s.pin[0]-p.at.x,s.pin[2]-p.at.z)
     if(dist>s.r||p.at.span>s.limit)continue
     if(s.limit>100&&p.at.span<6&&['city','arch'].includes(s.id))continue
     const score=dist/(s.r**.62)+(s.limit>200?.32:0)-(s.id===p.chosen?.68:0)
     if(score<best){item=s;best=score}
   }
   return item
 }

 // The painting shares this same viewport. At zero exposure the living
 // site remains under the silk, keeping its own time, position and gaze.
 const homeArt=ShanSilk.folios
 function art(id,restore,from){
   vision.stopImprint()
   const [x,y,zoom]=homeArt[id].home
   keys.clear()
   artwork=restore?{...restore}:{id,x,y,zoom,reveal:1}
   silk.show(artwork,W,H,from)
   if(artwork.reading)read(silk.page,artwork.reading,artwork.mark)
   touch()
 }
 function closeArt(post=false){
   artwork=null;silk.hide(post);touch()
 }
 function leaveSilk(){
   const earlier=artwork?.before
   if(!earlier&&artwork?.book&&initial.fromSource==='课本'&&resumeSource())return
   closeArt()
   if(earlier)art(earlier.id,earlier)
 }
 // A mark on the painting and its date seal have the same return
 // address, even if the visitor arrived here from a different painting.
 function unfoldSilk(target,uv){
   const p=active(),saveArt=silk.snapshot()
   const print=!reduce&&views.length===1&&location.protocol!=='file:'&&silk.imprint(uv,DPR)
   if(print){
     vision.imprint(print,target.pin)
     container.classList.add('through-silk')
   }
   closeArt(!!print)
   p.history.push({at:copy(p.at),chosen:p.chosen,choice:p.choice,art:saveArt,
     ride:p.ride&&copy(p.ride),reading:p.reading,mark:p.body&&ShanRead.bookmark(p.body)})
   if(p.body)read(p,'')
   if(p.history.length>20)p.history.shift()
   return saveArt
 }
 function centuries(){
   if(!artwork||views.length!==1)return
   const p=active(),id=artwork.id
   const index=DB[id].period??DB[id].era+1
   const site=lookup[homeArt[id].landscape]
   const trace=ShanResonance.recall({reading:id,period:index})
   unfoldSilk(site)
   fly(p,ShanCourse.whole(paneW,paneH),'',false)
   p.entire=true;p.weft=trace?.id??null
   const bank=ShanCourse.windows[index].findIndex(([id])=>id===site?.id)
   const neighbour=ShanCourse.windows[index].findIndex(([id])=>site&&!ShanTime.apart(id,site))
   ShanCourse.point(p,index,bank>=0?bank:neighbour>=0?neighbour:1,!!ShanResonance.find(p.weft,index))
 }
 function stepOut(id,cue,uv){
   const target=lookup[id],p=active()
   if(!target)return
   const selected=silk.page.reading
   const saveArt=unfoldSilk(target,uv)
   fly(p,placePose(target,cue,p),id,false,cue||null)
   if(selected&&cue)read(p,selected,saveArt.mark)
 }
 function detail(i){
   const [,x,y,,label,command,note,phrase]=homeArt[artwork.id].points[i]||[]
   if(!command)return
   const [kind,id]=command.split(':')
   if(kind==='go')stepOut(id,null,[x,y])
   if(kind==='read'&&DB[id]){
     silk.stop()
     read(silk.page,id);silk.draw()
     if(phrase){
       const body=silk.page.body,row=[...body.children].find(p=>p.textContent.includes(phrase))
       if(row)body.scrollTop=row.offsetTop-body.clientHeight*.39
     }
   }
   if(kind==='play')Listening.listen(DB[id])
   if(kind==='beat'){if(!soundOn)sound(true);ear?.drum()}
   if(kind==='silk'){
     const before=silk.snapshot()
     closeArt();art(id);artwork.before=before
   }
 }
 function tune(reset=false){
   if(!reset&&ear?.cadenceNow()){ear.cadence().stop();return}
   if(!soundOn)sound(true)
   if(window.Listening?.now())Listening.close()
   ear?.cadence().start()
 }
 // A recording can take the listener to a seat. The audio element stays
 // where it is, so its clip, rate and current time survive a change of view.
 function responseTo(id,p){
   if(id==='sun'){
     if(!artwork&&p.chosen==='farewell')return ['看柳下','willow']
     return ['举杯送别','farewell','west','劝君更尽']
   }
   if(id==='stream'){
     if(!artwork&&['pineGreen','pineRed'].includes(p.chosen))return ['看原画','master']
     if(!artwork&&['qinRock','boPlayer','ziListener','attendant'].includes(p.chosen))return ['看原画','stone']
     if(artwork?.id==='zhiyin')return ['看子期','ziListener']
     return ['看听者','pineGreen']
   }
   if(id==='lute'){
     if(!artwork&&p.chosen==='poet')return ['听琵琶','player','pipa','轻拢慢捻']
     if(!artwork&&['salon','luteSeat'].includes(p.chosen))return ['看听者','hostSeat']
     if(!artwork&&p.chosen==='hostSeat')return ['看弹者','luteSeat']
     return ['望江心','poet','pipa','同是天涯']
   }
 }
 function listenAcross(p,e){
   const action=responseTo(window.Listening?.now()?.id,p)
   if(!action)return
   const [,id,work,key]=action
   if(ShanThreads.lookup(id))return join(p,id,e)
   const cue=ShanRead.cues[work]?.find(c=>c.key===key)
   if(artwork)return stepOut(id,cue)
   if(p.reading&&!lookup[id].works.includes(p.reading)){
     save(p,true)
     read(p,'')
     fly(p,placePose(lookup[id],cue,p),id,false,cue)
   }else if(cue&&p.body&&p.reading===cue.id){
     save(p,true)
     fly(p,placePose(lookup[id],cue,p),id,false,cue)
     ShanRead.select(p.body,cue)
     ShanAddress.locate(p.body,cue.words)
     p.placeInText=ShanRead.bookmark(p.body)
     ShanThreads.offer(p,views[1-views.indexOf(p)])
   }else fly(p,placePose(lookup[id],cue,p),id,true,cue)
 }
 function showMusic(){
   const note=ear?.cadenceNow()
   if(note){
     if(sounding.hidden||sounding.dataset.work!=='cadence'){
       sounding.hidden=false;sounding.dataset.work='cadence'
       sounding.innerHTML='<button data-shan="tune" aria-label="停止原创鱼咬尾听例" aria-pressed="true">原创 · 合成</button><span></span><button data-shan="entry:moon.1" aria-label="看音乐课本第十四页">谱</button>'
     }
     const mark=sounding.children[1]
     const label=(note.part==='tail'?'句尾':note.part==='head'?'句首':note.phrase?'吹奏':'弹拨')+'　'+note.note
     if(mark.textContent!==label){
       mark.textContent=label
       mark.classList.toggle('unison',!!note.part)
     }
     return
   }
   const o=window.Listening?.now()
   if(!o){sounding.hidden=true;return}
   const playing=Listening.isPlaying(),waiting=Listening.isWaiting()
   if(sounding.hidden||sounding.dataset.work!==o.id){
     sounding.hidden=false;sounding.dataset.work=o.id
     sounding.innerHTML='<button data-shan="play:'+o.id+'"></button><button data-shan="again" title="回听刚才这一小句">回听</button><button data-shan="respond"></button><button data-shan="study:'+o.id+'" title="录音出处" aria-label="查看录音出处">'+icon('book',16)+'</button><button data-shan="end" aria-label="收起听例">'+icon('close',16)+'</button>'
     sounding.firstChild.title=o.credit
     const year={lute:2023,sun:2013,stream:2006}[o.id]
     sounding.firstChild.textContent=o.name
     const date=node('small','',String(year||'听例'))
     date.dataset.year=date.textContent
     sounding.firstChild.append(date)
   }
   const response=responseTo(o.id,active()),follow=sounding.children[2]
   const label=response?.[0]||''
   if(follow.textContent!==label)follow.textContent=label
   follow.hidden=!label||!!active().leaf
   if(sounding.firstChild.getAttribute('aria-busy')!==String(waiting)){
     sounding.firstChild.setAttribute('aria-busy',String(waiting))
     const date=sounding.firstChild.lastChild
     date.textContent=waiting?'缓冲中':date.dataset.year
   }
   if(sounding.firstChild.getAttribute('aria-pressed')!==String(playing)){
     sounding.firstChild.setAttribute('aria-pressed',String(playing))
     sounding.firstChild.setAttribute('aria-label',(playing?'暂停':'播放')+o.name)
   }
 }
 // The same line can fall on sky in one pane and on a dark hillside in
 // the next. Read a thumbnail of the actual brushwork, before the DOM text
 // is composited. No per-scene colours or continuous framebuffer reads.
 let inkMeter
 function setInk(p,now,moving){
   const text=p.poem
   if(text.hidden||p.reading||p.flight||artwork||p.entire||!window.createImageBitmap)return
   const line=text.firstElementChild
   if(!line)return
   const old=p.inkProbe,{yaw,pitch,span}=p.at
   if(old?.line===line&&old.w===p.width&&old.h===p.height){
     if(moving||now-old.time<1000||abs(old.yaw-yaw)+abs(old.pitch-pitch)<.3&&abs(log(old.span/span))<.35)return
   }
   const probe=p.inkProbe={line,time:now,w:p.width,h:p.height,yaw,pitch,span}
   const r=text.getBoundingClientRect()
   if(!r.width||!r.height)return
   const x=round(r.left*DPR),y=round(r.top*DPR)
   const w=max(1,round(r.width*DPR)),h=max(1,round(r.height*DPR))
   createImageBitmap(canvas,x,y,w,h,{resizeWidth:8,resizeHeight:12,resizeQuality:'low'}).then(bitmap=>{
     try{
       if(signal.aborted||p.inkProbe!==probe||line!==text.firstElementChild)return
       if(!inkMeter){
         const chip=document.createElement('canvas')
         chip.width=8;chip.height=12
         inkMeter=chip.getContext('2d',{willReadFrequently:true})
       }
       inkMeter.drawImage(bitmap,0,0,8,12)
       const pixels=inkMeter.getImageData(0,0,8,12).data
       let light=0
       for(let i=0;i<pixels.length;i+=4)light+=.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2]
       text.classList.toggle('ink-dark',light/96>(text.classList.contains('ink-dark')?132:150))
     }finally{bitmap.close()}
   }).catch(()=>{}) // CSS contrast remains available on older WebKit.
 }
 function line(p,s){
   const sign=s?.id||''
   const mooring=p.flight?null:boarding.landing(p)
   if(sign===p.stamp&&p.lastChoice===p.choice&&p.mooring===mooring)return
   p.mooring=mooring
   window.ShanMusicRoom?.close(p)
   if(sign!=='metal')p.struckBell=null
   p.stamp=sign;p.lastChoice=p.choice
   const entry=ShanRead.inscription(s,p.choice)
   p.poem.hidden=!entry
   if(entry){
     p.poem.dataset.shan='verse:'+entry.id
     p.poem.setAttribute('aria-label','展开《'+DB[entry.id].name+'》全文，'+entry.lines.join('，'))
     p.poem.innerHTML=entry.lines.map(v=>'<span>'+v+'</span>').join('')+
       '<small>'+ShanAddress.signature(entry,s)+'<i>全文</i></small>'
   }else p.poem.replaceChildren()
   if(p.body&&!p.flight){
     if(!recite.tracking(p))ShanRead.select(p.body,p.reading===entry?.id?entry.cue:null)
     ShanThreads.offer(p,views[1-views.indexOf(p)])
   }
   const local=[...(s?.works||[])]
   if(entry&&local.includes(entry.id)){local.splice(local.indexOf(entry.id),1);local.unshift(entry.id)}
   p.works.classList.remove('expanded')
   p.works.innerHTML=local.map(id=>'<button data-shan="work:'+id+'">'+(homeArt[id]?'观':DB[id].kind==='音'?'听':'')+(id==='banpo'?'从半坡读史前':id==='railway'&&s.id==='commute'?'两张街景':ShanRead.title(id))+'</button>').join('')
   if(s?.paths)p.works.insertAdjacentHTML('afterbegin',s.paths.map(([to,name])=>'<button data-shan="spot:'+to+'">'+name+'</button>').join(''))
   if(s?.paths?.length>1&&local.length){
     p.works.insertBefore(p.works.children[s.paths.length],p.works.children[1])
   }
   if(s?.works?.includes('yingxi')){
     const book=p.works.querySelector('[data-shan="work:yingxi"]')
     book.textContent='读皮影'
     if(s.id==='wings'||s.id==='shadow'){
       p.works.insertBefore(node('button','', '停影'),book).dataset.shan='holdCrane'
       ShanShadow.actions?.(p)
     }
   }
   if(s?.works?.includes('shenlong')){
     const rub=p.works.querySelector('[data-shan="work:shenlong"]')
     rub.textContent='看唐摹本'
     p.works.insertBefore(rub,p.works.children[s.id==='cupBend'?1:2])
     if(s.id==='cupBend')p.works.insertAdjacentHTML('afterbegin','<button data-shan="driftCup">留觞细看</button>')
   }
   if(s?.works?.includes('suzhou')){
     p.works.querySelector('[data-shan="work:suzhou"]').textContent='看原卷'
     if(s.id==='gusu')p.works.insertAdjacentHTML('beforeend','<button data-shan="entry:suzhou.1">对读课本</button>')
   }
   if(s?.works?.includes('cangyuan')){
     p.works.querySelector('[data-shan="work:cangyuan"]').textContent='看实拍'
     p.works.insertAdjacentHTML('beforeend','<button data-shan="entry:cangyuan.0">对读课本</button>')
   }
   if(s?.id==='zhao'&&p.goal.span>=12&&p.goal.span<=48){
     const water=node('button','',p.goal.highWater?'看水落':'看涨水')
     water.dataset.shan='flood'
     water.title='水位变化示意 · 留意两边的小拱'
     water.setAttribute('aria-pressed',String(!!p.goal.highWater))
     p.works.insertBefore(water,p.works.children[2])
   }
   if(mooring)p.works.insertAdjacentHTML('afterbegin','<button data-shan="spot:'+mooring+'">上岸 · '+lookup[mooring].name+'</button>')
   if(s?.id==='nets'||s?.id==='wharf'){
     p.works.insertAdjacentHTML('beforeend','<button data-shan="embark:'+s.id+'">登舟</button>')
   }
   if(s?.desk){
     p.works.replaceChildren()
     p.impression=''
     return
   }
   if(s?.object==='clay'){
     p.works.insertAdjacentHTML('afterbegin','<button data-shan="water">盛水</button><button data-shan="clay:dance">近看舞者</button><button data-shan="clay:top">俯看全盆</button>')
     p.works.insertAdjacentHTML('beforeend','<button data-shan="clay:side">侧看器形</button>')
   }
   if(s?.object==='nut'){
     p.works.insertAdjacentHTML('beforeend','<button data-shan="windows">启窗</button><button data-shan="flip">翻看船底</button>')
     p.works.insertAdjacentHTML('beforeend','<button data-shan="inscribed">循窗上题字</button>')
   }
   p.tuneButton=null
   if(s&&(s.id==='moon'||s.springMoon)){
     const listen=node('button','','听鱼咬尾')
     p.tuneButton=listen;listen.dataset.shan='tune'
     listen.title='原创听例《潮回》 · 听弹拨的句尾怎样接到吹奏的句首'
     p.works.insertBefore(listen,p.works.children[s.id==='moon'?2:1])
   }
   if(s?.id==='westBoat'||s?.id==='westCup'){
     const next=ShanRead.cues.westWeather[p.goal.wet>.5?0:1]
     const turn=node('button','',p.goal.wet>.5?'看晴光':'听雨')
     turn.dataset.shan='weather';turn.title=next.words
     p.works.insertBefore(turn,p.works.children[1])
   }
   if(s?.id==='chaoBank'||s?.id==='chao'){
     ShanThreads.insert(p,'tideText',2)
     ShanThreads.insert(p,'tide',3)
   }
   if(s?.id==='redBoat'){
     p.works.insertAdjacentHTML('afterbegin','<button data-shan="knock">扣舷</button><button data-shan="flute" title="今拟箫声，按七个音演绎">听箫</button>')
   }
   if(s?.id==='farewell')p.works.insertAdjacentHTML('afterbegin','<button data-shan="raise">举杯</button>')
   if(s?.id==='nightBell'){
     const isLight=p.choice?.id==='lamp'
     p.works.insertAdjacentHTML('afterbegin',isLight?
       '<button data-shan="breeze">风起</button>':'<button data-shan="bell">听远钟</button>')
   }
   if(p.ride&&s?.id===p.ride.id)p.works.insertAdjacentHTML('afterbegin','<button data-shan="boat">'+ShanMotion.label(p.ride)+'</button>')
   const tie={he:'craneTower',nightBell:'bridgeMoon',cold:'blank',fisher:'scoreSnow',redBank:'cliffs',cliff:'cliffs'}[sign]
   if(tie)ShanThreads.insert(p,tie,2)
   if(s?.object==='clay')ShanThreads.insert(p,'dancers',3)
   window.ShanMusicRoom?.attach(p,s)
   if(p.works.childElementCount>3){
     const more=node('button','shan-unroll','更多')
     const first=Array.from(p.works.children).slice(0,3)
     p.works.classList.toggle('short-words',first.reduce((n,b)=>n+b.textContent.length,0)<=15)
     more.dataset.shan='unroll';more.setAttribute('aria-expanded','false')
     more.setAttribute('aria-label','看这里还能去哪里、读什么')
     p.works.append(more)
   }
 }
 function hud(p,now,nearby){
   const a=p.at,{x,z,span}=a
   const isActive=active()===p,era=at(x)
   const rectW=p.width/DPR,rectH=p.height/DPR
   // While crossing ages the moving centre can pass over unrelated
   // addresses. Let only the destination sign in the last few strokes.
   const f=p.flight
   const passing=f&&(f.inlay||!f.boat&&now-f.start<f.duration*.89)
   p.el.classList.toggle('inlay',!!f?.inlay)
   const s=f?lookup[p.chosen]||null:nearby
   const far=span>413
   const readingView=ShanCourse.atGlance(p,s)
   const close=s&&(readingView||span<max(94,s.view[2]*1.06))
   const story=!close&&!far&&ShanTime.story(a)
   const overview=span>145&&abs(z-era[3])<101&&abs(x-era[0])<68
   const label=boarding.name?.(p)||(close?s.name:story?story.area:overview?'':ShanCourse.localName(a,era))
   const fields=era===eras[8]&&x>=scroll.oldBank&&x<scroll.bridge-170&&z>-108&&z<55
   const modern=x<scroll.oldBank?'晚清 · 线路示意':fields||span>145?'近现代':'当代想象'
   const epoch=close?ShanTime.epoch(s):story?story.epoch:era===eras[8]?modern:era[1]
   const place=fields&&!close?'田野意象':label
   const text=epoch+'　'+place
   if(p.mark!==text){
     const source=initial.fromSource&&views.length===1&&!p.history.length?'回到'+initial.fromSource:'回望'
     p.current.innerHTML='<button data-shan="back" title="'+source+'" aria-label="'+source+'"><svg width="27" height="18" viewBox="0 0 30 20" aria-hidden="true"><path fill="currentColor" stroke="none" d="M1.2 10.8Q6.7 7.2 10.6 2Q11.4 2.9 10.8 4.2L6.3 9.3Q20 6.6 29 11.9Q18.8 8.9 5.9 11.4Q8 14.4 12.2 17.4Q8.7 16.9 1.2 10.8Z"/></svg></button><b>'+epoch+'</b>'+(place?'<span>'+place+'</span>':'')
     p.current.title=place?epoch+' · '+place:epoch
     p.mark=text
   }
   p.current.hidden=!!passing||far||intro
   p.el.classList.toggle('focused',isActive)
   contextNote(p,passing?null:s)
   if(p.restoreOnArrival&&!p.flight){
     if(p.body)ShanRead.restore(p.body,p.restoreOnArrival)
     p.restoreOnArrival=null
   }
   const limit=min(max(89,(s?.view[2]||0)*1.04),(s?.limit||100)*.94)
   line(p,!passing&&!far&&(readingView||span<limit)?s:null)
   p.el.classList.toggle('deep',span<9)
   p.el.classList.toggle('carving',!!a.piece)
   if(s?.id==='shadow'||s?.id==='wings'){
     const btn=p.works.querySelector('[data-shan=holdCrane]'),caption=world.theatre?.model?.paused()?'续演':'停影'
     if(btn&&btn.textContent!==caption)btn.textContent=caption
     world.theatre?.model?.sync?.(p)
   }
   if(s?.id==='cupBend'){
     const btn=p.works.querySelector('[data-shan=driftCup]'),label=world.orchid?.model?.held()?'放流':'留觞细看'
     if(btn&&btn.textContent!==label)btn.textContent=label
   }
   if(world.jiahu?.model)world.jiahu.model.sync(p,!!a.desk&&p.stamp==='boneFlute'&&!f)
   if(world.grain?.model){
     const measuring=!!a.desk&&p.stamp==='grainMeasure'&&!f
     world.grain.model.sync(p,measuring)
     if(isActive&&soundOn)ear?.grain?.(measuring?world.grain.model.status():null)
   }
   if(world.shop?.model)ShanImpression.sync(p,world.shop.model,!!a.desk&&p.stamp==='press'&&!f,soundOn&&isActive?ear:null)
   if(a.piece?.kind==='clay'){
     const pour=p.works.querySelector('[data-shan=water]')
     const label=p.goal.piece?.water>.5?'倾水':'盛水'
     if(pour&&pour.textContent!==label)pour.textContent=label
   }else if(a.piece){
     const win=p.works.querySelector('[data-shan=windows]'),flip=p.works.querySelector('[data-shan=flip]')
     const front=p.works.querySelector('[data-shan=inscribed]')
     if(win){
       const closed=a.piece.windows!==255,all=a.piece.name==='all'
       const left=cos(a.piece.spin)>=0
       const hints=[[win,closed?'启窗':'闭窗'],[flip,all?'翻看船底':'看全舟'],[front,left?'七月赤壁':'十月画卷']]
       for(const [e,v] of hints)if(e.textContent!==v)e.textContent=v
     }
   }
   // As the valley rises into view the dates remain legible in the
   // lower margin, until the name of the inhabited setting takes over.
   p.date.hidden=!!p.flight||!far||!!p.peeling||views.length>1||abs(a.yaw)>.28
   p.date.classList.toggle('valleys',!p.entire&&span<=970)
   if(!p.date.hidden)for(let i=0;i<eras.length;i++){
     const ux=world.project(eras[i][0],6,15).u,el=p.date.children[i]
     const here=!gather.active&&(p.incline>.5||p.entire&&p.traceEra)&&i===(p.period)
     if(here!==el.hasAttribute('aria-current')){
       if(here)el.setAttribute('aria-current','location')
       else el.removeAttribute('aria-current')
     }
     const inset=Math.max(.026,(rectW<761?14:10+9*eras[i][1].length)/rectW)
     el.hidden=ux<inset||ux>1-inset
     el.style.left=ux*100+'%'
   }
   ShanResonance.margin(p,views.length===1&&p.entire&&!p.date.hidden&&!p.flight)
   const show=span>3&&span<282&&!passing
   ShanCourse.layOut(p,world,s,intro,show,rectW,rectH)
 }
 function pour(p){
   const s=p.goal.piece
   if(s?.kind!=='clay')return
   p.goal.piece={...s,water:s.water>.5?0:1}
   if(soundOn)ear?.drop(0)
   touch()
 }
 function clayView(p,name){
   const to=placePose(lookup.bowl)
   to.piece=ShanClay.view(name,p.goal.piece?.water||0)
   fly(p,to,'bowl',false)
 }
 function inspect(p,name){
   const to=placePose(lookup.peach)
   to.piece=ShanHold.view(name,p.goal.piece?.windows||0)
   fly(p,to,'peach',false)
 }
 function shutters(p,index){
   if(!p.goal.piece)return
   const s=p.goal.piece
   p.goal.piece={...s,windows:index==null?(s.windows===255?0:255):s.windows^(1<<index)}
   if(p.at.piece&&!p.flight)p.at.piece={...p.at.piece,windows:p.goal.piece.windows}
   touch()
 }
 function join(p,key,e){
   const item=ShanThreads.lookup(key)
   if(!item)return
   const [,kind,id,tag,phrase]=item
   if(kind==='leaf')return ShanThreads.unfold(p,key)
   if(kind==='art'){
     const point=homeArt[id]?.points.find(v=>v[0]===tag)
     if(!point)return
     const [,x,y,zoom]=point
     return art(id,{id,x,y,zoom,reveal:1},{x:e.clientX||W*.5,y:e.clientY||H*.5})
   }
   if(kind==='fold'){
     const cue=ShanRead.cues[tag]?.find(c=>c.key===phrase)
     if(cue)return fold({id,cue})
   }
   if(kind==='site'&&lookup[id]){
     save(p,true)
     if(p.reading)read(p,'')
     fly(p,placePose(lookup[id],null,p),id,false)
   }
 }
 function printedScene(p){
   const i=ShanImpression.recognise(world.shop?.model?.status())
   if(!i)return
   const cue=ShanRead.cues.riverSnow[i-1]
   fly(p,placePose(lookup.cold,cue,p),'cold',true,cue)
 }
 function act(e,cmd){
   const [action,arg]=cmd.split(':'),el=e.target.closest('.shan-pane')
   if(el)activeIndex=views.findIndex(q=>q.el===el)
   const p=active()
   touch()
   if(action!=='tools')toggleTools(false)
   if(action==='link')return ShanWaymark.copy(snapshot(true),container)
   if(action==='tour'){
     guided=!guided
     showTour()
     for(const q of views){
       q.pullback=null
       if(!guided){clearStage(q);leaveSheet(q)}
     }
     changed()
     toast(guided?'循景已开，悬停或按住拖动可看景':'自由看画，拖动平移，滚轮或双指推近')
     return
   }
   if(action==='recite')return recite.toggle(artwork?silk.page:p,e.target.closest('button'),arg)
   if(action==='followVoice')return recite.follow(p)
   if(!['look','tools','in','out','tour','link','again','driftCup'].includes(action))recite.stop()
   if(action==='wind')return hearWind(e.target.closest('button'),arg)
   if(wind)stillWind()
   if(action!=='sound'&&action!=='tools'&&action!=='reference')wake()
   switch(action){
    case 'home':homeView(p);break
    case 'wide':wide(p);break
    case 'fold':fold();break
    case 'tools':toggleTools(tools.hidden);break
    case 'sound':manualSound=true;sound(!soundOn);break
    case 'drumFace':
      if(p.struckBell&&!bellPair.hidden)playBell(p,p.struckBell,+arg)
      break
    case 'back':if(window.ShanMusicRoom?.close(p))break;if(p.leaf)ShanThreads.close(p,true);else retreat(p);break
    case 'thread':join(p,arg,e);break
    case 'closeLeaf':ShanThreads.close(p,true);break
    case 'in':zoom(p,.53);break
    case 'out':zoom(p,1.9);break
    case 'unroll':{
      const show=p.works.classList.toggle('expanded'),b=p.works.lastElementChild
      b.textContent=show?'收起':'更多';b.setAttribute('aria-expanded',String(show))
      b.setAttribute('aria-label',show?'收起其余作品':'看这里还能去哪里、读什么')
      break
    }
    case 'unfold':{
      const f=ShanPlaces.worksInView.find(o=>o.id===arg)
      if(f){go(p,f.site);p.after=f}
      break
    }
    case 'release':retreat(p);break
    case 'printed':printedScene(p);break
    case 'driftCup':world.orchid?.model?.release();break
    case 'bone':
      if(p.chosen==='boneFlute'&&p.at.desk&&!p.flight)playBone(deskAt(p)?.press(arg,p.goal))
      break
    case 'grain':
      if(p.chosen==='grainMeasure'&&p.at.desk&&!p.flight){deskAt(p)?.press(arg);touch()}
      break
    case 'press':
      if(world.shop?.model&&p.at.desk&&!p.flight){
        world.shop.model.press(arg)
        touch()
      }
      break
    case 'finger':playing.setMode(p,arg);break
    case 'closer':{
      p.goal.detail=p.goal.detail>.5?0:1
      if(p.fretMode==='stop'||p.fretMode==='harmonic')playing.setMode(p,'open')
      e.target.closest('button').textContent=p.goal.detail?'看全琴':'近弦'
      break
    }
    case 'reference':
      playing.stop()
      Listening.listen(DB[p.at.hand==='qin'?'stream':'lute'])
      break
    case 'sample':playing.sample(p);break
    case 'pluck':playing.play(p,+arg,p.fretMode==='open'?.817:p.at.hand==='qin'?.5:.25);break
    case 'paperActor':world.theatre?.model?.act(arg,elapsed);p.hintUntil=performance.now()+4800;break
    case 'holdCrane':world.theatre?.model?.toggle(elapsed);break
    case 'raise':toastCup();break
    case 'water':pour(p);break
    case 'clay':clayView(p,arg);break
    case 'windows':shutters(p);break
    case 'flip':inspect(p,p.at.piece?.name==='all'?'base':'all');break
    case 'inscribed':{
      if(cos(p.at.piece?.spin||0)>=0)go(p,'redBoat');else art('chibi')
      break
    }
    case 'tune':tune();break
    case 'bell':bell();break
    case 'flute':case 'knock':echo(action);break
    case 'breeze':gust();break
    case 'boat':{
      if(!p.ride)break
      if(!ShanMotion.toggle(p.ride)){go(p,p.ride.id);p.ride.still=false}
      p.stamp='';break
    }
    case 'embark':{
      const deck=boarding.embark(p,arg,elapsed)
      if(deck)fly(p,deck)
      break
    }
    case 'spot':go(p,arg);break
    case 'work':
      if(arg==='qin')go(p,['qinRock','boPlayer','ziListener','attendant'].includes(p.chosen)?'playBoya':'playQin')
      else if(homeArt[arg]){
        const from={x:e.clientX||W*.5,y:e.clientY||H*.5}
        if(arg==='qingming'&&p.ride?.id==='barge'){
          const [,x,y,zoom]=homeArt.qingming.points.find(([name])=>name==='过桥')
          art(arg,{id:arg,x,y,zoom,reveal:1},from)
        }else art(arg,null,from)
      }
      else if(DB[arg].kind==='文'||ShanWitness.current(arg))read(p,p.reading===arg?'':arg)
      else if(DB[arg].kind==='音')Listening.listen(DB[arg])
      else openWork(arg)
      break
    case 'entry':{
      const [id,index]=arg.split('.')
      if(booksFor(id)[index])visit({type:'page',title:'课本原页',id,entry:+index})
      break
    }
    case 'witness':{
      const target=lookup[arg]
      // Keep evidence beside its place. When visiting a distant site,
      // leave the document at its exact line for the return journey.
      if(target&&p.reading&&(p.at.desk||target.desk||!target.works.includes(p.reading)||arg==='commute'&&p.reading==='railway')){
        save(p,true)
        read(p,'')
        fly(p,placePose(target),arg,false)
      }else go(p,arg)
      break
    }
    case 'detail':detail(+arg);break
    case 'seek':silk.approach(+arg);break
    case 'play':Listening.listen(DB[arg]);break
    case 'respond':listenAcross(p,e);break
    case 'again':Listening.again();break
    case 'end':Listening.close();break
    case 'flood':{
      p.chosen='zhao'
      p.goal.highWater=p.goal.highWater?0:1
      p.stamp='';touch()
      break
    }
    case 'weather':{
      const cue=ShanRead.cues.westWeather[p.goal.wet>.5?0:1]
      // A change of weather does not move the observer or turn the page.
      save(p);p.goal.wet=p.goal.wet>.5?0:1;p.choice={...cue,place:p.stamp};p.stamp=''
      break
    }
    case 'verse':read(p,arg);break
    case 'look':follow(artwork?silk.page:p,e.target.closest('[data-cue]'));break
    case 'closeText':read(artwork?silk.page:p,'');if(artwork)silk.draw();break
    case 'study':
      if(arg==='autumn')visit({type:'object',id:arg,state:{study:true}})
      else openWork(arg)
      break
    case 'leave':leaveSilk();break
    case 'inspect':visit({type:'object',id:artwork.id,state:{x:artwork.x,y:artwork.y,zoom:artwork.zoom}});break
    case 'wholeArt':silk.full();break
    case 'centuries':centuries();break
    case 'wipe':artwork.reveal=artwork.reveal===1?.5:1;silk.draw();break
    case 'era':visitEra(p,+arg);break
    case 'glance':enterView(p);break
    case 'echo':encounter(p,+arg);break
   }
 }
 const stops=new Set(['centuries','embark','printed','respond','glance','echo','thread','closeLeaf','spot','work','verse','look','weather','fold','home','wide','era','detail','witness','leave','inscribed','unfold','wholeArt','release','closeText','back'])
 listen(container,'click',e=>{
   if(e.target.closest('[data-do="about"]'))toggleTools(false)
   const b=e.target.closest('[data-shan]')
   if(!b)return
   if(e.shiftKey&&!artwork&&!gather.active&&views.length===1){
     const other=beside.alternative(e,active())
     if(other){wake();trail.step(()=>keepBeside(other));return}
   }
   const cmd=b.dataset.shan,key=cmd.split(':')[0]
   if(['wipe','seek','closer','boat','flip','windows','clay','water','flood','out','in'].includes(key))changed()
   if(stops.has(key))trail.step(()=>act(e,cmd),['release','closeText','closeLeaf','back','leave'].includes(key))
   else act(e,cmd)
 })
 function paneAt(e){
   const {left,top}=container.getBoundingClientRect()
   if(artwork)return activeIndex
   return views.length===1||(stacked?e.clientY-top<H*.5:e.clientX-left<W*.5)?0:1
 }
 function under(e){
   activeIndex=paneAt(e)
   return active()
 }
 function playBell(p,selection,face){
   const {bell,pan}=selection
   const main=bell[3],side=bell.sideHz
   if(!soundOn)sound(true)
   if(!soundOn||!ear)return
   ear.strike(face?side:main,pan,face?main:side)
   bell[4](elapsed,face&&selection.face===2?2:face)
   // Even on a small screen, a second blow can be made on this exact bell.
   p.struckBell=selection
   bellPair.firstElementChild.textContent='中层选音　'+bell.code+'　·　测音合成'
   strikeKeys.forEach((key,i)=>{
     key.dataset.sounding=String(i===(face?1:0))
     key.lastElementChild.textContent=(i?side:main).toFixed(1)+' Hz'
   })
   touch()
 }
 function music(p,u,v){
   if(hypot(p.at.x+1080,p.at.z)>25||p.at.span>34)return false
   const zone=world.zones.find(a=>a.name==='金石')
   let best=max(16*DPR,p.height*.48*world.vision.camera.zoom/p.at.span),selection=null
   for(const bell of zone.model?.bells||[]){
     for(const [face,[x,y,z]] of bell.marks.entries()){
       const hit=world.project(zone.x+x,zone.y+y,zone.z+z)
       if(!hit.visible)continue
       const distance=hypot((hit.u-u)*p.width,(hit.v-v)*p.height)
       if(distance<best){selection={bell,face,pan:hit.u*1.7-.85};best=distance}
     }
   }
   if(!selection)return false
   playBell(p,selection,selection.face)
   return true
 }
 function tap(p,e){
   const [u,v]=localPoint(p,e)
   world.pose(p.at,p.left,p.width,p.height,DPR)
   if(p.at.desk){
     const shop=deskAt(p)
     if(p.chosen==='press'&&shop&&ShanImpression.recognise(shop.status())&&ShanThrough.onSheet(world,u,v))return printedScene(p)
     if(p.chosen==='boneFlute')return playBone(shop?.tap(world.vision.camera,u,v))
     shop?.tap(world.vision.camera,u,v);touch();return
   }
   if(p.at.piece?.kind==='clay'){
     const hit=world.hearth.model?.pick?.(world.vision.camera,u,v)
     return hit?pour(p):clayView(p,'all')
   }
   if(p.at.piece){
     const hit=world.studio.model?.pick(world.vision.camera,u,v)
     if(hit?.leaf!=null)return shutters(p,hit.leaf)
     if(!hit||p.at.piece.name!=='all')return inspect(p,'all')
     const {x,z}=hit.point
     return inspect(p,x<-.205?'people':x>.249?'stern':z>0?'left':'right')
   }
   const instrument=playing.reach(p,e)
   if(instrument)return go(p,instrument)
   if(music(p,u,v))return
   if(p.ride){if(!ShanMotion.toggle(p.ride)){go(p,p.ride.id);p.ride.still=false};p.stamp='';return}
   if(!p.peeling&&p.incline>.75&&p.entire&&!p.flight&&v<.477)return enterView(p)
   if(p.entire&&!p.glimpse?.pan&&ShanCourse.leafPoint(p,u,v))return enterView(p)
   if(p.at.span<80&&(abs(p.at.z-255)<60)){
     const dock=pick(p,u,v)?.access
     if(dock==='nets'||dock==='wharf')return go(p,dock)
   }
   const craft=boarding.pick(p,u,v,elapsed,DPR)
   if(craft!=null)return fly(p,boarding.approach(p,craft,elapsed))
   if(p.at.span>440&&abs(p.at.yaw)<.28&&v>.16&&v<.87){
     const left=world.project(eras[0][0],6,15).u,right=world.project(eras.at(-1)[0],6,15).u
     if(u<left-(right-left)/16||u>right+(right-left)/16)return
     if(sameSight(p,u,v))return enterView(p)
     const target=ShanCourse.vista(world,u,v)
     return visitEra(p,target.era,target.to)
   }
   const nearTrain=p.at.span<180&&abs(p.at.x-scroll.bridge)<233
   const nearPot=p.at.span<18&&abs(p.at.x+1462)<20
   const nearHall=p.at.span<17&&hypot(p.at.x-218,p.at.z-6)<17
   const nearPine=p.at.span<14&&hypot(p.at.x-267,p.at.z-51)<15
   const nearSea=p.at.span<22&&hypot(p.at.x+820,p.at.z-265)<24
   const stoneSeat=p.at.span<14&&hypot(p.at.x-782,p.at.z-218)<14
   const inGorge=abs(p.at.x+112)<103&&p.at.z<42&&p.at.span<125
   if(inGorge){
     const object=pick(p,u,v)
     if(['baidi','skiff'].includes(object?.access))return go(p,object.access)
   }
   const nearPress=p.at.span<17&&hypot(p.at.x-382.263,p.at.z-30.64)<14
   if(p.stamp==='marshFlute'&&pick(p,u,v)?.access==='boneFlute')return go(p,'boneFlute')
   const nearGrain=p.at.span<22&&hypot(p.at.x+868,p.at.z+51)<19
   const contact=(nearGrain||nearPress||nearHall||nearTrain||nearPot||nearPine||nearSea||stoneSeat)?pick(p,u,v):null
   if(nearGrain&&contact?.access==='grainMeasure')return go(p,'grainMeasure')
   if(nearPress&&['press','print'].includes(contact?.access))return go(p,contact.access)
   if(stoneSeat&&['boPlayer','ziListener','attendant','playBoya'].includes(contact?.access))return go(p,contact.access)
   if(nearPine&&['pineGreen','pineRed','playQin'].includes(contact?.access))return go(p,contact.access)
   if(nearSea&&contact?.access==='compass')return go(p,'compass')
   if(nearHall&&contact?.access&&lookup[contact.access]?.epoch==='南唐')return go(p,contact.access)
   if(contact?.access==='train')return fly(p,placePose(lookup.train,null,p),'train',true,null,ShanRail.board?.(elapsed))
   if(contact?.access==='bowl')return go(p,'bowl')
   // Touching the photographed patch takes precedence over a nearby
   // address only when the traveller is actually standing by the rock.
   if(p.at.span<9&&hypot(p.at.x+1312.5,p.at.z+50)<9){
     const hit=pick(p,u,v)
     if(hit?.photo)return art(hit.folio,hit.photo,{x:e.clientX,y:e.clientY})
   }
   const closest=ShanCourse.destination(p,world,u,v)
   if(closest)return go(p,closest.id)
   const pt=contact||pick(p,u,v)
   if(!pt)return
   if(p.at.span<=3.15&&hypot(pt.x-1285,pt.z-69)<.101&&abs(pt.y-1.55)<.16)
     return go(p,'peach')
   if(p.at.span<9&&hypot(pt.x-13.15,pt.z+82)<1.64&&pt.y>3.94){
     toastCup();return
   }
   if(pt.access&&p.at.span<14)return go(p,pt.access)
   if(pt.folio&&homeArt[pt.folio])return art(pt.folio,pt.photo||null,{x:e.clientX,y:e.clientY})
   if(p.at.span<25&&abs(pt.x-585)<4.1&&abs(pt.z-107)<1.12&&pt.y>.15){
     if(p.at.span>5.6)return go(p,'redBoat')
     echo(pt.x>585.28&&pt.y>.88?'flute':'knock');return
   }
   if(p.at.span<56&&hypot(p.at.x-184,p.at.z-129)<31){
     if(hypot(pt.x-174,pt.z-92.5)<9){bell();return}
     if(abs(pt.y)<.15||hypot(pt.x-186.95,pt.z-130.34)<.64){gust();return}
     if(hypot(pt.x-184,pt.z-130)<5.4&&p.at.span>6){
       const cue=ShanRead.cues.maple[1]
       return fly(p,pose(lookup.nightBell.glances[cue.key]),'nightBell',true,cue)
     }
   }
   if(p.at.span<53&&Math.abs(pt.y)<.2&&hypot(p.at.x-32,p.at.z-315)<48){
     const here=world.zones.find(v=>v.name==='春江')
     here.model?.ripple(elapsed,pt.x-here.x,pt.z-here.z)
     if(soundOn)ear?.drop((u-.5)*1.6)
     return
   }
   if(p.at.span<53&&Math.abs(pt.y)<.15&&hypot(p.at.x-302,p.at.z-153)<24){
     const here=world.zones.find(v=>v.name==='寒江')
     here.model?.ripple(elapsed,pt.x-here.x,pt.z-here.z)
     ear?.drop((u-.5)*1.6)
     return
   }
   if(p.at.span<=6.5){
     const a=p.at,dist=world.frame(a).reach
     const dx=pt.x-a.x-sin(a.yaw)*dist,dz=pt.z-a.z-cos(a.yaw)*dist
     const k=min(1,3.25/max(.1,hypot(dx,dz)))
     shift(p,(dx*cos(a.yaw)-dz*sin(a.yaw))*k,(dz*cos(a.yaw)+dx*sin(a.yaw))*k)
   }else{
     const a=p.at
     fly(p,pose([pt.x,pt.z,max(3.9,a.span*.215),a.yaw,a.pitch*.43]))
   }
 }
 const gap=pointers=>{let [a,b]=pointers.values();return hypot(a.x-b.x,a.y-b.y)}
 // A thumb on a floating inscription is still on the landscape. Let
 // ordinary taps reach the text, but two live contacts own the camera.
 listen(container,'pointerdown',e=>{
   if(host.inert||profile.contains(e.target))return
   if(!links.hidden){
     showProfile(false)
     if(e.pointerType==='touch'&&!e.target.closest('button,a,select'))return
   }
   const padInput=walkpad==='1'||walkpad!=='0'&&e.pointerType==='touch'
   if(padInput&&!pad)pad=foot.stepPad(container)
   // Pinching has priority until the first thumb actually pushes the pad.
   // Once walking, a second thumb can only look, never resize the scene.
   const walker=pad&&hands.get(active())
   if(walker?.step?.moving&&e.pointerType==='touch'&&!e.target.closest('button')){
     if(walker.pointers.size===1){
       container.setPointerCapture(e.pointerId)
       walker.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
     }
     return
   }
   if(beside.begin(e,active(),!artwork&&!gather.active&&views.length===1&&!hands.size&&!onInk.size))return
   if(e.target.closest('.shan-scroll,.shan-quality,.work-refs'))return
   if(gather.begin(e,active(),!artwork&&views.length===1&&!hands.size&&!onInk.size))return
   const p=views[paneAt(e)]
   const previousHand=hands.get(p),pointers=previousHand?.pointers||new Map()
   const pending=Array.from(onInk).filter(([,point])=>point.p===p)
   if(e.target.closest('button')){
     if(e.pointerType!=='touch'||artwork||!e.target.closest('.shan-pins,.shan-verse,.shan-crest,.shan-dates,.shan-resonance,.shan-brush-note,.shan-works,.shan-position'))return
     if(!pointers.size&&!pending.length){
       onInk.set(e.pointerId,{x:e.clientX,y:e.clientY,p})
       return
     }
   }
   if(e.pointerType==='touch'){
     for(const [id,point] of pending){
       try{container.setPointerCapture(id);pointers.set(id,point)}catch{}
       onInk.delete(id)
     }
   }
   if(pointers.size>=2)return
   wake();toggleTools(false)
   activeIndex=views.indexOf(p)
   container.setPointerCapture(e.pointerId)
   if(!artwork&&p.at.hand&&playing.begin(e,p))return
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   const interrupting=!!p.flight
   const unrolled=!artwork&&p.entire&&!p.flight
   recite.release(p)
   if(!artwork&&!unrolled)commit(p)
   else if(artwork)silk.stop()
   else {intro=false;touch()}
   const rect=container.getBoundingClientRect()
   endHand(previousHand)
   const controller={p,pointers,unrolled,saved:interrupting,down:performance.now(),secondary:e.shiftKey||e.button===2,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,move:pointers.size>1,gap:pointers.size>1?gap(pointers):0,
    rotate:e.shiftKey||e.button===2||p.at.span<7.5,
    wipe:artwork&&artwork.reveal<1&&abs(e.clientX-rect.left-W*artwork.reveal)<40}
   hands.set(p,controller)
   if(!artwork&&!controller.secondary&&pointers.size===1)controller.rig=ShanMast.begin(p,e)
   if(!interrupting&&!artwork&&!controller.secondary&&pointers.size===1)
     controller.puppet=world.theatre?.model?.begin(p,e)
   if(padInput&&!interrupting&&pointers.size===1&&!controller.secondary&&!controller.rig&&!controller.puppet&&
       e.button===0&&onFoot(p))pad.offer(controller,e,rect)
   container.classList.add('dragging')
 })
 listen(container,'pointermove',e=>{
   const hit=onInk.get(e.pointerId)
   if(hit){hit.x=e.clientX;hit.y=e.clientY}
   if(beside.move(e)){touch();return}
   if(gather.move(e)){touch();return}
   if(onInk.has(e.pointerId))return
   if(playing.move(e)){touch();return}
   const c=handOf(e.pointerId)
   if(!c){
     if(!guided||e.pointerType!=='mouse'||e.buttons||views.length!==1||!tools.hidden||
       artwork||gather.active||!active().entire||active().flight||!e.target.closest('.shan-pane,canvas')||
       e.target.closest('button,.shan-ink'))return
     const p=active(),[u,v]=localPoint(p,e)
     if(v<.1||v>.82||ShanCourse.leafPoint(p,u,v))return
     world.pose(p.at,p.left,p.width,p.height,DPR,p.incline)
     const i=ShanCourse.region(world,u),bank=ShanCourse.bankAt(p,v,p.bank)
     if(!p.traceEra||i!==p.period||bank!==p.bank){ShanCourse.point(p,i,bank);touch()}
     return
   }
   const {p,pointers}=c
   // A browser reports one finger at a time. Measuring against c.x
   // measures across the whole pinch whenever the other finger moves.
   const last=pointers.get(e.pointerId)
   const dx=e.clientX-last.x,dy=e.clientY-last.y
   c.x=e.clientX;c.y=e.clientY
   pointers.set(e.pointerId,{x:c.x,y:c.y})
   if(c.step){
     if(e.pointerId!==c.step.id){
       turn(p,-dx*3/paneH,dy*1.65/paneH);touch();return
     }
     if(!pad.push(c,e))return
     if(!c.saved){save(p);c.saved=true}
     c.move=true;p.el.classList.add('strolling')
     touch();return
   }
   if(hypot(c.x-c.startX,c.y-c.startY)>4)c.move=true
   if(pointers.size>1){
     const d=gap(pointers)
     // Browsers dispatch a move for each finger separately. A barely
     // drifting thumb must not reverse a pinch or jump out of the scroll.
     // Retain the last effective distance so very slow pinches accumulate.
     if(!artwork&&!p.goal.desk&&c.gap>2&&abs(d-c.gap)<max(1.5,d*.005))return
     if(d>2&&c.gap>2){
       if(artwork){
         const [a,b]=pointers.values()
         silk.gesture(dx*.5,dy*.5,d/c.gap,(a.x+b.x)*.5,(a.y+b.y)*.5)
       }
       else{
         const [a,b]=pointers.values()
         const middle=localPoint(p,{clientX:(a.x+b.x)*.5,clientY:(a.y+b.y)*.5})
         if(p.goal.desk){c.sort=false;setDesk(p,dx*.5,dy*.5,d/c.gap,middle)}
         else zoom(p,c.gap/d,middle)
       }
     }
     c.gap=d;c.move=true;return
   }
   if(!c.move)return
   if(!artwork&&p.at.desk){
     if(c.sort==null)c.sort=moveType(c,'start')
     if(c.sort)moveType(c,'move',e)
     else setDesk(p,dx,dy,1,localPoint(p,e))
     return
   }
   if(c.puppet){c.puppet.drag(e);touch();return}
   if(c.rig&&ShanMast.drag(c.rig,e)){touch();return}
   if(!artwork&&p.ride?.id==='skiff'&&!p.flight){
     if(c.drifting==null)c.drifting=c.startY-container.getBoundingClientRect().y-p.top/DPR>paneH*.615&&abs(c.y-c.startY)>1.15*abs(c.x-c.startX)
     if(c.drifting){
       p.ride.still=true
       p.ride.m=ShanChannel.along(p.ride.m,dy*143/paneH)
       const helm=p.works.querySelector('[data-shan="boat"]')
       if(helm&&helm.textContent!==ShanMotion.label(p.ride))helm.textContent=ShanMotion.label(p.ride)
       touch();return
     }
   }
   if(artwork){
     if(c.wipe){artwork.reveal=limit(e.clientX/W,.035,.965);silk.draw()}
     else silk.gesture(dx,dy)
     return
   }
   touch()
   if(c.unrolled&&p.entire&&(!guided||!p.traceEra)){
     if(!c.move)return
     // Waiting before a drag must never opt the reader into a second camera.
     c.glance??=c.secondary||(guided&&performance.now()-c.down>440)
     if(!c.glance){
       save(p);commit(p);clearStage(p);c.saved=true;c.unrolled=false
     }
   }
   if(c.unrolled&&p.entire){
     const [u,v]=localPoint(p,e)
     world.pose(p.at,p.left,p.width,p.height,DPR,p.incline)
     const [a,b]=localPoint(p,{clientX:c.startX,clientY:c.startY})
     // In the upper half of a tall sheet let a thumb turn from hills to
     // water at the current date. The lower landscape still spans time.
     if(p.incline>.5&&b<.51&&abs(c.y-c.startY)>abs(c.x-c.startX)*.88){
       c.bank??=p.bank;c.period??=p.period
       ShanCourse.point(p,c.period,limit(c.bank+round((v-b)*6.3),0,2))
     }else{
       const bank=p.incline>.5&&b<.51?1:ShanCourse.bankAt(p,v,p.bank)
       ShanCourse.point(p,ShanCourse.region(world,u),bank)
     }
     return
   }
   if(p.goal.piece){
     held(p.goal).gesture(p.goal,dx/(p.width/DPR),dy/paneH,1);return
   }
   if(!c.saved&&!c.foot&&!p.ride){save(p);c.saved=true}
   if(c.foot&&foot.steer(c.foot,p.goal,dx*3/paneH,dy*1.65/paneH))return
   if(c.rotate)turn(p,-dx*3/paneH,dy*1.65/paneH)
   else if(!unfurl(p,-dx/paneW,-dy/paneH,c.startX/paneW))shift(p,-dx*p.at.span/paneH,-dy*p.at.span/paneH*(p.at.span>700?.88:1.76))
 })
 function drop(e){
   if(beside.drop(e)){onInk.delete(e.pointerId);wake();touch();return}
   if(gather.drop(e)){onInk.delete(e.pointerId);wake();touch();return}
   if(onInk.delete(e.pointerId))return
   if(playing.has(e.pointerId)){playing.finish(e.pointerId);return}
   const c=handOf(e.pointerId)
   if(!c)return
   const {pointers}=c
   pointers.delete(e.pointerId)
   if(c.step?.id===e.pointerId){
     if(c.step.moving)changed()
     pad.stop(c)
   }
   if(c.puppet){
     c.puppet.release(!c.move&&e.type==='pointerup')
     c.puppet=null;c.move=true;touch()
   }
   ShanMast.release(c.rig)
   if(c.sort)moveType(c,e.type==='pointerup'?'end':'cancel',e)
   if(pointers.size){
     const remaining=pointers.values().next().value
     c.x=remaining.x;c.y=remaining.y;c.gap=0;c.move=true
     return
   }
   hands.delete(c.p)
   if(!c.move&&e.type==='pointerup'&&e.button===0){
     activeIndex=views.indexOf(c.p)
     trail.step(()=>{
       if(!artwork)tap(c.p,e)
       else detail(silk.hit(e.clientX,e.clientY))
     })
   }
   c.p.el.classList.remove('strolling')
   if(!hands.size)container.classList.remove('dragging')
 }

 listen(container,'pointerup',drop);listen(container,'pointercancel',drop)
 listen(container,'contextmenu',e=>e.preventDefault())
 listen(container,'wheel',e=>{
   if(profile.contains(e.target))return
   if(!links.hidden)showProfile(false)
   if(e.target.closest('.shan-scroll,.shan-quality,.work-refs'))return
   if(gather.active||beside.active){e.preventDefault();return}
   e.preventDefault();changed()
   const p=under(e);toggleTools(false);wake()
   recite.release(p)
   if(p.at.desk&&!artwork){
     setDesk(p,-e.deltaX,0,exp(limit(-e.deltaY*(e.ctrlKey?.011:.0028),-.5,.5)),localPoint(p,e))
     return
   }
   if(p.at.hand&&!artwork){
     if(p.fretMode==='open'||p.fretMode==='roll'){
       p.goal.detail=limit(p.goal.detail-e.deltaY*.003,0,1)
       if(p.fret)p.fret.menu.querySelector('[data-shan=closer]').textContent=p.goal.detail>.5?'看全琴':'近弦'
     }
     return
   }
   const k=e.deltaMode===1?16:1
   if(artwork){
     silk.gesture(-e.deltaX*k,0,exp(limit(-e.deltaY*k*(e.ctrlKey?.008:.0018),-.58,.58)),e.clientX,e.clientY);return
   }
   if(p.goal.piece){
     held(p.goal).gesture(p.goal,e.deltaX*k*.001,0,exp(limit(e.deltaY*k*.00295,-.56,.56)));touch();return
   }
   if(abs(e.deltaX)>abs(e.deltaY)*.75||e.shiftKey){
     if(guided&&p.entire&&!p.flight&&p.traceEra){
       const now=performance.now()
       if(!p.sliding||now-p.sliding.t>310)p.sliding={x:p.period}
       p.sliding.t=now
       p.sliding.x=limit(p.sliding.x+(e.deltaX||e.deltaY)*k/max(68,paneW*.088),0,eras.length-1)
       ShanCourse.point(p,round(p.sliding.x),p.bank)
       touch()
     }else{
       if(p.entire)save(p)
       commit(p)
       if(!unfurl(p,(e.deltaX||e.deltaY)*k/paneW,0,e.clientX/paneW))shift(p,(e.deltaX||e.deltaY)*k*p.at.span/paneH,0)
     }
   }else zoom(p,exp(limit(e.deltaY*k*(e.ctrlKey?.012:.00295),-.58,.58)),localPoint(p,e))
 },{passive:false})
 listen(window,'keydown',e=>{
   if(host.inert||profile.contains(e.target)||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,textarea,select,[contenteditable]'))return
   const k=e.key.toLowerCase()
   if(gather.active||beside.active)return
   if(artwork&&k==='0'&&!e.repeat){e.preventDefault();trail.step(centuries);return}
   if(artwork&&!silk.page.body){
     const dx=(Number(k==='arrowleft')-Number(k==='arrowright'))*W*.15
     const dy=(Number(k==='arrowup')-Number(k==='arrowdown'))*H*.15
     const scale=k==='+'||k==='='?1.23:k==='-'?.81:1
     if(dx||dy||scale!==1){silk.gesture(dx,dy,scale);e.preventDefault()}
     return
   }
   if(!artwork&&playing.key(active(),e)){e.preventDefault();touch();return}
   const text=artwork?silk.page.body:active().leaf?.body||active().body
   if(text&&!document.body.classList.contains('zen')){
     // Reading keys stay with the poem even when a tap in the margin
     // moved focus to the canvas (notably Safari and touch keyboards).
     if(['arrowdown','arrowup','home','end','pageup','pagedown'].includes(k)){
       e.preventDefault()
       const step=k.startsWith('arrow')?parseFloat(getComputedStyle(text).lineHeight):text.clientHeight*.78
       if(k==='home'||k==='end')text.scrollTop=k==='home'?0:text.scrollHeight
       else text.scrollTop+=k.endsWith('up')?-step:step
       return
     }
     if(artwork||e.target.closest('.shan-scroll'))return
   }
   const target=active()
   if(!artwork&&target.entire&&!target.flight&&views.length===1){
     if(k.startsWith('arrow')){
       e.preventDefault()
       const dx=Number(k==='arrowright')-Number(k==='arrowleft')
       const dz=Number(k==='arrowdown')-Number(k==='arrowup')
       const index=limit((target.period)+dx,0,eras.length-1)
       ShanCourse.point(target,index,limit((target.bank)+dz,0,2))
       wake();touch();changed();return
     }
     if(k==='enter'&&!e.target.closest('button')){
       e.preventDefault();wake()
       const region=target.period,bank=target.bank
       if(target.inEcho){
         trail.step(()=>encounter(target,region));return
       }
       const site=ShanCourse.scene(region,bank).site
       ShanCourse.point(target,region,bank)
       trail.step(()=>go(target,site.id))
       return
     }
   }
   if(active().goal.piece&&k.startsWith('arrow')){
     recite.release(active())
     const x=Number(k==='arrowright')-Number(k==='arrowleft')
     const y=Number(k==='arrowdown')-Number(k==='arrowup')
     e.preventDefault();held(active().goal).gesture(active().goal,.024*x,.039*y,1);touch();return
   }
   if(['arrowleft','arrowright','arrowup','arrowdown','a','w','s','d','q','e','shift'].includes(k)){
     if(k!=='shift'){e.preventDefault();wake()}
     keys.add(k)
   }
   if(k==='0'&&!e.repeat)trail.step(()=>wide(active()))
   if(k==='f'&&!e.repeat)trail.step(fold)
   if(k==='='||k==='+')zoom(active(),.68)
   if(k==='-')zoom(active(),1.46)
   if(k==='home'&&!e.repeat)trail.step(()=>homeView(active()))
 })
 listen(window,'keyup',e=>{if(keys.delete(e.key.toLowerCase())||e.key==='-'||e.key==='+'||e.key==='=')changed();playing.up(e)})
 function interrupt(){
   recite.stop();stillWind()
   keys.clear();playing.stop();onInk.clear();gather.reset();beside.cancel()
   for(const c of hands.values())endHand(c)
 }
 listen(window,'blur',interrupt)
 listen(container,'lostpointercapture',e=>{if(handOf(e.pointerId))drop(e)})
 listen(canvas,'webglcontextlost',()=>{
   rendering=false;cancelAnimationFrame(raf)
   window.ShanMusicEar?.dispose();views.forEach(p=>window.ShanMusicRoom?.close(p));interrupt();observer.abort();ro.disconnect();ear?.dispose();releaseSound();silk.destroy()
   openingError=Error('三维画面已中断')
   world=null
   unavailable(container,'三维画面已中断，请重新载入')
 })
 listen(document,'visibilitychange',()=>{quality.reset();if(document.hidden)interrupt();if(soundOn)ear?.enable(!document.hidden)})
 const ro=new ResizeObserver(resize)
 ro.observe(container)
 function tick(now){
   if(!rendering)return
   raf=requestAnimationFrame(tick)
   const dt=limit((now-previous)/1000,.001,.09)
   if(document.hidden||host.inert){
     if(pad)for(const c of hands.values())if(c.step)endHand(c)
     quality.reset();previous=now;return
   }
   // Maintain the same clock and motion in both folds. Spare the GPU when
   // contemplating a still image or leaving a view open on a projector.
   const still=!hands.size&&now-lastAction>4800&&
     !views.some(v=>v.flight||v.ride&&!v.ride.still||v.at.craft!=null||v.at.hand||v.panTo)
   const delay=artwork&&artwork.reveal===1&&still?80:artwork?46:reduce?62:still?30:15
   if(!dirty&&now-previous<delay)return
   if(quality.sample(now,delay===15&&first&&now-first>950)){
     qualityLabel();buffer();dirty=true
     toast(quality.tier?'为保持流畅，已自动切换到'+quality.name+'画质，可在书案中调整':'已自动恢复原画质')
   }
   previous=now;elapsed+=dt
   const extra=beside.settle(now)
   if(extra)trail.step(()=>keepBeside(extra))
   const paired=gather.settle(now)
   if(paired)trail.step(()=>pairOf(paired))
   for(const c of hands.values())stroll(c,now,dt)
   walk(dt)
   if(!artwork){
     const q=active()
     const additional=q.entire&&q.traceEra&&views.length===1&&q.width/q.height<.936&&q.flight
     world.approach(additional?pose(ShanCourse.portrait(q).view):q.goal,reduce?null:q.at,dt)
   }
   // A solid sheet covers the entire canvas after the opening animation.
   // Continue tracking the clock and the listener, but don't shade a hidden
   // city. A translucent hanging, a wipe or a return needs the live view.
   const covered=artwork?.reveal===1&&ink.classList.contains('open')&&
     !ink.classList.contains('hung')&&!ink.getAnimations().length
   const practice=playing.prepare(views,now,!!artwork)
   ear?.practice(!!practice)
   // Both perspectives see a vessel at the exact same model time,
   // regardless of whether the passenger occupies the first or second leaf.
   for(const p of views)if(!artwork&&p.ride&&!p.ride.joining&&!p.flight&&ShanMotion.next(p.ride,dt))p.stamp=''
   for(const p of views){
     p.elapsed=elapsed
     if(p.ride?.joining)ShanMotion.attach(p.ride,p.goal,elapsed)
     boarding.follow(p,elapsed)
     const moving=change(p,now,dt)
     boarding.sync(p,elapsed)
     if(p.ride?.joining){
       if(hypot(p.at.x-p.goal.x,p.at.z-p.goal.z,p.at.span-p.goal.span)<.109)delete p.ride.joining
     }
     if(p.ride&&!p.ride.joining&&!p.flight){
       for(const a of [p.at,p.goal])ShanMotion.attach(p.ride,a,elapsed)
     }
     if(p.peeling){
       p.peeling.progress=ease(limit((now-p.peeling.start)/480,0,1))
       if(p.peeling.progress>=1||views.length>1){p.peeling=null;p.fromBridge=null}
     }
     p.incline=gather.active?gather.draw(now,DPR,elapsed):views.length===1?ShanCourse.foldedGaze(p,world,now,DPR,elapsed,reduce,arrival):0
     const loan=beside.active&&beside.draw(p,now,DPR,elapsed)
     const fromRidge=p.flight?.fromRidge
     const layered=views.length===1&&p.flight?.inlay&&ShanThrough.frame(p,world,DPR,now,elapsed)
     const v=layered||world.pose(p.peeling?.from||(fromRidge||p.flight?.fromLife?p.flight.from:p.at),p.left,p.width,p.height,DPR,p.incline)
     p.el.classList.toggle('white-river',v.frost>.62||v.bareInk>.67)
     if(views.length===1)container.classList.toggle('white-river',v.frost>.62||v.bareInk>.67)
     v.split=views.length>1;v.bottom=p.bottom
     v.sight=p.flight?.sight||p.latch?.subject?.id||p.chosen||p.pullback?.sight
     if(loan){v.beside=loan;beside.narrow(p,v,DPR)}
     if(gather.active)v.fan=p.fan
     else if(views.length===1&&p.glimpse?.eye&&p.glimpse.opacity>0)v.second=p.glimpse
     const inspectEra=p.entire&&(p.traceEra||p.incline>.4)
     const position=p.period
     const siteX=eras[position][0]
     const amount=reduce?1:1-exp(-dt*10.1)
     p.surveyX=between(p.surveyWeight>.015?p.surveyX:siteX,siteX,amount)
     p.surveyWeight=between(p.surveyWeight||0,Number(!!inspectEra),amount)
     v.surveyX=p.surveyX;v.surveyWeight=p.surveyWeight
     if(v.springMoon>.002)v.cadence=ear?.cadenceNow()
     const nearby=nearest(p)
     const here=p.flight?p.chosen:nearby?.id
     p.quiet=here==='autumn'||(p.choice?.hush===true&&here===p.choice.place)
     p.hush=between(p.hush,Number(p.quiet),1-exp(-dt*6.8))
     // At the bridge and aboard its barge each fold sees the same
     // crew and tackle. Only a view actually on board can steer it.
     const companion=views.length===2?views[1-views.indexOf(p)].ride:null
     const boat=companion?.id==='skiff'&&abs(v.x+112)<112&&v.z<50?companion:companion?.id==='barge'&&abs(v.x-410)<147&&abs(v.z)<127?companion:null
     if(!covered)world.render(elapsed,dt,v,{incline:p.incline,spread:p.peeling?p.peeling.progress:fromRidge?ease(limit((now-p.flight.start)/p.flight.duration,0,1)):0,moving,ride:p.flight?.train||p.ride||p.latch?.vessel||boat||p.moored,hush:p.hush,force:dirty||views.length>1||!first})
     hud(p,now,nearby)
     setInk(p,now,moving)
     if(!artwork)playing.update(p,now)
     if(!p.flight&&p.listenFor){
       if(p===active())p.listenFor()
       p.listenFor=null
     }
     if(p.after&&!p.flight){
       const f=p.after;p.after=null
       const hit=world.project(...f.pin)
       art(f.id,f.state||null,{x:(p.left+p.width*(hit.visible?hit.u:.5))/DPR,y:(p.top+p.height*(hit.visible?hit.v:.5))/DPR})
       trail.settle()
     }
   }
   if(vision.uniforms.passing.value<0||vision.uniforms.passing.value>.75)
     container.classList.remove('through-silk')
   first||=now
   const p=active(),scale=p.at.span
   const listening=gather.ear||p.flight?.inlay?.dominant||(p.incline>.5&&p.ridgeAt?p.ridgeAt:
     p.glimpse?.opacity>.51&&p.glimpse.eye?p.glimpse.eye:
     p.entire&&(p.traceEra)?ShanCourse.era(p.period):p.at)
   if(wind&&(!wind.button.isConnected||!wind.button.getClientRects().length||window.Listening?.isPlaying()))stillWind()
   const readingAloud=recite.tick()
   if(soundOn)ear?.pose({...listening,wind:!!wind||readingAloud,elapsed,shadowTime:world.theatre?.model?.clock(elapsed),manualShadow:world.theatre?.model?.manual(),channelSpeed:p.ride?.id==='skiff'&&!p.ride.still?ShanChannel.cruise(p.ride.m):0,paper:artwork?.reveal===1,rail:p.ride?.id==='train'?p.ride:null,surf:world.surfSound(elapsed,listening),tide:world.waterSound(elapsed,listening),...world.land.reach(listening.x),grove:world.grove?.model?.status(),hooves:world.countryside.hooves},p.quiet)
   const duet=ear?.cadenceNow()
   if(duet&&!views.some(q=>hypot(q.at.x-32,q.at.z-315)<123&&q.at.span<126))ear.cadence().stop()
   for(const q of views)if(q.tuneButton){
     const title=duet?'停奏':'听鱼咬尾'
     if(q.tuneButton.textContent!==title)q.tuneButton.textContent=title
   }
   if(writeAt&&now>=writeAt&&!hands.size&&!keys.size&&!p.flight&&!p.after){
     writeAt=0;trail.settle()
   }
   showMusic()
   legend.hidden=!intro&&!p.entire||views.length>1||!!p.flight||!!p.weft
   if(pad?.needsHint){
     pad.hint(!hands.size&&onFoot(p)&&!document.body.classList.contains('zen'))
   }
   const recent=now-lastAction<4800
   const shadowStage=!p.flight&&['shadow','wings'].includes(p.stamp)
   if(shadowStage&&!p.reading&&!p.shadowHint&&views.length===1){
     p.shadowHint=true;p.hintUntil=now+4400
   }
   const atRope=p.ride?.id==='barge'&&p.ride.m>9&&p.ride.m<=20
   const street=scale<6.5&&p.stamp&&['market','bank','wayfarer','lane','bazaar'].includes(p.stamp)
   if(atRope&&!p.flight&&!p.firstLine&&!p.reading&&views.length===1){
     p.firstLine=true;p.hintUntil=now+5000
   }
   if(street&&!p.flight&&!p.firstWalk&&!p.reading&&views.length===1){
     p.firstWalk=true;p.hintUntil=now+3900
   }
   const drifting=p.ride?.id==='skiff'&&views.length===1
   if(drifting&&!p.firstDrift&&!p.flight&&!p.reading){p.firstDrift=true;p.hintUntil=now+4600}
   const atRack=p.stamp==='metal'&&!p.flight&&!p.reading&&!p.leaf&&!artwork&&views.length===1&&
     !p.el.classList.contains('in-museum')&&!p.works.classList.contains('expanded')&&!hands.size
   const atBells=atRack&&!p.struckBell&&recent
   const showPair=!!(atRack&&p.struckBell)
   if(bellPair.hidden===showPair)bellPair.hidden=!showPair
   const teaching=(atBells||(atRope||street||drifting||shadowStage)&&p.hintUntil>now)&&!p.reading&&!hands.size
   help.classList.toggle('street-hint',!!teaching)
   const msg=teaching&&shadowStage?(world.theatre?.model?.hint?.()||'拖动鹤颈或翅膀　·　停影细看'):teaching&&atBells?'示意钟架　·　下部正中听正鼓音，两旁听侧鼓音':teaching&&drifting?'拖动近处的水面　·　进退轻舟':p.mooring?'':p.at.craft!=null?(p.at.onDeck>.5?'拖动环顾　·　拉远离舟':'点船登舟　·　拖动离开'):teaching&&atRope?'向下拖桅索　·　松手交给船工':teaching?'按住前行　·　松手驻足　·　拖动环顾':intro?(matchMedia('(pointer:coarse)').matches?'左右展卷　 ·　 双指远近':'横拖展卷　 ·　 滚轮推近　 ·　 点景入画'):
       scale<6.8?'拖动环顾　·　按住前行':''
   if(help.textContent!==msg)help.textContent=msg
   help.hidden=!!p.reading||!!hands.size||!msg||views.length>1||!teaching&&(!recent||scale<88&&!!p.stamp)
   const full=p.entire&&!p.flight?.fromRidge&&!p.flight?.fromLife
   const wideText=full?(p.history.length?'回原处':'回卷首'):'全卷'
   if(wideButton.textContent!==wideText){
     setViewLabel(wideButton,full?'return':'wide',wideText,full?(p.history.length?'回到展卷之前':'回到开卷处'):'展开全卷（0）')
   }
   const foldedAway=full&&views.length===1&&!p.history.length
   wideButton.hidden=full&&!p.history.length
   const hideFold=foldedAway||views.length===1&&!!p.flight
   if(foldButton.hidden!==hideFold)foldButton.hidden=hideFold
   container.classList.toggle('opened',full||intro)
   top.classList.toggle('from-near',!!(full&&p.flight&&scale<810))
   container.classList.toggle('distant',scale>810&&views.length===1&&!full)
   container.classList.toggle('tall-scroll',p.incline>.5)
   gather.suggest(foldedAway&&!intro&&!p.weft&&!p.flight&&!artwork&&p.entire,now)
   const through=full&&views.length===1&&p.glimpse?.opacity>.27
   const crest=full&&views.length===1&&p.incline>.75&&!p.panTo&&!p.flight&&
     ((p.inEcho&&ShanResonance.find(p.weft,p.period))||ShanCourse.scene(p.period,p.bank))
   if(crest){
     const text=crest.title+'　·　'+crest.by
     if(crestNote.textContent!==text)crestNote.textContent=text
   }
   crestNote.hidden=!crest
   const browsed=p.incline>.5&&(p.traceEra||p.history.length>0||p.panTo)
   container.classList.toggle('second-gaze',!!(through||browsed))
   const showAvatar=(full||intro||scale>810)&&views.length===1&&!p.flight&&!p.reading&&!artwork&&!p.weft
   if(showAvatar===profile.hidden){
     profile.hidden=!showAvatar
     if(!showAvatar)showProfile(false)
   }
   const g=p.glimpse
   across.hidden=!through||!!g.pan||g.opacity<.51
   if(!across.hidden){
     if(across.dataset.era!==g.site.id||across.dataset.caption!==g.by){
       across.dataset.caption=g.by
       const {title:name,by:from}=g
       across.innerHTML='<b>'+name+'</b><small>'+from+'</small>'
       across.setAttribute('aria-label','走近'+name+'，'+from)
       across.dataset.era=g.site.id
     }
     across.style.left=100*(g.x+(g.x<.458?.275:-.276))+'%'
   }
   container.classList.toggle('idle',!recent&&!hands.size)
   dirty=false
 }
 resize()
 opening.forEach((data,i)=>{
   if(data.reading){
     const p=views[i]
     read(p,data.reading,data.mark)
     if(!data.mark&&data.anchor&&!ShanWitness.current(data.reading)){
       ShanAddress.locate(p.body,data.anchor)
       p.placeInText=ShanRead.bookmark(p.body)
     }
   }
   if(data.leaf)ShanThreads.unfold(views[i],data.leaf)
 })
 sound(soundOn&&initial.silent!==true)
 if(initial.cadence)tune(true)
 if(initial.listen){
   if(!soundOn)sound(true)
   if(initial.listen!=='tide')active().listenFor=initial.listen==='bell'?bell:()=>echo('flute')
 }
 const listenOnEntry=initial.track||initial.focus
 if(listenOnEntry&&DB[listenOnEntry]?.kind==='音'){
   // Only a deliberate visit through the book or search plays audio.
   Listening.arrive(DB[listenOnEntry],!!initial.fromSource)
 }
 if(initial.art)art(initial.art.id,initial.art)
 else if(homeArt[initial.focus])art(initial.focus)
 tick(performance.now())
 // Models are built for their own field of view, never on an idle timer.
 return {back,snapshot,go(id){go(active(),id)},fly(to){fly(active(),to)},fold,
  destroy(){window.ShanMusicEar?.dispose();views.forEach(p=>window.ShanMusicRoom?.close(p));recite.stop();stillWind();rendering=false;vision.stopImprint();playing.stop();cancelAnimationFrame(raf);observer.abort();ro.disconnect();silk.destroy();ear?.dispose();releaseSound();container.remove()}}
}
function authorInfo(){
 const authorCode='assets/gzh-qr.jpg'
 // 同站长卷回到本机或正式站的书桌。独立预览和随身卷的根目录没有书桌。
 const desk=location.protocol!=='file:'&&location.pathname.startsWith('/scroll/')?'/':'https://livebook.derekfuture.club/'
 return {desk,authorCode,project:'https://github.com/derekfuture/livebook',scan:'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 1h5v5H1zM12 1h5v5h-5zM1 12h5v5H1zM9 1v6M1 9h9v4h3m0-5v2h4v3m-8 2v2m3-1h5"/></svg>'}
}
function notes(){
 const {desk,authorCode,project,scan}=authorInfo()
 return `<section class="aboutbody shan-notes">
<header class="shan-colophon"><h1>山河人间</h1><small>德里克未来</small></header>
<nav class="shan-credits" aria-label="作品与作者">
 <a class="shan-home" href="${desk}" target="_blank" rel="noopener noreferrer">
  <span lang="en">LiveBook</span>
  <span>探索其他学科<small>数学、物理、化学、地理、英语</small></span>
  <svg aria-hidden="true" width="32" height="22" viewBox="0 0 32 22" fill="currentColor"><path d="M1 12Q9 9 27 10Q23 7 21 3Q26 8 31 11Q25 14 20 19Q22 15 27 11Q16 11 4 13Z"/></svg>
 </a>
 <details>
  <summary><span>公众号</span><span>德里克的 AI 教学实验室</span>
   ${scan}
  </summary>
  <img width="144" height="144" alt="公众号「德里克的 AI 教学实验室」二维码" src="${authorCode}">
  <small>在微信里搜公众号，或识别二维码</small>
 </details>
 <a href="${project}" target="_blank" rel="noopener noreferrer"><span lang="en">GitHub</span><span>LiveBook 项目源码</span>${icon('external',17)}</a>
</nav>
<details class="shan-guide"><summary>游卷指南</summary>
<p>横向展卷，看不同的年代。走入同一个时代，向山间、城里或海边去。</p>
${Object.keys(ShanRecitations).length?'<p>点朗读，画面会跟着读到的诗文走。有些句子可以点按跳读。自己拖动画面时，朗读继续，点「随诗入景」可恢复跟随。</p>':''}
<p>拖动山河游览，点年代题签进入当地景色。「全卷」可以退远。默认随手平移，缩放由你掌握。可在右上角书案开启「循景」，再悬停或按住拖动预览，也可用方向键挑选景色。把一个年代名拖到另一个，两处便可并看。</p>
<p>走近后可以纵向游览同一时期的别处。滚轮或双指改变远近。点楼台、舟船或题字可以走近，途中拖一下就能停下。来到人身边，拖动环顾，点地面或用方向键行走。</p>
<p>点题句或诗名就地展开全文。翻读时景色留在原处，点金色的句子才会移步。横向拖出一句，原文留在这里，另一半长卷就展开那句里的景色。地名也能拖开并看。收起再展开，仍在刚才读到的地方。点画名，拖动画卷。用「对照」把原画和眼前的景放在一起，左右推移交界。点「并看」可以折卷，两处时空各自游览，合卷时保留刚刚触碰的一侧。</p>
<p>开启「循景」后，走近一处再展全卷。读到「东船西舫悄无言」，卷边会留下几处月色。若是在「轻拢慢捻」处回望，则可去另一场夜宴听乐。卷边的相遇来自意象和生活的相似，作品之间的史实联系可在「文脉」中核对。</p>
<p>想留下此刻的视线，打开右上角的书案，选「复制此处」。打开链接就能回到读过的句子或并看的两处景。分享给别人时，请用在线版的链接。读画时可直接点画上的链接符号。</p>
<p>卷上的题签选取了部分历史时期。相邻的景物可以远隔千里，也可能相差数百年。城郭、道路和河流依画意衔接，不能据此判断位置、路线或年代。武陵村落从文学想象生长。桥市、楼台与舟船均为三维演绎。曾侯乙编钟共 65 件，钟架呈曲尺形，分三层八组。卷中示意钟架另排 24 口，按中层甬钟正鼓音与侧鼓音的测音数据合成。形制、排列和音色均为示意。试奏可切换听当代古琴、琵琶录音，触弦即回合成音。《登快阁》和《赤壁赋》旁可对听竹笛与洞箫的当代片段。舟中应和的箫声由程序拟作，听例不代表诗文中的原曲。亲手试奏的弦音和峡中的猿声由程序合成。</p>
<p>按 H 收起题字，按 Esc 回望，按 0 展全卷。 ${aLink('art/SOURCES.md','图像')}　${aLink('expanse/浔阳·两把琵琶.md','琵琶')}　${aLink('art/关沟.md','铁路')}　${aLink('sound/SOURCES.md','声音')}　${aLink('books.md','教材')}</p>
</details></section>`
}
return {mount,prepare,notes,get ready(){return !!(world||openingError||!ShanWorld.steps)}}
})()
