'use strict'
// A winged wedding guest, drawn in layers so the wings can beat independently.
function bugArt(){
 return `<svg viewBox="0 0 210 172" fill="none" stroke="#241343" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
 <g class="wings" fill="#c6fffb"><path d="M92 88C-53 34 49 -52 92 88Z"/><path d="M94 88C49 -46 168 5 94 88Z"/>
 <path stroke="#78b8cf" stroke-width="3" d="M79 75 40 34M94 67l6-41"/></g>
 <path d="M72 100 39 111 19 152l-10 2M90 105l-24 34 20 24h11M103 101l20 36-8 22h-10"/>
 <ellipse cx="70" cy="96" rx="50" ry="22" transform="rotate(-17 70 96)" fill="#ffb332"/>
 <path d="M43 84q-3 15 13 32M63 77q-3 19 14 33" stroke-width="10"/>
 <path d="m160 93 45 42-58-30" fill="#ffb83b"/>
 <circle cx="130" cy="82" r="44" fill="#fff49c"/>
 <path d="M113 47q-5-20-20-22m49 17q2-21 20-24"/><circle cx="91" cy="24" r="5" fill="#ff6587"/><circle cx="164" cy="17" r="5" fill="#ff6587"/>
 <path fill="#261443" d="m96 67 37 2q-1 27-22 20-10-2-15-22Zm43 2 38-3q-2 23-19 23-14 1-19-20Z"/>
 <path d="m109 80 7-7m35 8 8-8" stroke="#fff" stroke-width="4"/><path d="M119 103q9 12 22 0"/>
 <path d="M96 105 80 137l-18 6m51-27 4 25 25 6"/>
 <path fill="#ff569e" d="m101 123-19-6 2 21 17-11 17 9-2-20Z" stroke-width="4"/></svg>`
}

// Mirrored cover crop. The camera, movement detector and souvenir use the same coordinates.
function copyFrame(p,src,x,y,w,h,mirror){
 const sw=src.videoWidth||src.naturalWidth,sh=src.videoHeight||src.naturalHeight
 const scale=Math.max(w/sw,h/sh)
 p.save()
 p.translate(x+(mirror?w:0),y)
 if(mirror)p.scale(-1,1)
 p.drawImage(src,(sw-w/scale)/2,(sh-h/scale)/2,w/scale,h/scale,0,0,w,h)
 p.restore()
}
function drawDenisNote(source,live){
 const sheet=document.createElement('canvas'),w=sheet.width=1680,h=sheet.height=840
 const p=sheet.getContext('2d')
 const ink='#341666',pink='#ed4087',lemon='#fff29f',tau=Math.PI*2
 function textAt(s,x,y,size,name='unbounded',color=ink){
  p.fillStyle=color;p.textAlign='center';p.textBaseline='middle'
  p.font=size+'px '+name+', Arial';p.fillText(s,x,y)
 }
 function box(x,y,a,b,r,c,weight){
  p.beginPath();p.roundRect(x,y,a,b,r)
  if(weight){p.strokeStyle=c;p.lineWidth=weight;p.stroke()}else{p.fillStyle=c;p.fill()}
 }
 function rosette(x,y,r){
  p.save();p.translate(x,y)
  for(let i=0;i<60;i++){
   p.rotate(tau/60)
   p.beginPath();p.ellipse(0,-r*.42,r*.19,r*.57,0,0,tau)
   p.strokeStyle=i%2?'#B494EA':'#7841c9';p.lineWidth=1.6;p.stroke()
  }
  p.beginPath();p.arc(0,0,r*.73,0,tau);p.fillStyle=ink;p.fill()
  p.beginPath();p.arc(0,0,r*.66,0,tau);p.strokeStyle=lemon;p.lineWidth=3;p.stroke()
  textAt('500',0,1,r*.48,'unbounded',lemon);p.restore()
 }
 const paper=p.createLinearGradient(0,0,w,h)
 paper.addColorStop(0,'#ffd3ed');paper.addColorStop(.46,'#fffae5');paper.addColorStop(1,'#c7c0ff')
 p.fillStyle=paper;p.fillRect(0,0,w,h)
 for(let row=0;row<146;row++){
  p.beginPath();p.lineWidth=1.5;p.strokeStyle='#6b2ac52c'
  for(let x=0;x<w;x+=4)p.lineTo(x,7*row-72+Math.sin(x*.021+row*.16)*29+Math.cos(x*.033-row*.07)*17)
  p.stroke()
 }
 box(24,24,w-48,h-48,32,ink,9);box(40,40,w-80,h-80,22,ink,2)
 const x=live?308:492,y=134,fw=w-2*x,fh=550,rad=live?66:175
 box(x-17,y-17,fw+34,fh+34,rad+17,ink)
 box(x-10,y-10,fw+20,fh+20,rad+10,lemon)
 p.save();p.beginPath();p.roundRect(x,y,fw,fh,rad);p.clip();copyFrame(p,source,x,y,fw,fh,live);p.restore()
 for(const side of [-1,1]){
  const cx=side===-1?x/2+20:w-x/2-20
  rosette(cx,408,live?125:199)
  for(const yy of [119,679])textAt('✦  ✦  ✦',cx,yy,37,'Arial',pink)
 }
 textAt('БАНК ДВУХ САШ',840,80,40)
 box(506,652,668,100,50,ink)
 textAt('500 ДЕНИСОВ',840,706,56,'unbounded',lemon)
 textAt('СЕРИЯ   СА ²    000500',240,764,24,'golos-text')
 textAt('ОДИН КОМАР  •  СДАЧИ НЕТ',1438,764,23,'golos-text')
 textAt('С днём рождения, Саша!',840,779,43,'lobster',ink)
 return sheet.toDataURL('image/jpeg',.94)
}

function mosquito(){
 mount('arcade',`<div class="arcMesh"></div>${sparkle(20)}
 <div class="case">
  <div class="evidence"><div class="mug"><img id="witness" src="${window.witnessURL||fileURL('15.jpg')}" alt="Денис"><b>Денис</b></div><div class="bugPoster">${bugArt()}</div><span>+ 500 ₽</span></div>
  <article>${tag('Свадебный суд　 /　дело № 500')}<h2>Верните <br>Денису<br><em>пятихатку!</em></h2>
  <p>На свадьбе двух Саш Денис съел комара за 500 ₽. Комара больше нет. Денег, впрочем, тоже.</p>
  <div class="arcActions">${btn('Поймать рукой · камера','camPlay')}<button id="tapPlay" class="text">Играть без камеры →</button></div>
  <div class="arcHelp" role="status">Маши рукой перед камерой там, где летает комар. Видео остаётся на устройстве.</div></article>
 </div>
 <div class="hunt" hidden>
  <div class="scoreline"><b id="score">0 / 500 ₽</b><span id="tipFly" aria-live="polite"></span></div>
  <div class="field"><video data-camera muted playsinline></video><div class="gridArc"></div>
   <button id="bug" aria-label="Прихлопнуть комара">${bugArt()}</button><div class="punch"></div><div class="countdown"></div></div>
  <div class="arcActions"><button id="cameraOff" class="text">Выключить камеру</button><button id="abort" class="text">К торту →</button></div>
 </div>
 <div class="won" hidden><div>${tag('Выпуск обеспечен одним комаром')}<h2>Получите, распишитесь!</h2></div>
 <img class="noteImage" alt="Юбилейные 500 денисов" hidden>
 <p class="verdict" aria-live="polite"></p>
 <div class="arcActions">${btn('Всем на купюру! · камера','snap')}<a id="saveNote" download="500 денисов.jpg" hidden>Скачать купюру</a></div>
 <div class="arcActions"><button id="againBug" class="text">Ещё раунд</button>${btn('К торту →')}</div></div>`,'arcade')
 const video=$('[data-camera]'),field=$('.field'),bug=$('#bug'),label=$('#tipFly'),banner=$('.punch')
 const witness=$('#witness'),note=$('.noteImage'),save=$('#saveNote'),caption=$('.verdict')
 const score=[0,100,300,500],places=[[.27,.45],[.73,.39],[.49,.64]]
 const canCam=!!navigator.mediaDevices?.getUserMedia
 let mode='cover',stream,round=0,request=0,armedAt=0,prev=null,hot=0,timer,life=true,closing
 const down=document.createElement('canvas')
 const dc=down.getContext('2d',{willReadFrequently:true})
 function clearCamera(){
  request++
  clearInterval(timer);clearTimeout(closing)
  for(const track of stream?.getTracks()||[]){track.onended=null;track.stop()}
  stream=null;video.srcObject=null;prev=null;hot=0
  field.classList.remove('mirror');$('#cameraOff').hidden=true
  $('#camPlay').disabled=$('#snap').disabled=false
  $('#camPlay').textContent='Поймать рукой · камера';$('#snap').textContent='Всем на купюру! · камера'
 }
 function view(to){
  mode=to
  $('.case').hidden=to!=='cover';$('.hunt').hidden=to!=='hunt'&&to!=='picture';$('.won').hidden=to!=='won'
  field.classList.toggle('posing',to==='picture')
  $('.countdown').textContent='';banner.textContent=''
  stage.scrollTop=0
 }
 function fallback(info){
  const was=mode
  clearCamera()
  if(was==='picture'||was==='won'){view('won');caption.textContent=info+' Купюра осталась у тебя.'}
  else if(was==='hunt')label.textContent=info+' Лови касанием!'
  else $('.arcHelp').textContent=info+' Можно играть без камеры.'
 }
 function loseCam(){if(stream||$('#camPlay').disabled||$('#snap').disabled)fallback('Камера отключена.')}
 function hidden(){if(document.hidden)loseCam()}
 document.addEventListener('visibilitychange',hidden)
 window.addEventListener('pagehide',loseCam)
 $('#menu').addEventListener('click',loseCam)
 clean.push(()=>{life=false;clearCamera();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',loseCam);$('#menu').removeEventListener('click',loseCam)})
 async function camera(picture){
  const id=++request
  const b=picture?$('#snap'):$('#camPlay')
  b.disabled=true;b.textContent='Разреши камеру…'
  try{
   const opened=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false})
   if(id!==request||!life||document.hidden){opened.getTracks().forEach(t=>t.stop());return}
   stream=opened
   video.srcObject=stream
   stream.getVideoTracks()[0].onended=()=>fallback('Сигнал пропал.')
   closing=setTimeout(()=>fallback('Камера не запустилась.'),6000)
   await video.play()
   if(id!==request||!life)return
   clearTimeout(closing)
   field.classList.add('mirror')
   $('#cameraOff').hidden=false
   if(picture)pose()
   else{
    hunt()
    timer=setInterval(detect,55)
    closing=setTimeout(loseCam,90000)
   }
  }catch{if(life&&id===request)fallback('Камера недоступна.')}
 }
 function buzz(side){
  if(!ctx||muted)return
  const o=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime
  o.type='triangle'
  o.frequency.setValueAtTime(530,now)
  o.frequency.linearRampToValueAtTime(670,now+.19)
  o.frequency.linearRampToValueAtTime(501,now+.54)
  v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(.029,now+.16)
  v.gain.exponentialRampToValueAtTime(.0001,now+.55)
  o.connect(v)
  if(ctx.createStereoPanner){
   const pan=ctx.createStereoPanner()
   pan.pan.setValueAtTime(-side,now);pan.pan.linearRampToValueAtTime(side,now+.39)
   v.connect(pan);pan.connect(ctx.destination)
  }else v.connect(ctx.destination)
  o.start(now);o.stop(now+.56)
 }
 function place(){
  const [x,y]=places[round];buzz((x-.5)*3)
  bug.style.left=x*100+'%';bug.style.top=y*100+'%'
  bug.disabled=false
  armedAt=performance.now()+(stream?880:140)
  prev=null;hot=0
 }
 function hunt(){
  view('hunt');round=0;$('#score').textContent='0 / 500 ₽'
  label.textContent=stream?'Махни рукой по комару!':'Лови комара! Три хлопка — и мы в расчёте.'
  place()
 }
 function detect(){
  if(!stream||video.readyState<2||bug.disabled||mode!=='hunt')return
  // Sample only a tiny luminance map. Reject global exposure changes and camera shakes.
  if(!field.clientWidth||!field.clientHeight)return
  const w=112,h=Math.max(40,Math.round(w*field.clientHeight/field.clientWidth))
  if(down.width!==w||down.height!==h){down.width=w;down.height=h;prev=null}
  copyFrame(dc,video,0,0,w,h,true)
  const frame=dc.getImageData(0,0,w,h).data
  if(prev&&performance.now()>armedAt){
   const f=field.getBoundingClientRect(),r=bug.getBoundingClientRect()
   const cx=(r.x+r.width/2-f.x)/f.width*w,cy=(r.y+r.height/2-f.y)/f.height*h
   const radius=Math.max(11,w*r.width/f.width*.66)
   let local=0,global=0,area=0
   for(let i=0;i<w*h;i++){
    const inside=(i%w-cx)**2+(Math.floor(i/w)-cy)**2<radius**2
    if(inside)area++
    const k=4*i
    if(Math.abs(frame[k+1]-prev[k+1])>25||Math.abs(frame[k]-prev[k])>32){
     if(inside)local++
     else global++
    }
   }
   const outside=global/(w*h-area)
   hot=local/area>.092+outside*1.35?hot+1:Math.max(hot-1,0)
   if(hot>=2||local/area>.27+outside*1.7){hit();return}
  }
  prev=frame
 }
 function hit(){
  if(mode!=='hunt'||bug.disabled)return
  const r=bug.getBoundingClientRect()
  bug.disabled=true;round++
  burst(r.left+r.width/2,r.top+r.height/2,80)
  tone(155,.14,0,.1,'triangle');tone(750,.13,.06);tone(1000,.22,.15)
  $('#score').textContent=score[round]+' / 500 ₽'
  label.textContent=['','Зачислено одно крылышко.','Последний хлопок. Денис, рот закрой.','Банк двух Саш печатает деньги…'][round]
  banner.textContent=round===1?'+100':'+200'
  if(!reduced)banner.animate([{opacity:0,scale:'.45',rotate:'-14deg'},{opacity:1,scale:'1.2',offset:.27},{opacity:0,translate:'0 -55px'}],{duration:700})
  if(round===3){clearCamera();ding();later(win,740)}
  else later(()=>{banner.textContent='';place()},660)
 }
 function assignNote(src,isGroup){
  note.src=drawDenisNote(src,isGroup);note.hidden=false;save.href=note.src;save.hidden=false
 }
 async function win(){
  view('won');burst(innerWidth*.5,innerHeight*.44,156)
  caption.textContent='Денис, сохраняй. Это пока самое близкое к выплате.'
  try{
   await Promise.all([witness.decode(),document.fonts.ready])
   if(life&&mode==='won')assignNote(witness,false)
  }catch{if(life)caption.textContent='Приговор окончательный. С вас 500 рублей. Денис, скринь!'}
 }
 function pose(){
  view('picture')
  let count=4
  label.textContent='Все в кадр! Фото через 4 секунды.'
  $('#score').textContent='БАНК САШ'
  const counter=$('.countdown')
  counter.textContent=count;tone(700,.18)
  timer=setInterval(()=>{
   count--
   if(count>0){counter.textContent=count;tone(700,.18);return}
   try{
    if(video.readyState<2)throw new Error('no frame')
    assignNote(video,true);clearCamera();view('won')
    caption.textContent='Всё. Теперь вы официально на деньгах.'
    sweep();ding();burst()
   }catch{fallback('Не получилось снять фото.')}
  },1000)
 }
 $('#camPlay').hidden=$('#snap').hidden=!canCam
 if(!canCam)$('.arcHelp').textContent='Нажми на комара трижды.'
 $('#camPlay').onclick=()=>camera(false)
 $('#tapPlay').onclick=()=>{clearCamera();hunt()}
 $('#cameraOff').onclick=loseCam
 $('#abort').onclick=()=>go(current+1)
 $('#snap').onclick=()=>camera(true)
 $('#againBug').onclick=()=>{clearCamera();view('cover');note.hidden=save.hidden=true}
 bug.onclick=hit
}
