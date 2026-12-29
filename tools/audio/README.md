# AutoSchema3D tour audio

The five RAV4 files retain [the project's original Pearl mix](https://github.com/wyu6609/pearl-garage/blob/dffe21d/public/audio/CREDITS.txt#L55-L61). Every other tour uses the same music edit, including English Model Y. The 90-second `pearl.flac` uses the two isolated Pearl music recordings from the original edit session. The opening 17 seconds overlap the 76-second main cue by three seconds. This keeps the RAV4's dialogue and mechanical sounds out of other cars.

- The other 320 recordings carry the music at 16 dB below the narration by track RMS. A fade at each boundary lets the 180-second Model Y use the same cue twice. Each tour plays one audio stream so playback, seeking, mute, offline playback and recording share a clock.
- 319 dry voice inputs are stored at commit `0635dc3`. Its English Model Y MP3 already had a separate score, so do not feed that MP3 back into a mixer. Use `juniper-en.flac` here. Its first 18 seconds come from the current English introduction, with the original music attenuated using the separate project score and the stereo difference. Faint ambience can remain in the intro. The next nine 18-second clips are the original voice recordings. Their peaks in cross-correlation against the existing tour land at zero offset in all nine chapters. Voice levels have been balanced between chapters. Retain the original voice, pauses and chapter timings.
- `AutoSchema3D-Pearl-2` identifies these mixes. Both earlier and current tagged files are rejected as inputs. The browser requests `?v=pearl2` so returning visitors do not get a previous mix from the cache. The MP4 muxer still reads the plain local paths.

## Rebuilding

Use Python 3.11 or later, NumPy and FFmpeg with libmp3lame. The mixer also recognizes `FFMPEG` or an installed `imageio-ffmpeg` package. From the repository root, choose a fresh output directory.

```sh
mkdir -p ../original
git archive 0635dc3 public/media | tar -x -C ../original
python tools/audio/mix_score.py ../original/public/media ../review --catalog --juniper-voice tools/audio/juniper-en.flac
```

For an individual new dry voice, use `python tools/audio/mix_score.py ../dry ../review car-hi.mp3` with the actual filename. The directory generator checks the timing before mixing and keeps unscored speech in the local synthesis cache. Check the decoded sample counts, channels, peaks, voice and music correlations before replacing the published files. Use the matching MP3s when remuxing the chaptered film downloads.
