from optimum.exporters.onnx import main_export

MODEL_ID = "Saggarwal/GAMEBERT"
OUTPUT_DIR = "./onnx_output"

main_export(
    model_name_or_path=MODEL_ID,
    output=OUTPUT_DIR,
    task="token-classification",
)

print(f"\nDone. Files written to {OUTPUT_DIR}/")
print("Copy all of them into: macroroni-site/public/models/GAMEBERT/")
