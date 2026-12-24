"""Looks for picture parts that vanish and come back (a tile the browser didn't draw in time).
  python3 denetim.py FILM.mp4            a block changes hard and is back to what it was within 40 frames
  python3 denetim.py FILM.mp4 OTHER.mkv  compares two renders of the same film, frame by frame"""
import subprocess, sys, numpy as np
W, H, B = 960, 540, 60
ESIK = 7       # a lost part changes a block by far more; below this it is only text smoothing at another scale
def blocks(f):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '8', '-i', f, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    while (raw := p.stdout.read(W * H)): yield np.frombuffer(raw, np.uint8).reshape(H, W).astype(np.int16)
def cells(d): return np.abs(d).reshape(H // B, B, W // B, B).mean((1, 3))
def runs(hits):
    out = []
    for i in sorted(hits):
        if out and i - out[-1][1] <= 2: out[-1][1] = i; out[-1][2] |= hits[i]
        else: out.append([i, i, set(hits[i])])
    return out
hits = {}
if len(sys.argv) > 2:
    n = 0
    for i, (a, b) in enumerate(zip(blocks(sys.argv[1]), blocks(sys.argv[2]))):
        n += 1; c = cells(a - b)
        if c.max() > ESIK: hits[i] = {tuple(map(int, x)) for x in np.argwhere(c > ESIK)}
    print(sys.argv[1], n, 'kare karşılaştırıldı')
else:
    last, open_ = [], {}      # open_: block → (frame it changed at, what it looked like before)
    prev = None
    for i, f in enumerate(blocks(sys.argv[1])):
        if prev is not None:
            c = cells(f - prev)
            for y, x in np.argwhere(c > 7):
                k = (int(y), int(x)); s = np.s_[y * B:(y + 1) * B, x * B:(x + 1) * B]
                if k in open_ and i - open_[k][0] <= 40 and np.abs(f[s] - open_[k][1]).mean() < 2:
                    for j in range(open_[k][0], i): hits.setdefault(j, set()).add(k)
                    del open_[k]
                else: open_[k] = (i, prev[s].copy())
        prev = f
    print(sys.argv[1], i + 1, 'kare tarandı')
for a, b, k in runs(hits): print(f'  {a / 60:6.2f}–{b / 60:.2f} sn  {b - a + 1} kare  {len(k)} blok  y {min(y for y, _ in k) * B * 2}–{max(y for y, _ in k) * B * 2 + B * 2}, x {min(x for _, x in k) * B * 2}–{max(x for _, x in k) * B * 2 + B * 2}')
if not hits: print('  temiz')
