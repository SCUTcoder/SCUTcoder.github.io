import * as T from './vendor/three.module.min.js';
import {PI,half,tau,frame,mark,put,box,block,pole,solid,rod,contact,sign,paint,addMesh,surface,windows,lit,lamps,pick,random} from './world.js';
const chalk=0xfff9e6, trim=0xfffaf1, sandstone=0xe9d4b0, slate=0x435863, brick=0xc65e40;
const glass=[0x58727c,0x738283,0x95a2a0,0x4f6268,0x738485,0x394c5a];
function balcony(x,y,z,w){
  for(const j of [.14,1.02,1.14])box(x,y+j,z,w,.046,.058,0x455358,lit,false);
  for(let k=0;k<39;k++)box(x+w*(k/39-.5),y+.57,z,.028,1.07,.031,0x536160,lit,false);
  box(x,y+.26,z-.08,w,.17,.27,0xe4e1d8);
  for(let j=-2;j<=2;j++){
    const px=x+j*1.43;
    box(px,y+1.75,z-1.78,1.31,2.81,.15,0xe3e2d9);
    for(const s of [-1,1]){
      box(px+.318*s,y+1.82,z-1.68,.59,1.97,.06,pick(glass),random()>.55?windows:lit,false);
      if(random()<.7){
        for(let f=0;f<3;f++)box(px+.318*s-.13+f*.125,y+1.82,z-1.637,.129,1.93,.025,[0x90938e,0xbdbcaf,0x9ca4a2][f],lit,false);
      }
    }
    box(px,y+3.14,z-1.69,1.22,.44,.12,0x586568,lit,false);
  }
}
function pane(x,y,z,w,h,light=false){
  box(x,y,z,w,h,.1,pick(glass),light?windows:lit,false);
  box(x,y+.23*h,z+.08,w,.067,.055,chalk,lit,false);
  for(const j of [-.49,0,.49]) box(x+w*j,y,z+.08,.058,h,.06,chalk,lit,false);
}
function rail(x,y,z,w){
  box(x,y+.47,z,w,.34,.11,0xabbec1,lit,false);
  for(const h of [.19,.7,.93,1.08])box(x,y+h,z,w,.044,.058,slate,lit,false);
  for(let i=-w/2;i<w/2;i+=1.3)box(x+i,y+.57,z,.054,1.1,.06,slate,lit,false);
}
// The middle bay continues through the whole ground floor. The front elevation
// faces local +Z, with independent back glazing and a recessed circulation deck.
function wing(w,d,floors,type){
  const fh=3.76,h=fh*floors,main=type==='main',dorm=type==='dorm',lib=type==='library';
  const n=Math.round(w/7.6),span=w/n,z=d/2;
  mark(0,0,w,d,dorm?'#d09577':'#c39b79');
  contact(0,0,w*1.41,d*2.1);
  box(0,h/2+fh/2,0,w,h-fh,d-4,dorm?0xedd2b6:0xf5ead8);
  block(0,0,w,d-4,h,fh);
  for(let i=0;i<=n;i++){
    const x=-w/2+i*span;
    for(const k of [-1,1]){
      box(x,h/2,k*(z-.38),.46,h,.54,trim);block(x,k*(z-.38),.46,.54,h);
      box(x,.52,k*(z-.38),.51,1.04,.58,slate);
      if(main||lib)box(x,1.24,k*(z-.38),.51,.4,.58,i%2?0xee5743:0xf4b946);
    }
    if(i===n)break;
    for(let level=1;level<floors;level++){
      const y=level*fh,mid=x+span/2;
      for(const side of [-1,1]){
        frame(0,0,side===1?0:PI,()=>{
          const u=side*mid;
          if(!main||side<0)for(let p=-1;p<=1;p++)pane(u+p*span*.31,y+1.93,z-1.93,span*.3,2.03,random()>.34);
          box(u,y+.84,z-1.86,span-.21,.13,.24,0xd2c9bc,lit,false);
          if(side===1&&main){
            balcony(u,y,z,span);
            if(Math.abs(mid)>span*1.11&&Math.abs(mid)<span*3.18&&level<4){
              for(let k=0;k<23;k++)box(u+((k-11)/23)*span,y+1.91,z+.26,.108,3.76,.28,k%3===0?0xb24f30:0xd46a42);
            }
          }else if(side===1||dorm){
            box(u,y+.44,z,span,.86,.17,lib?0xe5dbc8:chalk);
            box(u,y+1.09,z,span,.06,.11,slate,lit,false);
            for(let j=-2;j<=2;j++)box(u+span*j/5,y+.95,z,.04,.28,.07,slate,lit,false);
            if(dorm){
              box(u+2.2,y+2.8,z-1.62,1.04,.63,.52,0xf3ebdd);
              box(u+2.2,y+2.8,z-1.345,.78,.45,.03,0x839296,lit,false);
            }
          }
        });
      }
    }
  }
  for(let level=1;level<=floors;level++){
    const y=level*fh;
    box(0,y,0,w+.45,.36,d+.44,trim);
    box(0,y-.23,z,w,.13,.42,0xb5a98d);
    if(type==='class'||lib)box(0,y+.13,z+.19,w+.38,.45,.64,lib?0x297f9e:0xd84937);
  }
  for(const s of [-1,1]){
    const x=s*(w*.5-.2);
    box(x,fh+(h-fh)*.5,0,.72,h-fh,d+.27,dorm?brick:sandstone);
    for(const j of [-1,1]){box(x+s*.41,fh+(h-fh)*.5,j*2.1,.13,h-fh-1,.76,slate)}
    if(dorm)box(x,fh/2,0,.76,fh,1.8,brick);
  }
  if(!main){
    for(let i=0;i<=n;i++)for(const k of [-1,1])box(-w/2+i*span,h+1.1,k*(z-.46),.36,2.2,.48,chalk);
    for(const s of [-1,1])box(0,h+2.21,s*(z-.46),w+.8,.34,1.18,trim);
    for(let j=0;j<=n*2;j++)box(-w*.5+j*span*.5,h+2.35,0,.29,.24,d,trim);
    for(let i=-w/2+4;i<w/2;i+=9){
      box(i,h+.64,-2,4.5,.94,3.8,0xddd9ca);box(i,h+1.14,-2,4,.14,3.3,0xa6abb1);
    }
  }
  if(main){
    // Oval opening above the blue frame and its pair of full-height columns.
    const roofY=h+3.8;
    for(let i=0;i<=n;i++){
      const x=-w/2+i*span;
      if(Math.abs(x)>6)box(x,h+1.82,0,.46,3.7,d-2,chalk);
      if(i===n)continue;
      const k=x+span*.5;
      rail(k,h,z-.8,span);
      box(k,h+.35,z+.12,span,.78,.51,0xece6d6);
      if(Math.abs(k)<15){
        for(let j=0;j<24;j++)put('ball',k-3.8+j*.329,h+.79+random()*.14,z+.07,.65,.33+random()*.31,.71,pick([0x416b2e,0x5e8534,0x769046]),random()*3);
      }
    }
    for(const x of [-13,-3.6,3.6,13]){
      pole(x,roofY/2,z+2.65,.66,roofY,trim);block(x,z+2.65,.67,.67,roofY);
      for(let i=0;i<5;i++)pole(x,1.05+i*.12,z+2.65,.671,.12,i%2?0xffc649:0x83422c);
    }
    for(const side of [-1,1]){
      box(side*6.47,10.96,z-1.03,.27,7.89,2.7,0x075e92);
      for(let i=0;i<16;i++)box(side*(6.43+i*.91),h+3.5,z+1.36,.043,.37,6.48,0xe0dac9,lit,false);
    }
    const roof=new T.Shape();roof.moveTo(-w/2-1,-z-5);roof.lineTo(w/2+1,-z-5);roof.lineTo(w/2+1,z+1);roof.lineTo(-w/2-1,z+1);roof.closePath();
    const hole=new T.Path();hole.absellipse(0,-5,6.9,6,0,tau,true);roof.holes.push(hole);
    addMesh(new T.ExtrudeGeometry(roof,{depth:.58,bevelEnabled:false}),new T.MeshLambertMaterial({color:trim}),0,roofY,0,0,-half);
    for(const x of [-6,6])box(x,10.9,z+.36,.7,6.78,.65,0x1488bd);
    for(const y of [7.3,14.6])box(0,y,z+.36,12.7,.7,.65,0x158ec5);
    for(const s of [-1,1]){
      solid(s*25.5,0,27,3.68,d-5,0x58646a);
      for(let j=-3;j<4;j++)pane(s*25.5+j*3.74,1.74,z-2.41,3.54,3.1,true);
    }
    sign('深圳市第二高级中学',0,3.27,z+.15,9.3,.74,'#fbdf90',{bg:'#344553'});
  }
}
function stairs(x,z){
  frame(x,z,0,()=>{
    mark(0,0,9,6,'#dac5a3');
    for(let k=0;k<5;k++){
      const y=3.76*k;
      for(const s of [-1,1]){
        box(s*3.86,y+1.88,0,1.82,.24,5,chalk);
        box(s*4.45,y+1.92,0,.33,3.8,5.6,trim);
        put('box',0,y+(s===1?.94:2.82),s*1.14,6.6,.26,2.24,chalk,0,0,s*.3);
        rod(-3,y+(s===1?1:2.88)+.9-s*.94,s*2.22,3,y+(s===1?1:2.88)+.9+s*.94,s*2.22,.08,slate);
      }
    }
    block(0,0,9,5.6,20);box(0,19,0,10,.38,6,chalk);
  });
}
function classroom(){
  // Freestanding desks, notebooks, windows, open doors and a chalk drawing.
  const w=13,d=9;
  solid(-6.5,0,.22,3.66,d,chalk);solid(6.5,0,.22,3.66,d,chalk);
  box(0,.032,0,w,.056,d,0xd9c6a4);
  for(const s of [-1,1]){
    const len=s>0?8:w; solid(0,s*4.4,len,.94,.18,sandstone);
    box(0,3.37,s*4.4,w,.57,.22,chalk);
    for(let j=-len/2;j<=len/2;j+=1)box(j,2.03,s*4.4,.065,2.23,.08,0x586568);
    box(0,2.65,s*4.4,len,.075,.085,0x586568);block(0,s*4.4,len,.18,3.8);
    if(s>0)sign('高二（ 3 ）班',5.3,3.37,4.55,1.78,.4,'#f4eee0',{bg:'#28668a'});
    if(s<0)for(let j=-5;j<=5;j+=5)box(j,2.08,-4.18,.85,2.28,.18,0x7ab6bf);
  }
  box(-6.29,1.87,0,.16,1.92,5.56,0xba905f);
  const board=paint(1536,512,(c,W,H)=>{
    c.fillStyle='#234c45';c.fillRect(0,0,W,H);c.fillStyle='#eef1d9';c.font='54px Brush,serif';c.fillText('物理    速度 / 时间',88,92);
    c.font='italic 52px Georgia';c.fillText('s = v₀ t + ½ a t²',93,227);c.fillText('v = v₀ + a t',94,326);c.fillText('v',757,101);c.fillText('t',1183,424);
    c.lineWidth=5;c.strokeStyle='#e5ebda';c.beginPath();c.moveTo(803,66);c.lineTo(803,385);c.lineTo(1187,385);c.stroke();c.strokeStyle='#ffe18b';c.beginPath();c.moveTo(806,327);c.lineTo(1118,94);c.stroke();
    c.font='40px Brush,serif';c.fillText('星期三',1335,75);c.fillText('值日',1340,233);
    for(let i=0;i<26000;i++){c.fillStyle=random()>.5?'#fff1':'#1111';c.fillRect(random()*W,random()*H,1,1)}
  });
  addMesh(new T.PlaneGeometry(5.36,1.74),new T.MeshLambertMaterial({map:board}),-6.18,1.87,0,half);
  solid(-5,0,.86,1.02,2.35,0x98623c);box(-5,1.06,0,1.1,.08,2.53,0xe0ad6c);
  for(const x of [-3.36,-1.85,-.34,1.17,2.68,4.19])for(const z of [-3.04,-1.97,-.49,.58,2.03,3.1]){
    box(x,.77,z,.64,.065,.85,0xf2bc70);box(x,.649,z,.55,.19,.78,0xb17b4e);
    for(const k of [-1,1]){
      box(x,.34,z+k*.34,.06,.61,.065,slate);box(x,.1,z+k*.34,.54,.06,.064,slate);
      box(x+.5,.26,z+k*.23,.09,.45,.06,slate);
    }
    box(x+.50,.49,z,.46,.047,.56,0xdf9856);box(x+.76,.69,z,.05,.5,.52,0xc78545);
    block(x+.23,z,1.01,.75,.96);
    if(random()>.29){box(x,.82,z,.29,.043,.42,pick([0xf4e8d3,0x8cbdba,0x579cdc]));box(x-.1,.86,z,.016,.013,.24,0x253854)}
  }
  for(let x=-4;x<6;x+=4) for(const z of [-2.3,2.3])box(x,3.38,z,1.68,.11,.22,0xfff9ce,lamps);
}
function gate(){
  const stone=0xe6d5bb;
  mark(0,0,36,6,'#c4a377');
  for(const s of [-1,1]){
    solid(s*17.1,0,2.2,13.1,7,stone);
    for(const k of [8.7,14.8])solid(k*s,0,.83,10.85,5.25,0xdfcfb2);
    for(let i=1;i<12;i++)box(17.1*s,i*1.09,3.503,2.19,.025,.02,0xb29f86);
    solid(11.74*s,-.66,5.08,3.7,3.92,slate);
    for(let j=-1;j<=1;j++)pane(11.74*s+j*1.55,2.04,1.35,1.47,2.9);
    box(s*12.22,4.1,0,8.42,.72,6.28,stone);
  }
  box(0,12.06,0,34,2.18,7,stone);box(0,7.89,-.9,34,.85,3.97,stone);
  box(0,9.49,0,17.4,1.95,3.45,0x283434);
  for(let i=-8;i<=8;i++)box(i*2,12.03,3.514,.022,2.1,.015,0xb39f88);
  box(0,12.19,3.523,34,.023,.02,0xb39f88);
  sign('欢 迎 回 到 二 高',0,9.54,1.78,10.3,.98,'#ff8153');
  solid(-28.7,1.04,21.45,3.26,1.26,stone);
  sign('深圳市第二高级中学',-29.87,2,1.72,15.1,1.62,'#10539d');
  sign('SHENZHEN SECOND SENIOR HIGH SCHOOL',-29.87,.95,1.72,15,.48,'#1c5492');
  for(let j=0;j<3;j++)put('round',-20.68-j*.18,1.46+j*.48,1.68,1.93-j*.55,.73,.19,j===2?0xf3a425:0xffc92a,0,0,.65);
  contact(0,0,43,12);
}
function hall(arts){
  const w=arts?74:61,d=arts?123:64,h=arts?22:17;
  mark(0,0,w,d,arts?'#be895a':'#d7b28e');
  solid(0,-4,w-5,h-2,d-11,arts?0xbf9870:0xe1d3bb);
  box(0,h,0,w+4,1.1,d+4,chalk);
  for(const s of [-1,1]){
    box(s*(w/2-2.39),h*.59,-2,.36,h*.56,d-19,0x426376);
    for(let k=0;k<17;k++)box(s*(w/2-2.12),h*.31+.54*k,-2,.45,.18,d-18,arts?0x84462f:slate);
    for(let i=-d*.5+4;i<d*.5;i+=7.5){pole(s*w*.5,h*.5,i,.68,h,chalk);block(s*w*.5,i,.68,.68,h)}
    box(s*(w/2+1),h-.72,0,.32,.54,d+4,0xb6ab98);
  }
  for(let i=-5;i<=5;i++){
    const x=i*(w-6)/11;
    for(let f=0;f<5;f++)pane(x,h*.18+f*h*.148,d/2-9.37,(w-6)/11-.17,h*.14,true);
    if(Math.abs(i)%2===1){pole(x,h/2,d/2,.93,h,chalk);block(x,d/2,.94,.94,h)}
  }
  for(let j=0;j<9;j++)box(0,j*.19+.065,d*.5-3-j*.57,31-j,.18,4,0xc5bcb0);
  block(0,d*.5-5,31,8,1.94);
  if(arts){
    for(const s of [-1,1])for(const j of [21,27,33])solid(s*j,d/2-4,1.09,h,10.57,sandstone);
    for(let j=0;j<23;j++)box(-27,3+j*.7,d/2+1.36,13,.26,.32,0x903e27);
    sign('深圳市中小学艺术教育基地',33,h/2,d/2+1.38,1.07,16,'#7d231d',{vertical:true,brush:true});
    box(0,h+.6,-7,48,1,68,0xc4c1b3);
    for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++)box(9.1*i,h+1.2,9.1*j-7,8.4,.26,8.4,0x658596);
    box(-10,h+3,28,33,6,31,0xd2b78e);
  }else{
    box(0,h-1.9,d/2-.43,10.7,2.8,.46,0xe5d7c2);
    sign('体育馆',0,h-1.95,d/2-.18,9,2.4,'#203e56',{brush:true});
    for(const s of [-1,1])put('box',s*15,h+1.5,0,31,.44,d,0xfcf4dc,0,0,-s*.08);
  }
}
export function buildings(){
  frame(171,-14,half,gate);
  frame(85,-50,half,()=>wing(78,17,5,'main'));
  for(const z of [-91,-59,-29])frame(43,z,0,()=>wing(64,16,5,'class'));
  frame(55,-29,0,classroom);
  for(const z of [-75,-44]){
    frame(15,z,half,()=>{box(0,4,0,19,.47,6,trim);rail(0,4,3,19);box(0,7.5,0,20,.36,6.4,trim)});
    stairs(71,z);
  }
  frame(140,-107,0,()=>{
    wing(52,22,4,'library');solid(0,0,40,3.69,16,slate);
    for(let i=-5;i<=5;i++)pane(i*3.57,1.78,8.1,3.42,3.41,true);
    sign('图书馆',0,3.38,11.64,6.42,1.15,'#254758',{bg:'#f6e6c5',brush:true});
    for(const s of [-1,1]){box(s*21,8,14,1,16,7,sandstone);block(s*21,14,1,7,16)}
    box(0,16.24,14,44,.54,8,trim);
    for(let j=-7;j<=7;j++){
      box(j*2.1,4.41,14,.105,.19,6.2,0x506578);
      box(j*2.1,4.54,14,2.03,.081,6.2,0x829698);
    }
  });
  for(const x of [-100,-31])for(const z of [-66,-28])frame(x,z,0,()=>wing(62,18,6,'dorm'));
  for(const x of [-122,-62,-10])frame(x,-47,PI/2,()=>{
    for(let i=1;i<=6;i++){box(0,3.76*i,0,21,.36,5,chalk);rail(0,3.76*i,2.5,21)}
    for(const s of [-1,1])solid(s*7,0,.45,22.8,4,sandstone);
  });
  frame(-53,45,PI,()=>hall(false));frame(87,49,half*-1,()=>hall(true));
}
