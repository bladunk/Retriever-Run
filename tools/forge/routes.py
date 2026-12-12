"""Summarize ordered decision records, one JSON object per line."""
import json
import math
import sys
from collections import Counter, defaultdict


def analyze(rows):
    routes = defaultdict(list)
    flags = []
    moves = Counter()
    pairs = Counter()
    for i, row in enumerate(rows, 1):
        route = routes[row["run"]]
        move = row["move"]
        if not isinstance(move, str) or not move:
            raise ValueError(f"invalid move on line {i}")
        if route:
            pairs[(route[-1], move)] += 1
        route.append(move)
        moves[move] += 1
        available = row["available_ms"]
        required = row["required_ms"]
        if not (0 <= available < math.inf and 0 <= required < math.inf):
            raise ValueError(f"invalid timing on line {i}")
        if available < required or row["choices"] <= 0:
            flags.append(dict(line=i, run=row["run"], margin_ms=available-required,
                              choices=row["choices"]))
    if not routes:
        raise ValueError("empty sample")
    patterns = Counter(map(tuple, routes.values()))
    windows = Counter(tuple(r[j:j+3]) for r in routes.values()
                      for j in range(len(r)-2))
    return dict(runs=len(routes), unique_routes=len(patterns),
                distinct_fraction=len(patterns)/len(routes), moves=moves,
                transitions=pairs.most_common(), common_triples=windows.most_common(10),
                duplicate_routes=[(k,v) for k,v in patterns.most_common() if v>1],
                review=flags)


if __name__ == "__main__":
    with open(sys.argv[1]) as stream:
        print(json.dumps(analyze(map(json.loads, stream)), indent=2))
