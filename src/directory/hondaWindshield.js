import {material,mix,seq,spline} from '../cars/bodyKit.js'

// The local rake and edge positions come from each vehicle's own glass.
// Positive depth points into the cabin, negative depth out toward the hood.
export function windshieldDetails({screen,skin,bead,rod,trim,seal,black,short},
  {edge,band,shadeStart,shadeWidth}){
  const [x0,y0]=screen(0,0),[x1,y1]=screen(1,0)
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy)
  const pane=(t,v,depth=0)=>{
    const [x,y,z]=screen(t,v)
    return [x+dy/len*depth,y-dx/len*depth,z]
  }
  const row=(t,w,d,n)=>seq(n,u=>pane(t,w*(2*u-1),d))
  const segments=short?50:80
  function border(){
    // The ceramic border is part of the laminated pane, including the
    // tapered shade around the camera. It follows the pane when exploded.
    const frit=material('Windshield ceramic border',0x0d1015,.068,.421)
    const top=.975
    for(const [a,b] of [[0,band],[top,1]]){
      skin(frit,seq(5,u=>row(mix(a,b,u),edge,.0018,segments)))
    }
    const inset=spline([[band,.061],[band+.012,.035],[band+.048,.023],
      [.8,.021],[.897,.029],[.944,.058],[.966,.101],[top,.159]])
    const rim=[band,band+.012,...seq(short?24:40,t=>mix(band+.048,.944,t)),.966,top]
    for(const s of [-1,1]){
      skin(frit,rim.map(t=>seq(4,u=>pane(t,s*(edge-u*inset(t)),.0018))))
    }
    const outline=[[0,.41],[.022,.49],[.087,.54],[.84,.807],[.956,.875],[1,1]]
    skin(frit,outline.map(([u,w])=>row(mix(shadeStart,top,u),shadeWidth*w,.0018,24)))
    for(const t of [0,1])bead(seal,row(t,edge,0,segments),t?.006:.009)
  }
  function cameraMount(){
    const at=u=>mix(shadeStart,1,u)
    const steps=[[.045,.374,.011],[.126,.48,.029],[.58,.595,.055],
      [.86,.682,.051],[.977,.69,.026]]
    const cover=steps.map(([u,ratio,d])=>{
      const t=at(u),w=ratio*shadeWidth
      return [pane(t,-w,.004),pane(t,-w*.94,d*.72),pane(t,-w*.79,d),
        pane(t,w*.79,d),pane(t,w*.94,d*.72),pane(t,w,.004),
        ...row(t,w,.004,12).reverse().slice(1)]
    })
    skin(trim,cover)
    for(const ring of [cover[0],cover.at(-1)]){
      skin(trim,[ring,ring.map(()=>ring[2])])
    }
    return pane(at(.58),0,.051)
  }
  // Blade lengths are in metres. Parked arms track the curved surface
  // between their pivots and connectors instead of crossing the glass.
  function wipers(driver,passenger,recessed=false){
    const point=(t,v,d)=>{
      if(!recessed)return pane(t,v,-d)
      const [x,y,z]=screen(0,v)
      return [x-.076+.64*t,y-.056+d,z]
    }
    const base=seq(6,i=>seq(segments,u=>point(.037*i,edge*.99*(2*u-1),.002)))
    skin(trim,base)
    for(const [length,start,pivot,h] of [[driver,.797,.81,.069],[passenger,-.749,.012,.045]]){
      const half=screen(recessed?0:h,1)[2]
      const end=start-Math.sign(start)*length/half
      const mid=(start+end)/2
      bead(seal,seq(28,u=>point(h+.009*(1-u),mix(start,end,u),.007)),.006)
      const hub=point(.016,pivot,.016)
      rod(black,point(.016,pivot,0),hub,.015,12)
      const arm=seq(16,u=>point(mix(.016,h+.0045,u*u),mix(pivot,mid,u),.017))
      bead(trim,arm,.005)
      rod(black,arm.at(-1),point(h+.0045,mid,.006),.011,12)
    }
  }
  return {edge,border,cameraMount,wipers}
}
