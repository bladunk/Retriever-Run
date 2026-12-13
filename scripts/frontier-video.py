"""Package actual canvas frames named by their 120 Hz simulation tick. Needs FFmpeg."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import check_output, run

parser = ArgumentParser(description=__doc__)
parser.add_argument("frames", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--full", action="store_true")
parser.add_argument("--endless", action="store_true", help="Keep the continuous Untamed high-cadence section")
parser.add_argument("--bends", action="store_true", help="Use matching pre-Endless intervals for camera review")
parser.add_argument("--verify-only", action="store_true", help="Check an existing encode against the original frames")
parser.add_argument('--window', nargs=2, type=int, metavar=('START','END'),
                    help='Continuous study interval in simulated seconds from a tick-zero recording')
args = parser.parse_args()
if args.window and (any((args.full, args.endless, args.bends)) or not 0 <= args.window[0] < args.window[1]):
    parser.error('Use one continuous increasing window without any montage flags')
frames = sorted((int(file.stem), file.resolve()) for file in args.frames.glob("*.jpg"))
if not frames or frames[0][0] != 0 or frames[-1][0] < (args.window[1] if args.window else 635) * 120:
    raise SystemExit("Recording does not cover the entire requested interval")
# Short views at entry to each territory, then the full first 15 s of
# Endless. Every source interval within each cut keeps its original length.
spans = [(0, 635)] if args.full else (
    [(30*i, 30*i+3) for i in range(15)] + [(449,466),(480,483),(510,513),(540,543),(570,573),(600,603),(630,633)])
if args.endless:
    spans = [(454,494)]
if args.bends:
    spans = [(0,12),(59,72),(359,373),(421,445)]
if args.window:
    spans = [tuple(args.window)]
expected_ticks = []
elapsed = 0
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
            expected_ticks.append(elapsed)
            elapsed += following - tick
    if not args.verify_only:
        run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",str(cue),"-an",
         "-vf","pad=ceil(iw/2)*2:ceil(ih/2)*2","-fps_mode","vfr","-c:v","libx264",
         "-threads","2","-bf","0","-crf","24" if args.full else "20" if args.window else "16","-pix_fmt","yuv420p","-movflags","+faststart",str(args.output)],check=True)

# The final PTS must include the end of the run. A nominal rate or a frame
# count alone can miss timing drift and variable-rate encoder reordering.
pts = check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
                    "-show_entries", "packet=pts_time", "-of", "csv=p=0", str(args.output)])
if sorted(round(120 * float(value)) for value in pts.splitlines()) != expected_ticks:
    raise SystemExit("Encoded timestamps do not match the source simulation ticks")
metadata = json.loads(check_output([
    "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height,nb_frames,duration,avg_frame_rate:format=size",
    "-of", "json", str(args.output)]))
if float(metadata["streams"][0]["duration"]) * 120 < expected_ticks[-1]:
    raise SystemExit("Container ends before the last source frame")
run(["ffmpeg", "-v", "error", "-xerror", "-threads", "2", "-i", str(args.output),
     "-f", "null", "-"], check=True)
metadata["spans"] = spans
metadata["format"]["sha256"] = sha256(args.output.read_bytes()).hexdigest()
metadata["source_timestamps_verified"] = len(expected_ticks)
args.output.with_suffix(".json").write_text(json.dumps(metadata, indent=2) + "\n")
print(f"Verified {len(expected_ticks)} frames at their simulation timestamps")
