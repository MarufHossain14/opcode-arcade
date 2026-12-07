import { useAsync } from "react-use";
import { Rom } from "../types/rom.type";

const loadableRoms: { id: string; name: string }[] = [
    { id: "airplane", name: "Airplane" },
    { id: "breakout", name: "Breakout" },
    { id: "maze", name: "Diagnostics" },
    { id: "pong", name: "Pong" },
    { id: "tetris", name: "Tetris" },

]

export const useRoms = () => {
    const asyncState = useAsync(async (): Promise<Rom[]> => {
        return await Promise.all(loadableRoms.map(async (loadableRom): Promise<Rom> => {
            const response = await fetch(`roms/${loadableRom.id}.ch8`);
            if (!response.ok) throw new Error(`Could not load ${loadableRom.name}`);
            const arrayBuffer = await response.arrayBuffer();
            const content = new Uint8Array(arrayBuffer);

            return { id: loadableRom.id, name: loadableRom.name, content };
        }))
    }, [])

    return {
        roms: asyncState.value ?? [],
        loading: asyncState.loading,
        error: asyncState.error,
    };
};
