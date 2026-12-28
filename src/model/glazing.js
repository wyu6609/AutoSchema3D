import { DoubleSide, MeshStandardMaterial } from 'three'

// Clear glazing across the windshield, doors, rear quarters and liftgate.
export function smokedPane(_tint, name = 'side-glass') {
  const pane = new MeshStandardMaterial({
    name, color: 0xf9fcff, side: DoubleSide, roughness: .085, metalness: .16,
    opacity: .14, transparent: true, depthWrite: false
  })
  pane.forceSinglePass = true
  pane.userData.exteriorTint = .14
  pane.userData.studio = { value: 1 }
  return pane
}
