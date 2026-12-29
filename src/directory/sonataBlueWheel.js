import {BufferGeometry,Float32BufferAttribute} from 'three'

// 16-inch Blue HEV alloy. Five swept polished vanes, recessed black
// inserts and narrow second ribs, traced from Hyundai USA's wheel view.
export function sonataBlueWheel({wheel,low,B,lip,hub,radial,Z}){
  const silver=0xd7dbe1,black=0x15191f,step=2*Math.PI/5
  const face=lip+.004,mid=hub+.022
  function ribbon(color,angle,rows){
    const vertices=[],indices=[]
    for(const [r,a,b,z] of rows){
      const n=vertices.length/3
      vertices.push(...radial(r,angle+a,z),...radial(r,angle+b,z))
      if(n)indices.push(n-2,n,n-1,n-1,n,n+1)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(vertices,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    wheel.put(g,color)
  }
  for(let i=0;i<5;i++){
    const a=step*i
    const spokes=[[.032,.133,1.114,mid],[.054,.315,.941,mid+.002],
      [.079,.256,.823,face+.003],[.112,.106,.709,face+.005],
      [.178,-.015,.607,face+.003],[B-.003,-.03,.561,face]]
    ribbon(silver,a,spokes)
    ribbon(black,a,spokes.map(([r,l,h,z])=>[r,l-.12,h+.119,z-.015]))
    for(const d of [-1,1]){
      ribbon(black,a,spokes.map(([r,l,h,z])=>d<0?[r,l-.12,l,z-.006]:[r,h,h+.119,z-.006]))
    }
    ribbon(black,a,[[.082,.435,.465,face+.005],[.109,.27,.593,face+.007],
      [.168,.053,.534,face+.005],[.19,.043,.473,face+.004],[.195,.079,.423,face+.003]])
    ribbon(black,a,[[.073,.82,.997,face-.009],[.121,.74,.901,face-.013],[B,.602,.731,face-.012]])
    ribbon(silver,a,[[.073,.884,.975,face+.003],[.121,.786,.849,face+.005],[B,.643,.687,face+.001]])
    if(!low)for(let j=1;j<8;j++){
      const n=.139+j*.041
      wheel.rod(0x3f454d,radial(.125,a+n+.085,face+.007),radial(.178,a+n-.081,face+.005),.0009)
    }
  }
  wheel.disk(black,[0,0,hub+.032],Z,.03,.004,20)
  const at=(x,y)=>[x,y,hub+.035]
  const ring=t=>at(.023*Math.cos(t),.013*Math.sin(t))
  for(let i=0;i<24;i++)wheel.rod(silver,ring(i*Math.PI/12),ring((i+1)*Math.PI/12),.0016)
  for(const s of [-1,1])wheel.rod(silver,at(s*.01-.004,-.01),at(s*.01+.004,.01),.0021)
  wheel.rod(silver,at(-.011,0),at(.011,0),.002)
}
