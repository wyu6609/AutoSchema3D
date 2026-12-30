// Axle-centred metres, +X rearwards and +Z towards the driver's side.
// Catalogue dimensions, tyre codes and evidence limits in docs/collection-internals.md.
// Where a manufacturer gives total length but no overhangs the two end
// planes are fit parameters. Neither plane changes wheelbase or track.
function envelope(wheelbase,length,nose,width,height,trackFront,trackRear,tire,tireRear=tire){
  const axis=wheelbase/2000,front=-axis-nose/1000
  return {axis,front,rear:length/1000+front,width:width/1000,height:height/1000,
    trackFront:trackFront/2000,trackRear:trackRear/2000,tire:tire/1000,tireRear:tireRear/1000}
}
export const collectionDimensions={
  chiron:envelope(2711,4544,942,2038,1212,1749,1661,339.5,355.45),
  divo:envelope(2711,4641,1001,2018,1212,1749,1666,339.5,355.45),
  durango:envelope(3042,5104,889,1940,1831,1637,1645,386.75),
  ioniq5n:envelope(3000,4715,870,1940,1585,1667,1672,362.95),
  velostern:envelope(2650,4265,880,1810,1395,1555,1564,323.55),
  sto:envelope(2620,4549,1103,1945,1220,1688,1647,327.5,345.5),
  gt63:envelope(2951,5054,911,1953,1448,1669,1664,360,357.25),
  gt86:envelope(2570,4240,845,1775,1320,1520,1540,312.65),
  grgt:envelope(2725,4820,995,2000,1195,1700,1660,346.75,351.5),
}
