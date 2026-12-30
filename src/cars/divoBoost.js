import * as T from 'three'

// Each narration has two five-second cues in the boost chapter. Derive
// both rotor poses and the flow highlight from media time, including seeks.
export const secondPairAt=5

export function createDivoBoost(scene,parts){
  const rotors=parts.filter(p=>/turbocharger shaft and impellers/.test(p.name))
  const ducts=parts.filter(p=>/water-to-air charge cooler|exhaust collector/.test(p.name))
  const hot=new T.MeshPhongMaterial({color:0xf53519,emissive:0x8e1300,shininess:50})
  const running=new T.MeshPhongMaterial({color:0x008798,emissive:0x003448})
  const context=new T.MeshPhongMaterial({color:0x426488,transparent:true,opacity:.24,depthWrite:false})
  const stream=new T.MeshBasicMaterial({color:0xff6500})
  const geometry=new T.SphereGeometry(.013,8,6)
  const pulses=new T.InstancedMesh(geometry,stream,rotors.length*3)
  pulses.name='Divo exhaust flow'
  pulses.frustumCulled=false
  pulses.visible=false
  scene.add(pulses)
  const paths=rotors.map(({name,meshes})=>{
    // The impeller pivots are installed at the end of each header.
    const hub=meshes[0].mesh.position
    const side=Math.sign(hub.z)
    const curve=new T.CatmullRomCurve3([
      new T.Vector3(hub.x,hub.y+.13,.229*side),
      new T.Vector3(hub.x,hub.y+.096,.309*side),
      new T.Vector3(hub.x,hub.y+.004,.386*side),
      hub.clone()
    ])
    return {curve,meshes,secondary:name.includes('secondary')}
  })
  const matrix=new T.Matrix4(),point=new T.Vector3()
  function show(mode,age){
    pulses.visible=mode==='boost'
    if(!pulses.visible)return
    const second=age>=secondPairAt
    for(const part of ducts)for(const {mesh} of part.meshes)mesh.material=context
    pulses.count=0
    for(const {curve,meshes,secondary} of paths){
      if(secondary&&!second)continue
      for(const {mesh} of meshes)mesh.material=secondary===second?hot:running
      for(let i=0;i<3;i++){
        const phase=T.MathUtils.euclideanModulo(age*1.25+i/3,1)
        const size=.45+.55*Math.sin(phase*Math.PI)
        matrix.makeScale(size,size,size).setPosition(curve.getPointAt(phase,point))
        pulses.setMatrixAt(pulses.count++,matrix)
      }
    }
    pulses.instanceMatrix.needsUpdate=true
  }
  return {show,dispose(){
    pulses.removeFromParent()
    pulses.dispose()
    for(const item of [geometry,stream,context,hot,running])item.dispose()
  }}
}
