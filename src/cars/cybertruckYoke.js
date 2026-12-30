import {material,seq} from './bodyKit.js'
import {plaidGrip} from './plaidGrip.js'

// The Plaid rim sits on the truck's original steering axis. All dimensions
// below are local to the hub, so the pad, switches and lettering turn together.
export function cybertruckYoke({cab,skin,panel,rod,bead,leather,trim,metal,profile}){
  cab('Steering yoke and control column',[-.035,.37,.60])
  const wheel=(u,v,d=0)=>[-.771-.29*v+d,1.196+v,.401+u]
  rod(trim,[-1.091,1.109,.401],wheel(0,0),.049,20)
  plaidGrip({wheel,skin,leather,n:profile?.tier==='Low'?16:28})
  const keys=material('Steering switch glass',0x14171c,.16,.3)
  const ink=material('Steering button legends',0xd6dbe0,.1,.5,0x292d32)
  const badge=material('Satin TESLA wordmark',0xb4b9c0,.45,.36)

  // Recessed lower bridge and continuous satin edge under the two pods.
  const bridge=[[-.158,.009],[-.147,.032],[-.065,.052],[.065,.052],[.147,.032],
    [.158,.009],[.149,-.017],[.065,-.022],[.035,-.12],[-.035,-.12],
    [-.065,-.022],[-.149,-.017]]
  panel(trim,bridge,(u,v,d)=>wheel(u,v,d-.022),.042)
  panel(keys,[[-.044,-.051],[.044,-.051],[.024,-.096],[-.024,-.096]],
    (u,v)=>wheel(u,v,.0206))
  bead(metal,bridge.slice(6).map(([u,v])=>wheel(u,v,.021)),.0023,10)
  for(const s of [-1,1]){
    const at=(u,v,d)=>wheel(s*u,v,d)
    const face=[[.057,.048],[.145,.03],[.155,.01],[.148,-.014],[.06,-.019]]
    panel(keys,face,(u,v,d)=>at(u,v,.02+d),.004)
    bead(metal,face.slice(0,3).map(([u,v])=>at(u,v,.024)),.0011)
    // Black thumb roller with a recessed collar and fine ridges.
    rod(trim,at(.106,.006,.024),at(.106,.006,.025),.015,24)
    rod(keys,at(.106,.006,.025),at(.106,.006,.026),.0138,24)
    rod(trim,at(.098,.006,.025),at(.114,.006,.025),.011,20)
    for(let i=-4;i<=4;i++){
      const y=.006+.011*Math.sin(i*.29),d=.025+.011*Math.cos(i*.29)
      rod(keys,at(.099,y,d),at(.113,y,d),.00056)
    }
    rod(metal,at(.124,.006,.025),at(.142,.006,.025),.0014)
    const glyph=points=>bead(ink,points.map(([u,v])=>at(u/1000,v/1000,.0247)),.00068)
    if(s>0){
      // Stacked turn signals and headlamp.
      for(const dir of [1,-1]){
        const y=6+dir*10
        glyph([[128,y],[138,y]])
        glyph([[132,y+3],[133-dir*5,y],[132,y-3]])
      }
      glyph([[84,22],[81,21],[81,16],[84,15],[84,22]])
      for(const y of [16,19,22])glyph([[86,y],[90,y]])
    }else{
      glyph([[130,18],[130,15],[128,15],[128,18],[130,18]])
      glyph([[130,18],[135,18],[135,14],[130,14]])
      glyph([[128,-3],[129,-6],[132,-7],[135,-6],[136,-3]])
      glyph([[132,-7],[132,-9]])
      glyph([[132,0],[132,-4]])
      glyph([[81,21],[85,22],[90,21],[87,16],[84,16],[81,21]])
    }
  }

  // Tapered airbag cover with a soft rolled edge and a level logo field.
  const outline=seq(56,t=>{
    const angle=t*Math.PI*2
    const flat=v=>Math.sign(v)*Math.abs(v)**.37
    const y=flat(Math.sin(angle))
    return [flat(Math.cos(angle))*(.064+.014*y),.06*y-.003]
  })
  skin(leather,[[.85,-.036],[.97,-.024],[1,.018],[.988,.028],[.94,.035],[.85,.038]]
    .map(([k,d])=>outline.map(([u,v])=>wheel(u*k,v*k,d))))
  for(const d of [-.036,.038])panel(leather,outline.slice(0,-1),(u,v)=>wheel(.85*u,.85*v,d))

  // Raised strokes follow the face normal rather than the dashboard plane.
  const letters=[
    [[0,0,12,0],[6,0,6,9]],
    [[0,0,12,0],[0,4.5,12,4.5],[0,9,12,9]],
    [[0,0,12,0],[0,0,0,4.5],[0,4.5,12,4.5],[12,4.5,12,9],[0,9,12,9]],
    [[0,0,0,9],[0,9,12,9]],
    [[0,0,12,0],[0,4.5,12,4.5],[0,4.5,0,9],[12,4.5,12,9]]
  ]
  letters.forEach((strokes,i)=>{
    for(const [x,y,x2,y2] of strokes){
      const at=(a,b,d)=>wheel(((2-i)*18+6-a)*.001,(10-b)*.001,.0379+d)
      const l=x===x2?1:.4,h=y===y2?1:.4
      panel(badge,[[x-l,y-h],[x2+l,y-h],[x2+l,y2+h],[x-l,y2+h]],at,.0013)
    }
  })
}
