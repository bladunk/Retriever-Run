"""Package actual canvas frames named by their 120 Hz simulation tick. Needs FFmpeg."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run

parser = ArgumentParser(description=__doc__)
parser.add_argument("frames", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--full", action="store_true")
args = parser.parse_args()
frames = sorted((int(file.stem), file.resolve()) for file in args.frames.glob("*.jpg"))
if not frames or frames[0][0] != 0 or frames[-1][0] < 635 * 120:
    raise SystemExit("A full 635 second recording is required")
# Short views at entry to each territory, then the full first 15 s of
# Endless. Every source interval within each cut keeps its original length.
spans = [(0, 635)] if args.full else (
    [(30*i, 30*i+3) for i in range(15)] + [(449,466),(480,483),(510,513),(540,543),(570,573),(600,603),(630,633)])
count = 0
with TemporaryDirectory() as scratch:
    cue = Path(scratch) / "cuts.ffconcat"
    with cue.open("w") as fp:
        print("ffconcat version 1.0",file=fp)
        for (tick, path), (following, _) in zip(frames, frames[1:] + [(frames[-1][0]+27,None)]):
            if following - tick not in (10,27):
                raise ValueError(f"Unexpected frame gap at tick {tick}")
            if not args.full and not any(lo*120 <= tick < hi*120 for lo,hi in spans):
                continue
            if "'" in str(path):
                raise ValueError("Use an input path without apostrophes")
            print(f"file '{path}'\noption framerate 120\nduration {(following-tick)/120:.9f}",file=fp)
            count += 1
    run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(cue),"-an",
         "-vf","pad=ceil(iw/2)*2:ceil(ih/2)*2","-fps_mode","vfr","-c:v","libx264",
         "-threads","2","-bf","0","-crf","24" if args.full else "16","-pix_fmt","yuv420p","-movflags","+faststart",str(args.output)],check=True)
    print(f"Encoded {count} source frames at their actual simulation timestamps")
