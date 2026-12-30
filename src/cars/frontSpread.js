import {Vector3} from 'three'

// Target offsets before the final 9% fan. Keep the main lamp pair over
// the cover (about 2.35 m forward and 1.30 m up, as on the RAV4). Reserve
// the lanes in order so a deep intake can't push one lamp out of line.
const lanes={
  head:  ['lamp',-2,1.12,.39,9],
  bar:   ['lamp',-2.02,1.42,0,8],
  fog:   ['lamp',-1.98,.67,.55,8],
  cover: ['trim',-1.87,-.13,0,8],
  grille:['grille',-2.49,.01,0,7],
  intake:['trim',-2.31,-.67,0,6],
  lip:   ['lower',-1.68,-1.15,0,6],
  corner:['trim',-2.08,-.22,.57,6],
  badge: ['lamp',-2.97,.13,0,6],
  insert:['trim',-1.39,-.18,0,6],
  support:['cover',-1.57,-.93,0,6],
}
function lane(front,side=0){
  const [phase,x,y,z,priority]=lanes[front]
  return {front,phase,priority,to:new Vector3(x,y,z*side)}
}

export function frontPath(name,side){
  if(/head(light|lamp)|daytime running lamps/.test(name))return lane(side?'head':'bar',side)
  if(/front lower lamp/.test(name))return lane('fog',side)
  if(/^(front (fascia |grille |wing )?emblem|grille emblem|nose oval)$/.test(name))return lane('badge')
  if(side&&/front bumper|bumper (air channel|duct)|air curtain|corner (duct|bezel)|front air (spat|deflector)/.test(name))
    return lane('corner',side)
  if(/front splitter|^front air (curtains and splitter|dam)|lower air (deflector|guide)|front (chin|bib)|lower bumper and engine guard/.test(name))
    return lane('lip')
  if(/sport bumper|modular front bumper|front lower bumper|lower cooling slot|^front lower cooling intake|^central (radiator|cooling) intake|^lower (hexagonal grille|grille and side)/.test(name))
    return lane('intake')
  if(name==='front bumper support')return lane('support')
  if(/active grille shutter|active air flap/.test(name))return lane('insert')
  if(/front bumper|front fascia|bumper and chin/.test(name))return lane('cover')
  if(/grille|nose shield and badge|shield and seven chrome vanes|six bar intake/.test(name))return lane('grille')
}

// Some imported noses are a single selectable assembly with several
// material batches. Keep the paint together, pull the trim forward as a
// unit and only detach a badge, lower lip or corner when it has its own mesh.
export function frontLayer(part,mesh,{min,max}){
  const {front}=part.spread
  const {min:lo,max:hi}=part.bounds
  const height=hi.y-lo.y,width=hi.z-lo.z
  const center=Math.abs(min.z+max.z)<.08
  const combined=/bumper and grille|fascia and air intake/i.test(part.name)
  const painted=mesh.material?.userData?.bodyPaint
  if(center&&max.z-min.z<.32&&max.x-lo.x<.25&&(min.y>lo.y+.36*height||part.name==='Nose shield and badge')&&max.y-min.y<.24)
    return lane('badge')
  if(front==='grille'){
    if(/upper grille and lower/i.test(part.name)&&max.y<lo.y+.48*height)return lane('intake')
    return
  }
  if(max.y<lo.y+.31*height&&max.z-min.z>.56*width)return lane('lip')
  if(!painted&&/bumper and splitter/i.test(part.name)&&max.z-min.z>.75*width&&min.y<lo.y+.2*height)
    return lane('lip')
  if(mesh.userData.lowerIntake)return lane('intake')
  if(combined&&!painted){
    if(center&&max.z-min.z>.5*width&&/LED light guide|clear lens/i.test(mesh.material?.name))
      return lane('bar')
    // Deep wraparound aero panels on the GT3 extend behind the grille.
    if(max.x-min.x>.88)return lane('lip')
    if(min.z>.19*width||max.z<-.19*width)return lane('corner',Math.sign(min.z))
    return lane('grille')
  }
}
