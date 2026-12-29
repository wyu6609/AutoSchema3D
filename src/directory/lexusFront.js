import {curve,mix,seq} from '../cars/bodyKit.js'

// One folded headlamp from the spindle to the fender. The coordinate after
// the corner describes travel down the side, so each optical layer can cross
// the bend without a second marker or a gap in the housing.
export function lexusLamp(ctx,q){
  const {at,skin,bead,black,light,metal,indicator,crystal,trim,shadow,short,shoulder}=ctx
  const tip=ctx.id==='is500'?.516:.474
  const pt=(u,t,d)=>{
    if(!shoulder||u<=.976)return at(q*u,t,d)
    if(u>=1.02)return shoulder(q,(u-1.02)/.137,t,d)
    // Fold round the outside of the bumper corner. Keep both control
    // points proud of the steel even where the low-detail mesh spans it.
    const f=(u-.976)/.044
    const a=at(q*.976,t,d),b=at(q*1.022,t,d),c=shoulder(q,0,t,d)
    return a.map((v,i)=>mix(mix(v,b[i],f),mix(b[i],c[i],f),f))
  }
  const strip=(mat,sections,d,depth=0)=>{
    const samples=[sections[0]]
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i],n=Math.max(1,Math.ceil((b[0]-a[0])*(short?41:64)))
      for(let j=1;j<=n;j++)samples.push(b.map((v,k)=>mix(a[k],v,j/n)))
    }
    const row=(f,h)=>samples.map(([u,b,t])=>pt(u,mix(b,t,f),h))
    skin(mat,seq(4,k=>row(k,d)))
    if(depth){
      for(const k of [0,1])skin(mat,[row(k,d),row(k,d-depth)])
    }
  }
  const outline=[[tip,.714,.72],[tip+.078,.74,.837],[.616,.719,.849],[.633,.704,.854],
    [.819,.712,.928],[.88,.728,.955],[.936,.789,.961],[1,.865,.991],[1.068,.916,.991],[1.157,.976,.979]]
  strip(metal,outline,.021,.026)
  strip(black,outline.map(([u,a,b])=>[u,mix(a,b,.044),mix(a,b,.96)]),.023)
  // The arrow turns back into the inner corner, above the three projector cups.
  const white=[[tip+.019,.73,.732],[tip+.114,.774,.805],[.806,.846,.883],
    [.93,.897,.929],[1.005,.931,.962],[1.074,.959,.972],[1.133,.974,.976]]
  strip(light,white,.034,.004)
  strip(light,[[tip+.019,.731,.733],[tip+.076,.776,.826],[tip+.117,.837,.845]],.035)
  strip(metal,[[tip+.141,.814,.838],[.782,.851,.901],[.97,.943,.963]],.029)
  if(!short)for(let i=0;i<14;i++){
    const u=mix(tip+.158,.898,i/14),t=.813+.416*(u-.65)
    strip(black,[[u,t+.01,t+.033],[u+.005,t+.012,t+.034]],.031)
  }
  for(let i=0;i<3;i++){
    const u=.663+.084*i,t=.752+.021*i
    const cell=(mat,w,h,d,r=0)=>strip(mat,[
      [u-w,t-h*.79,t+h*.86],[u-w*.8,t-h,t+h],
      [u+w*.84,t-h*.91,t+h],[u+w,t-h*.77,t+h*.77]
    ],d,r)
    cell(shadow,.041,.043,.025)
    cell(metal,.032,.036,.028,.004)
    cell(crystal,.024,.029,.031)
    strip(trim,[[u-.019,t-.021,t-.013],[u,t-.004,t+.005],[u+.019,t+.004,t+.007]],.032)
    if(!short)for(const k of [-1,0,1]){
      const y=t+k*.015
      bead(metal,[pt(u+.031,y,.028),pt(u+.049,y+.005,.026)],.0018,4)
    }
  }
  strip(indicator,[[.915,.767,.779],[.944,.8,.849],[.965,.825,.872],
    [1.03,.898,.919],[1.096,.946,.949]],.031,.004)
}

// Each link has a swept, chamfered front edge and a recessed underside.
// A short row of open horizontal slots remains clear above the splitter.
export function spindleMesh({at,skin,short,metal,black},width,top,v8){
  const bottom=v8?.153:.186,steps=short?14:v8?31:19,pitch=short?.058:.044
  const span=t=>width(t)-.015-(v8?.061:.145)*curve(.49,bottom,t)
  for(let j=0;j<steps;j++){
    const lo=mix(bottom,top,j/steps),hi=mix(bottom,top,(j+1)/steps)
    const a=span(lo),b=span(hi),count=Math.ceil(Math.max(a,b)/pitch)
    for(let i=-count;i<=count;i++){
      if((i+j)%2)continue
      for(const side of [-1,1]){
        const u=i*pitch,w=(i+side)*pitch,da=a-Math.abs(u),db=b-Math.abs(w)
        if(da<=0&&db<=0)continue
        const start=da<0?da/(da-db):0,end=db<0?da/(da-db):1
        const row=(rise,d)=>seq(short?1:2,k=>{
          const f=mix(start,end,k),z=mix(u,w,f)
          return at(z,mix(lo,hi,f)+rise+.0025*Math.sin(f*Math.PI),d)
        })
        skin(metal,[row(-.005,.023),row(.001,.028),row(.005,.025)])
        if(!short)skin(black,[row(-.005,.023),row(-.01,.018)])
      }
    }
  }
  for(const q of [-1,1]){
    // Return walls between the mesh and the outer rim.
    skin(black,seq(16,i=>{
      const y=mix(bottom,.515,i)
      return [at(q*span(y),y,.027),at(q*width(y),y,.019)]
    }))
  }
}

// Creases are formed into the cover, leaving paint around the separate
// dark corner apertures and a shelf just below each lamp.
export function lexusCover({skin,paint,at,black,bead,id,seal}){
  const v8=id==='is500'
  const point=(u,t)=>{
    const a=Math.abs(u),p=at(u,t)
    const edge=curve(1,.87,a),cheek=curve(.37,.63,a)*edge
    const shelf=.625+.033*curve(.48,.935,a)
    const fold=curve(.123,0,Math.abs(t-shelf))
    const seat=.011+.016*curve(.766,.865,t)*curve(1,.891,t)
    const d=(v8?.009:seat)*(1-u*u)*curve(1,.953,t)
    p[0]+=.043*cheek*curve(.55,.15,t)-d+cheek*(.033*curve(.53,.78,t)-.027*fold)
    return p
  }
  skin(paint,seq(53,i=>seq(80,k=>point(2*k-1,i))))
  const seam=u=>{
    const y=.976-.125*curve(.47,.58,Math.abs(u))
    const [x,h,z]=point(u,y)
    return [x-.002,h,z]
  }
  bead(seal,seq(54,k=>seam(mix(-.59,.59,k))),.0025)
  for(const q of [-1,1]){
    // Pointed painted return between the spindle and the headlamp.
    const tip=v8?.402:.441,stop=v8?.621:.563
    skin(v8?paint:black,seq(20,k=>{
      const u=mix(tip,stop,k),y=mix(.692,v8?.838:.779,k)
      return [at(q*u,y-.049*k,-.013),at(q*u,y,.009),at(q*u,y+.047*k,-.013)]
    }))
    bead(seal,seq(10,i=>{
      const [x,y,z]=point(q*mix(.862,.907,i),mix(.653,.527,i))
      return [x-.003,y,z]
    }),.0018)
  }
}
