// Refine the exported skins in their own coordinate system. Deformation
// vanishes at the joins. Transform the shading normals by the inverse
// transpose of the displacement, without welding separate optical faces.
function shape({position:p,normal:n},axis,shift,start=0,end=p.length/3) {
  const h=.0005
  for(let vertex=start;vertex<end;vertex++){
    const i=vertex*3,x=p[i],y=p[i+1],z=p[i+2]
    const d=shift(x,y,z)
    if(d===0)continue
    p[i+axis]+=d
    const dx=(shift(x+h,y,z)-shift(x-h,y,z))/(2*h)
    const dy=(shift(x,y+h,z)-shift(x,y-h,z))/(2*h)
    const dz=(shift(x,y,z+h)-shift(x,y,z-h))/(2*h)
    const k=n[i+axis]/(1+(axis===0?dx:axis===1?dy:dz))
    const a=n[i]-k*dx,b=n[i+1]-k*dy,c=n[i+2]-k*dz
    const scale=32767/Math.hypot(a,b,c)
    n[i]=Math.round(a*scale)
    n[i+1]=Math.round(b*scale)
    n[i+2]=Math.round(c*scale)
  }
}
function rise(a,b,x) {
  const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const bell=(x,r)=>Math.abs(x)<r ? (1-(x/r)**2)**2 : 0

// Three existing satin inlays on the steering hub are 17 x 6, 17 x 6
// and 9 x 11. Lay out the refreshed wordmark in the plane of the pad.
// Unprinted spans return into the pad, leaving the original indices in use.
function hubInlay({position:p}) {
  function ribbon(first,rows,strokes){
    const stations=[]
    for(const path of strokes){
      if(stations.length){
        stations.push([...stations.at(-1).slice(0,4),-.014])
        stations.push([...path[0],-.014])
      }
      stations.push(...path)
    }
    const columns=stations.length
    for(let column=0;column<columns;column++){
      const [a,b,c,d,recess=0]=stations[column]
      for(let row=0;row<rows;row++){
        const f=row/(rows-1),i=3*(first+column+columns*row)
        const y=(b+(d-b)*f)*.001
        p[i]=-.406-.434*y+recess
        p[i+1]=.96+y
        p[i+2]=.405-(a+(c-a)*f)*.001
      }
    }
  }
  const bar=y=>[[-23,y-.72,-23,y+.72],[-13,y-.72,-13,y+.72]]
  // T and the three strokes of the E.
  ribbon(80,6,[
    [[-43,4,-43,5.5],[-36.8,4,-36,5.5],[-36.8,-5,-35.2,-5],
      [-35.2,4,-36,5.5],[-29,4,-29,5.5]],
    bar(4.6),bar(0),bar(-4.6)
  ])
  // S, L and the cap of the A.
  ribbon(182,6,[
    [[5,4,5,5.5],[-4,4,-5.5,5.5],[-4,.72,-5.5,-.72],
      [5.5,.72,4,-.72],[5.5,-5.5,4,-4],[-5,-5.5,-5,-4]],
    [[12.5,5,14,5],[12.5,-5.5,14,-4],[18,-5.5,18,-4],[23,-5.5,23,-4]],
    [[30,4,30,5.5],[36,4,36,5.5],[42,4,42,5.5]]
  ])
  ribbon(284,11,[[[30,-5,31.5,-5],[30,-3,31.5,-3],[30,.8,31.5,-.7],
    [33,.8,33,-.7],[36,.8,36,-.7],[39,.8,39,-.7],[42,.8,40.5,-.7],
    [42,-3,40.5,-3],[42,-5,40.5,-5]]])
}

function contours(key,finish,raw) {
  if(key==='steerWheel'&&finish==='satin'&&raw.position.length===5319*3)hubInlay(raw)
  if(/^innerDoor[LR]$/.test(key)&&['blue','fabric','satin','leather'].includes(finish)){
    // Bend the forward ends of the trim and its light guide together to
    // meet the horizontal dashboard strip at the A-pillars.
    shape(raw,1,(x,y)=>-.049*rise(-.272,-.625,x)*rise(.811,.945,y))
  }
  if(key==='steerWheel'&&['leather','black','satin'].includes(finish)){
    // The hub and the lower spoke bridge narrow towards the driver's lap.
    shape(raw,2,(x,y,z)=>-.19*(z-.405)*rise(.969,.884,y)*rise(.782,.83,y)*
      rise(.136,.074,Math.abs(z-.405)))
  }
  if(key==='hood'&&finish==='paint'){
    // Paired pressed ridges run from the lightbar breaks toward the cowl.
    shape(raw,1,(x,y,z)=>{
      const u=(x+2.09)/1.008
      if(u<=0||u>=1)return 0
      const lateral=Math.abs(z)-(.448+.171*u)
      return Math.sin(Math.PI*u)**2*(.009*bell(lateral,.071)-.005*bell(lateral+.113,.134))
    })
  }
  if(/^(frontDoor|rearDoor|fender|quarter)[LR]$/.test(key)&&
    (finish==='paint'||finish==='black'||finish==='steel'||finish==='satin')){
    // Carry the lower concavity across the shut lines and taper it into
    // the arch returns. Do not move the sill or flush handle pockets.
    shape(raw,2,(x,y,z)=>{
      if(Math.abs(x)>1.087||y<.28||y>.91)return 0
      const sill=.39+.058*x
      const fade=rise(.28,.36,y)*rise(1.087,.76,Math.abs(x))*rise(.86,.89,Math.abs(z))
      return Math.sign(z)*fade*(-.012*bell(y-sill-.095,.143)-.005*bell(y-.719-.038*x,.137))
    })
  }
  if(finish==='paint'&&/^(frontDoor|rearDoor|fender|quarter)[LR]$/.test(key)){
    // The concave stamped door catches a narrow highlight over the rocker.
    // Raise its trailing end toward the rear tire. Taper the shoulder into
    // the two arch crowns and keep each aperture and handle seat untouched.
    shape(raw,2,(x,y,z)=>{
      const a=Math.abs(x),w=Math.abs(z)
      if(a>2.02||w<.875||y<.31||y>.99)return 0
      const lower=.443+.066*x
      const door=rise(1.08,.73,a)*rise(.31,.39,y)
      const shoulder=.868+.045*x
      const flank=door*(.004*bell(y-lower,.063)+.006*bell(y-lower-.108,.161)+
        .008*bell(y-shoulder+.12,.161))
      const wheel=Math.hypot(a-1.445,y-.356)
      const arch=rise(.55,.79,y)*rise(.975,.902,y)*rise(2.02,1.88,a)*
        rise(.958,1.11,a)*bell(wheel-.518,.068)*.009
      const fade=rise(.875,.905,w)*rise(.948,.922,w)
      return -Math.sign(z)*fade*(flank+arch)
    })
  }
  if(key==='nose'&&finish==='paint'){
    // Indent the horizontal shelf under each lamp. The painted lip is
    // proud of the grille but returns to the exported edge at both ends.
    shape(raw,0,(x,y,z)=>{
      const w=Math.abs(z)
      const edge=rise(.21,.49,w)*rise(.734,.648,w)
      return .014*edge*bell(y-.439+.039*w,.086)*rise(-2.14,-2.257,x)
    })
  }
  if(/^window[LR]$/.test(key)&&finish==='glass'){
    // Introduce a shallow transverse bow. Each of the three side panes
    // has its own 53 by 15 grid and retains all four gasket boundaries.
    if(raw.position.length!==3*3*53*15)return
    for(let pane=0;pane<3;pane++){
      const start=53*15*pane
      for(let row=1;row<14;row++)for(let col=1;col<52;col++){
        const i=(start+row*53+col)*3+2
        const bow=(pane===2 ? .002:.005)*Math.sin(Math.PI*row/14)**2*Math.sin(Math.PI*col/52)**2
        raw.position[i]+=Math.sign(raw.position[i])*bow
      }
      // Central differences on the exported grid preserve the optical
      // normal at the gasket and keep left and right reflections mirrored.
      const {position:p,normal:n}=raw
      for(let row=1;row<14;row++)for(let col=1;col<52;col++){
        const i=(start+row*53+col)*3,step=3*53
        const ux=p[i+3]-p[i-3],uy=p[i+4]-p[i-2],uz=p[i+5]-p[i-1]
        const vx=p[i+step]-p[i-step],vy=p[i+step+1]-p[i-step+1],vz=p[i+step+2]-p[i-step+2]
        const a=uy*vz-uz*vy,b=uz*vx-ux*vz,c=ux*vy-uy*vx
        const sign=a*n[i]+b*n[i+1]+c*n[i+2]<0?-1:1
        const scale=sign*32767/Math.hypot(a,b,c)
        n[i]=Math.round(a*scale)
        n[i+1]=Math.round(b*scale)
        n[i+2]=Math.round(c*scale)
      }
    }
  }
  if(key==='rearBar'&&(finish==='red'||finish==='tail')){
    // The indirect tail strip tightens toward the outboard end of the
    // reflector. Its upper edge sits behind the horizontal black lip.
    shape(raw,1,(x,y,z)=>{
      const edge=rise(.463,.684,Math.abs(z))
      return finish==='red' ? edge*.44*(1.035-y) : -.008*(1-edge)*rise(1.078,1.067,y)
    })
  }
  if(key==='frontLightbar'&&(finish==='white'||finish==='led')){
    // Sharpen the wing tips, retaining the narrow bridge across the hood.
    shape(raw,1,(x,y,z)=>{
      const edge=rise(.53,.76,Math.abs(z))*rise(.847,.77,Math.abs(z))
      return edge*.19*(y-.775)
    })
  }
  if(key==='bumperRear'&&finish==='black'&&raw.position.length===8275*3){
    // Roll the sides of the lower apron outward into the diffuser.
    shape(raw,2,(x,y,z)=>Math.sign(z)*.038*rise(.44,.675,Math.abs(z))*
      rise(.257,.34,y)*rise(.599,.516,y),1782,3387)
  }
  if((key==='nose'||key==='bumperRear')&&finish==='satin'){
    // The full service shields are omitted in the engineering cutaway.
    // Form longitudinal draw channels in the existing underside returns.
    const front=key==='nose'
    if(raw.position.length!==(front?8682:4011)*3)return
    shape(raw,1,(x,y,z)=>{
      const u=Math.abs(z)
      const ribs=bell(u-.165,.033)+bell(u-.342,.037)+bell(u-.51,.039)
      const span=front?rise(-2.09,-2.128,x)*rise(-2.262,-2.19,x):rise(2.26,2.291,x)*rise(2.355,2.316,x)
      return .004*ribs*span
    },0,front?1458:1456)
  }
  if(key==='steerWheel'&&finish==='leather'){
    // Flatten the lower arc around the two-spoke bridge. Keep the rim
    // diameter and the column angle unchanged.
    shape(raw,1,(x,y,z)=>{
      if(y>=.851)return 0
      return -.008*bell(Math.abs(z-.405)-.074,.072)*rise(.851,.79,y)*rise(.765,.781,y)
    })
  }
  if(/^seatFront[LR]$/.test(key)&&finish==='fabric'&&raw.position.length===3091*3){
    // Contour the ventilated inserts between their existing leather bolsters.
    const pleat=z=>bell(Math.abs(Math.abs(z)-.395)-.091,.024)
    shape(raw,1,(x,y,z)=>-.007*pleat(z)*bell(x+.025,.185),0,861)
    shape(raw,0,(x,y,z)=>.008*pleat(z)*bell(y-.82,.205),1317,2142)
  }
}

// Preserve the exported attachment points and face topology. The lamp
// cover starts with a 49 by 9 optical surface, followed by three projectors.
// Give the outer surface its own finish while keeping every optic pickable.
export function fitJuniperSection({key,finish},raw) {
  contours(key,finish,raw)
  const {position:p}=raw
  if(/^headlight[LR]$/.test(key) && finish==='roof' && p.length===2499*3) {
    for(let i=0;i<441;i++) {
      // Place the smoked cover just ahead of the projector lenses.
      p[3*i]-=.008
    }
  }
  if(/^headlight[LR]$/.test(key)) {
    const start=finish==='roof'?441:['chrome','led','amber'].includes(finish)?0:p.length/3
    // Follow the housing sweep so the three projector wells sit between
    // the opaque backing and the curved cover across the full lamp width.
    const depth=finish==='led' ? .007:finish==='roof' ? .005:.004
    for(let i=start*3;i<p.length;i+=3){
      const dz=Math.abs(p[i+2])-.5
      const back=-2.293+.277*dz+1.056*dz*dz
      p[i]=back-depth+.105*(p[i]-back)
    }
  }
  if(key==='hood'&&finish==='rubber') {
    // Recess the two circular latch seats under the outer skin.
    for(let i=1;i<p.length;i+=3)p[i]-=.022
  }
  if(key==='frontLightbar' && finish==='led') {
    // Bridge the two hood shut lines in the daytime running strip.
    for(let i=0;i<p.length;i+=3) {
      const z=Math.abs(p[i+2])
      if(z>.44&&z<.48) {
        p[i+2]+=Math.sign(p[i+2])*(z>.459?-.0027:.0027)*(1-Math.abs(z-.459)/.022)
        p[i]-=.003
      }
    }
  }
  // The chin camera sits in the upper row of the lower grille.
  if(key==='noseCam')for(let i=1;i<p.length;i+=3)p[i]-=.029
  const front=key.startsWith('fender')
  if(front||key.startsWith('quarter')) {
    const x0=front?-1.445:1.445
    // Keep the sill and shoulder line fixed. Compress the band around
    // the arch along a shared radial profile, including trim and liners.
    for(let i=0;i<p.length;i+=3) {
      const dx=p[i]-x0,dy=p[i+1]-.356
      const r=Math.hypot(dx,dy)
      if(r<.36||r>.55||dy<0)continue
      const edge=front ? -.894 : 1.024
      const fade=Math.min(1,Math.abs(p[i]-edge)/.094)
      const blend=fade*Math.min(1,(r-.36)/.055,(.55-r)/.076)
      const d=blend*(front?.042:.038)/r
      // Leave the vertical panel joins at both sills untouched.
      p[i]-=dx*d*Math.min(1,dy/.28)**2
      p[i+1]-=dy*d
    }
  }
  // Taper the air curtains towards the chin. Keep their outboard seam
  // flush with the fascia as the left and right inserts curve inward.
  if(/^curtain[LR]$/.test(key)&&p.length===207*3) {
    for(let i=0;i<207;i++) {
      const t=Math.floor(i/9)/22,u=(i%9)/8
      const amount=(1-t)*(.013+.013*(1-u))
      p[3*i]+=amount*.57
      p[3*i+2]+=Math.sign(p[3*i+2])*amount
    }
  }
}

// Smooth corrections for the installed Premium shell. The existing wheel
// centres and ride height stay fixed. Use the wider rear haunch, fascia
// sweep and light signatures of the 2025 Performance as styling references.
// Each displacement spans adjacent panels and trim, so shut lines coincide
// both in the closed car and when reversed from an articulated pose.
export function fitJuniperSkin({key,id,finish},raw) {
  if(key==='chargeDoor'){
    // Pull the tip under the indirect lamp. Keep the pivot in the left
    // quarter and a small gap between the internal flap and the inlet.
    shape(raw,0,x=>-.048*rise(2.127,2.226,x))
    return
  }
  if(id!=='body' && id!=='sensors' && !key.startsWith('innerDoor'))return
  if(key.startsWith('mirror') || key==='sunroof' || key==='windCamCover')return
  shape(raw,2,(x,y,z)=>{
    const w=Math.abs(z)
    if(w<.54 || y>1.4)return 0
    const haunch=.010+.009*rise(-.32,.95,x)-.006*bell(x+.61,.63)
    const swage=.006*bell(y-.831-.044*x,.09)*bell(x-.12,1.17)
    const lower=.004*bell(y-.555-.053*x,.129)*bell(x-.24,1.14)
    const side=(haunch+swage-lower)*rise(.661,.885,w)*rise(1.26,.93,y)*rise(.18,.38,y)
    const tip=.021*rise(.528,.766,w)*rise(1.21,1.084,y)*rise(.841,.975,y)*rise(1.76,2.08,x)
    const edge=.016*rise(.527,.836,w)*rise(-1.49,-1.897,x)*rise(.627,.75,y)*rise(.922,.82,y)
    return Math.sign(z)*(side+tip+edge)
  })
  if(/^(hood|fender.|frontLightbar|nose|headlight.|curtain.)$/.test(key)){
    shape(raw,0,(x,y,z)=>{
      const w=Math.abs(z)
      // Lean the strip back into the hood, leaving the chin camera and
      // the lower centre grille where they are mounted.
      const lip=.024*rise(-2.02,-2.21,x)*bell(y-.746,.192)
      const corner=.041*bell(w-.777,.269)*rise(-1.842,-2.109,x)*rise(.24,.365,y)*rise(.767,.462,y)
      return lip-corner
    })
    shape(raw,1,(x,y,z)=>{
      const w=Math.abs(z)
      const strip=rise(-1.621,-1.917,x)*bell(y-.754,.136)*(.008+.029*rise(.402,.823,w))
      const spine=.463+.197*(x+2.263)
      const stamp=bell(x+1.705,.562)*(.008*bell(w-spine,.079)-.006*bell(w-spine+.131,.134))
      return strip+rise(.748,.83,y)*stamp
    })
    // Open the 14 mm centre diffuser to 17 mm. The same taper on the
    // swept fascia and the leading hood edge keeps the gaskets flush.
    shape(raw,1,(x,y,z)=>.24*(y-.745)*rise(.701,.434,Math.abs(z))*
      bell(y-.745,.068)*rise(-2.02,-2.203,x))
  }
  if(key==='rearBar' && finish==='chrome'){
    // Keep the brushed letters just proud of the reflector surface.
    shape(raw,0,(x,y,z)=>.0035*rise(.34,.251,Math.abs(z)))
  }
  if(/^(deck|rearBar|rearLight.|quarter.|bumperRear|screenRear|plate)$/.test(key)){
    shape(raw,0,(x,y,z)=>{
      const back=rise(1.87,2.357,x)
      const deck=.012*rise(.806,1.133,y)*rise(1.393,1.23,y)
      const edge=.021*rise(.9,.631,y)*rise(.184,.306,y)
      return -back*(deck+edge)
    })
    shape(raw,1,(x,y,z)=>-.01*rise(1.493,2.12,x)*rise(.83,.995,y)*rise(1.487,1.267,y))
  }
}
