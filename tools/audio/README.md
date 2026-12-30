# AutoSchema3D tour audio

The five RAV4 files retain [the project's original Pearl mix](https://github.com/wyu6609/pearl-garage/blob/dffe21d/public/audio/CREDITS.txt#L55-L61). Every other tour uses the same music edit, including English Model Y. The 90-second `pearl.flac` uses the two isolated Pearl music recordings from the original edit session. The opening 17 seconds overlap the 76-second main cue by three seconds. This keeps the RAV4's dialogue and mechanical sounds out of other cars.

- The other recordings carry the music at 16 dB below the narration by track RMS. A fade at each boundary lets the 180-second Model Y use the same cue twice. Each tour plays one audio stream so playback, seeking, mute, offline playback and recording share a clock.
- The original 65-car catalog has 319 dry voice inputs at commit `0635dc3`. Newer cars, including the Model X, Cybertruck, IS 350 and IS 500, were mixed separately. The original English Model Y MP3 already had a separate score, so do not feed that MP3 back into a mixer. Use `juniper-en.flac` here. Its first 18 seconds come from the current English introduction, with the original music attenuated using the separate project score and the stereo difference. Faint ambience can remain in the intro. The next nine 18-second clips are the original voice recordings. Their peaks in cross-correlation against the existing tour land at zero offset in all nine chapters. Voice levels have been balanced between chapters. Retain the original voice, pauses and chapter timings.
- `AutoSchema3D-Pearl-2` identifies these mixes. The score mixer rejects earlier and current tagged files as inputs. The player and offline build use `src/playbackFile.js` to version requests. The default is `?v=pearl2`. Only English 4Runner uses `?v=pearl2-90`. The archived voice ends at 89.4 seconds. The mixer pads its last 600 ms with silence before adding music so the score reaches the end of the 90-second movie. The MP4 muxer still reads the plain local paths.
- Model 3 and Cybertruck use `?v=pearl2-120` in all five languages. Model X uses `?v=pearl2-plaid` for the new door narration at 0-10 and 80-90 seconds. All three tours retain their original cue times. The final 30 seconds use the matching Model Y recording starting at 144 seconds. The fade ends at 173.70 seconds, just before the closing sentence about the Model Y. The score check compares that segment with seconds 54 to 84 of the Pearl edit.

## Verifying the score

Run `node --test tests/vehicles.test.js` for catalog coverage, duration, distinct language tracks and version tags. Then run `python -B tools/audio/check_score.py` to decode every published MP3 and compare it with the existing score. This uses the same dependencies as the mixer. It checks each 30-second window of the newer mixes, including both cycles for the Model Y. It samples the common section of the five original RAV4 mixes at their own time offset. This catches exports with the correct mix tag but missing or misaligned background music.

## Rebuilding

Use Python 3.11 or later, NumPy and FFmpeg with libmp3lame. The mixer also recognizes `FFMPEG` or an installed `imageio-ffmpeg` package. From the repository root, choose a fresh output directory.

```sh
mkdir -p ../original
git archive 0635dc3 public/media | tar -x -C ../original
python tools/audio/mix_score.py ../original/public/media ../review --catalog --juniper-voice tools/audio/juniper-en.flac
```

For an individual new dry voice, use `python tools/audio/mix_score.py ../dry ../review car-hi.mp3` with the actual filename. The directory generator checks the timing before mixing and keeps unscored speech in the local synthesis cache. Check the decoded sample counts, channels, peaks, voice and music correlations before replacing the published files. Use the matching MP3s when remuxing the chaptered film downloads.

### Rebuilding the 120-second Tesla tours

Use the original 90-second mixes and 180-second Model Y recordings. For Model X, regenerate the 90-second inputs from the current `src/cars/modelx-tour.json` in a scratch checkout with `python tools/directory_narration.py --cache ../speech-cache modelx`. Replace the archived Model X inputs below with these mixes before extending. The extension script matches speech levels, fades both ends of the excerpt and checks the finished audio against both inputs. It rejects an already extended tour.

```sh
mkdir -p ../tesla-input
git archive 4a335eb480cd2a4b125e1b5471109a43ea037ff5 'public/media/model3-*.mp3' 'public/media/modelx-*.mp3' 'public/media/cybertruck-*.mp3' 'public/media/juniper-*.mp3' | tar -x -C ../tesla-input
python -B tools/audio/extend_tesla.py ../tesla-input/public/media ../tesla-review
```
