// The export describes each system in isolation. In Full vehicle the
// systems share space. Add these measured clearances in millimetres on
// top of the original travel, once at load time. +X aft, +Y up, +Z left.
const clearance={
  // Step back from the painted face to the intake, crash beam and radiator.
  // The chin lip drops to its own row and the nose camera clears the skin.
  nose:[-730,0,0], noseIntake:[0,-780,0], noseLip:[-500,-1210,0],
  front_beam:[-300,-160,0], noseCam:[-640,0,0], frontLightbar:[-340,210,0],

  // Lift the interior above the castings, below the glazing.
  console:[50,40,0], pedalSet:[-160,40,0], seatRear:[0,330,0],
  frunkBin:[-140,490,0], cargo:[240,120,0], carpet:[50,210,0],
  wiper:[-450,0,0], sunroof:[0,560,0], chargeDoor:[370,40,260],
  hood:[-380,0,0], deck:[0,180,0], rearBar:[0,180,0], screenRear:[0,180,0],

  // Give the floor, roof crossmembers and rear bulkhead separate layers.
  shell_floor:[150,140,0], shell_rear_floor:[-340,240,0],
  shell_rear_closure:[690,-150,0], shell_dash_beam:[40,600,0],
  shell_cowl:[-600,1420,0], shell_roof_front:[-100,40,0],
  shell_roof_mid:[-280,0,0], shell_roof_rear:[0,250,0],
  steering_rack:[100,0,0], front_tower_brace:[-200,0,0],
  front_cradle:[0,-290,0], front_antiroll:[0,-450,0], front_case:[0,240,0],
  rear_cradle:[200,-290,0], rear_antiroll:[0,-50,0], rear_case:[80,-210,0],
  rear_inverter_lid:[0,40,0], rear_stator:[400,0,0],

  // Keep service lines clear of the opened battery and suspension.
  packSeal:[0,-90,0], packCooling:[0,40,0], module4:[0,-40,0],
  ancillaryBay:[-230,0,0], bayCover:[0,460,0], pcs:[0,450,0],
  mainContactors:[120,0,0], packHVC:[40,50,280], currentShunt:[100,0,0],
  frontHV:[0,560,40], compressorHV:[200,540,180],
  reservoir:[80,0,0], heatPump:[40,180,0], radHoses:[280,0,0],
  octovalve:[20,0,0], computerCooling:[-20,0,0],
  packLoop:[0,-370,0], frontLoop:[0,200,0],
  hydraulic_1:[0,100,0], hydraulic_2:[0,0,250], hydraulic_5:[160,0,0],
}

function pair(left,right,x,y,z=0){
  clearance[left]=[x,y,z]
  clearance[right]=[x,y,-z]
}

// Keep corresponding panels in matching rows on both sides.
// The projectors sit just above the bumper corners, below the running light.
pair('headlightL','headlightR',1060,-570,90)
pair('curtainL','curtainR',-460,0,-290)
pair('frontDoorL','frontDoorR',-90,0,260)
pair('rearDoorL','rearDoorR',90,0,260)
pair('mirrorL','mirrorR',-160,0,300)
pair('windowL','windowR',0,100,130)
pair('seatFrontL','seatFrontR',0,570,-40)
pair('windCamL','windCamR',0,0,65)
pair('fenderL','fenderR',-280,40,240)
pair('quarterL','quarterR',280,40,240)
pair('sillL','sillR',0,0,300)
pair('rocker_l','rocker_r',0,-40)
pair('front_rail_l','front_rail_r',-150,860,370)
pair('front_rail_outer_l','front_rail_outer_r',-320,100)
pair('rear_rail_l','rear_rail_r',-470,740,600)
pair('shell_hinge_l','shell_hinge_r',440,0)
pair('shell_front_apron_l','shell_front_apron_r',0,0,530)
pair('shell_front_wheelhouse_l','shell_front_wheelhouse_r',40,830,395)
pair('shell_rear_quarter_l','shell_rear_quarter_r',0,0,420)
pair('shell_rear_wheelhouse_l','shell_rear_wheelhouse_r',0,0,240)
pair('shell_rear_cast_web_l','shell_rear_cast_web_r',0,0,440)

// A common wheel axis below the fenders, with the brakes one tier in.
for(const axle of ['f','r']){
  pair(axle+'l_cover',axle+'r_cover',0,-420,180)
  pair(axle+'l_tire',axle+'r_tire',0,-420,100)
  pair(axle+'l_rim',axle+'r_rim',0,-420,220)
  pair(axle+'l_rotor',axle+'r_rotor',0,-120)
}
pair('fl_knuckle','fr_knuckle',0,400,-200)
pair('fl_upper','fr_upper',-120,0,150)
pair('fl_damper','fr_damper',300,380)
pair('rl_links','rr_links',0,-300,250)
pair('rl_spring','rr_spring',0,330)
pair('rl_damper','rr_damper',80,0,-130)
pair('hydraulic_6','hydraulic_7',0,0,700)

export function overviewOffset(key,offset){
  const adjustment=clearance[key]
  if(!adjustment)return offset
  const [x,y,z]=adjustment
  return offset.clone().set(offset.x+x*.001,offset.y+y*.001,offset.z+z*.001)
}
