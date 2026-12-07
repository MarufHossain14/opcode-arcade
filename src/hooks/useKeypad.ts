import { useCallback, useEffect, useState } from "react";
import { Key } from "../types/key.type";

const labels = Array.from("123C456D789EA0BF");
const keycodes = labels.map((label) => label.toLowerCase());

function updateKey(previous: string[], key: string, pressed: boolean) {
    if (previous.includes(key) === pressed) return previous;
    return pressed ? [...previous, key] : previous.filter((value) => value !== key);
}

export const useKeypad = (): [Key[], (key: string, pressed: boolean) => void] => {
    const [keyboard, setKeyboard] = useState<string[]>([]);
    const [onscreen, setOnscreen] = useState<string[]>([]);

    const setKey = useCallback((key: string, pressed: boolean) => {
        setOnscreen((previous) => updateKey(previous, key, pressed));
    }, []);

    useEffect(() => {
        const handleInput = (event: KeyboardEvent, pressed: boolean) => {
            const key = event.key.toLowerCase();
            if (!keycodes.includes(key)) return;
            if (pressed && (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented)) return;
            setKeyboard((previous) => updateKey(previous, key, pressed));
        };
        const handleKeyDown = (event: KeyboardEvent) => handleInput(event, true);
        const handleKeyUp = (event: KeyboardEvent) => handleInput(event, false);
        const releaseKeys = () => {
            setKeyboard([]);
            setOnscreen([]);
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        window.addEventListener("blur", releaseKeys);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
            window.removeEventListener("blur", releaseKeys);
        };
    }, []);

    return [labels.map((label, index) => ({
        label,
        keycode: keycodes[index],
        pressed: keyboard.includes(keycodes[index]) || onscreen.includes(keycodes[index]),
    })), setKey];
};
