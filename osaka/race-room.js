import {carContact,fresh,tick,rivals,lanes} from './sim.js?v=night07'
export const clean=s=>String(s??'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,12)
export const profile=p=>({skin:Array.from({length:7},(_,i)=>Math.max(0,Math.min(i?3:6,Number(p?.skin?.[i])|0))),name:clean(p?.name),type:(Number.isInteger(p?.type)&&p.type>=0&&p.type<9)?p.type:0})
const input=p=>({gas:!!p?.gas,brake:!!p?.brake,hand:!!p?.hand,axis:Math.max(-1,Math.min(1,Number(p?.axis)||0))})
export class RaceRoom{
 constructor(onEmpty=()=>{}){this.members=[];this.phase='lobby';this.onEmpty=onEmpty}
 add(send,info){
  const p=profile(info)
  if(this.phase!=='lobby'||this.members.length>=4||!p.name||this.members.some(m=>m.name.toLowerCase()===p.name.toLowerCase())){send({k:'error',msg:'Заезд начался, комната заполнена или имя занято'});return}
  let m={...p,send,id:this.members.length,keys:input(),ready:false}
  this.members.push(m);send({k:'id',id:m.id});this.list();return m
 }
 all(data){for(const m of this.members)if(!m.gone)m.send(data)}
 list(){this.all({k:'list',players:this.members.map(profile)})}
 leave(m){
  if(!m||m.gone)return
  m.gone=true;m.keys=input()
  if(!m.id||this.members.every(p=>p.gone)){this.close();return}
  if(this.phase==='lobby'){this.members=this.members.filter(p=>!p.gone);this.members.forEach((p,id)=>{p.id=id;p.send({k:'id',id})});this.list()}
  else if(this.phase==='prepare')this.ready()
 }
 close(){if(this.phase==='closed')return;this.phase='closed';clearInterval(this.timer);clearTimeout(this.timeout);this.all({k:'error',msg:'Комната закрыта организатором'});this.onEmpty()}
 receive(m,d){
  if(!m||m.gone||!d)return
  if(d.k==='start'&&m.id===0&&this.phase==='lobby'){
   this.phase='prepare';this.timeout=setTimeout(()=>{if(this.phase==='prepare'){this.all({k:'error',msg:'Не все игроки загрузили трассу'});this.close()}},65000)
   this.all({k:'load'});return
  }
  if(d.k==='ready'&&this.phase==='prepare'){m.ready=true;this.ready()}
  if(d.k==='input'){m.keys=input(d);m.last=Date.now()}
 }
 ready(){
  if(this.phase!=='prepare'||!this.members.every(m=>m.ready||m.gone))return
  clearTimeout(this.timeout);this.phase='race'
  const n=this.members.length
  for(const m of this.members){
   m.st=fresh(m.type);m.st.driver=m.name;m.st.x=lanes[[1,2,0,3][m.id]]
   m.st.traffic=m.st.traffic.filter(c=>!c.rival||c.rival>=n)
   if(m.id)m.st.traffic=[]
  }
  this.start=Date.now()+3250;this.all({k:'green'})
  this.timer=setInterval(()=>this.advance(),50);this.advance()
 }
 advance(){
  if(this.phase!=='race')return
  const master=this.members[0].st,now=Date.now(),time=Math.min(180,(now-this.start)/1000)
  while(master.elapsed<time-1e-7){
   const dt=Math.min(1/45,time-master.elapsed)
   for(const m of this.members){
    if(m.id)m.st.traffic=master.traffic.map((c,i)=>({...c,s:c.prevS??c.s,touching:m.st.traffic[i]?.touching||false,contactAxis:m.st.traffic[i]?.contactAxis,contactSign:m.st.traffic[i]?.contactSign,remoteCopy:true}))
    tick(m.st,now-m.last>650||m.gone?input({brake:true}):m.keys,dt)
   }
   for(let i=0;i<this.members.length;i++)for(let j=0;j<i;j++)carContact(this.members[i].st,this.members[j].st,dt)
  }
  this.members.forEach(m=>{
   if(m.gone)return
   const others=this.members.filter(v=>v!==m).map((p,i)=>({rival:i+1,human:true,skin:p.skin,damage:p.st.damage,yaw:p.st.bodyYaw,slip:p.st.slip,name:p.name,type:p.type,s:p.st.s,x:p.st.x,v:p.st.v}))
   const road=master.traffic.map(({rival,name,type,s,x,v})=>({rival,name,type,s,x,v}))
   const st={...m.st,traffic:[...others,...road],events:m.st.events.slice(-4)}
   m.send({k:'frame',time,st})
  })
  if(time>=180){clearInterval(this.timer);this.phase='done'}
 }
}
