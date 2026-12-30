import {LatheGeometry,Vector2} from 'three'

// Final outlet faces in assembled metres (after the bumper sweep). The IS 500
// upper outlet sits inboard and farther aft than its lower, outboard partner.
export function lexusExhaustOutlets(id,s) {
  if(id==='is500')return [
    {center:[2.337,.289,s*.585],radius:.04},
    {center:[2.283,.244,s*.674],radius:.04},
  ]
  if(id==='is350')return [{center:[2.305,.264,s*.544],radius:.036}]
}

// The fore and aft rolled seams close each oval silencer. Split the two
// tailpipes inside the can and finish each with a hollow double-wall sleeve.
export function is500Silencer({item,join,axis,running}){
  const X=[1,0,0]
  for(const s of [1,-1]){
    const label=s>0?'Left ':'Right '
    const rear=item(label+'Rear silencer and tailpipe','exhaust',[.36,-.117,s*.433])
    const trim=item(label+'Exhaust outlet trim','exhaust',[.549,-.052,s*.516])
    const z=s*.543
    rear.path(0x81868e,[join,[axis,.345,s*.218],[axis+.19,.34,s*.324],[1.777,.294,z],[1.851,.294,z]],.028,26,14)
    const barrel=[[0,-.167],[.056,-.167],[.068,-.157],[.074,-.135],[.074,.135],[.068,.157],[.056,.167],[0,.167]]
    const oval=(profile,color,x)=>{
      const shape=new LatheGeometry(profile.map(p=>new Vector2(...p)),36)
      rear.put(shape.rotateZ(-Math.PI/2).scale(1,1,1.95),color,[x,.305,z])
    }
    oval(barrel,0x545960,1.972)
    for(const x of [1.847,2.097])oval([[.073,-.006],[.076,-.004],[.076,.004],[.073,.006]],0x797e85,x)
    for(const {center,radius:r} of lexusExhaustOutlets('is500',s)){
      const [x,y,w]=center
      rear.path(0x474d54,[[2.084,.291,z+(w-z)*.61],[2.145,y,w],[x-.085,y,w],[x-.038,y,w]],.027,18,20)
      trim.lathe(0x767e87,center,X,[[.026,-.116],[r-.004,-.097],[r,-.089],[r,-.012]],40)
      trim.lathe(running.tipColor,center,X,[[r,-.012],[r,-.003],[r-.001,0],[r-.0045,0],[r-.005,-.005]],40)
      trim.lathe(0x353a40,center,X,[[r-.005,-.005],[r-.005,-.032],[.027,-.05]],40)
      trim.disk(0x090b0d,[x-.041,y,w],X,r-.005,.004,40)
    }
  }
}
