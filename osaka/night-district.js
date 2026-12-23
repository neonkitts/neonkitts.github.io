export function district({drawing,box,flat,face,pool,prop,frame,grade,put,rod,vAt,iron,ice,pink,glow,gateX,R}){
const PI=Math.PI
function texture(w,h,fn){const t=drawing(w,h,fn);t.anisotropy=4;return t}
const skyline=[0,1,2,3].map(k=>pool(box,flat(0xffffff,{map:texture(768,1536,c=>{
 const r=()=>R(++seed)
 let seed=k*1829
 c.fillStyle=['#171829','#092035','#302232','#102033'][k];c.fillRect(0,0,768,1536)
 for(let y=0;y<1536;y+=64){
 const light=r()>.21
 for(let x=0;x<768;x+=48){
 const lit=light&&r()>.36,col=lit?(r()>.55?'#ffe2ae':['#acbaff','#6adfff','#ff9881','#d3fcff'][k]):'#283257'
 const gr=c.createLinearGradient(0,y,0,y+51);gr.addColorStop(0,col);gr.addColorStop(1,'#171829')
 c.fillStyle=gr;c.fillRect(x+3,y+4,43,48)
 c.fillStyle=lit?'#fff7d9':'#383e5d';c.fillRect(x+7,y+9,33,lit?3:1)
 c.fillStyle='#101122ae'
 for(let j=0;j<r()*8;j++)c.fillRect(x+3,y+5+j*5,44,2)
 c.fillRect(x+12,y+4,2,48);c.fillRect(x+3,y+43,44,9)
 if(r()>.7)c.fillRect(x+7,y+24,9,23)
 }
 c.fillStyle='#768ca655';c.fillRect(0,y+54,768,2)
 if(y%256===0&&k===1){c.fillStyle='#39f4ff';c.fillRect(0,y+61,768,3)}
 }
 for(let i=0;i<768;i+=k%2?192:96){c.fillStyle='#040820';c.fillRect(i,0,7,1536);c.fillStyle='#868ba9';c.fillRect(i+7,0,1,1536)}
})}),36))
const rows=[['夜桜食堂','SAKURA  •  24H','#ff405b'],['音楽倉庫','VINYL RECORDS','#33deff'],['天神薬局','TENJIN  +  DRUG','#62ffbc'],['焼肉本舗','SUMIBI  /  GRILL','#ff933a'],['深夜喫茶','MIDNIGHT  CAFÉ','#e075ff'],['電脳遊戯','NEON  ARCADE','#ff3979']]
const fronts=rows.map(([jp,en,col],k)=>face(texture(1024,512,c=>{
 let j=k*302
 const r=()=>R(++j)
 c.fillStyle='#131322';c.fillRect(0,0,1024,512)
 const g=c.createLinearGradient(0,132,0,512);g.addColorStop(0,col);g.addColorStop(.31,'#623b46');g.addColorStop(1,'#131124')
 c.fillStyle=g;c.fillRect(5,126,1014,385)
 for(let x=0;x<1000;x+=160){
 c.fillStyle='#fff6c4';c.fillRect(x+23,145,113,7)
 for(let y=235;y<450;y+=55){
 for(let u=0;u<8;u++){
 const h=14+r()*23;c.fillStyle=['#ffd993','#ba6751','#caeba9',col,'#392b40'][Math.floor(r()*5)]
 c.fillRect(x+5+u*19,y-h,14,h);c.fillStyle='#fff9';c.fillRect(x+6+u*19,y-h*.7,12,5)}
 c.fillStyle='#111225';c.fillRect(x,y,159,9)
 }}
 c.fillStyle='#1420528c';c.beginPath();c.moveTo(0,125);c.lineTo(830,125);c.lineTo(530,512);c.lineTo(0,512);c.fill()
 for(let x=0;x<=1024;x+=128){c.fillStyle='#0b0c19';c.fillRect(x,120,13,395);c.fillStyle='#93818d';c.fillRect(x+13,120,3,395)}
 c.fillStyle='#110f16';c.fillRect(0,465,1024,47)
 c.shadowBlur=24;c.shadowColor=col;c.fillStyle=col;c.fillRect(0,114,1024,8);c.fillRect(0,4,1024,4)
 c.font='900 90px sans-serif';c.fillText(jp,56,92);c.font='bold 45px Arial';c.fillStyle='#fff6d3';c.fillText(en,505,80)
 c.font='bold 38px Arial';c.fillStyle=col;c.fillRect(48,226,188,102);c.fillStyle='#fff';c.fillText('OPEN',81,289)
}),16,false))
const strips=rows.map(([,,col])=>glow(parseInt(col.slice(1),16),30))
const pad=face(texture(512,512,c=>{
 for(let y=0;y<512;y+=164){
 c.shadowBlur=23;c.shadowColor='#00ebff';c.fillStyle='#62ffff';c.beginPath();c.moveTo(12,y+127);c.lineTo(256,y+12);c.lineTo(500,y+127);c.lineTo(500,y+161);c.lineTo(256,y+61);c.lineTo(12,y+161);c.fill()}
}),16,false)
const banner=face(texture(768,128,c=>{c.fillStyle='#0a1831';c.fillRect(0,0,768,128);c.strokeStyle='#5cfff4';c.lineWidth=9;c.strokeRect(5,5,758,118);c.fillStyle='#83fff5';c.font='italic 900 82px Arial';c.fillText('↓  N I T R O  ↓',95,93)}),4,false)
const cable=pool(box,flat(0x100e21),260),beacons=pool(box,flat(0xff263e,{toneMapped:false}),90)
return {
 gate(s){
 for(let i=Math.max(0,Math.ceil((s-115)/215));90+i*215<s+187;i++){
 const q=90+215*i,off=gateX(i)
 for(const d of [-1,1]){prop(iron,q,d*8.95,3.4,.43,6.8,.48);prop(ice,q-.26,d*8.95,3.7,.11,5.8,.05)}
 prop(iron,q,0,6.4,18.3,.65,.56);prop(ice,q-.31,0,6.16,17.7,.06,.08);prop(banner,q-.38,off,6.4,4.6,.84,1)
 for(let j=0;j<3;j++){let [x,z,a]=frame(q-j*4,off);put(pad,x,.061+grade(q-j*4),z,3.72,4,1,a,-PI/2);put(strips[1],x,.05+grade(q-j*4),z,5,7,1,a,-PI/2)}
 }},
 tower(q,d,n,water){
 if(n%3)return
 for(let k=0;k<2;k++){
 const seed=n*8+d*135+k,offset=d*((water?86:37)+k*43+R(seed)*12),h=20+R(seed+3)*53+k*26,w=13+R(seed+6)*9
 const p=q+k*12,a=R(seed+4)*.22
 prop(skyline[Math.floor(R(seed+2)*4)],p,offset,h*.5,w,h,19,a)
 prop(iron,p,offset,h+.83,w*.56,1.72,11,a);prop(iron,p,offset,h+4,.17,8,.17);prop(beacons,p,offset,h+8,.48,.43,.48)
 if(k===0)prop(n%2?ice:pink,p,offset,h,w+.2,.21,19.15,a)
 }},
 shop(q,d,n,front,turn){
 const tag=((n*5+d*3+Math.floor(n/7))%6+6)%6,off=d*(front-.47)
 prop(fronts[tag],q,off,2.05,7.48,3.74,1,turn)
 prop(iron,q,off-d*.42,3.97,1.18,.16,7.69)
 for(let j=-1;j<=1;j++)prop(iron,q+3.78*j,off-d*.12,2.04,.26,3.8,.12)
 for(let j=-1;j<=1;j++){
 let [x,z,a]=frame(q+j*1.7,d*(6.4+j*.64));put(strips[tag],x,.039+grade(q+j*1.7),z,1.4+j*.47,10+R(n+j)*8,1,a,-PI/2)
 }
 if(n%2===0){
 prop(iron,q,d*11.2,4.42,.16,8.8,.16);prop(iron,q,d*11.2,8.43,2.03,.13,.12)
 for(let j=-1;j<=1;j++)for(let i=0;i<4;i++){
 const v=t=>vAt(q+4.5*t,d*11.2+j*.75,8.59-.79*Math.sin(PI*t/4))
 rod(cable,v(i),v(i+1),.031)
 }}
 }
}
}
