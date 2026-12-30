"""Natural voices for the practice pages (Kokoro v1.0, open model, runs offline).
Use: python3 audio.py manifest.json OUT_DIR   ->  one mp3 per line of the manifest.
manifest: [{"out":"bulwark.mp3","text":"bulwark","ph":"bˈʊlwɚk" (optional phonemes),"voice":"am_michael","speed":0.9,"fx":"radio" (optional)}]
Setup: pip install kokoro-onnx soundfile ; model files kokoro-v1.0.onnx and voices-v1.0.bin from
github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 (set KOKORO_DIR to their folder)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = os.environ.get('KOKORO_DIR', '.')
def trim(s, sr, pad=.06, th=.008):
    i = np.where(np.abs(s) > th)[0]
    return s if not len(i) else s[max(0, i[0] - int(pad * sr)): i[-1] + int((pad + .08) * sr)]
def main(man, out):
    k = Kokoro(f'{D}/kokoro-v1.0.onnx', f'{D}/voices-v1.0.bin'); os.makedirs(out, exist_ok=True); n = 0
    for m in json.load(open(man)):
        dst = os.path.join(out, m['out'])
        if os.path.exists(dst) and not m.get('force'): continue
        parts = m['parts'] if 'parts' in m else [m]; wav = []
        for p in parts:
            s, sr = k.create(p.get('ph') or p['text'], voice=p.get('voice', 'am_michael'), speed=p.get('speed', .92), lang='en-us', is_phonemes=bool(p.get('ph')))
            wav += [trim(s, sr), np.zeros(int(sr * p.get('gap', .45 if 'parts' in m else 0)), dtype=np.float32)]
        w = np.concatenate(wav); tmp = dst + '.wav'; sf.write(tmp, w, sr)
        fx = 'highpass=f=320,lowpass=f=3600,acompressor=threshold=-20dB:ratio=4,' if m.get('fx') == 'radio' else ''
        os.makedirs(os.path.dirname(dst) or '.', exist_ok=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', fx + 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', '56k', dst], check=True)
        os.remove(tmp); n += 1; print(m['out'], round(len(w) / sr, 2), flush=True)
    print('done', n)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
