import {curve,mix,seq} from '../cars/bodyKit.js'

// 2024 GT Fastback. Ford's MY24 technical specifications identify the vented
// aluminum hood. Pressing, extractor and optics are photo-based estimates.
export function gtHood({skin,lid,front,base,paint,seal,short}){
  const point=(t,u,h=0)=>{
    const [x,y,z]=lid(mix(front,base,t),u)
    const rise=curve(0,.33,t)*curve(1,.74,t)
    const shoulder=curve(.52+.14*t,.35+.14*t,Math.abs(u))
    return [x,y+.038*rise*shoulder+h,z]
  }
  // Leave a real opening. The rolled surround shares its outside edge with
  // the pressing and all the blades move with the hood on disassembly.
  const a=.34,b=.49,w=.375,n=short?8:12
  const row=(t,l,r,count)=>seq(count,i=>point(t,mix(l,r,i)))
  const side=(t,s)=>row(t,s*w,s,short?7:10)
  const across=t=>[...side(t,-1).reverse().slice(0,-1),...row(t,-w,w,n),...side(t,1).slice(1)]
  skin(paint,seq(short?6:10,i=>across(i*a)))
  skin(paint,seq(short?9:14,i=>across(mix(b,1,i))))
  for(const s of [-1,1])skin(paint,seq(3,i=>side(mix(a,b,i),s)))
  const rim=(inset,h)=>{
    const start=a+inset,end=b-inset,r=w-inset*2
    const line=(t,s)=>seq(n,i=>point(t,s*r*(2*i-1),h))
    const edge=(u,l,bound)=>seq(3,i=>point(mix(l,bound,i),u,h)).slice(1)
    return [...line(start,1),...edge(r,start,end),...line(end,-1).slice(1),...edge(-r,end,start)]
  }
  skin(seal,[rim(0,0),rim(.004,.007),rim(.012,.006),rim(.012,-.026)])
  const blade=(t,h)=>seq(n,i=>point(t,(2*i-1)*(w-.024),h))
  for(let i=0;i<3;i++){
    const t=a+.012+i*.042
    skin(seal,[blade(t,-.024),blade(t+.035,.008),blade(t+.042,.008)])
  }
  skin(seal,[-.006,.006].map(u=>[point(a,u,0),point(a+.005,u,.01),point(b-.005,u,.01),point(b,u,0)]))
}

// Raised folded strips share the grille finish. Avoid hundreds of capped
// cylinders for the repeating lattice, including on the mobile profile.
export function gtMesh({skin,metal,face,short}){
  const cols=short?18:34,rows=short?6:9
  for(let j=0;j<rows;j++){
    for(const sign of [-1,1]){
      const strip=(delta,h)=>seq(2*cols,u=>{
        const peak=Math.round(u*2*cols)%2
        const centre=j+.5+peak*sign*.45
        return face(2*u-1,(centre+delta)/rows,h)
      })
      const r=short?.062:.079
      skin(metal,[strip(-r,.021),strip(0,.026),strip(r,.021)])
    }
  }
}

export function gtLamp({skin,at,q,head,black,light,red,indicator,short,x,belt,low,zSide}){
  // The front DRL is split above three projector pockets. The rear bars
  // bend in at the waist and stay isolated against the dark housing.
  const p=(u,t,d)=>at(q*u,t,d)
  const band=(mat,l,r,lo,hi,d,n=4)=>skin(mat,seq(n,i=>{
    const t=mix(lo,hi,i)
    return seq(n,j=>{
      const u=mix(l,r,j)
      return p(u+(1-t)*(head?.046:.021),mix(head?.741:.616,.943,t)+.018*(u-.6),d)
    })
  }))
  const outer=head?.953:.978,steps=short?6:12
  band(black,head?.57:.553,outer,0,1,.019,steps)
  // Carry the housing around the corner without a body-color gap.
  skin(black,seq(steps,t=>{
    const u=outer+(1-t)*(head?.046:.021)
    const h=mix(head?.741:.616,.943,t)+.018*(outer-.6)
    const wing=seq(short?6:10,f=>{
      const X=x+(head?.246:-.149)*f
      const k=mix(h,.92+.032*t,f)
      return [X,mix(low,belt(X),k),q*(zSide(X,k)+.005)]
    })
    return [p(u,h,.019),p(1,h,.017),...wing]
  }))
  for(let i=0;i<3;i++){
    if(head){
      const u=.584+i*.124
      band(light,u,u+.108,.764,.925,.029,2)
      band(light,u+.014,u+.088,.36,.45,.028,2)
      band(light,u+.014,u+.024,.45,.723,.028,2)
    }else{
      const u=.61+i*.137
      const bar=(offset,d)=>[.058,.49,.949].map(t=>p(u+offset+.038*Math.abs(t-.49)+.023*(1-t),mix(.616,.943,t),d))
      skin(red,[bar(-.046,.021),bar(-.036,.038),bar(.036,.038),bar(.046,.021)])
    }
  }
  if(head)band(indicator,.93,.949,.11,.69,.028,2)
}
