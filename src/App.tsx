import { ChangeEvent, useEffect, useRef, useState } from "react";
import {
  FiActivity, FiArrowUpRight, FiCpu, FiCrosshair, FiGrid, FiMaximize,
  FiMinimize, FiPause, FiPlay, FiRotateCcw, FiUpload, FiWind,
} from "react-icons/fi";
import "./App.scss";
import { Keypad } from "./components/Keypad/Keypad";
import { useChip8 } from "./hooks/useChip8";
import { Rom } from "./types/rom.type";
import { useRoms } from "./hooks/useRoms";
import { useKeypad } from "./hooks/useKeypad";

const cartridgeDetails = {
  airplane: FiWind,
  breakout: FiGrid,
  maze: FiActivity,
  pong: FiCrosshair,
  tetris: FiGrid,
};

function App() {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const layoutRef = useRef<HTMLElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadId = useRef(0);
  const [keys, setKeys] = useKeypad();
  const { roms: preloadedRoms, loading: libraryLoading, error: libraryError } = useRoms();
  const [uploads, setUploads] = useState<Rom[]>([]);
  const [currentRom, setCurrentRom] = useState<Rom>();
  const [program, setProgram] = useState<Uint8Array>();
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const [fullscreenError, setFullscreenError] = useState("");

  const { error } = useChip8({ canvasRef: canvas, keyStates: keys, program, setRunning, running });

  useEffect(() => {
    if (!currentRom || error) return;
    const handleSpace = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        event.code !== "Space" || event.defaultPrevented ||
        event.altKey || event.ctrlKey || event.metaKey ||
        (target instanceof HTMLElement &&
          (target.isContentEditable || target.closest("button, a, input, select, textarea")))
      ) return;

      event.preventDefault();
      if (!event.repeat) setRunning((active) => !active);
    };

    window.addEventListener("keydown", handleSpace);
    return () => window.removeEventListener("keydown", handleSpace);
  }, [currentRom, error]);

  useEffect(() => {
    const syncFullscreen = () => setExpanded(document.fullscreenElement === layoutRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  function launch(rom: Rom) {
    setCurrentRom(rom);
    setProgram(rom.content.slice());
    setNotice("");
    canvas?.focus();
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    // CHIP-8 programs start at 0x200 in 4 KB of addressable memory.
    if (!file.size || file.size > 0xE00) {
      setNotice("Choose a ROM between 1 and 3,584 bytes.");
      return;
    }
    try {
      const content = new Uint8Array(await file.arrayBuffer());
      const rom = {
        id: `upload-${++uploadId.current}`,
        name: file.name.replace(/\.[^.]+$/, "") || file.name,
        content,
      };
      setUploads((previous) => [...previous, rom]);
      launch(rom);
    } catch {
      setNotice("This ROM could not be read. Try opening the file again.");
    }
  }

  async function toggleFullscreen() {
    const layout = layoutRef.current;
    if (!layout) return;
    try {
      if (document.fullscreenElement === layout) {
        await document.exitFullscreen();
      } else {
        await layout.requestFullscreen();
      }
      setFullscreenError("");
    } catch {
      setFullscreenError("Fullscreen is unavailable.");
    }
  }

  const roms = [...preloadedRoms, ...uploads];
  const status = error ? "Error" : running ? "Running" : currentRom ? "Paused" : "Standby";

  return (
    <div className="arcade">
      <header className="masthead">
        <div className="brand">
          <img className="brand__mark" src={`${process.env.PUBLIC_URL}/logo192.png`} alt="" width={43} height={43} />
          <div>
            <h1>Opcode Arcade<span>.</span></h1>
            <p>CHIP-8 emulator</p>
          </div>
        </div>
        <a className="credit" href="https://github.com/MarufHossain14">
          Maruf on GitHub <FiArrowUpRight aria-hidden="true" />
        </a>
      </header>

      <main ref={layoutRef} className="arcade-layout">
        <section className="library panel" aria-labelledby="library-title">
          <h2 id="library-title">ROM Library</h2>
          {libraryLoading && <p className="library__message" role="status">Loading ROMs…</p>}
          {libraryError && <p className="notice" role="alert">Built-in ROMs could not be loaded.</p>}
          <ul className="library__list">
            {roms.map((rom) => {
              const Icon = cartridgeDetails[rom.id as keyof typeof cartridgeDetails] ?? FiCpu;
              return (
                <li key={rom.id}>
                  <button className="cartridge" aria-current={currentRom?.id === rom.id || undefined}
                    onClick={() => {
                      if (currentRom?.id !== rom.id) launch(rom);
                    }}>
                    <Icon aria-hidden="true" />
                    <span>{rom.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <input ref={fileRef} type="file" hidden onChange={upload} />
          <button className="action library__upload" onClick={() => fileRef.current?.click()}>
            <FiUpload aria-hidden="true" /> Load file
          </button>
          {notice && <p className="notice" role="alert">{notice}</p>}
        </section>

        <section className="console panel" aria-labelledby="console-title">
          <header className="console__heading">
            <h2 id="console-title">{currentRom?.name ?? "Display"}</h2>
            <span className={`status status--${status.toLowerCase()}`} role="status">
              {status}
            </span>
          </header>
          <div className="display">
            <canvas ref={setCanvas} width={64} height={32} tabIndex={0} aria-label="CHIP-8 display" />
            {!currentRom && (
              <div className="display__idle">
                <p>Choose a ROM to begin</p>
              </div>
            )}
            {error && <p className="display__error" role="alert">{error}</p>}
          </div>
          <div className="transport">
            <div className="transport__actions">
              <button className="action action--primary" disabled={!currentRom || Boolean(error)}
                onClick={() => setRunning(!running)}>
                {running ? <FiPause aria-hidden="true" /> : <FiPlay aria-hidden="true" />}
                {running ? "Pause" : currentRom ? "Resume" : "Play"}
              </button>
              <button className="action" disabled={!currentRom}
                onClick={() => currentRom && launch(currentRom)}>
                <FiRotateCcw aria-hidden="true" /> Restart
              </button>
            </div>
            {document.fullscreenEnabled && (
              <button className="action action--icon" onClick={toggleFullscreen}
                title={expanded ? "Exit fullscreen" : "Fullscreen"}
                aria-label={expanded ? "Exit fullscreen" : "Fullscreen"}>
                {expanded ? <FiMinimize aria-hidden="true" /> : <FiMaximize aria-hidden="true" />}
              </button>
            )}
          </div>
          {fullscreenError && <p className="notice" role="alert">{fullscreenError}</p>}
          <div className="console__foot">
            <span>64 × 32 pixels</span>
            <span><kbd>Space</kbd> Play / Pause</span>
          </div>
          {currentRom?.id === "maze" && (
            <p className="console__guide">
              CPU and DRAW should show check marks. Watch RNG jump and TIMER count down.
              Hold each keypad key briefly to mark it on the screen.
            </p>
          )}
        </section>

        <section className="controller panel" aria-labelledby="keypad-title">
          <h2 id="keypad-title">Keypad</h2>
          <p>Use these keys on screen or on your keyboard.</p>
          <Keypad keys={keys} setKeys={setKeys} />
        </section>
      </main>

      <footer className="arcade-footer">
        <a href="https://www.hmaruf.com/">Built by Maruf <FiArrowUpRight aria-hidden="true" /></a>
      </footer>
    </div>
  );
}

export default App;
