# AutoSchema3D tour audio

The five RAV4 files retain [the project's original Pearl mix](https://github.com/wyu6609/pearl-garage/blob/dffe21d/public/audio/CREDITS.txt#L55-L61). Most other tours use the same music edit, including English Model Y. The 90-second `pearl.flac` uses the two isolated Pearl music recordings from the original edit session. The opening 17 seconds overlap the 76-second main cue by three seconds. This keeps the RAV4's dialogue and mechanical sounds out of other cars.

- The voice-only tours listed in `mix_score.py` use the tag `AutoSchema3D-Voice-1`. Their 18 mechanical cues normally follow five-second intervals. The Model S continues at 90 seconds with five camera and supervision cues, then two cost and ownership cues at 120 and 127.5 seconds. Its complete tour lasts 135 seconds.
- Regenerate voice-only tracks with `python tools/directory_narration.py --cache ../speech-cache 4runner sienna`, replacing those IDs as needed. The historical archive contains a V6 4Runner, so the score mixer skips that recording. The 2025 hybrid has its own five voice tracks.
- The scored recordings carry the music at 16 dB below the narration by track RMS. A fade at each boundary lets the 180-second Model Y use the same cue twice. Each tour plays one audio stream so playback, seeking, mute, offline playback and recording share a clock.
- The original 65-car catalog has 319 dry voice inputs at commit `0635dc3`. Newer cars, including the Model X, Cybertruck, IS 350 and IS 500, were mixed separately. The original English Model Y MP3 already had a separate score, so do not feed that MP3 back into a mixer. Use `juniper-en.flac` here. Its first 18 seconds come from the current English introduction, with the original music attenuated using the separate project score and the stereo difference. Faint ambience can remain in the intro. The next nine 18-second clips are the original voice recordings. Their peaks in cross-correlation against the existing tour land at zero offset in all nine chapters. Voice levels have been balanced between chapters. Retain the original voice, pauses and chapter timings.
- `AutoSchema3D-Pearl-2` identifies these mixes. The score mixer rejects earlier and current tagged files as inputs. The player and offline build use `src/playbackFile.js` to version requests. The default is `?v=pearl2`. The MP4 muxer still reads the plain local paths.
- Earlier Tesla tracks use `?v=pearl2-savings`. Their shorter films use the corresponding Model Y camera narration at 144-174 seconds. The score check compares that segment with seconds 54 to 84 of the Pearl edit.
- The 15-second Tesla closing chapter has two voice-only cues. The first compares annual energy costs using the displayed example for that model. The second covers oil changes, regenerative braking and tailpipe emissions. Update the dollar amounts in every language of `src/animation/teslaOutro.json` if the comparison assumptions change. Regenerate the audio and bump the Tesla cache key when changing the script.

## Continuous English narration

The tracks listed under `breaks` in `src/animation/narration.json` use `?v=read-1`. Each ten-second chapter keeps the narrator's original pause between captions. The nine numbers give those pauses in seconds from the start of the film. All other tracks retain their existing caption times and cache keys.

For the new Tesla tracks, install Python 3.11+, NumPy, edge-tts 7.4.3 and FFmpeg with libmp3lame. Run from the project root, using a fresh review directory.

```sh
python -m pip install numpy edge-tts==7.4.3
python -B tools/audio/tesla_narration.py model3 ../review --cache ../speech-cache
```

Use the vehicle ID from the timing file. Only the English script goes to the speech service. The generator reads three chapters together, then records the camera and closing passages with the same voice. It checks the sentence text, finds actual pauses, fits complete phrases and verifies the decoded MP3. The Model S remains voice-only. Other Tesla reads use the existing Pearl edit through 120 seconds.

Review the resulting MP3 alongside the matching JSON timestamps. Copy the MP3 to `public/media` and update the matching `breaks` entry together. An uncached speech service run can have different timing. Bump the cache version in `src/playbackFile.js` after changing a released read. The older extension and outro steps below apply only to the original recordings.

## Verifying the score

Run `node --test tests/vehicles.test.js` for catalog coverage, duration, distinct language tracks and version tags. Then run `python -B tools/audio/check_score.py` to decode every published MP3. For voice-only tours, the check requires speech in every cue and a pause at each cut. It compares each scored tour with the existing score. This uses the same dependencies as the mixer. It checks each 30-second window of the newer mixes, including both cycles for the Model Y. It samples the common section of the five original RAV4 mixes at their own time offset. This catches exports with the correct mix tag but missing or misaligned background music.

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

### Appending the Tesla closing chapter

Use the 120-second Model 3, Model X and Cybertruck masters and 180-second Model Y masters from before the closing chapter. The app uses a single audio stream, including when scrubbing or changing languages. Run with Python 3.11+, NumPy, FFmpeg with libmp3lame, and edge-tts 7.4.3. Only the two new lines of narration are sent to the speech service for each model and language. Identical cues reuse the same cached speech.

```sh
mkdir -p ../tesla-base
git archive de8b1f8 'public/media/model3-*.mp3' 'public/media/modelx-*.mp3' 'public/media/cybertruck-*.mp3' 'public/media/juniper-*.mp3' | tar -x -C ../tesla-base
python -B tools/audio/tesla_outro.py ../tesla-base/public/media ../tesla-final --cache ../tesla-speech
```

The generator copies the original compressed frames into a length-matched track, then remuxes the seek table and gapless playback metadata. Before accepting each file it checks the original decoded samples, compares both new 7.5-second cues with their speech sources, and verifies the duration and peak level. Inspect the generated mixes before copying them into `public/media`. The final files run for 135 seconds, or 195 seconds for Model Y.
