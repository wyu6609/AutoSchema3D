import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,DoubleSide} from 'three'
import {joint} from '../cars/motorCore.js'

const {PI,cos,sin,hypot,SQRT1_2}=Math
const black=0x15171c,graphite=0x292d34,rubber=0x383c41,iron=0x4f565b,grey=0x858e94
const steel=0xa8b0b7,silver=0xdde4e9,brass=0xd3a461,bronze=0xa47557
const sides=[-1,1]
const primaryPlane=(side,end)=>-end-22-5*side

// 2UR-GSE. Two crank-to-intake chains and a short secondary drive
// between the two camshafts on each cylinder head. The two primary
// sprockets sit on staggered planes on the crank nose.
export const urTiming={
  dual:true,chain:true,headName:'2UR-GSE DOHC cylinder head',
  phasers:{intake:'VVT-iE phaser',exhaust:'VVT-i phaser'},
  crank({gear,crankEnd}){
    for(const s of sides)gear(steel,primaryPlane(s,crankEnd),15,14,8)
  },
  sprocket({disk,gear,crankEnd,isIntake,side}){
    gear(steel,-crankEnd-7,26,24,8)
    if(isIntake)gear(brass,primaryPlane(side,crankEnd),30,28,8)
    disk(iron,0,0,-crankEnd-20,19,28)
    disk(isIntake?steel:grey,0,0,-crankEnd-34,17,6,'z',10)
    disk(iron,0,0,-crankEnd-38,8,3,'z',6)
  },
  drive({unit,surface,deck,halfAngle,crankEnd}){
    for(const s of sides){
      const name=s<0?'Left ':'Right '
      const node=unit(name+'primary and secondary timing chains',[s*.12,.12,-.28])
      const cam=x=>[s*((deck+81)*sin(halfAngle)+x*cos(halfAngle)),(deck+81)*cos(halfAngle)-x*sin(halfAngle)]
      surface(node,({beam,disk})=>{
        // External tangents between the sprocket pitch circles.
        function loop(a,b,r,R,z){
          const l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l
          const k=(r-R)/l,h=Math.sqrt(1-k*k)
          for(const sign of sides){
            const x=u*k-sign*v*h,y=v*k+sign*u*h
            const p=[a[0]+r*x,a[1]+r*y],q=[b[0]+R*x,b[1]+R*y]
            beam(iron,z,p,q,6,8)
            for(let i=0;i<l;i+=10)disk(steel,p[0]+(q[0]-p[0])*i/l,p[1]+(q[1]-p[1])*i/l,z,2.8,10,'z',6)
          }
          for(const [center,radius,sign] of [[a,r,-1],[b,R,1]]){
            const n=Math.round(PI*radius/8)
            for(let j=0;j<n;j++){
              const a=PI*((j+.5)/n-.5)
              const x=center[0]+sign*radius*(u*cos(a)-v*sin(a)),y=center[1]+sign*radius*(v*cos(a)+u*sin(a))
              disk(steel,x,y,z,4.6,8,'z',8)
            }
          }
        }
        const f=primaryPlane(s,crankEnd)
        loop([0,0],cam(-33),16,31,f)
        loop(cam(-33),cam(33),27,27,-crankEnd-7)
        beam(brass,f,[s*28,79],[s*110,192],9,10)
        disk(iron,s*49,105,f,14,11)
        disk(steel,s*49,105,f-6,7,4,'z',6)
      })
    }
  }
}

// A swept cover has a rounded shoulder and a raised centre trim piece.
// Vary both edges along its length and leave the front open for the
// single throttle body. Local +X is the passenger side, +Z the firewall.
function coverSurface(node){
  const material=new MeshStandardMaterial({color:graphite,metalness:.18,roughness:.54,side:DoubleSide})
  for(const s of sides){
    const positions=[],indices=[]
    const profile=[[0,335],[0,388],[.02,404],[.18,406],[.57,389],[.84,355],[.98,303],[1,260],[1,221]]
    const n=profile.length
    for(let i=0;i<=24;i++){
      const t=i/24,outer=314-18*(2*t-1)**4-64*t**3,inner=61+46*(1-t)**4
      for(const [j,[u,h]] of profile.entries()){
        const x=inner+(outer-inner)*u
        const y=h-23*(2*t-1)**4
        const z=-268+501*t+37*u**3*(1-2*t)
        positions.push(s*x,y,z)
        if(!i||!j)continue
        const k=i*n+j
        indices.push(k-n-1,k-1,k,k-n-1,k,k-n)
      }
    }
    // Close the foremost and rearmost faces against their lower rail.
    for(const row of [0,24*n])for(let i=1;i<n-1;i++)indices.push(row,row+i,row+i+1)
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    node.add(new Mesh(g,material))
  }
}

export function urInduction({mounts,local,surface,make,deck,journals,moving,crankEnd}){
  const plenum=make('intake','Intake plenum and individual runners',[0,.49,.06],true)
  surface(plenum,({box,disk,tube})=>{
    box(iron,0,332,23,143,85,359)
    disk(iron,0,328,-171,58,65)
    // Eight individual tracts cross the valley in staggered pairs.
    for(const {number,z} of journals){
      const s=number%2?-1:1
      const inlet=[s*(deck+32-76)*SQRT1_2,(deck+32+76)*SQRT1_2,z]
      tube(grey,20,[inlet,[s*86,297,z],[s*70,354,z],[s*38,370,z],[s*25,348,z]])
      const top=z< -110?358:395
      tube(silver,20,[[s*71,363,z],[s*37,top-2,z],[s*7,top,z+9],[-s*43,top-11,z+18],[-s*53,357,z+21]])
    }
  })
  const fuel=make('intake','D-4S high-pressure pumps and crossover pipes',[.16,.42,.22])
  surface(fuel,({box,disk,tube})=>{
    for(const s of sides){
      disk(grey,s*170,273,192,26,58,0)
      disk(steel,s*170,306,192,22,14,0)
      box(black,s*172,318,192,29,13,24)
      const port=[s*(deck-1)*SQRT1_2,(deck+151)*SQRT1_2,204]
      tube(steel,5,[[s*174,302,192],[s*151,312,215],port])
    }
    tube(steel,5,[[-170,299,192],[-126,304,225],[126,304,225],[170,299,192]])
  })
  const feed=make('intake','Air cleaner and electronic throttle',[.45,.18,-.32],true)
  surface(feed,({box,tube,disk})=>{
    box(black,433,201,-285,203,181,216)
    box(graphite,433,293,-285,212,23,221)
    box(black,441,313,-285,191,20,201)
    for(let i=-5;i<=5;i++)box(rubber,441,324,-285+i*16,173,5,5)
    for(const s of sides)box(iron,440+86*s,322,-285,8,15,214)
    box(black,441,226,-426,167,60,124)
    box(graphite,441,226,-484,184,77,16)
    box(black,441,226,-493,163,51,4)
    tube(black,47,[[349,263,-330],[176,269,-341],[66,283,-333],[6,315,-287],[0,328,-228]])
    for(let i=0;i<10;i++)disk(graphite,187+8*i,269-i*.3,-340,50,5,'x')
    for(const x of [175,271,331])disk(steel,x,266,-340,48,6,'x')
    box(black,290,309,-335,34,25,43)
    disk(grey,0,328,-222,54,44)
    for(const z of [-242,-202])disk(steel,0,328,z,57,6)
    for(const s of sides){
      tube(graphite,13,[[18*s,352,-268],[s*26,372,-223],[s*67,374,-176],[s*116,339,-167]])
      disk(iron,s*23,368,-235,16,12)
    }
  },true)
  const cover=make('engine','2UR-GSE V8 acoustic cover and oil filler',[0,.72,.14],true)
  coverSurface(cover)
  surface(cover,({box,disk,sleeve})=>{
    for(const s of sides){
      box(black,s*102,400,61,85,17,347)
      box(rubber,s*102,409,61,77,4,338)
      box(black,s*61,391,60,9,40,341)
      box(graphite,s*211,235,-7,145,36,440,-s*.36)
    }
    box(black,0,387,-73,129,52,79)
    box(black,0,388,-144,158,17,76)
    box(black,0,378,216,124,45,34)
    // Inset satin plaque with a raised F motif.
    box(silver,0,414,-75,96,5,49)
    box(black,21,417,-76,12,4,32)
    box(black,0,417,-62,53,4,7)
    box(black,4,417,-76,38,4,7)
    disk(black,-246,353,-159,37,45,0)
    sleeve(iron,-246,376,-159,37,33,5,0)
    disk(graphite,-246,377,-159,27,14,0)
    box(black,-246,387,-159,43,9,12)
    box(0x4d7eb3,-246,392,-159,21,2,6)
  },true)
  const belt=make('engine','Accessory belt, alternator and compressor',[0,-.06,-.55],true)
  const plane=-crankEnd-58
  // Approximate belt routing. Keep the drive faces coplanar with the
  // crank pulley and set each shaft speed from its pitch radius.
  const pulleys=[[0,0,62],[177,22,33],[123,118,33],[0,156,49],[-125,117,32],[-185,3,48]]
  surface(belt,({disk,beam,circle})=>{
    for(const [i,[x,y,r]] of pulleys.entries()){
      const [u,v,R]=pulleys[(i+1)%pulleys.length]
      const angle=Math.atan2(v-y,u-x)-Math.acos((r-R)/hypot(v-y,u-x))
      beam(black,plane,[x+r*cos(angle),y+r*sin(angle)],[u+R*cos(angle),v+R*sin(angle)],6,17)
      if(i===0)continue
      const accessory=i===1||i===5
      if(accessory){
        disk(iron,x,y,plane+68,58,102)
        circle(grey,x,y,plane+68,57,8,7,94,21)
        disk(steel,x,y,plane+20,60,9)
      }else disk(iron,x,y,plane+17,r-3,24)
      const pulley=joint(belt,x,y,plane)
      surface(pulley,({disk,circle})=>{
        disk(black,0,0,0,r,21)
        disk(iron,0,0,-11,r-5,6)
        circle(silver,0,0,-15,r*.52,6,6,3,4)
        disk(steel,0,0,-16,9,5,'z',6)
      })
      moving.push(({theta})=>{pulley.rotation.z=theta*62/r})
    }
  })
  for(const [bank,point] of mounts.exhaust.entries()){
    const end=local(point),s=Math.sign(end[0])
    const collector=make('engine','Bank '+(bank+1)+' Exhaust collector',[s*.44,-.13,.19])
    surface(collector,({tube,disk})=>{
      for(const {number,z} of journals){
        if((number%2?-1:1)!==s)continue
        const out=[s*(deck+108)*SQRT1_2,(deck-44)*SQRT1_2,z]
        tube(bronze,19,[out,[s*282,101,z],[s*303,43,z+26],[s*288,-8,z*.62+102],[s*263,-32,173]])
      }
      tube(iron,34,[[s*266,-27,169],[s*244,-53,204],[s*211,-87,255],end])
      disk(steel,...end,39,12,0)
    })
  }
}
