import {Vector3} from 'three'
import {createLabelLayout} from './labels.js'

// Keep the short callouts independent of the much longer part descriptions.
const names = {
  Engine: ['引擎','发动机','इंजन','ইঞ্জিন'],
  Piston: ['活塞','活塞','पिस्टन','পিস্টন'],
  Crankshaft: ['曲軸','曲轴','क्रैंकशाफ्ट','ক্র্যাঙ্কশ্যাফ্ট'],
  Camshaft: ['凸輪軸','凸轮轴','कैमशाफ्ट','ক্যামশ্যাফ্ট'],
  Transmission: ['波箱','变速箱','गियरबॉक्स','গিয়ারবক্স'],
  'Rear axle': ['後軸','后轴','पिछला एक्सल','পিছনের অ্যাক্সেল'],
  Wheel: ['車輪','车轮','पहिया','চাকা'],
  Turbocharger: ['渦輪增壓器','涡轮增压器','टर्बोचार्जर','টার্বোচার্জার'],
  Intercooler: ['中冷器','中冷器','इंटरकूलर','ইন্টারকুলার'],
  Intake: ['進氣歧管','进气歧管','इनटेक','ইনটেক'],
  Driveshaft: ['傳動軸','传动轴','ड्राइवशाफ्ट','ড্রাইভশ্যাফ্ট'],
  Differential: ['差速器','差速器','डिफरेंशियल','ডিফারেনশিয়াল'],
  'Torque splitter': ['扭力分配器','扭矩分配器','टॉर्क स्प्लिटर','টর্ক স্প্লিটার'],
  Damper: ['避震器','减振器','डैम्पर','ড্যাম্পার'],
  Caliper: ['制動卡鉗','制动卡钳','कैलिपर','ক্যালিপার'],
  Muffler: ['消音器','消声器','साइलेंसर','সাইলেন্সার'],
  'Exhaust pipe': ['排氣管','排气管','एग्ज़ॉस्ट पाइप','এক্সহস্ট পাইপ'],
  'HV cables': ['高壓電纜','高压电缆','एचवी केबल','এইচভি কেবল'],
  Rotor: ['轉子','转子','रोटर','রোটর'],
  'Frame rail': ['車架縱樑','车架纵梁','फ़्रेम रेल','ফ্রেম রেল'],
  Battery: ['電池','电池','बैटरी','ব্যাটারি'],
  Generator: ['發電機','发电机','जनरेटर','জেনারেটর'],
  Clutch: ['離合器','离合器','क्लच','ক্লাচ'],
  'Light bar': ['燈帶','灯带','लाइट बार','লাইট বার'],
  'Rear motor': ['後摩打','后电机','पिछली मोटर','পিছনের মোটর'],
  'Charge port': ['充電口','充电口','चार्जिंग पोर्ट','চার্জিং পোর্ট'],
  Octovalve: ['八通閥','八通阀','ऑक्टोवाल्व','অক্টোভালভ'],
  'Cabin camera': ['車廂鏡頭','车内摄像头','केबिन कैमरा','কেবিন ক্যামেরা'],
  Computer: ['車載電腦','车载电脑','कंप्यूटर','কম্পিউটার'],
  Touchscreen: ['觸控屏幕','触控屏','टचस्क्रीन','টাচস্ক্রিন'],
}
const titles = Object.fromEntries(['zh','cmn','hi','bn-BD'].map((lang,i)=>[
  lang,Object.fromEntries(Object.entries(names).map(([key,row])=>[key,row[i]]))
]))

function anchor(node,label,point=new Vector3()) {
  return {node,label,point,screen:new Vector3()}
}

// Follow the main solid mesh in the named assembly, not the stationary group
// or the changing gas volume above a piston. Resolve each target only once.
function movingPart(parts,match,label) {
  const part=parts.find(p=>match.test(p.name))
  if(!part)return
  const size=new Vector3()
  let node,largest=0
  for(const {mesh} of part.meshes) {
    if(mesh.name.endsWith(' charge')||mesh.name==='Energy pulse')continue
    const geometry=mesh.geometry
    if(!geometry.boundingBox)geometry.computeBoundingBox()
    const span=geometry.boundingBox.getSize(size).multiply(mesh.scale).lengthSq()
    if(span>largest){node=mesh;largest=span}
  }
  if(!node)return
  const center=node.geometry.boundingBox.getCenter(new Vector3())
  // Long, bent pipes and harnesses can miss the center of their bounds.
  // Attach the callout to the nearest vertex on the actual run.
  if(label==='HV cables'||label==='Exhaust pipe') {
    const vertices=node.geometry.attributes.position
    const point=new Vector3(),nearest=new Vector3()
    let best=Infinity
    for(let i=0;i<vertices.count;i++) {
      const distance=point.fromBufferAttribute(vertices,i).distanceToSquared(center)
      if(distance<best){nearest.copy(point);best=distance}
    }
    return anchor(node,label,nearest)
  }
  return anchor(node,label,center)
}

function layout(views,beforeRender=false) {
  const groups=new Map(Object.entries(views).map(([key,list])=>[key,list.filter(Boolean)]))
  const position=createLabelLayout(groups,true)
  return (markers,view,camera,w,h)=>{
    if(beforeRender) {
      camera.updateMatrixWorld()
      for(const {node} of groups.get(view)??[])node.updateWorldMatrix(true,false)
    }
    position(markers,view,camera,w,h,titles[markers.dataset?.language])
  }
}

export function createMechanicalAnnotations(parts,rearSuspensionView=false) {
  const part=(label,match)=>movingPart(parts,match,label)
  const piston=part('Piston',/^Cylinder 1 .*piston/i)
  const engine=part('Engine',/crankshaft/i)
  const transmission=part('Transmission',/planetary gearset 1|primary CVT pulley|countershaft and driven gears|torque converter impeller/i)
  const axle=part('Rear axle',/^Rear (differential carrier|4\.10 final drive|torque splitter input|ring gear)/i)
  const shaft=part('Driveshaft',/rear (AWD )?propeller shaft/i)||part('Driveshaft',/^Front left CV (drive axle|half shaft)/i)
  const rotor=part('Rotor',/traction motor rotor|starter-generator rotor/i)
  const battery=part('Battery',/^(high-voltage cell|48 V cell|hybrid battery) module 1\b/i)
  return layout({
    all:[engine,axle||transmission],
    exterior:[part('Wheel',/^Front left .*tire/i)],
    engine:[piston,part('Crankshaft',/crankshaft/i)],
    valves:[part('Camshaft',/intake camshaft/i),piston],
    boost:[part('Turbocharger',/turbine, shaft and compressor/i)],
    blower:[part('Rotor',/^Drive four-lobe TVS rotor/i)],
    air:[part('Intercooler',/liquid charge cooler|compressor inlet and charge cooler/i)],
    intake:[part('Intake',/intake plenum|intake manifold/i)],
    gearbox:[transmission],
    drive:[shaft,axle],
    differential:[part('Differential',/^Rear differential carrier/i)||part('Torque splitter',/^Rear torque splitter input/i)],
    suspension:[part('Damper',rearSuspensionView?/^Rear left damper/i:/^Front left (damper|MacPherson)|^Left front FOX/i)],
    brakes:[part('Caliper',/^Front left .*caliper/i)],
    exhaust:[part('Exhaust pipe',/centre pipe/i),part('Muffler',/TRD cat-back muffler|rear silencer and tailpipe/i)],
    lift:[part('Frame rail',/^Left boxed frame rail/i)],
    hybrid:[rotor], pack:[battery], ev:[rotor,battery], regen:[rotor,battery],
    series:[part('Generator',/^Generator rotor/i),part('HV cables',/high-voltage battery cables to inverter/i)],
    direct:[part('Clutch',/low and high engine lock-up clutches/i),shaft],
    combined:[engine,rotor],
  })
}

// Juniper uses batched geometry. Its assembly nodes are already positioned
// at the pivot of each named part and drive the same transforms as the GPU.
export function createJuniperAnnotations(parts) {
  const part=(key,label)=>parts.has(key)&&anchor(parts.get(key).node,label)
  const battery=part('cells','Battery')
  const position=layout({
    exterior:[part('frontLightbar','Light bar')], tail:[part('rearBar','Light bar')],
    all:[battery,part('rear_rotor','Rear motor')],
    suspension:[part('fl_damper','Damper')], pack:[battery],
    charging:[part('inlet','Charge port')], thermal:[part('octovalve','Octovalve')],
    rear:[part('rear_rotor','Rotor')], front:[part('front_rotor','Rotor')],
    brakes:[part('fl_caliper','Caliper')], sensors:[part('aiComputer','Computer')],
    camera:[part('cabinCam','Cabin camera')], cabin:[part('frontTouch','Touchscreen')],
  },true)
  return (markers,mode,camera,time,installed)=>{
    let view=mode
    if(mode==='all'&&!installed)view=time<18?'exterior':'tail'
    if(mode==='suspension'&&time<23.8)view='pack'
    if(mode==='cut')view=time>=137.7&&time<144?'brakes':'all'
    if(mode==='sensors'&&time%18>=11.7)view='camera'
    position(markers,view,camera,markers.clientWidth,markers.clientHeight)
  }
}
