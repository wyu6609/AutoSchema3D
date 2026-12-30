# AutoSchema3D tour audio

All vehicles and languages play at 1.21× in the browser with pitch preservation. On scored tracks this also shortens the backing music. The player uses the original media clock for captions, scene changes, shared links and chapter seeks. The player and catalog display viewing time using the shared rate in `src/tourTiming.js`. Source recordings and pre-rendered downloads retain their original durations.

The five RAV4 files retain [the project's original Pearl mix](https://github.com/wyu6609/pearl-garage/blob/dffe21d/public/audio/CREDITS.txt#L55-L61). Most other tours use the same music edit, including English Model Y. The 90-second `pearl.flac` uses the two isolated Pearl music recordings from the original edit session. The opening 17 seconds overlap the 76-second main cue by three seconds. This keeps the RAV4's dialogue and mechanical sounds out of other cars.

- The voice-only tours listed in `mix_score.py` use the tag `AutoSchema3D-Voice-1`. Their 18 mechanical cues normally follow five-second intervals. The Model S continues at 90 seconds with five camera and supervision cues, then two cost and ownership cues at 120 and 127.5 seconds. Its complete tour lasts 135 seconds.
- Regenerate voice-only tracks with `python tools/directory_narration.py --cache ../speech-cache 4runner sienna`, replacing those IDs as needed. The historical archive contains a V6 4Runner, so the score mixer skips that recording. The 2025 hybrid has its own five voice tracks.
- The scored recordings carry the music at 16 dB below the narration by track RMS. A fade at each boundary lets the 180-second Model Y use the same cue twice. Each tour plays one audio stream so playback, seeking, mute, offline playback and recording share a clock.
- The original 65-car catalog has 319 dry voice inputs at commit `0635dc3`. Newer cars, including the Model X, Cybertruck, IS 350 and IS 500, were mixed separately. The original English Model Y MP3 already had a separate score, so do not feed that MP3 back into a mixer. Use `juniper-en.flac` here. Its first 18 seconds come from the current English introduction, with the original music attenuated using the separate project score and the stereo difference. Faint ambience can remain in the intro. The next nine 18-second clips are the original voice recordings. Their peaks in cross-correlation against the existing tour land at zero offset in all nine chapters. Voice levels have been balanced between chapters. Retain the original voice, pauses and chapter timings.
- `AutoSchema3D-Pearl-2` identifies these mixes. The score mixer rejects earlier and current tagged files as inputs. The player and offline build use `src/playbackFile.js` to version requests. The default is `?v=pearl2`. The MP4 muxer still reads the plain local paths.
- Earlier Tesla tracks use `?v=pearl2-savings`. Their shorter films use the corresponding Model Y camera narration at 144-174 seconds. The score check compares that segment with seconds 54 to 84 of the Pearl edit.
- The 15-second Tesla closing chapter has two voice-only cues. The first compares annual energy costs using the displayed example for that model. The second covers oil changes, regenerative braking and tailpipe emissions. Update the dollar amounts in every language of `src/animation/teslaOutro.json` if the comparison assumptions change. Regenerate the audio and bump the Tesla cache key when changing the script.

## Interactive vehicle sounds

The original narration and score stay in the media element. Its playhead also drives the live Web Audio mix. **Display settings > Vehicle sounds** adjusts these effects independently. Zero restores the original track alone. The speaker button mutes both. A user gesture can be required before the browser enables sound. Browser recordings include the effects when the browser supports Web Audio capture. Previously rendered film downloads keep their original mix.

- `src/audio/activity.js` derives motor speed, engine state and component emphasis from the actual lesson or inspection mode. The same engine state controls combustion sound, piston movement and exhaust condensation. For a quick check on the RAV4, seek to 13, 52, 64 and 137 seconds to hear the engine, electric drive, combined power and regeneration.
- In a full hybrid or plug-in hybrid overview, the 24-second demonstration starts with 8 quiet seconds in READY. A 6-second charging interval follows, then the engine shuts off. X-ray and the parked exterior share a clock. The inverter and cooling pump remain faintly audible in X-ray. These intervals illustrate the operating modes and do not predict a specific car’s charging schedule. The 48 V mild hybrid shows a shorter four-second start/stop interval with auxiliaries only. Individual component views and tours keep their authored states.
- `src/audio/effects` contains original generated and edited effects shared by powertrain family. They approximate engine and accessory sounds without using OEM recordings. The catalog supplies displacement, layout, charging system and induction. For comparisons, try an RS 5 twin-turbo V6, a naturally aspirated IS 350, an inline-six Supra and a flat-six GT3 RS. The Everest keeps its separate diesel valvetrain. The idle speeds are illustrative. The loops use a four-stroke firing rate of RPM × cylinders / 120 Hz. A separate tappet accent follows the slowed crank visible on screen. A 100 ms cyclic extension on each end of a loop keeps the playback seam clear of encoder edges.
- `src/audio/mix.js` controls the relative levels, playback rates, orbit panning and language trims. `src/audio/vehicleSound.js` manages clip loading, pause and seek behavior, assembly sounds and the recording feed. Keep these effects out of the archived voice and music masters.
- Manual controls release a latch at the start of opening and engage it at the end of closing. Powered struts follow their own hinge clocks. Narrated tours use the same pose functions as the renderer with attenuated cues. The player drops pending events when seeking.
- Run `node --test tests/activity.test.js tests/vehicle-sound.test.js tests/tesla-sound.test.js tests/idle.test.js tests/rav4-film.test.js tests/door-sound.test.js tests/tour-doors.test.js`. Check both assembly directions, a mid-travel reversal, a muted vehicle switch and an electric-only shot with the sound turned up.

Sound references include the [Audi RS 5 twin-turbo layout](https://www.audi-technology-portal.de/en/drivetrain/engine-efficiency-technologies/audi-rs-5-sportback-2.9-tfsi-v6-twin-turbo), [RS 5 exhaust character](https://www.caranddriver.com/reviews/a24169658/2018-audi-rs5-coupe-new-v-6-performance/), [RS 3 firing order](https://www.audi.com/en/high-performance-redefined-audi-rs-3-sportback-and-rs-3-sedan-2021-14310/the-engine-legendary-five-cylinder-14313), [Lexus LS hybrid](https://pressroom.lexus.com/whats-new-2019-lexus-ls/), [BMW 48 V assist](https://newsroom.bmwgroup.com/americas/the-2024-bmw-x5-and-x6), [Siemens on engine orders](https://community.sw.siemens.com/articles/en_US/Knowledge/what-s-an-order), [SAE on V8 exhaust timing](https://saemobilus.sae.org/articles/blowdown-interference-a-v8-twin-turbocharged-engine-2011-01-0337), [Toyota hybrid operation](https://assets.sipb.toyota.com/publications/en/om-s/OMF6048U/pdf/OMF6048U.pdf#page=28), [Honda two-motor operation](https://hondanews.com/en-US/releases/release-168a00342ac55d54baad38f03e0055f5-2020-honda-cr-v-hybrid-press-kit) and [Tesla normal operating sounds](https://www.tesla.com/ownersmanual/model3/en_mx/GUID-AA58ED67-9C93-4EE6-8B19-9FDABE018787.html).

### Tesla X-ray drive units

The [Model X manual](https://www.tesla.com/ownersmanual/modelx/en_us/GUID-AA58ED67-9C93-4EE6-8B19-9FDABE018787.html) separates acceleration whine, the parked coolant pump and the external pedestrian speaker. In X-ray the illustrated rotors turn slowly, with a faint simulated upper tone above the soft rotor hum. The parked exterior stays silent. The demonstration frequencies and levels are sound design choices.

- The Model S, Model X, Model 3, Model Y and Cybertruck share one rotor loop and one winding loop. Each model uses its own shaft speed and places the sound at the inspected axle.
- The Plaid acceleration reference has two rising tones and one fainter falling tone around 4.99 kHz. The X-ray simulation narrows the spacing to suit the slow shaft speed, keeping the dominant tone near 5.11 kHz. These loops are synthesized from measurements. They contain no recorded cabin audio.
- Run `python3 tools/audio/tesla_drive.py` with NumPy and FFmpeg to rebuild the three seamless loops. Keep the winding layers at least 27 dB below the rotor. Gear contact is audible only in the reduction gear view. Battery and cooling inspections retain a separate pump sound.
- `src/animation/teslaDrive.js` keeps speed variation within 0.3% of the nominal rate. The integral of that speed drives the slowed rotors. Tours and other EVs retain their existing audio.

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
