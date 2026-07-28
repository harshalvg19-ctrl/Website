# Model files go here

After running `scripts/convert_to_onnx.py` and `scripts/quantize_onnx.py`,
copy these files from `onnx_output/` into this folder:

```
public/models/token_bert/
  config.json
  tokenizer.json
  tokenizer_config.json
  special_tokens_map.json
  vocab.txt
  onnx/
    model_quantized.onnx
```

Note the `onnx/` subfolder — transformers.js expects the actual `.onnx`
weights file to live inside an `onnx/` directory alongside the plain
config/tokenizer files, mirroring how models are laid out on the Hugging
Face Hub. If `main_export` didn't already create that structure, just move
`model_quantized.onnx` into a subfolder named `onnx/` yourself.

This folder is gitignored except for this README (see `.gitignore`) because
the model file is tens of megabytes — too large and too binary to want in
git history. Each person setting up the project runs the conversion script
themselves, once.
