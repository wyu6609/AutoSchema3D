import {BufferGeometry,Float32BufferAttribute} from 'three'

// Honda US 2024 Civic Sedan specifications, LX column. The 16x7J wheel cover
// (44733-T20-A12) has five silver V pairs over a stamped steel wheel.
// The vent contours and dish depths are illustrative, in metres.
export function civicWheel({wheel,low,B,lip,radial,Z}){
  const dark=0x20232a,silver=0xd6d9df,step=2*Math.PI/5
  // Batch the radial strips by finish before the standard wheel bake.
  // Each section lists radius, low and high angles, and axial position.
  function strips(color,build){
    const positions=[],indices=[]
    build((angle,rows,fold=0)=>{
      let i=positions.length/3
      for(const [r,l,h,z] of rows){
        positions.push(...radial(r,angle+l,z+Math.min(0,fold)),...radial(r,angle+h,z-Math.max(0,fold)))
      }
      for(let k=1;k<rows.length;k++,i+=2)indices.push(i,i+2,i+1,i+1,i+2,i+3)
    })
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(positions,3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    wheel.put(geo,color)
  }
  // Keep the pressed disc behind the cover and clear of the caliper.
  const n=30
  wheel.lathe(dark,[0,0,0],Z,[[.074,.051],[.113,.065],[.113,.071],[.074,.059],[.074,.051]],n)
  wheel.lathe(dark,[0,0,0],Z,[[.158,.06],[B-.012,.056],[B-.012,.064],[.158,.067],[.158,.06]],n)
  strips(dark,strip=>{
    for(let i=0;i<15;i++){
      const a=i*step/3
      strip(a,[[.111,-.119,.119,.071],[.16,-.124,.124,.067]])
      strip(a,[[.16,-.124,.124,.06],[.111,-.119,.119,.065]])
    }
    for(let i=0;i<5;i++){
      const a=i*step-Math.PI/2
      strip(a,[[.066,-.29,.29,lip+.002],[.124,-.13,.13,lip+.003],[.145,-.09,.09,lip]])
    }
  })
  wheel.disk(dark,[0,0,lip-.001],Z,.079,.007,low?20:25)
  strips(silver,strip=>{
    for(let i=0;i<5;i++)for(const s of [-1,1]){
      const a=i*step-Math.PI/2
      const edge=(r,l,h,z)=>[r,s<0?-h:l,s<0?-l:h,lip+z]
      strip(a,[edge(.036,.01,.26,.002),edge(.049,.014,.414,.012),
        edge(.091,.049,.387,.015),edge(B-.005,.165,.389,.007),edge(B+.003,.165,.389,.002)])
      // Fold the outside edge toward the dark backing.
      strip(a,[edge(.049,.414,.46,.012),edge(.091,.387,.44,.015),edge(B-.005,.389,.428,.007)],s*.006)
    }
  })
  // Raised centre mark on the black hub.
  if(!low)for(const s of [-1,1]){
    wheel.box(silver,[0,s*.021,lip+.004],[.043,.003,.003])
    wheel.box(silver,[s*.021,0,lip+.004],[.003,.043,.003])
  }
  for(const s of [-1,1])wheel.bar(silver,[s*.01,-.016,lip+.004],[s*.015,.017,lip+.004],.004,.003)
  wheel.box(silver,[0,-.002,lip+.004],[.025,.005,.003])
}
