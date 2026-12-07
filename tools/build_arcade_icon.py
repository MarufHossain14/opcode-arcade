"""Generate the header, app, and favicon assets from one 16-pixel mark."""

import struct
import zlib
from pathlib import Path


# Periods are the orange chip body. Plus signs are the bezel, pins and game.
MARK = (
    "  ............  ",
    " .............. ",
    "................",
    "...++++++++++...",
    "...+........+...",
    ".+++.+......+++.",
    "...+.+..+...+...",
    "...+.+......+...",
    "...+......+.+...",
    "...+......+.+...",
    ".+++......+.+++.",
    "...+........+...",
    "...++++++++++...",
    "................",
    " .............. ",
    "  ............  ",
)
PALETTE = {" ": bytes((0, 0, 0, 0)), ".": bytes.fromhex("A83E19FF"), "+": bytes.fromhex("FFF5DEFF")}


def chunk(kind, data):
    return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))


def png(size):
    scale = size // len(MARK)
    rows = [b"\0" + b"".join(PALETTE[pixel] * scale for pixel in line) for line in MARK]
    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(
        b"IDAT", zlib.compress(b"".join(row * scale for row in rows))
    ) + chunk(b"IEND", b"")


def main():
    public = Path(__file__).resolve().parents[1] / "public"
    for size in (192, 512):
        (public / f"logo{size}.png").write_bytes(png(size))

    sizes = (16, 32, 64)
    directory = struct.pack("<HHH", 0, 1, len(sizes))
    offset = len(directory) + 16 * len(sizes)
    frames = []
    for size in sizes:
        frame = png(size)
        directory += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(frame), offset)
        offset += len(frame)
        frames.append(frame)
    (public / "favicon.ico").write_bytes(directory + b"".join(frames))


if __name__ == "__main__":
    main()
