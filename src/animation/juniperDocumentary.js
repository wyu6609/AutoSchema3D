import {Matrix4,MathUtils,Vector3} from 'three'
import {cameraCurve} from './timeline.js'

const {smoothstep}=MathUtils

// Metres in the installed car frame. Keep the master wide for the opening,
// the power reversal and the return to the camera survey. The focus column
// also lets Follow disengage without changing the user's orbit.
// seconds, yaw, elevation, X, Y, Z, short-axis span, focus
export const juniperCamera=cameraCurve([
  [0,32,12,0,.8,0,4,0], [5,48,18,0,.8,0,4,0],
  [9.5,68,31,0,.8,0,4,0], [14,85,43,0,.48,0,4,0],
  [18,103,49,0,.38,0,4.38,.6], [22,87,57,0,.36,0,4.26,.71],
  [26,48,27,-1.39,.53,.53,1.65,1], [28.1,68,22,-1.39,.53,.53,1.32,1],
  [30.25,91,34,0,.46,0,4.12,.57],
  [32.5,110,26,1.51,.56,.6,1.85,1], [34,125,25,1.51,.56,.6,1.67,1],
  [36.55,118,42,.21,.35,.1,3.74,.84], [38,106,51,0,.27,0,3.3,1], [44,81,61,0,.27,0,3.2,1],
  [50,68,46,0,.27,0,3.25,1], [52,88,36,0,.27,0,3.65,1],
  [56,129,22,2.08,.98,.61,1.23,1], [59,142,17,2.08,.98,.61,1.14,1],
  [64,113,52,.81,.39,-.23,1.53,1], [68,81,60,.81,.39,-.23,1.48,1],
  [73,58,43,0,.42,0,3.86,.75], [78,82,56,0,.42,0,3.73,.87],
  [83,62,35,-1.19,.63,.26,1.76,1], [87,38,24,-1.14,.66,.35,1.21,1],
  [90,89,38,.2,.47,0,4.52,.33],
  [94,145,31,1.68,.4,.12,1.53,1], [99,128,21,1.68,.39,.13,1.19,1],
  [104,112,16,1.68,.38,.12,1.07,1], [108,90,35,0,.42,0,4.45,.33],
  [112,42,27,-1.68,.4,.1,1.53,1], [118,57,22,-1.68,.39,.1,1.16,1],
  [122,76,14,-1.68,.38,.1,1.04,1], [126,54,29,0,.44,0,4,0],
  [132,72,48,0,.41,0,3.84,.71], [136,90,39,0,.43,0,3.75,.62],
  [139,96,15,-1.35,.38,.8,1.14,1], [141,82,12,-1.35,.38,.8,.93,1],
  [144,32,16,0,.8,0,4,0], [174,119,30,0,.8,0,4,0],
  [177,132,22,0,.8,0,4,0], [180,147,12,0,.8,0,4,0],
])

// The export combines front, rear and fixed quarter glass under each
// window key and groups front and rear door cards together. Route each
// section to its hinge without altering the public part/picking IDs.
export function doorSection(key,geometry,finish){
  const side=key.at(-1)
  if(/^innerDoor[LR]$/.test(key) || /^window[LR]$/.test(key)&&finish==='smoke'){
    const x=geometry.boundingBox.min.x
    if(x<1.2)return (x<.33?'frontDoor':'rearDoor')+side
  }
}

const hingeNames={mirrorL:'frontDoorL',mirrorR:'frontDoorR',screenRear:'deck',rearBar:'deck',rearCam:'deck'}
function around(pivot,axis,angle){
  if(!angle)return
  const turn=axis==='y'?new Matrix4().makeRotationY(angle):new Matrix4().makeRotationZ(angle)
  return turn.setPosition(new Vector3().subVectors(pivot,pivot.clone().applyMatrix4(turn)))
}

// Film and inspection share the hinges in the imported car's frame.
// The fixed panoramic roof separates only in the exploded view.
export function juniperPanels({front=0,rear=0,hood=0,hatch=0}){
  const extension=Math.max(hood,front,rear,hatch)
  const panels=extension?{
    hood:around(new Vector3(-1.062,1.117,0),'z',-1.02*hood),
    deck:around(new Vector3(1.35,1.493,0),'z',1.08*hatch),
  }:{}
  for(const side of [-1,1])if(front||rear){
    const suffix=side>0?'L':'R'
    panels['frontDoor'+suffix]=around(new Vector3(-.908,0,side*.832),'y',-side*.87*front)
    panels['rearDoor'+suffix]=around(new Vector3(.264,0,side*.825),'y',-side*.77*rear)
  }
  return {extension,panel:key=>panels[hingeNames[key]||key]}
}

// A single, reversible pose for every seek, including sub-frame dissolves.
export function juniperDoorPose(t){
  // Only the side doors demonstrate their hinges in the first 18 seconds.
  // Finish the closing sweep before the chassis lesson starts.
  const open=start=>smoothstep(t,start,start+2.8)-smoothstep(t,11,15)
  return {front:open(3.25),rear:open(4.45)}
}

export function openJuniper(t){
  return {
    ...juniperPanels(juniperDoorPose(t)),
    spread({id,key}){
      if(id==='pack'&&t>=36&&t<=54){
        // Preserve module spacing, floating the cell sample and links
        // together above the cooling layers before sealing the pack.
        const weight=smoothstep(t,36.8,41)-smoothstep(t,49,53.8)
        if(/^pack(Tray|Seal|Cooling)$/.test(key))return .43*weight
        if(/^module[1-4]$/.test(key))return .22*weight
        if(key==='cells'||key==='cellLinks')return .18*weight
      }
      if((id==='front'||id==='rear') && /_(stator|windings|rotor|inverter|inverter_lid|case)$/.test(key)){
        const local=t-(id==='rear'?90:108)
        return .53*(smoothstep(local,.3,5)-smoothstep(local,10,15))
      }
      if(key==='chargeDoor')return .32*(smoothstep(t,53,55)-smoothstep(t,60,62))
      return 0
    }
  }
}
