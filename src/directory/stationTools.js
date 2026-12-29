import {builder,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'

export const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
export const line=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
export const bell=(x,w)=>Math.exp(-((x/w)**2))
// Evaluate a vector-valued control table, interpolating each component with
// limited slopes. Keep the artist's original stations when tessellating.
export function sections(rows){
  const f=rows[0].slice(1).map((_,i)=>spline(rows.map(row=>[row[0],row[i+1]])))
  return x=>f.map(fn=>fn(x))
}
export function studio({part,profile,config,vehicle},id){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body')shell.push(group)
    return group
  })
  const full=profile?.tier==='High'
  if(!full)kit.bead=continuousTrim(kit)
  const mesh=(mat,m,n,f)=>kit.skin(mat,seq(full?m:Math.ceil(.75*m),u=>seq(n,t=>f(u,t))))
  const finish=(fx,rx)=>{
    kit.finish()
    registerTrim(shell,{config,fx,rx,w:config.width/2})
  }
  return {...kit,mesh,finish,config,vehicle,full,
    paint:material('Metallic pearl',styleFor(id,vehicle).color,.447,.21),
    seal:material('Weatherstrip',0x0d1014,.09,.594),
    clad:material('Matte black resin',0x292d33,.073,.583),
    black:material('Piano black',0x0c1018,.29,.194),
    glass:material('Laminated glass',0x263947,.202,.117,0,.471),
    privacy:material('Privacy glass',0x152736,.198,.134,0,.726),
    trim:material('Satin aluminum',0xb2bac2,.743,.223),
    silver:material('Polished aluminum',0xd8dee3,.711,.175),
    red:material('Red lens',0xad0b15,.217,.19,0x67050d),
    led:material('Light pipe',0xdbebff,.154,.152,0x8290a6)}
}
