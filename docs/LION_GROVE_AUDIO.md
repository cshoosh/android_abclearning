# Lion Grove sound audit

From the ABC Friends home screen, tap **Friends Playground → Lion Grove**. The other three cards open Whale Reef, Yak Mountain and Alligator Pond. Move the paw control, tap the ground, or use the arrow keys. With the app's Effects setting enabled, Android starts the jungle mix on entry. The web and iOS versions start it on the first interaction. The speaker button mutes and restores the jungle.

[Recorded walk across grass, sand and bridge](../output/lion-grove/gameplay.mp4) · [Isolated effects audition](../output/lion-grove/sound-audition.mp3) · [Standalone offline game](../assets/lion-grove/game.html)

Whale Reef uses underwater ambience and a swimming stroke. Yak Mountain pairs wind in the meadow with hoofbeats. Alligator Pond uses frogs, insects and water movement. These habitats have separate ComfyUI-generated ambience loops and play their movement cues as the character travels.

## Native Android version

Android opens the same habitat and animated mascot in a dedicated Godot 4.5.1 activity. The game owns its OpenGL ES surface, animation, input, offline audio and frame loop. The Android controls retain the selected app language and the parent Effects setting. The browser and iOS use the Three.js version. [Android emulator gameplay with recorded sound](../output/lion-grove/android-native.mp4)

On Android, the Play App Bundle puts the Godot engine and the game pack in the on-demand module `liongrove`. Selecting the first habitat installs the shared pack through Google Play, then launches the game. After installation, subsequent launches use the cached module. If delivery fails, the screen offers Retry and Back. If Play returns `APP_NOT_OWNED (-15)`, it instead explains that a grown-up needs to install the Google Play version and offers Back; retrying the connection cannot resolve Play ownership.

For the earlier lion-only build on the API 36 arm64 emulator, bundletool estimated a compressed download of 47.4 MiB for the debug base and 78.5 MiB for the base plus the game. Deferring the feature saved 31.1 MiB on the initial transfer for that configuration. Release sizes vary by build and device. The base contains neither the native Godot library nor the game pack.

The jungle contains 12 kinds of audio, with three takes each for grass, sand and wood. The game positions the river and waterfall relative to the camera and triggers footsteps from distance travelled. Native buttons control the sound and camera. The GPU buffer scales independently of the Android controls.

The checked-in Android pack is ready for a development or release build. To regenerate it after changing artwork, sound, or Godot source, install the authoring dependencies and use Godot 4.5.1 and ffmpeg. The pack build checks the exported game’s audio, camera, trail boundaries and movement headlessly. The Expo config plugin adds the Gradle dynamic feature and enables SplitCompat on prebuild. The local Expo module requests the download. For a sideloaded emulator test, build `:app:bundleDebug`, generate the APK set with bundletool's `--local-testing` option and install it with `install-apks --modules=base`. Choosing a friend from Friends Playground then exercises the first-use install with locally staged Play splits. A plain `assembleDebug` base APK does not include the game pack or the local-testing metadata and can return `APP_NOT_OWNED (-15)` when requesting it from Play. Use the local-testing APK set for emulator delivery checks; this does not require publishing a build or clearing app data.

```sh
npm ci --prefix tools/lion-grove
python3 tools/lion-grove/native/build.py /path/to/Godot
```

## Coverage of the playable grove

The audition presents the effects at comparable levels so individual textures can be checked. The gameplay recording contains the spatial mix as played. Times below refer to the isolated audition.

| Start | Scene or action | Sound and placement |
| --- | --- | --- |
| 0.0 s | Tree canopy | Continuous distant birds establish the grove. The loop crosses its seam under a fade. |
| 3.0 s | Air through foliage | A quiet, continuous breeze fills gaps between bird calls. |
| 6.0 s | River banks and bridge | The brook follows the nearest point on the winding channel. Moving away reduces its level. Turning the camera changes its stereo position. |
| 9.1 s | Waterfall | A separate wash originates at the falls. The brook and falls can both be heard near the head of the stream. |
| 12.1 s | Walking through grass | Three short, soft contacts follow distance travelled. The left and right contact points are offset from the cub's centre to sample the surface underfoot. |
| 14.1 s | Sandy trail and exposed banks | Three granular scuffs use the same sand weight as the visible terrain. Mixed surfaces can change between consecutive steps. |
| 16.1 s | Log bridge | Three hollow wood taps take priority while paws are on the deck. Step variants avoid immediate repetition and vary slightly in pitch. |
| 18.1 s | Wood under load | A timber rub and a pitched squeak make two creak variations. Entry and occasional later contacts can trigger them, with at least 2.6 seconds between creaks. |
| 20.6 s | Passing through low plants | A close leafy brush plays on entering foliage while moving. Staying inside a plant produces no repeated swish. |
| 22.6 s | Individual canopy birds | Short chirping and squeaky calls come from nearby perches. After the first call, gaps vary from 7 to 15 seconds. |
| 25.4 s | Passing near a butterfly | A very quiet flutter plays on approach. A proximity check and three-second cooldown keep it local. |
| 27.1 s | Cub resting | A soft sniff and breath play during extended idle time. Walking postpones the next sniff. |

The cub crosses water on the wooden bridge. The river bank blocks entry elsewhere, so the water layer continues there and the cub makes no wading or splash effect. Blocked movement advances no footstep distance. Area music pauses while the grove is open.

## Verification

- Captured a real 10.36-second walk along the trail, across the bridge and onto the far bank. The audio mixer started 10 grass contacts, 14 sand contacts, 10 wood contacts, two bridge creaks, one brush, one perched bird call and one wing flutter. All four ambience loops started once.
- After stopping, an extended idle check detected the cub's sniff and zero additional paw contacts. Muting, unmuting, suspending and resuming the host preserved a single instance of each ambience loop.
- The standalone file loaded with network access disabled and made zero HTTP requests. With Effects off, movement remained available, the sound button was hidden and no sound source started. The Urdu version also rendered right-to-left.
- Android emulator touch input opened the audio context, decoded the packed audio and played all three grass and sand variations during the test walk. The web app opened the game from Mini Games, accepted keyboard and paw control input, and returned via Back.
- The saved gameplay clip contains 1280 × 760 H.264 video and stereo AAC. Its measured integrated loudness was −14.6 LUFS and its true peak was −1.5 dBTP. These measurements apply to the recorded route. The level varies with position and overlapping events.
- An independent AudioSet classifier recognized birds and chirping, trickling water, waterfall and breathing in the final encoded bank. Identification of the very short grass and wing effects was ambiguous. Their links and timestamps above allow direct listening. Speaker timbre, headphone balance and frame rate on physical Android and iOS devices still require on-device review. The earlier WebView prototype measured 12 FPS in one 2.5-second animation-frame sample. A same-emulator walking comparison using Android SurfaceFlinger presentation timestamps measured 10.35 FPS for the WebView and 30.96 and 32.08 FPS in two native runs, over approximately six seconds per run. Both ran in portrait on SwiftShader with adaptive render resolution.
- Lint, typechecking, all 170 tests and the Expo web production export passed. Terrain regression tests cover bridge priority, sand versus grass, bends in the river, distance attenuation and camera-relative panning.

## Regenerating the sounds

The playable build already contains the assets. The source manifest stores the prompt, seed and duration for each ComfyUI recording, including the second layer used for the bridge squeak. Generation used the Stable Audio 3 Small SFX checkpoint, the T5Gemma text encoder, FP32 and the eight-step LCM sampler.

With ComfyUI running and both weights installed, run the commands below from the repository root. After all submitted jobs finish, set COMFY_OUTPUT to that server's output directory. Packing requires Python with NumPy, SciPy and SoundFile, plus ffmpeg.

```sh
python3 tools/lion-grove/audio/generate.py --server http://127.0.0.1:8188
python3 tools/lion-grove/audio/pack.py "$COMFY_OUTPUT/grove-fx" tools/lion-grove/src/audio
npm ci --prefix tools/lion-grove
npm run build --prefix tools/lion-grove
```

The packer blends loop boundaries, extracts individual contacts, inserts guard gaps and writes a 32 kHz stereo MP3 bank with sample offsets. The build embeds the bank, lion, scenery and localized controls into one HTML file.
