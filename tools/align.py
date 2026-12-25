"""Hears a recording with a free local model and gives every word of the script its time.
python3 tools/align.py <audio or video> <voiceover.txt> [out.json]   prints the share of script words that were heard."""
import sys, os, re, json, glob, difflib, subprocess, tempfile
import numpy as np, soundfile as sf, sherpa_onnx
src, script = sys.argv[1:3]
d = glob.glob(os.environ.get('ASR_DIR', os.path.expanduser('~/.cache/shorts-asr')) + '/sherpa*')[0]
with tempfile.TemporaryDirectory() as t:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ar', '16000', '-ac', '1', t + '/a.wav'], check=True)
    a, sr = sf.read(t + '/a.wav', dtype='float32')
r = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d + '/encoder.int8.onnx', decoder=d + '/decoder.int8.onnx', joiner=d + '/joiner.int8.onnx', tokens=d + '/tokens.txt', model_type='nemo_transducer', num_threads=4)
n, cuts, w = len(a), [0], int(.3 * sr)
while n - cuts[-1] > 32 * sr:  # cut long audio at its quietest moment
    s, e = cuts[-1] + 20 * sr, min(cuts[-1] + 30 * sr, n)
    cuts.append(min((float((a[i:i + w] ** 2).sum()), i) for i in range(s, e - w, 800))[1] + w // 2)
cuts.append(n); heard = []
for s, e in zip(cuts, cuts[1:]):
    st = r.create_stream(); st.accept_waveform(sr, a[s:e]); r.decode_stream(st)
    for tok, ts in zip(st.result.tokens, st.result.timestamps):
        if tok[:1] in ' ▁' or not heard: heard.append([tok.strip(' ▁'), ts + s / sr])
        else: heard[-1][0] += tok
norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower().replace('’', "'"))
said = open(script, encoding='utf8').read().split(); times = [None] * len(said)
for b in difflib.SequenceMatcher(None, [norm(x) for x in said], [norm(x[0]) for x in heard], autojunk=False).get_matching_blocks():
    for k in range(b.size): times[b.a + k] = heard[b.b + k][1]
hit = sum(t is not None for t in times); known = [(-1, 0.0)] + [(i, t) for i, t in enumerate(times) if t is not None] + [(len(said), n / sr)]
for (i, x), (j, y) in zip(known, known[1:]):  # spread unheard words between their neighbours
    for k in range(i + 1, j): times[k] = x + (y - x) * (k - i) / (j - i)
out = {'heard': round(hit / max(1, len(said)), 3), 'seconds': round(n / sr, 2), 'missed': [w for w, i in zip(said, range(len(said))) if i not in {q for q, _ in known}][:12]}
if len(sys.argv) > 3: json.dump([[w, round(t, 2)] for w, t in zip(said, times)], open(sys.argv[3], 'w'))
print(json.dumps(out))
