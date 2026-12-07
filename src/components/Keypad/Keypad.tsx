import { Key } from "../../types/key.type";

type KeypadProps = {
  keys: Key[];
  setKeys: (key: string, pressed: boolean) => void;
};

export function Keypad({ keys, setKeys }: KeypadProps) {
  return (
    <div className="keypad">
      {keys.map(({ label, keycode, pressed }) => (
        <button
          key={keycode}
          type="button"
          className="keypad__key"
          data-pressed={pressed}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            setKeys(keycode, true);
          }}
          onPointerUp={() => setKeys(keycode, false)}
          onPointerCancel={() => setKeys(keycode, false)}
          onLostPointerCapture={() => setKeys(keycode, false)}
          onBlur={() => setKeys(keycode, false)}
          onKeyDown={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            setKeys(keycode, true);
          }}
          onKeyUp={(event) => {
            if (event.key !== " " && event.key !== "Enter") return;
            event.preventDefault();
            setKeys(keycode, false);
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
