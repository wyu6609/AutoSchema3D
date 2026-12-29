import { Vector3 } from 'three'
import { cameraCurve } from './timeline.js'
import { focusMount } from './focusMount.js'

// Seconds on the narration track, installed target x/y/z, short-axis field
// and required horizontal clearance in metres. The wider handoffs frame
// both ends of a connection before tracking along it to the next detail.
const framing = cameraCurve([
  // Pistons to crank, along the input shaft and into the planetary gears.
  [10.5, -1.45, .71, 0, 1.9, 2.1],
  [14.5, -1.58, .65, -.08, 1.05, 1.15],
  [18.2, -1.58, .63, -.01, .99, 1.09],
  [19.9, -1.58, .51, .13, .74, .94],
  [22.5, -1.58, .51, .19, .61, .65],
  [25.5, -1.58, .51, .20, .54, .56],
  [28, -1.57, .51, .26, .63, .66],
  [31.6, -1.45, .51, .3, .98, 1.1],
  [34.8, -1.45, .51, .3, 1.04, 1.2],

  // Cross the floor to the battery. Follow the orange leads back to MG2.
  [37.8, -.33, .52, .12, 2.5, 3.45],
  [40.5, .79, .54, 0, 1.85, 1.95],
  [42.2, .79, .54, 0, 1.71, 1.85],
  [44.7, -.31, .55, .1, 2.2, 3.35],
  [46, -.42, .62, .15, 2.2, 3.35],
  [48.8, -1.58, .83, .25, .84, .92],
  [50.2, -1.58, .83, .25, .8, .9],
  [51.5, -1.48, .68, .28, 1, 1.1],
  [53.7, -1.34, .51, .34, .77, .82],
  [55, -1.34, .51, .34, .8, .89],

  // Pedal travel, both axles from overhead, then the rear reduction gears.
  [56.5, -1, .55, .31, 1.25, 1.5],
  [58.2, -.7, .59, .27, .92, .97],
  [59, -.7, .59, .27, .98, 1.1],
  [61.9, .04, .54, 0, 2.7, 3.97],
  [67.8, .04, .51, 0, 2.65, 3.97],
  [70, .4, .46, 0, 2.58, 3.75],
  [72.7, 1.52, .36, -.08, 1.44, 1.55],
  [74.7, 1.52, .36, -.08, 1.24, 1.4],

  // Track between the near-side struts, then up to the steering wheel.
  [77.7, .06, .53, .23, 2.57, 3.92],
  [79.5, .06, .53, .23, 2.5, 3.92],
  [82.5, -1.34, .54, .39, 1.64, 1.84],
  [84.1, -1.34, .54, .44, 1.53, 1.83],
  [86.5, .06, .55, .3, 2.56, 3.92],
  [88.9, 1.38, .52, .17, 1.39, 1.61],
  [91.7, 1.38, .52, .17, 1.31, 1.78],
  [94.8, .14, .71, .25, 2.46, 3.42],
  [97.4, -.82, .74, .22, 1.52, 2.06],
  [101.8, -.95, .68, .18, 1.5, 2.08],
  [105, -1.04, .61, .12, 1.58, 2.22],
  [109.5, -1.11, .53, .04, 1.78, 2.47],

  // Driver input to brake controller to front rotor and back through MG2.
  [114.5, -.86, .62, .16, 1.36, 1.6],
  [119.6, -1, .65, -.06, 1.4, 1.65],
  [121.5, -1.06, .62, .02, 1.65, 1.94],
  [124.3, -1.345, .364, .805, .95, .98],
  [125.7, -1.345, .364, .805, .88, .95],
  [128.4, -1.34, .51, .34, .88, 1.06],
  [131.7, -.35, .55, .12, 2.32, 3.45],
  [135.7, -.23, .54, .12, 2.2, 3.35],
  [140, -.34, .56, .11, 2.1, 3.35],
  [143.5, -.09, .64, 0, 2.8, 4.3],

  // Reprise the brake shot before the final exterior and fuel economy.
  [149, -1.345, .61, .805, 3.4, 5.4],
  [150.1, -1.345, .56, .805, 2.24, 3.28],
  [150.9, -1.345, .37, .805, 1.39, 1.72],
  [151.9, -1.345, .364, .805, .91, .95],
  [152.5, -1.345, .364, .805, .92, .98],
  [155.3, -.34, .52, .13, 2.28, 3.39],
  [158, -.08, .61, 0, 2.84, 4.31],
])
const mount = new Vector3()

// Always start from the shell's freshly fitted camera. Nothing is integrated
// over frames, so seeking, pausing and resuming reproduce the same shot.
export function applyDocumentaryFocus(camera, seconds) {
  const weight = seconds < 149
    ? Math.min((seconds - 10.5) / 4, (143.5 - seconds) / 3.5)
    : Math.min((seconds - 149) / 2.25, (158 - seconds) / 2.7)
  if (weight <= 0) return
  const [x, y, z, span, width] = framing(seconds)
  const field = Math.max(span, width / Math.max(1, camera.aspect))
  focusMount(camera, mount.set(x, y, z), field, weight, 1)
}
