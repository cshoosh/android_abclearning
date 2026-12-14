"""Queue the Lion Grove source recordings on the local ComfyUI API."""
import argparse
import json
from pathlib import Path
from urllib.request import Request, urlopen


def node(kind, **inputs):
    return {'class_type': kind, 'inputs': inputs}


def graph(name, seed, seconds, prompt):
    return {
        '1': node('CheckpointLoaderSimple', ckpt_name='stable_audio_3_small_sfx.safetensors'),
        '2': node('CLIPLoader', clip_name='t5gemma_b_b_ul2.safetensors', type='stable_audio', device='default'),
        '3': node('CLIPTextEncode', clip=['2', 0], text=prompt),
        '4': node('CLIPTextEncode', clip=['2', 0], text=''),
        '5': node('EmptyLatentAudio', seconds=seconds, batch_size=1),
        '6': node('KSampler', model=['1', 0], positive=['3', 0], negative=['4', 0],
                  latent_image=['5', 0], seed=seed, steps=8, cfg=1, sampler_name='lcm',
                  scheduler='simple', denoise=1),
        '7': node('VAEDecodeAudio', samples=['6', 0], vae=['1', 2]),
        '8': node('SaveAudio', audio=['7', 0], filename_prefix='grove-fx/' + name),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--server', default='http://127.0.0.1:8188')
    args = parser.parse_args()
    for name, spec in json.loads(Path(__file__).with_name('sources.json').read_text()).items():
        payload = json.dumps({'prompt': graph(name, *spec)}).encode()
        request = Request(args.server.rstrip('/') + '/prompt', data=payload,
                          headers={'Content-Type': 'application/json'})
        with urlopen(request, timeout=20) as response:
            print(name, json.load(response)['prompt_id'])
