'use strict'
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q))
const extraVoices=[]
// The portable build embeds its own media and resolves it only when a chapter opens.
const fileURL=window.embeddedFile||(name=>'media/'+name)
function withMedia(html){return html.replace(/media\/([a-z0-9]+\.[a-z0-9]+)/g,(_,name)=>fileURL(name))}
let radioSpeaking=false
const stage=$('#stage'), bg=new Audio(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const chapters=['Котик','Заставка','Саша','Контрольная','Научный факт','Три свадьбы','Кинотеатр','Саша Live','Через весь город','Шарики','Верните 500 ₽','В эфире','Желание','С днём рождения','После титров']
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rand=n=>Math.random()*n
let current=0, clean=[], muted=false, ctx, track='', frame=0
function later(fn,t){let id=setTimeout(fn,t);clean.push(()=>clearTimeout(id))}
function every(fn,t){let id=setInterval(fn,t);clean.push(()=>clearInterval(id))}
function unlock(){
 if(!ctx && window.AudioContext)ctx=new AudioContext()
 if(ctx?.state==='suspended')ctx.resume()
}
function tone(hz=560,len=.14,delay=0,volume=.07,type='sine'){
 if(!ctx||muted)return
 let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay
 o.frequency.value=hz;o.type=type;o.connect(v);v.connect(ctx.destination)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+.012)
 v.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len)
}
function ding(){[523,659,784,1047].forEach((n,i)=>tone(n,.42,i*.075))}
function music(name){
 if(name!==track){bg.pause();track=name;if(name){bg.src=fileURL(name+".mp3");bg.loop=true;bg.volume=name==='night'?.47:.36}}
 if(track&&!document.hidden&&!$('#zoom video'))bg.play().catch(()=>{})
}
function setRadioSpeaking(value){
 radioSpeaking=value
 bg.muted=muted||radioSpeaking
}
function volume(){
 bg.muted=muted||radioSpeaking
 all('video,audio').forEach(el=>el.muted=muted||el.hasAttribute('data-camera'))
 $('#sound').innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/>${muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M16 8q4 4 0 8m3-11q7 7 0 14"/>'}</svg>`
 $('#sound').setAttribute('aria-label',muted?'Включить звук':'Выключить звук')
}
$('#sound').onclick=()=>{muted=!muted;volume();music(track)}
$('#full').hidden=!document.documentElement.requestFullscreen
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#full').hidden=true}}
const canvas=$('#fx'),pen=canvas.getContext('2d')
let particles=[]
function burst(x=innerWidth/2,y=innerHeight*.6,n=72,fire=false){
 if(reduced)return
 canvas.width=innerWidth;canvas.height=innerHeight
 for(let i=0;i<n;i++){
 let a=rand(Math.PI*2),speed=(fire?3:6)+rand(10)
 particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-(fire?0:6),color:['#ff80bf','#ffe15e','#fff','#ac82ff','#84ffe9'][i%5],r:rand(6),life:fire?60:110,fire})
 }
 particles=particles.slice(-550)
 if(!frame)paint()
}
function paint(){
 pen.clearRect(0,0,canvas.width,canvas.height)
 particles=particles.filter(p=>--p.life>0)
 for(let p of particles){
 p.x+=p.vx;p.y+=p.vy;p.vy+=p.fire?.08:.32;p.vx*=.98;p.vy*=.98
 pen.save();pen.globalAlpha=Math.min(1,p.life/25);pen.translate(p.x,p.y);pen.rotate(p.r+=.14);pen.fillStyle=p.color
 if(p.fire){pen.shadowBlur=9;pen.shadowColor=p.color;pen.fillRect(-2,-2,4,4)}
 else pen.fillRect(-4,-6,8*Math.cos(p.r),13)
 pen.restore()
 }
 frame=particles.length?requestAnimationFrame(paint):0
}
function sparkle(n=33){return `<div class="stars" aria-hidden="true">${repeat(n,i=>`<i style="left:${rand(100)}%;top:${rand(100)}%;font-size:${6+rand(23)}px;animation-delay:-${rand(4)}s">✦</i>`)}</div>`}
const btn=(label,id='go')=>`<button class="pill" id="${id}">${label}</button>`
const tag=s=>`<small>${s}</small>`
const photo=(i,label='',r=0)=>`<button class="photo" data-photo="${i}" style="--r:${r}deg"><img src="${fileURL(i+'.jpg')}" alt="${label||'Открыть фотографию'}"><span>${label}</span></button>`
let fadeId
function fadeMusic(target){
 cancelAnimationFrame(fadeId)
 const from=bg.volume, startTime=performance.now()
 function tick(now){
  const t=Math.max(0,Math.min(1,(now-startTime)/2400))
  bg.volume=from+(target-from)*t
  if(t<1)fadeId=requestAnimationFrame(tick)
 }
 fadeId=requestAnimationFrame(tick)
}
const finaleLevels={radio:.05,cake:.25,letter:.35}
function sceneMusic(cls,song){
 if(cls==='kitten end' && track==='lazarev')return
 cancelAnimationFrame(fadeId)
 if(Object.hasOwn(finaleLevels,cls)){
  const entering=track!=='lazarev'
  music('lazarev')
  if(entering)bg.volume=0
  fadeMusic(finaleLevels[cls])
 }else music(song)
}
function mount(cls,content,song=''){
 if(cls!=='radio')setRadioSpeaking(false)
 document.body.className=cls
 stage.innerHTML=withMedia(`<section class="scene">${content}</section>`)
 stage.scrollTop=0;sceneMusic(cls,song)
}
function playClip(name,auto=false){
 const v=$('video')
 v.muted=muted
 v.onplay=()=>bg.pause()
 v.onpause=()=>{if(v.isConnected&&!v.ended)music(track)}
 v.onerror=()=>{v.insertAdjacentHTML('afterend','<p>Видео недоступно. Проверь папку media.</p>')}
 if(auto)v.play().catch(()=>{})
 return v
}
function movie(name){return `<video controls playsinline preload="metadata" poster="media/${name}.jpg" src="media/${name}.mp4"></video>`}
function zoom(content){
 const d=$('#zoom');$('#zoom div').innerHTML=withMedia(content);d.showModal()
 if($('#zoom video')){bg.pause();$('#zoom video').muted=muted;$('#zoom video').play().catch(()=>{})}
}
$('#zoom').onclose=()=>{$('#zoom div').replaceChildren();if(!$('video')||$('video').paused)music(track)}
for(let d of all('dialog'))d.onclick=e=>{if(e.target===d||e.target.matches('.dismiss'))d.close()}
$('nav').innerHTML=chapters.map((n,i)=>`<button data-index="${i}">${String(i+1).padStart(2,'0')}　${n}</button>`).join('')
$('#menu').onclick=()=>$('#chapters').showModal()
$('nav').onclick=e=>{if(e.target.dataset.index){$('#chapters').close();go(+e.target.dataset.index)}}
$('#prev').onclick=()=>go(current-1)
$('#next').onclick=()=>go(current+1)
document.addEventListener('keydown',e=>{
 if(e.code==='KeyG'&&!current&&!$('dialog[open]'))$('#chapters').showModal()
 if($('dialog[open]')||e.target.matches('video,audio,input')||!current)return
 if(e.key==='ArrowRight')go(current+1)
 if(e.key==='ArrowLeft')go(current-1)
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){bg.pause();all('video,audio').forEach(v=>v.pause())}
 else music(track)
})
stage.addEventListener('click',e=>{
 const pic=e.target.closest('[data-photo]')
 if(pic)zoom(`<img src="media/${pic.dataset.photo}.jpg" alt="Фото на память">`)
 if(e.target.closest('#go'))go(current+1)
})
function go(i){
 unlock()
 clean.splice(0).forEach(f=>f())
 all('video,audio').forEach(v=>{v.onplay=v.onended=v.onpause=v.ontimeupdate=null;v.pause()})
 current=(i+chapters.length)%chapters.length
 $('header').hidden=$('footer').hidden=!current
 $('#menu span').textContent=chapters[current]
 $('#steps').innerHTML=repeat(chapters.length-1,k=>`<i class="${k<current?'done':''}"></i>`)
 $('nav').querySelectorAll('button').forEach((b,k)=>b.classList.toggle('here',k===current))
 scenes[current]();volume()
}
function start(){
 mount('kitten',`<button class="card" aria-label="Открыть поздравление"><img alt="С днём рождения, Сашенька!" src="media/card.png">${sparkle(40)}</button><strong>Счастья, здоровья, успехов в работе!!!</strong>${btn('▶　Посмотреть со звуком','open')}`)
 function open(){
 unlock()
 ;[392,392,440,392,523,494,494,494,494].forEach((n,i)=>tone(n,.19,i*.168,.045,'triangle'))
 $('.card').onclick=$('#open').onclick=null
 const eraseMs=reduced?650:2800
 stage.style.setProperty('--erase-time',eraseMs+'ms')
 clean.push(()=>stage.classList.remove('delete'))
 later(()=>stage.classList.add('delete'),1150)
 if(!reduced)later(()=>tone(160,.11,0,.055,'triangle'),1150+eraseMs*.9)
 later(()=>{stage.classList.remove('delete')
 mount('terminal',`<div><p>Так.</p><p class="type"></p><p class="type"></p></div>${btn('Ладно, показывай →','skip')}`)
 $('#skip').onclick=()=>go(1)
 let j=0,s='Саш, я честно пытался сделать открытку.\nА потом вспомнил, кем работаю.'
 const lines=all('.type')
 every(()=>{if(j<s.length){const c=s[j++];if(c!=='\n')lines[Number(j>s.indexOf('\n'))].textContent+=c;if(j%3===0)tone(210,.035,0,.026)}},44)
 later(()=>go(1),4700)
 },1150+eraseMs)
 }
 $('.card').onclick=$('#open').onclick=open
}
function sweep(up=true){
 if(!ctx||muted||reduced)return
 const len=.38,noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/samples.length)**2
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
 filter.type='bandpass'
 filter.frequency.setValueAtTime(up?240:2900,ctx.currentTime)
 filter.frequency.exponentialRampToValueAtTime(up?2900:240,ctx.currentTime+len)
 gain.gain.value=.19
 src.buffer=noise;src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start()
}
function intro(){
 mount('cinema intro',`${sparkle()}<div class="tape">${movie('intro')}<strong>▶▶ ×3</strong></div><div class="rewind" role="status">Кажется, где-то мы это уже видели…</div>${btn('К главной героине →')}`)
 const v=playClip('intro',true)
 v.preservesPitch=false
 let fast=false
 function wind(){
  const skip=v.currentTime>=1.8
  if(skip===fast)return
  fast=skip;v.playbackRate=fast?3:1
  $('.tape').classList.toggle('fast',fast)
  $('.rewind').textContent=fast?'Ладно, это интро мы уже наизусть знаем. Мотаю!':'Кажется, где-то мы это уже видели…'
  if(fast){sweep();tone(860,.14);tone(1030,.13,.09)}
 }
 v.ontimeupdate=wind
 v.onended=()=>go(2)
}
function hero(){
 mount('hero',`<div class="rays"></div>${sparkle(55)}
 <div class="poster"><div class="cover">${tag('Ваня и Соня представляют')}<h1>САША</h1><em>Особенная серия</em></div>
 <div class="trio">${photo(6,'',-14)}${photo(0,'',-3)}${photo(10,'',13)}
 <button class="seal" id="sun">☀<br>147%<br>сияния</button><b class="heart">♡</b></div></div>
 <div id="stat">Учитель математики. Вокалистка. Сегодня — именинница.</div>${btn('К доске! →')}`,'party')
 burst(innerWidth/2,innerHeight*.5,210);ding()
 let n=0
 $('#sun').onclick=e=>{burst(e.clientX,e.clientY);ding();$('#stat').textContent=['Солнце занимает второе место по яркости на этом фото.','Пишет левой. Правой спасает друзей.','Уникальный экземпляр. Хотя Саш в семье двое.'][n++%3]}
}
function quiz(){
 mount('paper',`<article class="notebook"><div class="head">Классная работа <b>Вариант С</b></div><div id="task"></div></article>`,'party')
 const qs=[
 ['Саша вышла замуж за Сашу. Как позвать Сашу, чтобы обернулась только нужная Саша?',['«Саш!»','«Александра!»','«Кто тут учитель математики?»'],['Обернулись оба. Два балла за один ответ!','Сработало. Но второй Саша тоже насторожился.','Отлично. Заодно узнали профессию.']],
 ['Почему Саша пишет левой рукой?',['Правая занята микрофоном','Так удобнее ставить пятёрки','Версия подруг'],['Принимается. Видеодоказательство будет чуть позже.','Проверим на этой контрольной.','«Левша, поэтому немного отсталая». Подруги, после уроков останьтесь.']]]
 let k=0
 function ask(){
 const [q,a,r]=qs[k]
 $('#task').innerHTML=`<h2>Задача № ${k+1}</h2><p>${q}</p><div class="options">${a.map((s,i)=>`<button>${'АБВ'[i]}) ${s}</button>`).join('')}</div><div class="mark"></div>`
 all('.options button').forEach((b,i)=>b.onclick=()=>{
 all('.options button').forEach(x=>{x.disabled=true});b.classList.add('checked');tone(750)
 $('.mark').innerHTML=r[i]+btn('Дальше →','again')
 $('#again').onclick=()=>++k<2?ask():result()
 })
 }
 function result(){
 $('#task').innerHTML=`<h2>Упрости выражение</h2><p>Саша × Саша = Саша<sup>□</sup></p><button id="two" draggable="true">2</button><p class="help">Перетащи двойку в степень или нажми на неё</p>`
 const finish=()=>{ding();$('#task').innerHTML=`<h2>Саша²</h2><div class="pair">${photo(3,'',-6)}<b>5+</b></div><p>Родителей в школу.<br>Хотим поблагодарить.</p>${btn('Научное объяснение →')}`}
 $('#two').onclick=finish;$('#two').ondragstart=e=>e.dataTransfer.setData('text/plain','2');$('sup').ondragover=e=>e.preventDefault();$('sup').ondrop=finish
 }
 ask()
}
function science(){
 mount('science',`<div class="scan">${photo(4,'',0)}<i></i><span class="labLabel">ДВА ОБЪЕКТА</span></div>
 <article>${tag('Институт семейной акустики　/　опыт № 02')}<h2>Феномен двух Саш</h2>
 <p>Если супругов зовут одинаково, мозг за три месяца учится различать, кого зовут, по длительности звука «ш».</p>
 <div class="sonogram" aria-hidden="true">${repeat(54,i=>`<i style="--level:.08"></i>`)}<b>САААШ</b></div>
 <div id="truth"><p role="status">Произнеси «Саааш» в микрофон. Определим, кто из вас должен обернуться.</p>${btn('Включить микрофон','check')}<button class="text" id="sample">Взять образец без микрофона</button></div></article>`,'lab')
 const bars=all('.sonogram i'),label=$('.labLabel'),msg=$('#truth p'),button=$('#check')
 let stream,source,loop,timeout,active=true,token=0
 function stop(){
  token++;clearInterval(loop);clearTimeout(timeout)
  source?.disconnect();source=null
  stream?.getTracks().forEach(t=>t.stop());stream=null
  if(track==='lab')bg.volume=.36
 }
 function retry(){
  if(!active)return
  stop();label.textContent='ПАУЗА';button.disabled=false;button.textContent='Попробовать ещё раз'
  msg.textContent='Не удалось услышать голос. Можно взять готовый образец.'
 }
 function pause(){if(document.hidden&&(stream||button.disabled))retry()}
 document.addEventListener('visibilitychange',pause)
 clean.push(()=>{active=false;stop();document.removeEventListener('visibilitychange',pause)})
 function analyze(){
  if(!active)return
  active=false;stop();label.textContent='АНАЛИЗ'
  $('#truth').innerHTML='<p role="status">Сравниваем с голосами других Саш…</p>'
  $('.sonogram b').textContent='···'
  bars.forEach((b,i)=>b.style.transform='scaleY('+(.14+Math.abs(Math.sin(i*.68)*Math.cos(i*.11))*.85)+')')
  tone(700,.18);tone(980,.18,.18)
  later(()=>{$('#truth p').textContent='Проверяем достоверность исследования…';tone(440,.2)},1050)
  later(()=>{
   document.body.classList.add('exposed')
   label.textContent='ИСТОЧНИК　●　МЫ'
   $('article h2').textContent='Исследование завершено.'
   $('article p').innerHTML='Вероятность того, что вы поверили в эту хуйню — <strong style="color:#ffacd3;font-size:1.45em">98,7%</strong>.'
   $('.sonogram').hidden=true
   $('#truth').innerHTML=`<p>Саш, ну какой нахуй институт изучает двух Саш? 😭</p>${btn('Как всё началось →')}`
   tone(275,.18);tone(190,.32,.11);burst(innerWidth*.52,innerHeight*.45,85)
  },2250)
 }
 $('#sample').onclick=analyze
 button.onclick=async()=>{
  unlock();button.disabled=true;button.textContent='Разреши микрофон…'
  const id=++token
  try{
   const mic=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:true,echoCancellation:true}})
   if(id!==token||document.hidden){mic.getTracks().forEach(t=>t.stop());return}
   stream=mic;bg.volume=0
   const an=ctx.createAnalyser();an.fftSize=1024
   source=ctx.createMediaStreamSource(stream);source.connect(an)
   const data=new Float32Array(an.fftSize)
   button.textContent='Слушаю…';msg.textContent='Теперь протяни «Саааш»!';label.textContent='МИКРОФОН　●'
   let base=0,n=0,hits=0
   loop=setInterval(()=>{
    an.getFloatTimeDomainData(data)
    const rms=Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)
    bars.forEach((b,i)=>b.style.transform='scaleY('+Math.min(1,.06+Math.abs(data[i*18])*12)+')')
    if(n++<6){base+=rms/6;return}
    hits=rms>Math.max(.012,Math.min(.055,base*2))?hits+1:Math.max(0,hits-1)
    if(hits>=8)analyze()
   },50)
   timeout=setTimeout(retry,9500)
  }catch{if(id===token)retry()}
 }
}
function album(){
 const pages=[
 ['Июнь','На свадьбу Ромы и Насти мы пришли поздравить друзей. А на второй день обнаружили, что друзей стало на двух Саш больше.',[18,19]],
 ['Август','На нашу свадьбу мы позвали уже вас. И только сейчас, пока делали открытку, посчитали, сколько вам понадобилось, чтобы стать своими. Два месяца, Саш.',[20]],
 ['Сентябрь','А через месяц у нас в руках уже ваше приглашение. Саша и Саша. Родители со стороны Саши, друзья со стороны Саши. С рассадкой всё понятно.',[2,9,1]],
 ['Послесловие','Три свадьбы за одно лето и кусочек осени. Теперь, кажется, можно просто ходить друг к другу в гости.',[11,7,8]]]
 let k=0
 function render(){
 let [title,copy,ids]=pages[k]
 mount('album',`<div class="film ${k===1?'august':''}">${ids.map((n,i)=>photo(n,k===0?['Настя','Рома'][i]:k===1?'Ваня и Соня ♡':'',[-6,6,12][i])).join('')}</div>
 <article>${tag('Три свадьбы и одна дружба')}<h2>${title}</h2><p>${copy}</p>
 
 <div class="months">${pages.map(([s],i)=>`<button class="${i===k?'selected':''}">${s}</button>`).join('')}</div>
 ${k===3?btn('▶ Видео со свадьбы','bonus'):''} ${btn(k===3?'В кино →':'Листать →','turn')}</article>`,'night')
 all('.months button').forEach((b,i)=>b.onclick=()=>{k=i;render()})
 $('#turn').onclick=()=>{tone(350,.15);if(++k===4)go(6);else render()}
 if($('#bonus'))$('#bonus').onclick=()=>zoom(movie('wedding'))
 }
 render()
}
function dub(){
 mount('cinema premiere',`${sparkle()}<div class="billing">${tag('Золотой фонд семейного кино')}<h2>Помнишь, как зал лёг?</h2></div>
 <div class="screen">${movie('dub')}<div class="curtain"><b>С²</b></div></div>${btn('А кто у нас поёт? →')}`)
 const v=playClip('dub')
 const reveal=()=>{if(v.isConnected&&!document.hidden&&v.paused)v.play().catch(()=>{})}
 if(reduced)reveal()
 else{
  sweep(false)
  later(()=>{sweep();tone(523,.5,0,.048);tone(784,.5,.13,.032)},540)
  later(reveal,1450)
 }
 v.onended=()=>{burst();ding()}
}
function concert(){
 mount('concert',`<div class="beams"><i></i><i></i><i></i></div>${sparkle(48)}
 <div class="live">${movie('solo')}</div><article>${tag('●　Прямо из семейного архива')}<h2>САША<br><em>Live</em></h2>
 <div class="eq">${repeat(29,i=>`<i style="animation-delay:-${i*.136}s"></i>`)}</div>
 <div id="encore">${btn('ААААА! ♡','cheer')}</div>
 <button class="text" id="whole">Смотреть целиком · 3:47</button>${btn('Дальше →')}</article>`)
 const v=playClip('solo',true)
 let preview=true
 v.currentTime=102
 v.ontimeupdate=()=>{if(preview&&v.currentTime>=134){
 preview=false;v.pause();ding();burst();$('#whole').textContent='Смотреть целиком · 3:47'}}
 $('#whole').onclick=()=>{v.currentTime=0;preview=false;v.play().catch(()=>{});$('#whole').hidden=true}
 $('#cheer').onclick=e=>{burst(e.clientX,e.clientY,120);tone(950,.3,0,.03);tone(1200,.26,.12,.02);$('.beams').animate([{opacity:1},{opacity:.2},{opacity:1}],550)}
}
function road(){
 mount('road',`<div class="map"><svg viewBox="0 0 360 260" role="img" aria-label="Дорога через город">
 <defs><pattern id="town" width="72" height="59" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect rx="7" width="62" height="48" fill="#d2bdff"/><rect x="4" y="4" width="24" height="40" rx="4" fill="#efeaff"/><circle cx="45" cy="24" r="13" fill="#a2d8be"/></pattern></defs>
 <rect width="360" height="260" fill="url(#town)"/><path d="M92 -20 Q220 92 155 150 T178 290" stroke="#90cdec" stroke-width="36" fill="none"/>
 <path id="route" d="M40 204 Q86 207 90 158 T171 136 T245 90 T318 48" stroke="#7136c5" stroke-dasharray="6 8" stroke-linecap="round" stroke-width="5" fill="none"/>
 <text x="302" y="51" fill="#f45379" font-size="32">♥</text></svg><img src="media/0.jpg" alt="Саша"></div>
 <article>${tag('Задача со звёздочкой')}<h2>Сколько километров до подруги?</h2><p id="distance">«Саш, мне нужна помощь. Только я на другом конце города…»</p>${btn('«Скинь адрес»','ride')}</article>`,'night')
 $('#ride').onclick=()=>{
 const path=$('#route'),pic=$('.map img')
 $('#ride').disabled=true
 const points=Array.from({length:70},(_,i)=>{let p=path.getPointAtLength(path.getTotalLength()*i/69);return{left:p.x/3.6+'%',top:p.y/2.6+'%'}})
 pic.animate(points,{duration:reduced?0:2600,fill:'forwards',easing:'ease-in-out'})
 later(()=>{ding();$('#distance').textContent='Саш, ты из тех, кто правда приедет. Спасибо тебе за это. Сегодня мы сами собрались вокруг тебя.';$('#ride').outerHTML=btn('К шарикам →')},reduced?0:2600)
 }
}
const add=document.createElement('label')
add.className='upload'
add.innerHTML='＋ Добавить голосовые с устройства<input hidden type="file" accept="audio/*,.ogg,.opus" multiple><span></span>'
$('#chapters').append(add)
add.querySelector('input').onchange=e=>{
 const people={'александр':12,'алиса':13,'аня':14,'денис':15,'катя':16,'маша':17,'настя':18,'рома':19}
 let skipped=0
 for(const file of e.target.files){
 const key=file.name.replace(/\.[^.]*$/,'').replace(/^(гс|голосовое)[ _-]*/i,'').replace(/[^а-яёa-z -]/ig,'').trim().slice(0,22)
 const who=Object.keys(people).find(n=>key.toLowerCase().startsWith(n))
 if(!file.type.startsWith('audio/')&&!/\.(ogg|opus|m4a|mp3|wav)$/i.test(file.name)){skipped++;continue}
 const name=who||key||'Сюрприз'
 if(extraVoices.some(v=>v[4]===file.name&&v[5]===file.size))continue
 extraVoices.push([name[0].toUpperCase()+name.slice(1),people[who]||7,URL.createObjectURL(file),'Специально для тебя ♡',file.name,file.size])
 }
 add.querySelector('span').textContent='Добавлено до перезагрузки страницы — '+extraVoices.length+(skipped?' · пропущено '+skipped:'')
 e.target.value=''
 if(scenes[current]===radio)radio(false)
}
function radio(autoStart=true){
 const people=[['Аня',14,'anya.mp3','Спецкор из школьного туалета'],['Маша',17,'masha.mp3','Попросили уложиться в 20 секунд'],['Настя',18,'nastya.wav','Специально для тебя ♡'],['Рома',19,'roma.wav','Специально для тебя ♡'],['Денис',15,'denis.mp3','Специально для тебя ♡'],['Катя',16,'katya.mp3','Специально для тебя ♡'],...extraVoices]
 let k=0
 function select(i,auto){
 const old=$('audio');if(old)old.pause()
 k=i
 let [name,pic,file,title]=people[k]
 mount('radio',`${sparkle()}<div class="record"><img src="media/${pic}.jpg" alt="${name}"></div>
 <article>${tag('Радио «Для Саши»　 /　'+(k+1)+' из '+people.length)}
 <h2>${name}</h2><p>${title}</p><div class="meter"><div class="eq">${repeat(34,i=>`<i style="animation-delay:-${i*.175}s"></i>`)}</div><b>0:00</b></div>
 <audio controls preload="metadata" src="${file.startsWith('blob:')?file:'media/'+file}"></audio>
 <div class="voices">${people.map(([n,p],i)=>`<button aria-label="${n}" class="${i===k?'selected':''}"><img src="media/${p}.jpg" alt=""></button>`).join('')}</div>
 ${btn(k+1<people.length?'Дальше · '+people[k+1][0]+' →':'К желанию →','listen')}</article>`)
 const a=$('audio');a.muted=muted
 const updateInterlude=()=>{
  if(!a.isConnected)return
  const t=a.currentTime
  const inInterlude=!a.ended&&(file==='anya.mp3'&&t<6.03||file==='masha.mp3'&&t>=68.09||file==='nastya.wav'&&t>=61.21||file==='denis.mp3'&&t>=20.37||file==='katya.mp3'&&t<2.99)
  document.body.classList.toggle('radio-interlude',inInterlude)
 }
 updateInterlude()
 a.onseeked=updateInterlude
 a.onplay=()=>{setRadioSpeaking(true);$('.record').classList.add('spin');updateInterlude()}
 a.onpause=()=>{if(a.isConnected){setRadioSpeaking(false);$('.record').classList.remove('spin')}}
 a.ontimeupdate=()=>{
 if(!a.isConnected)return
 updateInterlude()
 let t=Math.floor(a.currentTime)
 $('.meter b').textContent=k===1&&t>=20?'∞':Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 if(!k)$('article p').textContent=t>=6?'Аня в эфире!':title
 if(k===1)$('article p').textContent=t>=68?'И ещё буквально секундочку…':title
 }
 a.onended=()=>{if(!a.isConnected)return;setRadioSpeaking(false);updateInterlude();if(k+1<people.length)select(k+1,true)}
 a.onerror=()=>{if(a.isConnected){setRadioSpeaking(false);$('article p').textContent='Не удалось открыть запись. Можно выбрать другую.'}}
 if(auto)a.play().catch(()=>{})
 all('.voices button').forEach((b,i)=>b.onclick=()=>select(i,true))
 $('#listen').onclick=()=>k+1<people.length?select(k+1,true):go(current+1)
 }
 select(0,autoStart)
}
function balloons(){
 // Same beats in any order, so the set-up and punch line cannot swap places.
 const lines=[
 'Саша попросила всех принести открытки. Один из гостей принёс ноутбук. Больше его не зовём.',
 'Саша, давай пари. Сможет твой муж три секунды не шутить про секс с тобой?',
 '…',
 'Зато он продержался дольше, чем в прошлый раз. САША, Я ПРО ШУТКУ.',
 'Педсовет посмотрел, как ты поёшь. Теперь у школы есть хедлайнер. Денег, как обычно, нет.',
 'Саша, посмотри на Сашу. Остальные смотрят, кто из Саш первый посмотрит на Сашу.',
 'Ты сейчас сидишь на собственном дне рождения и проходишь сайт на 100%. Уважаю.',
 'Остался один шарик. Денис, не ешь.',
 'Кстати, а Денису за комара вообще заплатили?']
 let hits=0
 mount('balloons',`${sparkle()}<h2>Лопай!</h2><p aria-live="polite">Любой шарик. За последствия отвечает Ваня.</p>
 <div class="bunch">${repeat(9,i=>`<button aria-label="Шарик ${i+1}" style="--i:${i};--color:${['#f974a8','#ab83ff','#ffc45c','#8ad3ed'][i%4]};animation-delay:-${i*.64}s"><span>${i===4?'♡':'✦'}</span></button>`)}</div>
 ${btn('А где Денис? →')}`,'arcade')
 const p=$('section p')
 const aside=document.createElement('div')
 aside.className='typing'
 aside.hidden=true
 aside.innerHTML=`<img alt="" src="${fileURL('12.jpg')}"><div><b>Александр</b><span role="status">печатает…</span></div>`
 p.after(aside)
 all('.bunch button').forEach(b=>b.onclick=()=>{
  let r=b.getBoundingClientRect()
  burst(r.x+r.width/2,r.y+r.height/2,48)
  tone(330+hits*60,.16,0,.08,'triangle');b.disabled=true
  p.textContent=lines[hits++]
  if(!reduced)p.animate([{transform:'scale(.92) rotate(-1deg)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],{duration:280})
  if(hits===3){
   aside.hidden=false;p.hidden=true
   tone(960,.13,0,.042);tone(1320,.21,.08,.034)
   later(()=>{if(hits===3){$('.typing span').textContent='Саша удалила сообщение.';tone(320,.2)}},1650)
  }else if(hits===4){p.hidden=false;aside.hidden=true}
  if(hits===8)$('.bunch button:enabled span').textContent='₽'
  if(hits===9){$('h2').textContent='Стоп.';$('#go').textContent='Открыть дело № 500 →';$('.bunch').classList.add('finished');ding()}
 })
}
let stopMic=()=>{}
function cake(){
 mount('cake',`${sparkle(72)}<h2>Загадай желание</h2><p>Только никому не говори. Даже сайту.</p>
 <div class="dessert"><img src="media/cake.png" alt="Фиолетовый торт с вишней">${repeat(5,i=>`<button class="candle" aria-label="Погасить свечу ${i+1}" style="left:${30+i*10}%;top:${[4,1,-1,1,4][i]}%;--delay:-${i*.12}s"><i></i></button>`)}</div>
 <div class="wish">${btn('Задуть в микрофон','mic')}<div id="tip">Или проведи пальцем по огонькам</div></div>`)
 const candles=all('.candle')
 let stream,alive=true,interval,source,timeout,request=0
 function stop(){
  request++;clearInterval(interval);clearTimeout(timeout);source?.disconnect();source=null
  stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});stream=null
  if($('#air'))$('#air').hidden=true
 }
 stopMic=stop;clean.push(()=>{alive=false;stop()})
 function out(b){
 if(!alive||!b||b.disabled)return
 b.disabled=true;if(!stream)tone(580-candles.filter(x=>x.disabled).length*65,.35)
 if(candles.every(x=>x.disabled)){
 alive=false;stop();document.body.classList.add('dark');$('h2').textContent='Пусть сбудется.';$('.wish').innerHTML=btn('Для тебя ♡');$('section p').textContent=''
 later(()=>{burst(innerWidth*.5,innerHeight*.32,140,true);ding()},800)
 later(()=>go(current+1),3500)
 }
 }
 candles.forEach(b=>b.onclick=()=>out(b))
 $('.dessert').onpointermove=e=>{if(e.buttons||e.pointerType==='touch')out(document.elementFromPoint(e.clientX,e.clientY)?.closest('.candle'))}
 const mic=$('#mic'),tip=$('#tip')
 const meter=document.createElement('meter')
 meter.id='air';meter.hidden=true;meter.max=1;meter.setAttribute('aria-label','Уровень звука микрофона')
 mic.after(meter)
 function reset(message='Или проведи пальцем по огонькам'){
  stop()
  mic.disabled=false;mic.textContent='Задуть в микрофон';tip.textContent=message
 }
 stopMic=reset
 mic.onclick=async()=>{
  if(stream){reset();return}
  mic.disabled=true;mic.textContent='Разреши микрофон'
  const id=++request
  try{
   unlock()
   const input=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}})
   if(id!==request||!alive||document.hidden){input.getTracks().forEach(t=>t.stop());return}
   stream=input
   stream.getAudioTracks()[0].onended=()=>reset('Микрофон отключился. Попробуй ещё раз.')
   await ctx.resume()
   if(id!==request)return
   const an=ctx.createAnalyser()
   source=ctx.createMediaStreamSource(stream);source.connect(an);an.fftSize=2048
   const data=new Float32Array(an.fftSize),samples=[]
   let threshold=0,hits=0,peak=0,ticks=0
   mic.disabled=false;mic.textContent='Отключить микрофон'
   tip.textContent='Секунду, слушаю фон… Пока не дуй.'
   meter.hidden=false;meter.value=0
   interval=setInterval(()=>{
    an.getFloatTimeDomainData(data)
    const amp=Math.sqrt(data.reduce((a,x)=>a+x*x,0)/data.length)
    meter.value=Math.min(1,Math.sqrt(amp/(threshold||.015))*.75)
    if(!threshold){
     samples.push(amp)
     if(samples.length===20){
      // A low percentile keeps brief noises out of the noise floor.
      samples.sort((a,b)=>a-b)
      threshold=Math.max(.003,Math.min(.075,samples[6]*2.15+.001))
      tip.textContent='Дуй! Или всем столом кричите «СА-А-АША!»'
     }
     return
    }
    peak=Math.max(peak,amp)
    if(++ticks===95)tip.textContent=peak<.0001?'Нет сигнала. Проверь микрофон или коснись свечей.':'Слабовато. Александр, подключайся! Ещё раз на три!'
    hits=amp>threshold?hits+1:Math.max(0,hits-1)
    if(hits>=3){hits=0;out(candles.find(x=>!x.disabled))}
   },40)
   timeout=setTimeout(()=>reset('Микрофон выключен. Можно попробовать ещё раз.'),45000)
  }catch(e){
   if(id!==request)return
   reset(e.name==='NotAllowedError'?'Разреши доступ к микрофону или коснись свечей.':'Микрофон недоступен. Погаси свечи касанием.')
  }
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scenes[current]===cake)stopMic()})
function letter(){
 mount('letter',`${sparkle(80)}<div class="memories birthday-memories" aria-label="Наши фотографии"><div class="memory-track">${repeat(2,copy=>`<div class="memory-group"${copy?' aria-hidden="true"':''}>${repeat(21,i=>`<button class="memory-card" data-photo="${i}"${copy?' tabindex="-1"':''} aria-label="Открыть фотографию ${i+1}"><img src="${fileURL(i+'.jpg')}" alt="" decoding="async"></button>`)}</div>`)}</div></div>
 <article><h2>Саш,</h2><p>в июне мы даже не знали, что на второй день чужой свадьбы найдём друзей, которым через несколько месяцев будем делать вот такую открытку.</p>
 <p>Пусть рядом всегда будут люди, которые на твоё «мне бы сейчас не помешала помощь» уже надевают ботинки.</p>
 <p>Пой почаще. Давай чаще собираться за одним столом. И пусть в следующий раз нам для встречи даже не придётся никого женить.</p>
 <h2>С днём рождения!</h2><em>Ваня и Соня ♡</em>${btn('Салют!','fire')}<button class="text" id="credits">После титров →</button></article>`,'night')
 const fire=()=>{
  const area=$('.memories').getBoundingClientRect()
  const x=area.left+area.width*(.08+rand(.84))
  const y=area.top+area.height*(.05+rand(.55))
  burst(x,Math.max(35,y),105,true)
 }
 fire();every(fire,2100)
 $('#fire').onclick=()=>{fadeMusic(.45);ding();for(let i=0;i<6;i++)later(fire,i*240)}
 $('#credits').onclick=()=>go(current+1)
}
function credits(){
 mount('kitten end',`<strong>А, чуть не забыли…</strong><div class="card"><img src="media/card.png" alt="Открытка с котёнком">${sparkle()}</div>
 <a class="pill" href="${window.giftURL||fileURL("card.png")}" download="Сашеньке.png">Скачать нормальную открытку</a><button class="text" id="restart">Ещё раз с начала ↻</button>`)
 $('#restart').onclick=()=>go(0)
}
const scenes=[start,intro,hero,quiz,science,album,dub,concert,road,balloons,mosquito,radio,cake,letter,credits]
start()
