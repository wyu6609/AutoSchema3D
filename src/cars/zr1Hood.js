import {moveIslands} from './fleetFit.js'

export function fitZr1Hood(groups,materials){
  const hood=groups.get('hood'),shell=groups.get('shell')
  // The fenders share positions along the hood shut lines, but the author
  // separated their indices. Follow those seams without welding the edges.
  const seams={weld:false}
  moveIslands(hood,groups.get('fenderL'),materials.get(12),b=>b.min.z>.45,seams)
  moveIslands(hood,groups.get('fenderR'),materials.get(12),b=>b.max.z<-.45,seams)

  // Lift the carbon liner, extractor and rear bridge around the fixed LT5
  // cover. The paint stripe crosses this joint on separate donor islands.
  const lift=(id,test)=>moveIslands(shell,hood,materials.get(id),test,seams)
  const extractor=b=>b.min.x<-1.75&&b.max.x<-1.55&&b.min.y>.69&&b.max.y>.82
  const bridge=b=>b.min.x>=-1.001&&b.max.x<-.7&&b.min.y>.86
  const liner=b=>{
    const width=b.max.z-b.min.z
    return b.min.y>.63&&b.max.x<-.64&&(width>.9||(b.min.x<-1.81&&width>.6))
  }
  lift(4,b=>extractor(b)||bridge(b)||liner(b))
  lift(0,extractor)
  lift(12,bridge)
  lift(1,b=>b.min.y>.86&&b.max.x<-.7)
}
