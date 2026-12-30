import {builder,seq,curve} from '../src/cars/bodyKit.js'

// The 2025 4Runner scan is a single surface split across 15 atlas chunks.
// Work in registered metres, including at the seams between chunks. Use the
// donor's metallic mask to isolate body paint from the baked trim and optics.
export async function classifyRunner(raw,{matDesc,mapped,sharp,metal,input,add}){
  const read=buf=>sharp(buf).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const [mask,atlas]=await Promise.all([read(metal),read(input)])
  const {width,height}=mask.info
  const solid=(color,rough,metal)=>({color,rough,metal,paint:false,window:false})
  matDesc[0]={...matDesc[0],paint:false,metal:.16,rough:.45}
  matDesc[1]={...solid([1,1,1,1],.32,.27),paint:true}
  matDesc[2]={...solid([.017,.036,.058,.42],.13,.23),window:true,alpha:'BLEND'}
  matDesc[3]=solid([.007,.011,.015,1],.64,.09)
  matDesc[4]={...matDesc[0],metal:.27,rough:.25}
  mapped.set(4,mapped.get(0))
  matDesc[5]=solid([.027,.033,.043,1],.61,.05)
  matDesc[6]=solid([.246,.259,.28,1],.31,.72)
  addLinings(add)
  const door=(x,y,w)=>Math.min(
    x+.81-Math.max(0,y-1.28)*1.38,
    1.19-x-Math.max(0,y-1.32)*.67,.87-x+Math.max(0,y-.862)*1.43,
    y-.526,1.677-y,w-.668)
  const division=x=>x-.19
  const hood=(x,y,w)=>Math.min(x+2.217,-1.064+.182*w*w-x,y-1.171,.61+.116*(x+2.2)-w)
  const lid=(x,y,w)=>Math.min(x-2.205,y-.701,.686+Math.max(0,y-1.25)*.145-w)
  function classify(x,y,z,paint){
    const w=Math.abs(z),side=z>=0?'L':'R',wheel=Math.abs(x)-1.42494
    const finish=paint?1:0
    if(y<.56&&!paint)return [x>2.17?'bumper':x< -1.93?'nose':'shell',x< -2.05&&w<.654?0:3]
    if(y<.954&&w>.55&&Math.abs(wheel)<.53&&!paint)return ['shell',3]
    if(x<-1.80&&y>.944&&y<1.175&&w>.544&&w<.901&&x< -1.788-(.9-w)*.92)
      return ['head'+side,paint?1:4]
    if(x>2.305&&w>.681&&y>.975&&y<1.291)
      return ['tail'+side,paint?1:4]
    if(x>2.20&&y>1.30&&y<1.621&&w<.641+.205*(1.61-y)&&!paint)
      return ['backlight',2]
    if(lid(x,y,w)>0)return ['lid',finish]
    if(y>1.333&&y<1.703&&x<-.329&&w<.738-.31*(y-1.33)&&!paint)
      return ['windshield',2]
    if(hood(x,y,w)>0)return ['hood',finish]
    if(y>1.757&&w<.21)return ['roof',1]
    if(y>1.726||y>1.685&&w<.59&&x>-.35)return ['roof',finish]
    if(x>-.948&&x<-.439&&w>.852&&y>1.216&&y<1.475)return ['mirror'+side,finish]
    if(x>1.1&&x<2.215&&w>.66&&y>1.331&&y<1.706&&!paint)
      return ['quarter'+side,2]
    if(door(x,y,w)>0){
      const panel=(division(x)<0?'front':'rear')+side
      const pillar=Math.abs(division(x))<.052
      if(y>1.231&&y<1.662&&w<.848&&!paint&&!pillar)return ['pane'+panel,2]
      return [panel,y>1.223&&!paint?3:finish]
    }
    if(x<-1.927&&y<1.169)return ['nose',finish]
    if(x>2.17&&y<.869)return ['bumper',finish]
    if(x<-.81&&w>.616&&y<1.32)return ['fender'+side,finish]
    return ['shell',finish]
  }
  // Intersect boundary triangles with the actual cut, keeping interpolated
  // UVs and normals. A narrow dark seal marks each moving panel.
  function split(p,polygon,dist,level){
    const halves=[[],[]]
    if(!polygon.length)return halves
    let a=polygon.at(-1),d=dist(a)-level
    for(const b of polygon){
      const e=dist(b)-level
      if((d<0)!==(e<0)){
        const k=p.pos.length/3,t=d/(d-e)
        for(const data of [p.pos,p.norm,p.uv]){
          const n=data===p.uv?2:3
          for(let j=0;j<n;j++)data.push(data[n*a+j]*(1-t)+data[n*b+j]*t)
        }
        halves[0].push(k);halves[1].push(k)
      }
      halves[Number(e>=0)].push(b)
      a=b;d=e
    }
    return halves
  }
  let current
  return (p,a,b,c)=>{
    if(current!==p){
      current=p
      // The fused centre roof rail runs through the cabin centreline.
      // Fair the skin between its shoulders, then use paired side rails.
      for(let i=0;i<p.pos.length;i+=3){
        const x=p.pos[i],y=p.pos[i+1],w=Math.abs(p.pos[i+2])
        if(x<.1||x>2.27||w>.135||y<1.746)continue
        const t=curve(.135,.07,w)*curve(.1,.18,x)*curve(2.27,2.14,x)
        const plane=1.761+.012*x+.007*curve(1,1.6,x)-.014*curve(1.94,2.28,x)
        p.pos[i+1]+=(plane-y)*t
        p.norm[i]*=1-t;p.norm[i+1]+=(1-p.norm[i+1])*t;p.norm[i+2]*=1-t
      }
      for(const attr of ['pos','norm','uv'])p[attr]=Array.from(p[attr])
    }
    const {pos,uv}=p
    const avg=k=>(pos[3*a+k]+pos[3*b+k]+pos[3*c+k])/3
    const x=avg(0),y=avg(1),z=avg(2),w=Math.abs(z)
    const wheel=Math.abs(x)-1.42494
    // The scan bakes the wheels, suspension and floor to the rockers.
    // Remove them, preserving the rectangular openings and painted flares.
    if(y<.92){
      if(x< -1.70&&y<.371&&w<.91)return
      const radius=wheel/(wheel>0&&x>0?.51:.454)
      if(w>.5&&radius**2+((y-.405)/.456)**2<1.015)return
      if(y<.27||w<.67&&x>-1.99&&x<2.20||y<.49&&w<.735&&Math.abs(x)<.96)return
    }
    const texel=axis=>Math.floor((uv[a*2+axis]+uv[b*2+axis]+uv[c*2+axis])/3*(axis?height:width))
    const i=((texel(1)%height)*width+texel(0)%width)*3
    const r=atlas.data[i],blue=atlas.data[i+2]
    const paint=mask.data[i+2]>45&&blue>r+14||blue>r+39&&r>67
    const boundary=w>.85&&y>1.2&&x<-.43?null:x<-1.008&&y>1.12?hood:x>2.12&&y>.64?lid:
      x>-.9&&x<1.26&&w>.64&&y>.47&&y<1.73?
        Math.abs(division(x))<.06&&door(x,y,w)>0?division:door:null
    if(!boundary)return classify(x,y,z,paint)
    const dist=k=>boundary(pos[3*k],pos[3*k+1],Math.abs(pos[3*k+2]))
    const gap=.0028
    const da=dist(a),db=dist(b),dc=dist(c)
    if(Math.min(da,db,dc)>gap||Math.max(da,db,dc)<-gap)return classify(x,y,z,paint)
    const [left,rest]=split(p,[a,b,c],dist,-gap)
    const [seal,right]=split(p,rest,dist,gap)
    for(const poly of [left,seal,right])for(let n=2;n<poly.length;n++){
      const u=poly[0],v=poly[n-1],t=poly[n]
      const center=j=>(pos[3*u+j]+pos[3*v+j]+pos[3*t+j])/3
      const [key,mat]=classify(center(0),center(1),center(2),paint)
      add(key,poly===seal?3:mat,p,u,v,t)
    }
  }
}

// The donor contains only an outside skin. Build the hidden returns and
// wheelhouse liners in their owner's frame, so each follows its own hinge.
function addLinings(add){
  const {begin,box,panel,skin,bead,finish}=builder(name=>({name,add({geometry,material}){
    const {position,normal}=geometry.attributes
    const g={pos:position.array,norm:normal.array},ix=geometry.index.array
    for(let i=0;i<ix.length;i+=3)add(name,material,g,ix[i],ix[i+1],ix[i+2])
  }}))
  const rubber=3,trim=5,satin=6
  begin('shell')
  skin(trim,[[-.903,.58],[-.935,1.221],[-.975,1.296],[-.876,1.262],[-.656,1.213]]
    .map(([x,y])=>[[-.756,.028],[0,0],[.756,.028]].map(([z,h])=>[x,y-h,z])))
  box(trim,2.41,.797,0,.14,.357,1.413,.027)
  for(const s of [1,-1]){
    for(const cx of [-1.425,1.425]){
      const arch=seq(28,t=>{
        const a=t*Math.PI
        const u=Math.cos(a)
        return [cx+.475*Math.sign(u)*Math.abs(u)**.64,.403+.516*Math.sin(a)**.64]
      })
      panel(rubber,arch,(x,y)=>[x,y,s*.628])
      skin(rubber,arch.map(([x,y])=>[[x,y,s*.628],[x,y,s*.848]]))
    }
    box(trim,1.756,1.084,.769*s,1.129,.292,.098,.036)
    box(trim,.19,.867,s*.824,.069,.675,.073,.009)
    bead(trim,[[.19,1.174,s*.824],[.19,1.677,s*.682]],.034)
  }
  begin('roof')
  for(const s of [1,-1]){
    for(const x of [.088,.95,2.027])box(rubber,x,1.768+.018*x,.54*s,.179,.075,.068,.019)
    bead(rubber,[[.01,1.759,.54*s],[.114,1.81,.54*s],[2.021,1.844,.54*s],[2.127,1.79,.54*s]],.025,10)
  }
  for(const s of [1,-1])for(const front of [true,false]){
    begin((front?'front':'rear')+(s>0?'L':'R'))
    const start=front?-.786:.206,end=front?.174:.852,top=front?end:1.154
    const middle=(start+end)/2
    panel(trim,[[start,.568],[end,.568],[end,.872],[top,1.102],[top,1.199],[start,1.199]],
      (x,y,d)=>[x,y,s*(.798+d)],.049)
    box(rubber,middle,1.154,.797*s,end-start,.108,.066,.013)
    box(trim,middle,.893,.772*s,end-start-.144,.078,.095,.024)
    box(satin,start+.18,1.047,.784*s,.126,.018,.019,.006)
    box(rubber,middle,.686,.792*s,end-start-.18,.101,.046,.014)
  }
  finish()
}
