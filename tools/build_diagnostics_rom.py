"""Build the arcade's CHIP-8 diagnostics cartridge with Python 3."""

from pathlib import Path


class Cartridge:
    def __init__(self):
        self.data = bytearray()
        self.labels = {}
        self.references = []

    def label(self, name):
        self.labels[name] = 0x200 + len(self.data)

    def emit(self, *opcodes):
        for opcode in opcodes:
            self.data.extend(opcode.to_bytes(2, "big"))

    def reference(self, opcode, label):
        self.references.append((len(self.data), label))
        self.emit(opcode)

    def sprite(self, label, rows):
        self.label(label)
        self.data.extend(rows)

    def save(self, path):
        for offset, name in self.references:
            address = self.labels[name]
            self.data[offset] |= address >> 8
            self.data[offset + 1] = address & 0xFF
        assert len(self.data) <= 0xE00
        path.write_bytes(self.data)


KEYS = "123C456D789EA0BF"

FONT = dict(zip("0123456789ABCDEFILMNOPRKSTUYWG", (
    "75557", "26227", "71747", "71717", "55711", "74717", "74757", "71111",
    "75757", "75717", "25755", "65656", "74447", "65556", "74647", "74644",
    "72227", "44447", "57755", "57775", "25552", "65644", "65655", "44755",
    "74617", "72222", "55557", "55522", "55577", "74657",
)))


def dashboard():
    pixels = [[0] * 64 for _ in range(32)]

    def lettering(word, x, y):
        for letter in word:
            for row, pattern in enumerate(FONT[letter]):
                for col in range(3):
                    pixels[y + row][x + col] = (int(pattern) >> (2 - col)) & 1
            x += 4

    lettering("CPU", 1, 1)
    lettering("DRAW", 1, 9)
    lettering("RNG", 1, 17)
    lettering("TIMER", 1, 25)
    lettering("KEYS", 41, 0)
    for y in range(32):
        pixels[y][32] = 1
    for index, key in enumerate(KEYS):
        lettering(key, 35 + index % 4 * 7, 7 + index // 4 * 6)
    return pixels


def build():
    rom = Cartridge()
    pixels = dashboard()

    def draw(label, x, y, height):
        rom.reference(0xA000, label)
        rom.emit(0x6100 | x, 0x6200 | y, 0xD120 | height)

    rom.emit(0x00E0)
    for y in (0, 8, 16, 24):
        for x in range(0, 64, 8):
            if any(any(row[x:x + 8]) for row in pixels[y:y + 8]):
                draw(f"panel_{x}_{y}", x, y, 8)

    # ALU, subroutine return, BCD conversion, and register load.
    rom.reference(0x2000, "cpu_check")
    rom.emit(0x3001)
    rom.reference(0x1000, "cpu_fail")
    draw("pass", 26, 1, 5)
    rom.reference(0x1000, "draw_test")
    rom.label("cpu_fail")
    draw("fail", 26, 1, 5)

    # A sprite drawn on blank pixels must report no collision. Drawing
    # it again must report collision and erase it.
    rom.label("draw_test")
    draw("pass", 26, 9, 5)
    rom.emit(0x83F0, 0xD125, 0x3300)
    rom.reference(0x1000, "draw_fail")
    rom.emit(0x3F01)
    rom.reference(0x1000, "draw_fail")
    draw("pass", 26, 9, 5)
    rom.reference(0x1000, "start")
    rom.label("draw_fail")
    draw("fail", 26, 9, 5)

    rom.label("start")
    rom.emit(0x6410, 0x6620, 0xF615, 0x6720)
    draw("marker", 16, 17, 3)
    rom.emit(0x6219)
    rom.reference(0x2000, "timer_bar")
    rom.label("poll")
    # XOR out the old RNG marker and plot a new random position.
    rom.reference(0xA000, "marker")
    rom.emit(0x6211, 0xD423, 0xC40F, 0x7410, 0xD423)
    # Erase the old timer bar, sample the delay timer, and redraw.
    rom.emit(0x6219)
    rom.reference(0x2000, "timer_bar")
    rom.emit(0xF707, 0x3700)
    rom.reference(0x1000, "show_timer")
    rom.emit(0x6720, 0xF715)
    rom.label("show_timer")
    rom.reference(0x2000, "timer_bar")

    # Each key lights its marker the first time it is detected.
    for index, key in enumerate(KEYS):
        rom.emit(0x6800 | int(key, 16), 0xE89E)
        rom.reference(0x1000, f"next_{key}")
        rom.reference(0xA000, f"seen_{key}")
        rom.emit(0xF065, 0x3000)
        rom.reference(0x1000, f"next_{key}")
        rom.emit(0x6001, 0xF055)
        draw("marker", 39 + index % 4 * 7, 8 + index // 4 * 6, 3)
        rom.label(f"next_{key}")
    rom.reference(0x1000, "poll")

    rom.label("cpu_check")
    rom.emit(0x607B, 0x6107, 0x8014, 0x70FF)  # 123 + 7 - 1 = 129
    rom.reference(0xA000, "scratch")
    rom.emit(0xF033, 0x6000, 0x6100, 0x6200, 0xF265)
    for opcode in (0x3001, 0x3102, 0x3209):
        rom.emit(opcode)
        rom.reference(0x1000, "cpu_bad")
    rom.emit(0x6001, 0x00EE)
    rom.label("cpu_bad")
    rom.emit(0x6000, 0x00EE)

    # Draw a row of four segments, one for each eight delay ticks.
    rom.label("timer_bar")
    rom.reference(0xA000, "bar_segment")
    for x, threshold in zip((21, 24, 27, 30), (8, 16, 24, 32)):
        rom.emit(0x6100 | x, 0x8070, 0x6300 | threshold, 0x8035, 0x3F00, 0xD123)
    rom.emit(0x00EE)

    rom.sprite("pass", (0x08, 0x10, 0xA0, 0x40, 0))
    rom.sprite("fail", (0x88, 0x50, 0x20, 0x50, 0x88))
    rom.sprite("marker", (0x80, 0x80, 0x80))
    rom.sprite("bar_segment", (0xC0, 0xC0, 0xC0))
    rom.sprite("scratch", (0, 0, 0))
    for key in KEYS:
        rom.sprite(f"seen_{key}", (0,))
    for y in (0, 8, 16, 24):
        for x in range(0, 64, 8):
            rom.sprite(f"panel_{x}_{y}", (
                sum(bit << (7 - col) for col, bit in enumerate(row[x:x + 8]))
                for row in pixels[y:y + 8]
            ))
    rom.save(Path(__file__).resolve().parents[1] / "public/roms/maze.ch8")


if __name__ == "__main__":
    build()
