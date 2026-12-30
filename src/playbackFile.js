// The player and offline manifest must agree on the complete URL. Keep
// original file paths for local export, and unchanged cache keys for voices
// whose mix did not change. Both ./media/... and media/... are valid here.
export function playbackFile(path) {
  const file=path.replace(/^\.\//,'')
  if (!file.startsWith('media/') || !file.endsWith('.mp3') || file.startsWith('media/rav4-')) return path
  if (file.startsWith('media/rs5-')) return path+'?v=pearl2-coupe'
  if (/^media\/(juniper|cybertruck|model3|models|modelx)-/.test(file)) return path + '?v=pearl2-savings'
  if (file.startsWith('media/4runner-')) return path+'?v=iforce-max'
  return path+'?v=pearl2'
}
