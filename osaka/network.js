const endpoint=''
const $=id=>document.getElementById(id)
let ws,send,watch,pulse,active=false
export const net={frame:null,live:false,players:[],loading:false}
export const clean=s=>String(s??'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,12)
export function leave(){
 clearInterval(watch);clearInterval(pulse);active=false;net.live=false;net.frame=null;net.loading=false;net.players=[]
 const old=ws;ws=null;old?.close();send=null
}
export function join(code,player,controls,go,onFail){
 leave()
 const host=!code, sock=ws=channel(code)
 const fail=message=>{if(sock!==ws||net.frame?.time>=180)return;leave();onFail(message)}
 send=d=>{if(sock===ws&&sock.readyState===1&&sock.bufferedAmount<8192)sock.send(JSON.stringify(d))}
 const status=s=>$('netNote').textContent=s
 status('Подключение…');$('raceNow').hidden=true;$('members').textContent='';$('roomCode').textContent=code||'······'
 let last=Date.now()
 watch=setInterval(()=>{if((!active||net.frame||net.loading)&&Date.now()-last>(net.loading?70000:15000))fail('Нет ответа от сервера');else send({k:'ping'})},4500)
 sock.onopen=()=>send({k:'hello',code,player})
 sock.onmessage=e=>{
  if(ws!==sock)return
  const d=JSON.parse(e.data);last=Date.now()
  if(d.k==='code')$('roomCode').textContent=d.code
  if(d.k==='error')return fail(d.msg)
  if(d.k==='list'){
   active=true;net.players=d.players
   $('members').textContent=d.players.map(p=>p.name).join('  /  ')+'   ·   Боты: '+(4-d.players.length)
   $('raceNow').hidden=!host;status(host?'Передай код друзьям и запускай заезд':'Ждём старта от организатора')
  }
  if(d.k==='load'){net.live=true;net.loading=true;go()}
  if(d.k==='green'){net.loading=false;clearInterval(pulse);pulse=setInterval(()=>send({k:'input',gas:!!controls.gas,brake:!!controls.brake,hand:!!controls.hand,axis:controls.axis||0}),50)}
  if(d.k==='frame'){
   net.frame=d;net.frame.at=performance.now()
   if(d.time>=180){clearInterval(pulse);clearInterval(watch)}
  }
 }
 sock.onclose=sock.onerror=()=>fail('Связь прервалась. Подключись заново.')
}
export function launch(){send?.({k:'start'})}
export function ready(){send?.({k:'ready'})}

import {RaceRoom} from './race-room.js?v=night07'
function channel(hostCode){
 if(endpoint)return new WebSocket(endpoint)
 const emitter={},id=hostCode||Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
 let room,guest,owner,closed=false
 const peer=new Peer(hostCode?undefined:'osaka-okawa-'+id,{debug:0})
 const receive=d=>{if(!closed)emitter.onmessage?.({data:JSON.stringify(d)})}
 const write=(c,d)=>{if(c?.open)c.send(d)}
 emitter.readyState=0;emitter.bufferedAmount=0
 emitter.close=()=>{if(closed)return;closed=true;emitter.readyState=3;room?.close();peer.destroy()}
 emitter.send=raw=>{
  const d=JSON.parse(raw)
  if(d.k==='ping')return
  if(hostCode){write(guest,d);return}
  if(d.k==='hello'){receive({k:'code',code:id});owner=room.add(receive,d.player)}
  else room.receive(owner,d)
 }
 const opened=()=>{emitter.readyState=1;emitter.onopen?.()}
 peer.on('error',e=>{if(!hostCode&&owner&&e.type==='peer-unavailable')return;receive({k:'error',msg:'Комната недоступна. Проверь код и подключение.'})})
 peer.on('open',()=>{
  if(hostCode){
   guest=peer.connect('osaka-okawa-'+id,{reliable:true,serialization:'json'})
   guest.on('open',opened);guest.on('data',receive);guest.on('close',()=>emitter.onclose?.());guest.on('error',()=>emitter.onerror?.())
  }else{
   room=new RaceRoom()
   peer.on('connection',c=>{
    let user
    c.on('data',d=>{if(!d)return;if(!user&&d.k==='hello'){user=room.add(message=>write(c,message),d.player);if(!user)c.close()}else if(user&&['input','ready'].includes(d.k))room.receive(user,d)})
    c.on('close',()=>room.leave(user))
   })
   opened()
  }
 })
 return emitter
}

