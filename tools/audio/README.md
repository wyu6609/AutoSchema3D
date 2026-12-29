# AutoSchema3D tour audio

The original RAV4 narration files in this project share the [Pearl tour score and effects](https://github.com/wyu6609/pearl-garage/blob/dffe21d/public/audio/CREDITS.txt#L55-L61). The 90-second `pearl.flac` edit was separated from the common audio in the five local language mixes. It includes ambient elements and is not an isolated studio master.

- Leave the five RAV4 mixes and the existing English Model Y mix intact. They already contain music.
- The other 319 narration files were mixed offline. Their unmixed inputs remain in Git at `0635dc3`. The music is 16 dB below the narration by track RMS. The 180-second Model Y versions use two passes with fades.
- Keep one audio stream per language so playback, seeking, mute, offline caching and MP4 recording all use the same clock. Speech, captions and chapter positions stay in sync.

## Rebuilding

Use Python 3.11+, numpy and FFmpeg with libmp3lame. The mixer also recognizes `FFMPEG` or an installed `imageio-ffmpeg` package. Run from the repository root.

```sh
python tools/audio/mix_score.py path/to/dry-inputs path/to/new-output --catalog
python tools/audio/mix_score.py path/to/dry-inputs path/to/another-output k4-hi.mp3
```

The mixer rejects previously tagged tracks and checks sample count, channel count, peaks and correlations against both the original voice and backing audio. Review the new files before replacing published files. The directory narration generator runs these checks after its dry cue timing checks and keeps dry speech in the local synthesis cache.
