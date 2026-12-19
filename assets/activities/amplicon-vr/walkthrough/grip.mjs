import * as T from '../../embryo-atlas/vendor/three.module.min.js';

// Cross sections in rack-local metres. Parallel transport avoids a twisted wrist
// at the transition between the curved palm and the cuff.
function sweep(points,axis,fold=0){
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const steps=(points.length-1)*4,sides=20,positions=[],indices=[];
  const across=new T.Vector3(...axis);
  for(let i=0;i<=steps;i++){
    const t=i/steps,centre=path.getPoint(t),tangent=path.getTangent(t);
    across.addScaledVector(tangent,-across.dot(tangent)).normalize();
    const up=new T.Vector3().crossVectors(tangent,across);
    const j=Math.min(points.length-2,Math.floor(i/4)),u=i/4-j;
    const radius=k=>T.MathUtils.lerp(points[j][k],points[j+1][k],u);
    for(let n=0;n<sides;n++){
      const a=2*Math.PI*n/sides;
      const r=1+fold*Math.sin(5*a+t*8)*Math.sin(Math.PI*t);
      const p=centre.clone().addScaledVector(across,r*radius(3)*Math.cos(a))
        .addScaledVector(up,r*radius(4)*Math.sin(a));
      positions.push(p.x,p.y,p.z);
      if(i){
        const b=(i-1)*sides+n,c=(i-1)*sides+(n+1)%sides;
        indices.push(b,c,b+sides,c,c+sides,b+sides);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

function handModel(materials){
  const hand=new T.Group();
  function part(key,profile,axis=[0,1,0],fold=0){
    const mesh=new T.Mesh(sweep(profile,axis,fold),materials[key]);
    mesh.receiveShadow=false;mesh.castShadow=false;
    hand.add(mesh);
    return mesh;
  }
  // Glove, including the wrist. The palm sits outside the short end of the rack.
  part('glove',[
    [.276,.024,.144,.005,.006],[.247,.029,.111,.037,.038],
    [.227,.031,.092,.032,.035],[.214,.033,.077,.034,.036],
    [.194,.033,.057,.036,.042],[.181,.033,.027,.039,.033],
    [.176,.033,-.003,.037,.026],[.174,.034,-.025,.033,.020],
    [.171,.033,-.041,.018,.013],[.166,.032,-.048,0,0]
  ],[0,1,0],.019);
  // Four curled fingers around the lower edge, with different pad lengths.
  for(let i=0;i<4;i++){
    const z=-.036+i*.023,r=[.011,.012,.011,.0098][i],tip=[.127,.121,.125,.132][i];
    part('glove',[
      [.177,.037,z,r*.65,r*.68],[.167,.027,z,r*1.21,r*1.18],
      [.158,.011,z,r,r],[.154,.000,z,r*1.02,r],
      [.145,-.008,z+.002,r,r*.91],[tip,-.009,z+.004,r*.87,r*.78],
      [tip-.006,-.008,z+.004,r*.58,r*.5],[tip-.009,-.007,z+.005,0,0]
    ],[0,0,1]);
  }
  // Thumb rests on the near corner, clear of the tube caps.
  part('glove',[
    [.218,.043,.074,.013,.015],[.196,.052,.066,.022,.025],
    [.176,.06,.055,.020,.020],[.156,.066,.043,.016,.017],
    [.145,.074,.04,.014,.015],[.135,.075,.037,.013,.014],
    [.126,.075,.035,.009,.011],[.12,.074,.034,0,0]
  ]);
  part('cuff',[
    [.238,.029,.103,.037,.039],[.244,.028,.111,.044,.045],
    [.25,.026,.117,.042,.043],[.259,.025,.126,.048,.049],
    [.274,.021,.138,.046,.047],[.297,.014,.163,.054,.054],
    [.334,-.002,.203,.059,.061],[.395,-.038,.269,.073,.076],
    [.568,-.135,.46,.078,.082]
  ],[0,1,0],.058);
  part('glove',[
    [.218,.032,.084,.033,.036],[.222,.032,.088,.036,.038],
    [.226,.031,.092,.035,.037],[.237,.029,.104,.042,.044],
    [.24,.029,.107,.044,.046],[.243,.029,.11,.043,.044]
  ],[0,1,0],.024);
  return hand;
}

export function createGrip(materials){
  const pair=new T.Group(),right=handModel(materials),left=right.clone();
  left.scale.x=-1;pair.add(left,right);
  return pair;
}

// Share geometry between the lifting, carrying and lowering views. During
// handling, only the glove pose follows the existing eased motion value.
export function transferGrip(template){
  const grip=template.clone();
  grip.visible=false;
  // A steep wrist clears the insulated rim when the rack is still inside.
  return {grip,pose(t,lifting){
    grip.visible=t<1;
    const reach=lifting?1-T.MathUtils.smoothstep(t,0,.22):T.MathUtils.smoothstep(t,.7,1);
    const incline=lifting?1-T.MathUtils.smoothstep(t,0,.82):0;
    for(const hand of grip.children){
      const side=Math.sign(hand.scale.x);
      hand.rotation.set(-.2-.48*incline,0,side*(.15+.65*incline),'ZXY');
      const pivot=new T.Vector3(side*.15,.032,0);
      hand.position.copy(pivot).sub(pivot.clone().applyQuaternion(hand.quaternion));
      hand.position.x+=side*reach*.019;
      hand.position.y+=reach*.072;
    }
  }};
}
