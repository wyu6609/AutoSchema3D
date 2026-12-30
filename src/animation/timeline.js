// Keep narration and translated cue indices independent of camera keyframes.
export const duration = 169
export const chapters = [
  [0, 'Inside the RAV4'], [18, 'Power split'], [38, 'Electric drive'],
  [57, 'All-wheel drive'], [77, 'Suspension'], [95, 'Steering'],
  [112, 'Friction braking'], [130, 'Regenerative braking'], [149, 'City driving'],
]

function shot(start, view, title, why) {
  return { start, view, title, why }
}
export const shots = [
  shot(0, 'car', 'Inside the RAV4 Hybrid', 'The doors open and the body turns transparent to reveal the engine, electric motors and battery.'),
  shot(11.3, 'engine', '2.5 L engine', 'Connecting rods turn the pistons’ up-and-down motion into rotation at the crankshaft.'),
  shot(18, 'shaft', 'Transmission input shaft', 'The splined shaft carries torque from the crankshaft to the planetary carrier.'),
  shot(20.8, 'split', 'Power split device', 'The crankshaft turns the carrier. Four planet gears orbit the central sun gear.'),
  shot(24.5, 'split', 'Sun gear', 'The sun gear connects to MG1, the smaller of the two front motor-generators.'),
  shot(29.5, 'transaxle', 'Electronic CVT', 'Changing MG1 speed lets the engine change speed while the car holds a steady pace.'),
  shot(38, 'battery', 'Traction battery', 'The 70 lithium-ion cells under the rear seat store energy for the next launch.'),
  shot(44, 'ev', 'High-voltage cables', 'The orange cables carry direct current from the pack to the front inverter.'),
  shot(47.1, 'inverter', 'Inverter', 'Power electronics convert the battery’s direct current into alternating current for the motor.'),
  shot(51.5, 'motor', 'Traction motor · MG2', 'A rotating magnetic field turns the rotor and can launch the RAV4 without starting the engine.'),
  shot(57, 'pedal', 'Accelerator pedal', 'A sensor reads pedal travel so the hybrid controller knows how much torque to request.'),
  shot(59.75, 'awd', 'Hybrid drive', 'The engine and front motor can supply torque together when you ask for more power.'),
  shot(64, 'awd', 'Electronic AWD', 'An electrical connection replaces the long driveshaft between the front and rear axles.'),
  shot(70, 'rearDrive', 'Rear electric drive', 'A separate motor turns the rear wheels through reduction gears when extra traction helps.'),
  shot(77, 'chassis', 'Chassis', 'The suspension lets each wheel move over bumps while keeping the body steadier.'),
  shot(81.5, 'front', 'Front suspension', 'A coil spring surrounds each MacPherson strut. The damper controls the rebound.'),
  shot(86.5, 'rear', 'Rear suspension', 'Separate springs and dampers leave room for the rear motor between the suspension links.'),
  shot(95, 'steering', 'Steering column', 'Turning the steering wheel sends rotation down the shaft toward the steering rack.'),
  shot(100, 'steering', 'Universal joints', 'The joints transmit rotation through bends in the column to the pinion gear.'),
  shot(108, 'steering', 'Rack and pinion', 'The pinion moves the rack sideways. Tie rods turn the front hubs together.'),
  shot(112, 'hydraulic', 'Brake pedal', 'A travel sensor tells the brake controller how much you want to slow down.'),
  shot(118, 'hydraulic', 'Brake control', 'The controller blends motor resistance with hydraulic braking to meet the request.'),
  shot(123, 'disc', 'Disc brake', 'Hydraulic pressure squeezes the pads against the spinning disc, turning motion into heat.'),
  shot(127, 'generator', 'Motor as generator', 'The wheels can drive MG2 instead, converting some of their motion into electricity.'),
  shot(130, 'regen', 'Regenerative braking', 'Green pulses trace energy from MG2 through the inverter and back into the battery.'),
  shot(143.5, 'car', 'Pulling away', 'Stored energy powers the motor as the car starts moving again.'),
  shot(149, 'disc', 'Friction and heat', 'A conventional disc brake sheds energy as heat each time the pads grip the rotor.'),
  shot(154, 'regen', 'Recovering energy', 'Frequent city stops give the hybrid more chances to recharge before the next start.'),
  shot(159.5, 'car', 'City fuel economy', '2022 EPA city estimates · 41 mpg for the Hybrid SE and 27 mpg for the gas AWD XLE.'),
]

// Shape-preserving cubic interpolation on nonuniform audio timestamps.
// A shared tangent at each knot keeps velocity continuous, even on a seek.
// At a hold or a reversal the tangent must be zero to avoid overshooting.
export function cameraCurve(keys) {
  const last = keys.length - 1
  const slopes = keys.map((row, i) => row.map((value, col) => {
    if (!i || i === last || !col) return 0
    const left = keys[i - 1], right = keys[i + 1]
    const a = (value - left[col]) / (row[0] - left[0])
    const b = (right[col] - value) / (right[0] - row[0])
    return a * b > 0 ? 2 * a * b / (a + b) : 0
  }))
  return seconds => {
    const i = Math.max(0, Math.min(last - 1, keys.findLastIndex(row => row[0] <= seconds)))
    const a = keys[i], b = keys[i + 1], dt = b[0] - a[0]
    const t = Math.min(1, Math.max(0, (seconds - a[0]) / dt)), u = 1 - t
    const result = []
    for (let col = 1; col < a.length; col++) {
      result.push(a[col] + (b[col] - a[col]) * t * t * (3 - 2 * t) +
        dt * u * t * (u * slopes[i][col] - t * slopes[i + 1][col]))
    }
    return result
  }
}

// Seconds, yaw from the nose towards the driver's side, elevation (degrees).
// Turn through the chapter boundaries. Approach the planetary gears nearly
// end-on, then rise over the tunnel to follow the cables between axles.
const angles = cameraCurve([
  [0, 32, 12], [5, 54, 17], [8.3, 68, 25], [10, 58, 26],
  [14.5, 20, 16], [17, 12, 12], [20.8, 42, 14], [24.5, 77, 8],
  [27.5, 95, 9], [31.5, 114, 20], [35.5, 107, 26],
  [38, 87, 36], [41, 63, 50], [43, 58, 51], [46, 66, 46],
  [49, 68, 37], [52, 57, 22], [54, 61, 16], [56, 79, 13], [58.8, 109, 20],
  [60, 112, 26], [64, 94, 51], [67, 86, 63], [70, 62, 45],
  [73.5, 49, 23], [77, 81, 19], [80, 81, 23], [83.5, 57, 15],
  [85, 68, 14], [87.5, 102, 19], [91, 131, 15], [94, 118, 22],
  [97, 104, 17], [100, 95, 14], [104, 110, 19], [109, 148, 23],
  [112, 134, 19], [115, 124, 23], [118, 139, 31], [120.5, 152.5, 28.5],
  [123, 125, 17], [125.5, 93, 10], [128.5, 61, 21],
  [131, 77, 37], [135, 89, 46], [139, 79, 38], [144, 56, 23],
  [147.5, 51, 15], [149.9, 65, 8], [151.5, 78, 11], [154, 81, 26], [157, 74, 37],
  [160, 61, 29], [165, 41, 15], [169, 32, 12],
])

export function shotAt(seconds) {
  const index = shots.findLastIndex(s => s.start <= seconds)
  const cue = shots[Math.max(0, index)]
  const [yaw, pitch] = angles(seconds)
  return {
    cue, index, chapter: chapters.findLastIndex(([start]) => seconds >= start),
    yaw, pitch,
  }
}

export function parseCaptions(srt) {
  function timestamp(time) {
    const [h, m, s] = time.replace(',', '.').split(':').map(Number)
    return h * 3600 + m * 60 + s
  }
  return srt.trim().replace(/\r/g, '').split(/\n\s*\n/).map(block => {
    const [, timing, ...lines] = block.split('\n')
    const [start, end] = timing.split(' --> ').map(timestamp)
    return { start, end, text: lines.join(' ') }
  })
}
