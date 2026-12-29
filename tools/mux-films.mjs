import {ids as cars,models} from '../src/cars/models.js'
// node tools/mux-films.mjs <directory of silent H.264 masters and JSON tracks> [vehicle-id]
import {execFileSync} from 'node:child_process'
import {mkdtempSync, readFileSync, renameSync, rmSync, rmdirSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const [directory, vehicle, ...extra] = process.argv.slice(2)
if (!directory || (vehicle && !cars.includes(vehicle)) || extra.length) {
  throw Error('Usage: node tools/mux-films.mjs <dir> [vehicle-id]')
}
const root = resolve(directory)
const media = fileURLToPath(new URL('../public/media/', import.meta.url))
// The historic "zh" filename denotes Cantonese in this app.
const languages = {
  en: ['eng', 'English'], cmn: ['cmn', 'Mandarin'], zh: ['yue', 'Cantonese'],
  hi: ['hin', 'Hindi'], 'bn-BD': ['ben', 'Bengali'],
}

function ms(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0 || seconds >= 86400) throw Error('Invalid time: ' + seconds)
  return Math.round(seconds * 1000)
}

function stamp(time) {
  return new Date(time).toISOString().slice(11, 23).replace('.', ',')
}

function text(value) {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0')) throw Error('Invalid track text')
  return value.trim().replace(/\s*[\r\n]+\s*/g, ' ')
}

function subtitles(captions, duration) {
  if (!Array.isArray(captions) || !captions.length) throw Error('Missing captions')
  let previous = 0
  return captions.map(({start, end, text: line}, i) => {
    const from = ms(start), to = ms(end)
    if (from < previous || to <= from || to > duration) throw Error('Invalid caption ' + (i + 1))
    previous = to
    return [i + 1, stamp(from) + ' --> ' + stamp(to), text(line), ''].join('\n')
  }).join('\n')
}

function metadata(chapters, duration) {
  if (!Array.isArray(chapters) || chapters[0]?.[0] !== 0) throw Error('Missing opening chapter')
  const lines = [';FFMETADATA1']
  chapters.forEach(([time, name], i) => {
    const start = ms(time), end = i + 1 < chapters.length ? ms(chapters[i + 1][0]) : duration
    if (end <= start || end > duration) throw Error('Invalid chapter ' + (i + 1))
    lines.push('[CHAPTER]', 'TIMEBASE=1/1000', 'START=' + start, 'END=' + end,
      'title=' + text(name).replace(/[\\=;#]/g, '\\$&'))
  })
  return lines.join('\n') + '\n'
}

for (const id of vehicle ? [vehicle] : cars) {
  const {duration, name, tracks} = JSON.parse(readFileSync(join(root, id + '.json'), 'utf8'))
  const length = ms(duration)
  if (!length || !tracks || Object.keys(tracks).length !== Object.keys(languages).length) {
    throw Error('Expected a duration and all five narration tracks for ' + id)
  }
  const tmp = mkdtempSync(join(root, '.mux-'))
  const srt = join(tmp, 'subtitles.srt')
  const chapters = join(tmp, 'chapters.txt')
  const output = join(tmp, 'film.mp4')
  try {
    for (const [key, [code, label]] of Object.entries(languages)) {
      const track = tracks[key]
      const audioKey = models[id]?.audio ?? key
      const [audioCode,audioLabel] = languages[audioKey]
      const narration = id + '-' + audioKey + '.mp3'
      if (track?.source !== './media/' + narration) throw Error('Expected track ' + narration)
      writeFileSync(srt, subtitles(track.captions, length))
      writeFileSync(chapters, metadata(track.chapters, length))
      const target = 'AutoSchema3D-' + id + '-' + key + '.mp4'
      // Use separate arguments for Windows paths. Only publish a finished file.
      execFileSync(process.env.FFMPEG || 'ffmpeg', [
        '-nostdin', '-hide_banner', '-loglevel', 'error', '-xerror',
        '-i', join(root, id + '.mp4'), '-i', join(media, narration),
        '-f', 'srt', '-i', srt, '-f', 'ffmetadata', '-i', chapters,
        '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0', '-map_metadata', '3', '-map_chapters', '3',
        '-t', String(duration), '-c:v', 'copy', '-c:a', 'aac', '-ar', '48000', '-b:a', '128k',
        '-c:s', 'mov_text', '-disposition:s:0', '0',
        '-metadata', 'title=AutoSchema3D | ' + text(name),
        '-metadata:s:a:0', 'language=' + audioCode, '-metadata:s:a:0', 'handler_name=' + audioLabel,
        '-metadata:s:s:0', 'language=' + code, '-metadata:s:s:0', 'handler_name=' + label,
        '-disposition:s:0', audioKey===key ? '0' : 'default',
        '-movflags', '+faststart', output,
      ], {stdio: 'inherit', windowsHide: true})
      renameSync(output, join(root, target))
      console.log(target)
    }
  } finally {
    for (const file of [srt, chapters, output]) rmSync(file, {force: true})
    rmdirSync(tmp)
  }
}
