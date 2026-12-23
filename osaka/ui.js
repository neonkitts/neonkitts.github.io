import {wallet,save,colors,labels,prints,anime} from './livery.js?v=night07'
import {points,specs,order,rivals} from './sim.js?v=night07';
const $=id=>document.getElementById(id), screens=['title','garage','lobby','track'];
let show=null,showLoad=null,sceneScreen='gate',screenRequest=0;
function screen(id){sceneScreen=id;screens.forEach(x=>{if($(x))$(x).hidden=x!==id});const host=$('showfloor'),wants=id==='title'||id==='garage'||id==='lobby';host.hidden=!wants;const req=++screenRequest;document.documentElement?.classList.add('ready');
 if(!wants){if(show){show.dispose();show=null;showLoad=null}return}
 host.dataset.stage=id;if(!showLoad)showLoad=import('./showroom.js?v=night07').then(m=>m.openShowroom(host)).catch(e=>{console.warn('Garage preview unavailable',e.message);host.dataset.loaded='fallback';return null});
 showLoad.then(si=>{if(req!==screenRequest){if(si&&sceneScreen==='track'&&!show){si.dispose();showLoad=null}return}show=si;if(si){show.mode(id);si.select(index).catch(e=>console.warn('Showroom model',e.message))}})
}
const nav=navigator,ua=nav.userAgent,phone=/iPhone|iPod|Android.+Mobile|Windows Phone/i.test(ua)||nav.userAgentData?.mobile===true&&!/iPad|Tablet/i.test(ua);
let index=0,runner=null,loading=null,token=0,btnState={};let audio=null,muted=false;
const music=new Audio('assets/okawa.mp3'),clickFx=new Audio('assets/selector.mp3')
music.loop=true;music.volume=.51;music.preload='metadata';let musicOn=true,started=false
function playMusic(restart=false){if(restart)music.currentTime=0;if(musicOn&&started&&!document.hidden&&$('paused').hidden)music.play().catch(()=>{})}
function tone(hz){if(muted||!audio)return;clickFx.pause();clickFx.currentTime=0;clickFx.volume=hz===430?.45:.64;clickFx.playbackRate=hz===430?.83:hz===740?1.55:hz===420?1+index*.095:1.09;clickFx.play().catch(()=>{})}
function wakeAudio(){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state!=='running')audio.resume().catch(()=>{})}catch{}}
function garage(){leave();$('photoPanel').hidden=true;token++;if(runner)runner.stop();music.volume=.51;release();screen('garage');$('paused').hidden=$('result').hidden=$('loading').hidden=true;playMusic();pick()}
const hasCar=i=>i<3||wallet.owned.includes('car'+i)
function pick(){
 const c=specs[index];show?.select(index).catch(e=>console.warn('Garage model',e.message))
 $('class').textContent='0'+(index+1)+' / 09　'+(hasCar(index)?'В ГАРАЖЕ':c.price+' PT')
 $('model').textContent=c.name;$('specSpeed').textContent=Math.round(c.vmax*3.6)
 $('drivetrain').textContent=['Полный привод · Турбо','Задний привод · Трек','Гран-туризмо · Купе'][index]||c.tag
 $('garage').dataset.car=index
 $('go').textContent=hasCar(index)?'Далее':wallet.pt>=c.price?'Купить · '+c.price:'Нужно '+c.price
 $('go').disabled=!hasCar(index)&&wallet.pt<c.price
 $('fleetSlots').replaceChildren(...specs.map((car,i)=>{
 const b=document.createElement('button');b.textContent='0'+(i+1);b.setAttribute('aria-label',car.name)
 b.className=i===index?'active':hasCar(i)?'owned':''
 b.onclick=()=>selectCar(i);return b}))
 const nav=document.querySelector('.garageNav')
 nav.replaceChildren(...[-1,0,1].map(delta=>{
 const i=(index+delta+specs.length)%specs.length,b=document.createElement('button')
 b.classList.toggle('chosen',!delta);b.setAttribute('aria-pressed',String(!delta));b.dataset.i=i
 b.innerHTML='<b>'+specs[i].name.split(' ')[0]+'</b><small>'+(hasCar(i)?'0'+(i+1)+' / 09':specs[i].price+' PT')+'</small>'
 b.onclick=()=>selectCar(i);return b}))
}
$('prevCar').onclick=()=>selectCar((index+8)%9)
$('nextCar').onclick=()=>selectCar((index+1)%9)
function selectCar(i){index=i;pick();tone(420,.08,.021,'sine',570)}
let stickId=null;function neutral(){stickId=null;btnState.axis=0;$('wheel').style.transform='rotate(0deg)';$('stick').classList.remove('held');$('stick').setAttribute('aria-valuenow','0');$('thumb').style.transform='translate(-50%, -50%)'}
function joystick(){let baseX,baseY,travel;const el=$('stick');function move(e){if(stickId!==e.pointerId)return;const dx=e.clientX-baseX,dy=e.clientY-baseY,d=Math.hypot(dx,dy),limit=Math.min(1,travel/Math.max(1,d)),x=dx*limit,y=dy*limit;let n=x/travel;btnState.axis=Math.sign(n)*Math.max(0,(Math.abs(n)-.055)/.945)**1.08;$('thumb').style.transform='translate(calc(-50% + '+x.toFixed(1)+'px), calc(-50% + '+y.toFixed(1)+'px))';$('wheel').style.transform='rotate('+btnState.axis*115+'deg)';const v=Math.round(btnState.axis*100);if(el.getAttribute('aria-valuenow')!==v+'')el.setAttribute('aria-valuenow',v+'');e.preventDefault()}
el.onpointerdown=e=>{if(stickId!==null)return;stickId=e.pointerId;wakeAudio();const r=el.getBoundingClientRect();baseX=r.left+r.width/2;baseY=r.top+r.height/2;travel=r.width*.316;el.classList.add('held');try{el.setPointerCapture(stickId)}catch{}move(e)};el.onpointermove=move;function end(e){if(e.pointerId===stickId)neutral()}el.onpointerup=end;el.onpointercancel=end;el.onlostpointercapture=end;el.oncontextmenu=e=>e.preventDefault()}
function release(){neutral();for(const k of ['gas','brake','hand']){btnState[k]=false;$(k).classList.remove('on')}}
function driveButton(id){let owner=null;const b=$(id);b.onpointerdown=e=>{if(owner!==null&&owner!==e.pointerId)return;e.preventDefault();wakeAudio();owner=e.pointerId;try{b.setPointerCapture(owner)}catch{};btnState[id]=true;b.classList.add('on')};function up(e){if(owner!==e.pointerId)return;owner=null;btnState[id]=false;b.classList.remove('on')}b.onpointerup=up;b.onpointercancel=up;b.onlostpointercapture=up;b.oncontextmenu=e=>e.preventDefault();b.addEventListener('dropControls',()=>{owner=null})}
function clear(){pressed.clear();release();for(let k of ['brake','gas','hand'])$(k).dispatchEvent(new Event('dropControls'))}
function pause(){$('paused').querySelector('h2').textContent=net.live?'Заезд идёт':'Пауза';if(runner&&runner.pause()){blockControls(true);clear();music.pause();$('paused').hidden=false}}
async function go(){tone(740);music.volume=.48;playMusic(true);blockControls(false);const my=++token;wakeAudio();clear();screen('track');$('loading').hidden=false;$('paused').hidden=$('result').hidden=true;$('loadtitle').textContent='Готовим трассу';$('loadnote').textContent='За 3 минуты проедь дальше Рин, Кая и Юны';$('loadbar').style.width='3%';
try{if(!runner){if(!loading)loading=import('./world.js?v=night07').then(m=>m.create($('canvasbox'),p=>{$('loadbar').style.width=Math.round(p*100)+'%'},{btnState,tone,getAudio:()=>audio,clear,pause,finish})).catch(e=>{loading=null;throw e});runner=await loading}
if(my!==token)return;$('loadnote').textContent='Готовим выбранную машину…';await runner.prepare(index);if(my!==token)return;if(net.live){$('loadnote').textContent='Ждём остальных гонщиков…';ready();while(my===token&&!net.frame)await new Promise(r=>setTimeout(r,25));if(my!==token)return}
 $('loading').hidden=true;runner.start(index);if(document.hidden||matchMedia('(orientation:portrait)').matches)pause()}catch(e){if(my!==token)return;console.error(e);$('loadtitle').textContent='Не удалось открыть трассу';$('loadnote').textContent=e.message.includes('WebGL')?'Для игры нужен браузер с WebGL.':'Проверь соединение и попробуй ещё раз.'}}
function blockControls(on){for(let el of document.querySelectorAll('#headbar,#map,#meters,.drive,#count,#toast')){el.inert=on;el.setAttribute('aria-hidden',String(on))}}
function finish(s){$('retry').textContent=net.live?'К комнатам':'Ещё заезд';
 const list=order(s),place=list.findIndex(v=>v.player)+1
 $('result').querySelector('h2').textContent=place===1?'Победа':place+' место'
 $('standings').replaceChildren(...list.map((v,i)=>{
 const row=document.createElement('div');row.className=v.player?'winner':'rival'
 const who=document.createElement('b'),car=document.createElement('span'),distance=document.createElement('strong')
 who.textContent=(i+1)+'   '+v.name;who.style.color=v.player?'#100b23':rivals[v.rival-1].color
 car.textContent=specs[v.type].name;distance.textContent=Math.round(v.s).toLocaleString('ru-RU')+' м'
 row.append(who,car,distance);return row}))
 music.volume=.23;
blockControls(true);clear();$('result').hidden=false;const bonus=s.s>=500?[240,140,80,40][place-1]:0,earned=points(s)+bonus;wallet.pt+=earned;const saved=save();balanceUI();$('rpass').textContent='+'+earned;$('rdist').textContent=(s.s/1000).toFixed(2).replace('.',',');$('rtop').textContent=Math.round(s.top*3.6);$('best').textContent='Нитро × '+s.pass+'  ·  Место +'+bonus+'  ·  '+(saved?'Баланс '+wallet.pt+' PT':'Сохранение недоступно');tone(540,.3,.05,'sine',810)}
{document.body.classList.add('isPhone');let portrait=window.matchMedia('(orientation:portrait)');function orient(){const is=portrait.matches;$('rotate').hidden=!is;$('app').classList.toggle('vertical',is);for(const id of ['title','garage','lobby','track'])$(id).inert=is;if(is)pause()}orient();portrait.addEventListener?.('change',orient);window.addEventListener('resize',orient);joystick();screen('title');$('start').onclick=()=>{wakeAudio();started=true;playMusic();tone(340,.14,.04,'sine',580);garage()};$('gback').onclick=()=>screen('title');document.querySelectorAll('.garageNav button').forEach(b=>b.onclick=()=>selectCar(+b.dataset.i));$('go').onclick=go;$('retry').onclick=go;$('change').onclick=$('quit').onclick=$('loadback').onclick=garage;$('pause').onclick=pause;$('audioSwitch').onclick=()=>{wakeAudio();muted=!muted;runner?.audioMute(muted);$('audioSwitch').textContent=muted?'Эффекты выкл.':'Эффекты вкл.';$('audioSwitch').setAttribute('aria-pressed',String(!muted))};$('musicSwitch').onclick=()=>{musicOn=!musicOn;$('musicSwitch').textContent=musicOn?'Музыка вкл.':'Музыка выкл.';$('musicSwitch').setAttribute('aria-pressed',String(musicOn));if(!musicOn)music.pause()};$('photo').onclick=async()=>{const link=await runner?.photo();if(!link)return;const panel=$('photoPanel'),pic=$('racePhoto'),a=$('savePhoto');pic.src=link;a.href=link;panel.hidden=false;panel.focus()};$('closePhoto').onclick=()=>{$('photoPanel').hidden=true;$('photo').focus()};$('resume').onclick=()=>{wakeAudio();blockControls(false);clear();$('paused').hidden=true;runner.resume();playMusic()};for(let k of ['brake','gas','hand'])driveButton(k);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();music.pause()}else playMusic()});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});}

import {net,join,leave,launch,ready,clean} from './network.js?v=night07'
function lobby(note=''){
 leave();token++;runner?.stop();clear();$('photoPanel').hidden=true;screen('lobby');$('registration').hidden=false;$('waiting').hidden=true
 $('formNote').textContent=note||'До 4 игроков · свободные места займут боты'
 $('paused').hidden=true;playMusic()
}
function register(online,code=''){
 const name=clean($('driver').value)
 if(!name){$('formNote').textContent='Введи игровой ник';$('driver').focus();return}
 $('driver').value=name;net.name=name
 try{localStorage.setItem('osaka-driver',name)}catch{}
 if(!online){leave();go();return}
 if(code&& !/^[A-Z0-9]{6}$/.test(code)){$('formNote').textContent='Нужно 6 символов из кода комнаты';return}
 $('registration').hidden=true;$('waiting').hidden=false;join(code,{name,type:index,skin:wallet.cars[index]},btnState,go,lobby)
}
try{$('driver').value=clean(localStorage.getItem('osaka-driver'))}catch{}
$('go').onclick=()=>{
 if(hasCar(index))return lobby()
 const cost=specs[index].price
 if(wallet.pt<cost)return
 wallet.pt-=cost;wallet.owned.push('car'+index)
 const ok=save();tone(740);balanceUI();pick()
 $('class').textContent=ok?'КУПЛЕНО · В ГАРАЖЕ':'Сохранение недоступно'
}
$('lobbyBack').onclick=()=>{if(!$('waiting').hidden)lobby();else garage()}
$('solo').onclick=()=>register(false)
$('createRoom').onclick=()=>register(true)
$('raceNow').onclick=launch
$('roomForm').onsubmit=e=>{e.preventDefault();const code=$('joinCode').value.trim().toUpperCase();if(code)register(true,code);else $('formNote').textContent='Введи код от организатора'}
$('retry').onclick=()=>net.live?lobby():go()
const pressed=new Set()
function keys(e){
 if($('track').hidden||!$('paused').hidden||!$('loading').hidden||!$('result').hidden)return
 if(e.code==='Escape'&&e.type==='keydown'){pause();return}
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code))return
 e.preventDefault();if(e.type==='keydown')pressed.add(e.code);else pressed.delete(e.code)
 const held=(a,b)=>pressed.has(a)||pressed.has(b)
 btnState.hand=pressed.has('Space');btnState.gas=held('ArrowUp','KeyW');btnState.brake=held('ArrowDown','KeyS')
 btnState.axis=+held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')
 $('wheel').style.transform='rotate('+btnState.axis*90+'deg)';for(const k of ['gas','brake','hand'])$(k).classList.toggle('on',btnState[k])
}
addEventListener('keydown',keys);addEventListener('keyup',keys)
let zone=0,sample=0
function balanceUI(){$('balance').textContent=wallet.pt+' PT'}
balanceUI()
const options=['Краска','Капот','Двери','Бампер','Диски','Обвес','Спойлер']
const kits=[labels,prints,prints,prints,['Серия','Бронза 6','Снег 5','Сетка 12'],['Серия','Лазурь','Тайфун','Босодзоку'],['Серия','Улица','Кольцо','Двойной GT']]
const costs=[160,85,85,85,120,180,145]
function icon(i){
 const c=document.createElement('canvas');c.width=256;c.height=150
 const g=c.getContext('2d');g.translate(128,75)
 const color=['','#f4c486','#fff4db','#cebdf5'][i]
 g.fillStyle=color;g.strokeStyle=color
 if(zone===4){
 g.lineWidth=8;g.beginPath();g.arc(0,0,59,0,7);g.stroke()
 const n=[0,6,5,12][i]
 for(let j=0;j<n;j++){g.rotate(2*Math.PI/n);g.fillRect(-[0,6,10,3][i],-58,[0,12,20,6][i],54)}
 g.beginPath();g.arc(0,0,16,0,7);g.fill()
 }else if(zone===5){
 g.fillStyle=['','#50e6ff','#ff1945','#f6b247'][i];g.fillRect(-99,28,198,6);g.lineWidth=11
 g.beginPath();g.moveTo(-98,-16);g.lineTo(-78,15);g.lineTo(78,15);g.lineTo(98,-16);g.stroke()
 for(let j=0;j<i;j++)for(let d of [-1,1])g.fillRect(d*74-18,-40+14*j,36,7)
 }else{
 g.rotate(-.09);g.fillRect(-98,-24,196,10);if(i===3)g.fillRect(-98,-5,196,8)
 for(let d of [-1,1]){g.fillRect(d*96-5,-37,10,17*i);g.fillRect(d*54-5,-15,10,22+i*12)}
 }
 return c
}
function renderShop(){
 const set=wallet.cars[index],list=kits[zone];$('bayName').textContent=specs[index].name+'　 //　'+(hasCar(index)?'PIT 0'+(index+1):'ПРИМЕРКА');$('bayName').append(Object.assign(document.createElement('i'),{className:'lamps'}))
 $('zones').replaceChildren(...options.map((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.classList.toggle('lit',i===zone)
 b.onclick=()=>{zone=i;sample=set[i];renderShop()};return b}))
 $('samples').replaceChildren(...list.map((name,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',name);b.title=name;b.classList.toggle('lit',i===sample)
 if(!i)b.textContent='×'
 else if(zone>3)b.append(icon(i))
 else if(zone){const c=document.createElement('canvas');c.width=c.height=256;anime(c.getContext('2d'),i);b.append(c)}
 else b.style.background=colors[i]
 b.onclick=()=>{sample=i;renderShop()};return b}))
 const key=(zone>3?'kit'+zone:zone?'art':'paint')+sample,price=!sample||wallet.owned.includes(key)?0:costs[zone]+(zone>3?(sample-1)*35:0)
 const same=sample===set[zone],draft=set.slice();draft[zone]=sample
 show?.preview(draft,zone)
 $('itemName').textContent=list[sample]
 const btn=$('buy')
 btn.disabled=!hasCar(index)||same||price>wallet.pt
 btn.textContent=!hasCar(index)?'Нужна машина':same?'Установлено':price?(price>wallet.pt?'Нужно ':'Купить за ')+price+' PT':'Применить'
 $('tip').textContent='Очки за дистанцию, нитро, дрифт и место'
 btn.onclick=()=>{
 if(!hasCar(index)||price>wallet.pt||same)return
 wallet.pt-=price;if(price)wallet.owned.push(key)
 set[zone]=sample;const ok=save();tone(740);balanceUI();renderShop()
 if(!ok)$('tip').textContent='Сохранение недоступно'
 }
}
$('shopOpen').onclick=()=>{
 if(!$('tuner').hidden)return $('shopClose').click()
 $('tuner').hidden=false;$('garage').classList.add('editing');zone=0;sample=wallet.cars[index][0];renderShop()
 showLoad?.then(()=>{if(!$('tuner').hidden)renderShop()})
}
$('shopClose').onclick=()=>{
 $('tuner').hidden=true;$('garage').classList.remove('editing');show?.preview(wallet.cars[index],-1)
}

addEventListener('pageshow',e=>{
 if(e.persisted&&sceneScreen==='garage'){
 if(!$('tuner').hidden)$('shopClose').click()
 screen('title')
 }
})
