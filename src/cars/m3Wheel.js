import {CircleGeometry} from 'three'

// Style 826M. Each narrow double spoke opens into a hexagonal pocket toward
// the hub. Short ties connect the adjacent forks into a second, staggered ring.
export function wheel({wheel,B,lip,color,edge,radial,Z,low}){
  const bead=lip*.53
  const web=(a,b,w)=>{
    wheel.bar(color,a,b,w,.017)
    const face=([x,y,z])=>[x,y,z+.009]
    wheel.bar(edge,face(a),face(b),w*.48,.002)
  }
  for(let i=0;i<10;i++){
    const angle=Math.PI*(i+.5)/5
    const foot=radial(.065,angle,bead+.014)
    for(const s of [-1,1]){
      const p=(r,t,d)=>radial(B*r,angle+s*t*Math.PI/180,d)
      const shoulder=p(.337,10,bead+.021)
      const fork=p(.464,8,bead+.027)
      const bend=p(.711,3.5,lip-.014)
      const end=p(.979,1.88,lip-.008)
      web(foot,shoulder,.012)
      web(shoulder,p(.366,18,bead+.024),.009)
      web(shoulder,fork,.011)
      web(fork,bend,.009)
      web(bend,end,.008)
    }
  }
  wheel.disk(0x111620,[0,0,bead+.033],Z,.032,.004,28)
  for(let i=0;i<4;i++){
    const sector=new CircleGeometry(.021,low?5:10,i*Math.PI/2,Math.PI/2)
    wheel.put(sector,i%2?0x197ed1:0xf0f3f6,[0,0,bead+.0355])
  }
  for(const [i,c] of [0x57aee1,0x254490,0xd72033].entries()){
    wheel.box(c,[.006*(i-1),.068,bead+.022],[.005,.009,.002])
  }
}
