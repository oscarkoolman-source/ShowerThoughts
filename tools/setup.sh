#!/bin/bash
# Free tools for a fresh machine: speech timing model and ffmpeg. Safe to run again.
set -e
D="${ASR_DIR:-$HOME/.cache/shorts-asr}"; N=sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8
command -v ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)
python3 -c "import sherpa_onnx, soundfile, numpy" 2>/dev/null || pip install -q sherpa-onnx numpy soundfile || pip install -q --break-system-packages sherpa-onnx numpy soundfile
mkdir -p "$D"; [ -f "$D/$N/tokens.txt" ] || curl -sfL --retry 3 "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/$N.tar.bz2" | tar xj -C "$D"
echo ready
