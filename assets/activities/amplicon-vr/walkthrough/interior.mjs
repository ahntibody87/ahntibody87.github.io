import * as T from '../../embryo-atlas/vendor/three.module.min.js';

// Decorative objects only. Keep the walkable area and worktop height in layout/scene space.
function boardMap(){
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=768;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,1500,768);
  gradient.addColorStop(0,'#f2f6f3');gradient.addColorStop(1,'#c8d2cd');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,2048,768);
  for(let i=0;i<5;i++){
    ctx.fillStyle='#ffffff38';ctx.fillRect(24+i*78,80,66,542);
    for(let j=0;j<12;j++)ctx.fillRect(24+i*78,80+j*10,66,4);
  }
  ctx.lineWidth=3;
  for(let i=0;i<2;i++){
    ctx.save();ctx.translate(1685+i*134,130+i*67);ctx.rotate(i?.046:-.055);
    ctx.fillStyle='#64717844';ctx.fillRect(4,5,119,173);
    ctx.fillStyle='#fffef8';ctx.fillRect(0,0,119,173);
    ctx.fillStyle='#a2b0bb';ctx.fillRect(12,16,90,11);
    for(let j=0;j<14;j++)ctx.fillRect(12,44+j*8,60+(j*17)%36,2);
    ctx.fillStyle=i?'#a25442':'#34495b';
    ctx.beginPath();ctx.arc(60,5,10,0,2*Math.PI);ctx.fill();ctx.restore();
  }
  // A small dry-erase sketch with a clear writing area around it.
  for(const sign of [-1,1]){
    ctx.beginPath();
    for(let i=0;i<=320;i++){
      const x=1010+i,y=403+sign*57*Math.sin(i*.03)+Math.sin(i*.17);
      ctx.lineTo(x,y);
    }
    ctx.strokeStyle=sign>0?'#43616fb0':'#416353b0';ctx.stroke();
  }
  for(let i=0;i<320;i+=15){
    const y=57*Math.sin(i*.03);
    ctx.beginPath();ctx.moveTo(1010+i,403-y);ctx.lineTo(1010+i,403+y);ctx.stroke();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

function contactMap(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#19181991');g.addColorStop(.62,'#19181949');g.addColorStop(1,'#19181900');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(canvas);
}

export function furnish({m,material,box,add,cyl,rod,plane,benches,stools,woodDoors,stations}){
  m.board=material('#ffffff',{map:boardMap(),roughness:.25});
  m.fabric=material('#2a2928',{roughness:.46});
  m.ash=material('#dfddd4',{roughness:.47});
  m.ceramic=material('#f8f6eb',{roughness:.33});
  m.leaf=material('#476b33',{roughness:.66,side:T.DoubleSide});
  m.leafLight=material('#769149',{roughness:.65,side:T.DoubleSide});
  m.contact=new T.MeshBasicMaterial({map:contactMap(),transparent:true,depthWrite:false,toneMapped:false});
  const globe=new T.SphereGeometry(1,18,12);
  const ring=new T.TorusGeometry(.16,.009,10,48);
  function shadow(x,y,z,w,d){plane(x,y,z,w,d,'contact',-Math.PI/2);}
  function wallClock(x,y){
    const disk=cyl(x,y,.071,.198,.077,'trim');disk.rotation.x=Math.PI/2;
    cyl(x,y,.113,.182,.008,'ceramic').rotation.x=Math.PI/2;
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30;
      box(x+.156*Math.sin(a),y+.156*Math.cos(a),.119,i%5?.002:.006,i%5?.009:.025,.002,'trim').rotation.z=-a;
    }
    rod([x,y,.121],[x-.083,y+.051,.121],.006,'dark');
    rod([x,y,.125],[x+.125,y+.068,.125],.004,'dark');
    cyl(x,y,.13,.012,.01,'trim').rotation.x=Math.PI/2;
  }
  box(5.36,1.83,.044,3.92,1.52,.09,'steel');
  plane(5.36,1.83,.091,3.85,1.446,'board');
  box(5.36,1.107,.142,3.73,.021,.12,'steel');
  for(let i=0;i<3;i++)box(5.75+i*.167,1.132,.146,.14,.022,.022,['blue','red','dark'][i]);
  wallClock(5.36,2.86);
  for(let i=0;i<5;i++){
    const z=.98+i*1.91;
    box(.04,2.79,z,.12,.072,1.84,'ash');
    for(let j=0;j<14;j++){
      const slat=box(.044,2.741-j*.031,z,.067,.006,1.82,'plastic');
      slat.rotation.z=-.19;slat.castShadow=false;
    }
    for(const s of [-1,1])box(.054,2.53,z+s*.68,.003,.42,.006,'steel');
  }
  for(const z of [1.55,6.75]){
    box(10.742,.08,z,.08,.16,2.98,'trim');
  }
  for(let i=0;i<7;i++){
    const z=1.14+.64*i;
    box(10.166,.515,z,.026,.771,.625,'ash');
    box(10.137,.71,z-.23,.026,.178,.025,'chrome');
  }
  for(let i=0;i<12;i++)box(.48+i*.892,.068,9.572,.891,.136,.038,'trim');
  box(5.14,1.66,9.555,3.95,1.394,.055,'steel');
  box(5.14,1.66,9.517,3.89,1.33,.028,'ceramic');
  box(5.14,1.013,9.463,3.81,.02,.11,'steel');
  for(let i=0;i<3;i++)box(5.91+i*.17,1.04,9.45,.14,.02,.02,['dark','red','blue'][i]);

  function pull(x,y,z,s){
    box(x,y,z,.202,.057,.012,'steel');
    box(x,y,z+s*.007,.169,.037,.007,'trim');
    box(x,y+.014,z+s*.014,.177,.009,.013,'chrome');
  }
  for(const {x,z,w,d} of benches){
    // The original desk surface extends up to y=.967. Do not raise the device support plane.
    box(x,.936,z,w,.062,d,'stone');
    box(x,.898,z,w-.025,.014,d-.02,'trim');
    box(x,.835,z,w-.063,.113,d-.075,'ash');
    box(x,.503,z,w-.16,.634,.055,'ivory');
    box(x,.191,z,w-.15,.035,.06,'steel');
    const cabinet=Math.min(.575,w*.20),middle=(w-2*cabinet-.18)/2;
    for(const s of [-1,1]){
      const X=x+s*(w/2-.07-cabinet/2);
      box(X,.506,z,cabinet+.034,.773,d-.151,'ash');
      box(X,.092,z,cabinet-.057,.115,d-.235,'trim');
      for(const q of [-1,1]){
        const front=z+q*(d/2-.067);
        for(let j=0;j<3;j++){
          const Y=.258+.251*j;
          box(X,Y,front,cabinet-.006,.241,.034,'wood').material=woodDoors[(j+(s+1))%5];
          pull(X,Y+.047,front+q*.021,q);
        }
        const centre=x+s*middle/2;
        box(centre,.828,front,middle-.009,.119,.034,'wood');
        pull(centre,.833,front+q*.021,q);
        const leg=x+s*(w/2-.059);
        box(leg,.5,front,.046,.79,.05,'ash');
        cyl(leg,.084,front,.027,.093,'trim');
        cyl(leg,.022,front,.04,.044,'rubber');
      }
      const side=x+s*(w/2-.046);
      box(side,.503,z,.035,.765,d-.128,'ash');
      box(side+s*.023,.731,z+.183,.021,.126,.213,'plastic');
      for(const offset of [.136,.23]){
        cyl(side+s*.036,.731,z+offset,.038,.008,'steel').rotation.z=Math.PI/2;
        for(const pin of [-1,1])cyl(side+s*.042,.731,z+offset+pin*.01,.004,.006,'dark').rotation.z=Math.PI/2;
      }
      shadow(X,.002,z,cabinet*2.1,d*1.65);
    }
    shadow(x,.003,z,w*1.3,d*1.46);
  }
  for(const {x,z} of stools){
    shadow(x,.004,z,.78,.65);
    cyl(x,.275,z,.038,.39,'dark');cyl(x,.462,z,.026,.121,'chrome');
    cyl(x,.503,z,.167,.044,'dark');cyl(x,.54,z,.194,.059,'fabric');
    add(globe,'fabric',x,.565,z).scale.set(.194,.024,.194);
    add(ring,'chrome',x,.243,z).rotation.x=Math.PI/2;
    rod([x,.493,z],[x+.176,.452,z+.039],.008,'steel');
    rod([x+.176,.452,z+.039],[x+.218,.443,z+.052],.014,'rubber');
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5,X=x+Math.cos(a)*.192,Z=z+Math.sin(a)*.192;
      rod([x,.126,z],[X,.069,Z],.019,'dark');
      cyl(X,.061,Z,.015,.051,'trim');
      for(const side of [-1,1])cyl(X,.03,Z+.013*side,.03,.019,'rubber').rotation.x=Math.PI/2;
    }
    for(let i=0;i<3;i++){
      const a=i*Math.PI*2/3;
      rod([x,.243,z],[x+.16*Math.sin(a),.243,z+.16*Math.cos(a)],.006,'chrome');
    }
  }
  for(const {x,z,id} of stations){
    const w=id==='vortex'?.49:id==='prep'?.98:.88;
    shadow(x,.9678,z,w,.64);
  }
  for(const [x,z,s] of [[.31,2.54,1],[.29,6.62,.82],[3.04,.39,.79],[7.64,.39,.93]]){
    const y=x<1?.964:.968;
    cyl(x,y+.088*s,z,.102*s,.176*s,'ceramic');
    cyl(x,y+.174*s,z,.094*s,.009,'trim');
    for(let i=0;i<19;i++){
      const a=i*2.4,r=(.08+.069*Math.sin(i*7))*s;
      const X=x+Math.sin(a)*r,Y=y+(.327+.076*Math.cos(i*4))*s,Z=z+Math.cos(a)*r;
      rod([x,y+.147*s,z],[X,Y,Z],.003*s,'sage');
      const leaf=add(globe,i%3?'leaf':'leafLight',X,Y,Z);
      leaf.scale.set(.041*s,.121*s,.012*s);
      leaf.rotation.set(.59+.38*Math.cos(i),a,Math.sin(i)*.39,'YXZ');
    }
  }
  return [globe,ring];
}
