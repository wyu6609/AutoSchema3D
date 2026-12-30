const keys = {
  pickerSound: 'autoschema3d-picker-sound-v1',
  muted: 'autoschema3d-muted-v1',
  effects: 'autoschema3d-effects-v1',
  paint: 'autoschema3d-paint-v1',
  language: 'autoschema3d-language-v1',
  graphics: 'autoschema3d-graphics-v1',
  featuredVehicle: 'autoschema3d-featured-vehicle-v1',
}

export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(keys[key])) ?? fallback
  } catch {
    return fallback
  }
}

export function persist(key, value) {
  try {
    localStorage.setItem(keys[key], JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
