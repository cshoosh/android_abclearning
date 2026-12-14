"""Build the offline Android PCK. Pass the Godot 4.5.1 executable as argument."""
from pathlib import Path
import json
import shutil
import subprocess
import sys
import tempfile

source = Path(__file__).resolve().parent
authoring = source.parent
dest = authoring.parents[1] / 'modules/lion-grove/feature/src/main/assets/lion-grove.pck'
dest.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(prefix='lion-grove-') as temp:
    stage = Path(temp)
    for f in source.iterdir():
        if f.suffix in {'.gd', '.gdshader', '.tscn', '.godot', '.cfg'}:
            shutil.copy(f, stage)
    subprocess.run(['node', authoring / 'export-landscape.mjs', stage], check=True)
    for f in (authoring / 'src/art').iterdir():
        shutil.copy(f, stage)
    for friend, scene in [('whale','ocean'), ('yak','mountains'), ('alligator','pond')]:
        art = authoring.parents[1] / 'assets/scenes' / ('count-feed-' + scene + '.jpg')
        shutil.copy(art, stage / (friend + '-view.jpg'))
    audio = stage / 'audio'
    audio.mkdir()
    bank = authoring / 'src/audio'
    for sprite, cue_sheet in [('jungle', 'cues'), ('habitats', 'habitats')]:
        for name, cues in json.loads((bank / (cue_sheet + '.json')).read_text()).items():
            for i, (start, length) in enumerate(cues):
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', bank / (sprite + '.mp3'), '-ss', str(start),
                                '-t', str(length), '-c:a', 'libmp3lame', '-b:a', '112k',
                                audio / f'{name}{i}.mp3'], check=True)
    def godot(*args):
        subprocess.run([sys.argv[1], '--headless', '--path', stage, *args], check=True)
    godot('--import')
    for texture in list(stage.glob('*.jpg.import')) + list(stage.glob('*.webp.import')):
        settings = texture.read_text().replace('compress/mode=0', 'compress/mode=1')
        texture.write_text(settings.replace('compress/lossy_quality=0.7', 'compress/lossy_quality=0.84'))
    # Godot's MP3 importer loops with sample accuracy at the decoded end of each ambience clip.
    for name in ('canopy', 'breeze', 'river', 'falls', 'whale', 'yak', 'alligator'):
        settings = audio / f'{name}0.mp3.import'
        settings.write_text(settings.read_text().replace('loop=false', 'loop=true'))
    godot('--import')
    godot('--export-pack', 'Android', str(stage / 'grove.pck'))
    godot('--main-pack', str(stage / 'grove.pck'), '--script', str(source / 'tests/check_build.gd'))
    shutil.copyfile(stage / 'grove.pck', dest)
