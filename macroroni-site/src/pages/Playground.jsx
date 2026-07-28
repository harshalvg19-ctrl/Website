import React, { useState } from "react";
import { getClassifier } from "../lib/classifier.js";
import "./Playground.css";

// Maps the model's real entity labels + the specific word it tagged to a
// controller macro. Label set from the original training script
// (deprecated/GAMEBERT/train.py): O, B-DIRECTION, I-DIRECTION,
// B-ACTION, I-ACTION — transformers.js's "simple" aggregation collapses
// B-/I- pairs into one entity_group per span for us.
const COMMAND_MAP = {
  ACTION: {
    jump: "A",
    hop: "A",
    run: "B",
    sprint: "B",
    dash: "B",
    duck: "DOWN",
    crouch: "DOWN",
    stop: "NEUTRAL",
    halt: "NEUTRAL",
  },
  DIRECTION: {
    left: "LEFT",
    right: "RIGHT",
    down: "DOWN",
    up: "UP",
  },
};

function wordToCommand(entityGroup, word) {
  const table = COMMAND_MAP[entityGroup];
  if (!table) return null;
  return table[word.toLowerCase().replace(/^##/, "")] || null;
}

const EXAMPLES = [
  "run right and jump over the gap",
  "duck under the pipe then run",
  "jump, jump again, then stop",
];

function Playground() {
  const [text, setText] = useState(EXAMPLES[0]);
  // idle | loading-model | ready | classifying | error
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(null);
  const [entities, setEntities] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  async function runClassification() {
    if (!text.trim()) return;

    try {
      setStatus((s) => (s === "idle" ? "loading-model" : "classifying"));
      setErrorMsg("");

      const classifier = await getClassifier((p) => {
        // transformers.js reports one progress event per file being
        // downloaded (config, tokenizer, the .onnx weights, ...).
        if (p.status === "progress") {
          setProgress(Math.round(p.progress));
        }
      });

      setStatus("classifying");
      const result = await classifier(text, { aggregation_strategy: "simple" });
      setEntities(result);
      setStatus("ready");
    } catch (err) {
      console.error(err);
      setErrorMsg(
        "Couldn't load or run the model. Make sure the converted files are " +
          "in public/models/GAMEBERT/ — see that folder's README."
      );
      setStatus("error");
    }
  }

  const commands = entities
    .map((e) => wordToCommand(e.entity_group, e.word))
    .filter(Boolean);

  const busy = status === "loading-model" || status === "classifying";

  return (
    <div className="container playground">
      <div className="section-head">
        <span className="eyebrow">playground</span>
        <h2>Type a command, see it classified</h2>
        <p>
          This runs GAMEBERT — the model powering nes_voice, published on
          Hugging Face as{" "}
          <a
            href="https://huggingface.co/Saggarwal/GAMEBERT"
            target="_blank"
            rel="noreferrer"
          >
            Saggarwal/GAMEBERT
          </a>{" "}
          — entirely in your browser via ONNX Runtime. No server, no API
          key. The model downloads once (~20-60MB depending on quantization)
          and is cached by the browser after that.
        </p>
      </div>

      <div className="playground__grid">
        <div className="playground__input panel">
          <label className="playground__label" htmlFor="speech-input">
            simulated transcript
          </label>
          <textarea
            id="speech-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            spellCheck={false}
          />
          <div className="playground__examples">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                className="btn"
                type="button"
                onClick={() => setText(ex)}
              >
                {ex}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary playground__run"
            type="button"
            onClick={runClassification}
            disabled={busy}
          >
            {status === "loading-model" &&
              (progress !== null
                ? `Loading model… ${progress}%`
                : "Loading model…")}
            {status === "classifying" && "Classifying…"}
            {!busy && "Run classification"}
          </button>
        </div>

        <div className="playground__output panel">
          {status === "idle" && (
            <p className="sp-waiting-muted">
              Type something and hit "Run classification." The first run
              downloads the model — later runs are instant.
            </p>
          )}

          {status === "error" && <p className="playground__error">{errorMsg}</p>}

          {(status === "ready" || status === "classifying") && (
            <>
              <div className="playground__row">
                <span className="playground__row-label">
                  tagged entities (raw model output)
                </span>
                <div className="playground__chips">
                  {entities.length === 0 && status === "ready" && (
                    <span className="sp-waiting-muted">
                      No DIRECTION/ACTION spans found.
                    </span>
                  )}
                  {entities.map((e, i) => (
                    <span className="chip chip--matched" key={i}>
                      {e.word} · {e.entity_group} ({(e.score * 100).toFixed(0)}%)
                    </span>
                  ))}
                </div>
              </div>

              <div className="playground__row">
                <span className="playground__row-label">macro output</span>
                <div className="playground__chips">
                  {commands.length === 0 && (
                    <span className="sp-waiting-muted">No mapped commands</span>
                  )}
                  {commands.map((c, i) => (
                    <span className="chip chip--command" key={c + i}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          <p className="playground__hint">
            Recognized words: jump/hop, run/sprint/dash, duck/crouch, stop/halt,
            left, right, up, down.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Playground;
