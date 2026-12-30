// The player and offline manifest must agree on the complete URL. Keep
// original file paths for local export, and unchanged cache keys for voices
// whose mix did not change. Both ./media/... and media/... are valid here.
export function playbackFile(path) {
  const file=path.replace(/^\.\//,'')
  if (!file.startsWith('media/') || !file.endsWith('.mp3') || file.startsWith('media/rav4-')) return path
  if (file.startsWith('media/rs5-')) return path+'?v=pearl2-coupe'
  if (file.startsWith('media/modelx-')) return path + '?v=pearl2-plaid'
  if (/^media\/(cybertruck|model3)-/.test(file)) return path + '?v=pearl2-120'
  return path + (file==='media/4runner-en.mp3' ? '?v=pearl2-90' : '?v=pearl2')
}
