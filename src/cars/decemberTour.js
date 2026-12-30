// Each ten-second camera pass covers two five-second narration cues.
// The player scales all three from the media clock at the selected rate.
const turbo=['all','engine','boost','air','gearbox','drive','suspension','brakes','exhaust']
const naturallyAspirated=['all','engine','valves','intake','gearbox','drive','suspension','brakes','exhaust']
const tours={
  chiron:turbo,
  divo:turbo,
  durango:['all','engine','blower','air','gearbox','drive','suspension','brakes','exhaust'],
  ioniq5n:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all'],
  velostern:turbo,
  sto:naturallyAspirated,
  gt63:turbo,
  gt86:naturallyAspirated,
  grgt:['all','engine','boost','drive','gearbox','hybrid','suspension','brakes','all'],
}

export function tourChapters(id){
  if(!Object.hasOwn(tours,id))throw new RangeError('No tour sequence for '+id)
  return [...tours[id]]
}

// The camera span is the width in metres on the short edge of the viewport.
// Frame both axles on the IONIQ, but just the rear axle on the STO.
// Both Bugattis have a separate close-up of the transmission ahead of the W16.
const w16Spans={engine:1.29,boost:1.32,air:1.44,gearbox:.85,drive:3.6,exhaust:2.10}
const spans={
  chiron:{...w16Spans,exhaust:1.38},
  divo:w16Spans,
  durango:{engine:1.18,blower:.93,air:1.02,gearbox:.91,drive:3.85,exhaust:4.35},
  ioniq5n:{battery:2.85,hybrid:4.44,gearbox:4.22,drive:3.92,charging:1.85},
  velostern:{engine:.96,boost:.68,air:.87,gearbox:.88,drive:1.81,exhaust:3.95},
  sto:{engine:1.21,valves:1.03,intake:1.28,gearbox:.85,drive:1.96,exhaust:1.73},
  gt63:{engine:1.12,boost:.64,air:1.03,gearbox:.92,drive:3.78,exhaust:4.33},
  gt86:{engine:1.09,valves:.96,intake:.91,gearbox:.91,drive:2.68,exhaust:3.61},
  grgt:{engine:1.09,boost:.59,drive:3.16,gearbox:.84,hybrid:1.04},
}

export function tourSpans(id){
  return spans[id]
}
