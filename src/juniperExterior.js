// Preserve the exported attachment points and face topology. The lamp
// cover starts with a 49 by 9 optical surface, followed by three projectors.
// Give the outer surface its own finish while keeping every optic pickable.
export function fitJuniperSection({key,finish},raw) {
  const {position:p}=raw
  if(/^headlight[LR]$/.test(key) && finish==='roof' && p.length===2499*3) {
    for(let i=0;i<441;i++) {
      // Place the frosted diffuser just ahead of the projector lenses.
      p[3*i]-=.008
    }
  }
  if(/^headlight[LR]$/.test(key)) {
    const start=finish==='roof'?441:['chrome','led','amber'].includes(finish)?0:p.length/3
    for(let i=start;i<p.length/3;i++)p[3*i]+=.022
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
