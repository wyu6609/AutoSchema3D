import {MathUtils} from 'three'

const {smoothstep,degToRad}=MathUtils

// The RAV4 uses a separate, pre-batched body whose bounds include exploded
// morph targets. Keep its calibrated installed dimensions as the reference.
export const standardStage={x:0,y:0,z:0,height:1.68,radius:2.735,length:4.6,width:2.14}

export function fitStage(bounds){
  if(!bounds||bounds.isEmpty())return standardStage
  const {min,max}=bounds
  const length=max.x-min.x, width=max.z-min.z
  // Tires are installed at y=0. A few underbody meshes extend below that.
  const height=max.y
  if(!(length>0&&width>0&&height>0&&Number.isFinite(length+width+height)))return standardStage
  return {
    x:(min.x+max.x)/2,y:0,z:(min.z+max.z)/2,
    length,width,height,radius:Math.hypot(length,width)/2+.16,
  }
}

// A constant orbit radius prevents the camera from pumping in and out as
// the car turns. Account for the far edge of the platform on both sides
// of the horizon and allow extra headroom for open hatches and hoods.
export function stageCamera(fit,pitch,aspect,doors){
  const {radius:r,height:h}=fit
  const d=12.7*r/standardStage.radius
  const s=Math.sin(degToRad(pitch)),c=Math.cos(degToRad(pitch))
  const opening=Math.max(doors?.hatch||0,doors?.hood||0,doors?.wings||0)
  const focus=h*(.5-.214*smoothstep(s,0,.20)-.149*smoothstep(s,.25,1))+.28*opening
  // Project both edges. From underneath, the low point moves to the
  // far edge. Fitting it as the near edge would pull the camera too far back.
  const base=focus+.09,roof=h-focus
  const lower=Math.max(
    (base*c+r*s)/(d+base*s-r*c),
    (base*c-r*s)/(d+base*s+r*c)
  )
  const upper=Math.max(
    (roof*c+.82*r*s)/(d-roof*s+.82*r*c),
    (roof*c-.82*r*s)/(d-roof*s-.82*r*c)
  )
  const width=r/Math.sqrt((d-Math.max((h-focus)*s,-(focus+.09)*s))**2-(r*c)**2)
  const vertical=Math.max(.13,lower*1.12,upper*1.06)
  const slope=Math.max(vertical+.035*opening,(Math.max(.232,1.045*width)+.015*opening)/aspect)
  return {d,focus,slope,s,c}
}

// UI zero transparency has already been routed to the painted shell.
// Above the floor the glass follows X-ray, below it the chassis takes priority.
export function platformFinish(pitch,inspection,transparency=75){
  const under=1-smoothstep(pitch,-1.5,7)
  const below=smoothstep(-pitch,0,26)
  const glass=inspection?1:under
  const clarity=inspection?MathUtils.clamp(transparency/100,0,1):0
  const strength=(1-.56*below)*(1-.58*clarity)
  return {glass,strength}
}
