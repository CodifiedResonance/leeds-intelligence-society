"""Draws the About page picture, public/assets/leeds-park-in-pencil.webp: the view down a grassy hill
in a Leeds park. The scene is modelled (ground, paths, trees), painted in grey, then put through the
same colour-dodge pencil treatment as the home page hero (scripts/make-pencil.py).
Run: python3 scripts/make-park.py   (needs numpy, opencv-python and Pillow)"""
import math, sys
import numpy as np, cv2
from PIL import Image
OUT = 'public/assets/leeds-park-in-pencil.webp'
W, H, F, HOR, EYE = 2048, 1100, 1500, 385, 2.4
rng = np.random.default_rng(7)

# ---------- ground: down to a valley floor at 115 m, then up the far side ----------
def ground(x, d):
    d = np.asarray(d, float); x = np.asarray(x, float)
    near = -17*(1-np.clip(1-d/115, 0, 1)**1.8)
    t = np.clip((d-118)/125, 0, 1); far = 13.5*(t*t*(3-2*t))
    return near + far - 0.022*x*np.clip(d/90, 0, 1) + 0.35*np.sin(x*.07+d*.05)*np.clip(d/40, 0, 1)
def proj(x, d, z=0.0):
    return W/2 + F*x/d, HOR + F*(EYE-ground(x, d)-z)/d
def noise(h, w, cells, octs=4, seed=0, ax=1.0):
    r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); a = 1; tot = 0
    for o in range(octs):
        n = r.random((max(2, int(cells*2**o*h/w*ax))+1, int(cells*2**o)+1)).astype(np.float32)
        out += a*cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); tot += a; a *= .55
    return out/tot

dist = np.full((H, W), np.nan, np.float32); top = np.full(W, H, int); u = (np.arange(W)-W/2)/F
rows = np.arange(H)[:, None]
for d in np.concatenate([np.arange(8, 60, .06), np.arange(60, 330, .2)]):
    r = np.clip(HOR+F*(EYE-ground(u*d, d))/d, 0, H).astype(int)
    m = r < top
    if m.any():
        for c in np.nonzero(m)[0]: dist[r[c]:top[c], c] = d
        top = np.minimum(top, r)
land = ~np.isnan(dist); D = np.where(land, dist, 1e3); X = u[None, :]*D

# ---------- paths ----------
kd = [6, 14, 26, 42, 60, 80, 100, 118, 140, 165, 195, 225, 260]
kx = [-1.6, -1.2, 1.2, 5.2, 7.0, 3.0, -5.5, -10, -9, 0, 13, 22, 26]
def smooth(q, a, b):
    g = np.linspace(a[0], a[-1], 1200); v = np.interp(g, a, b)
    v = np.convolve(np.pad(v, 75, mode='edge'), np.hanning(151)/np.hanning(151).sum(), 'valid')
    return np.interp(q, g, v)
xc = smooth(D, kd, kx); slope = np.gradient(smooth(np.arange(0, 330.), kd, kx)); sl = np.interp(D, np.arange(0, 330.), slope)
e1 = np.abs(X-xc)/np.sqrt(1+sl**2) - 1.25
e2 = np.abs(D-(121+4*np.sin(X/28)+.10*X)) - 1.5
e3 = np.where(X > 8, np.abs(D-(172+.22*X+6*np.sin(X/25)))-1.6, 9)
edge = np.where(land, np.minimum(np.minimum(e1, e2), e3), 9); path = edge < 0

# ---------- sky and ground tone ----------
n = noise(H, W, 9, 5, 3, 2.6); fine = noise(H, W, 90, 3, 4, 1.6)
im = 238 - 95*np.clip((n-.50)*3.4, 0, 1)*np.clip((fine-.30)*2.2, 0, 1)
g = 188 + 34*(noise(H, W, 14, 4, 5, 3)-.5) + 60*(noise(H, W, 170, 2, 6, 2)-.5)
g = g - 30*np.exp(-((D-104)/24)**2) - 12*np.exp(-((D-160)/30)**2)
im = np.where(land, g, im)
pt = 226 + 26*(noise(H, W, 200, 2, 8, 2)-.5)
im = np.where(path, pt, im)
rim = np.exp(-(edge*D**-.35*4.2)**2)*np.clip(1-D/330, .3, 1)
im = im - np.where(land, 78*rim, 0)

# ---------- trees: x, distance, height, crown width, seed, kind ----------
T = [(-11.6, 22, 21, 14, 1), (18.4, 36, 19, 13, 2), (-17, 50, 18, 12, 3), (31, 60, 19, 14, 4), (-13, 72, 16, 10, 5), (17.5, 82, 17, 11, 6),
     (-42, 82, 18, 13, 7), (47, 96, 18, 14, 8), (-27, 106, 17, 12, 9), (6, 131, 14, 10, 10), (-35, 136, 16, 12, 11), (27, 134, 15, 11, 12), (50, 138, 17, 13, 13),
     (-64, 130, 17, 13, 14), (72, 142, 17, 13, 15), (-22, 168, 13, 10, 16), (42, 190, 14, 11, 17), (-50, 182, 15, 13, 18), (-80, 178, 16, 13, 20), (92, 192, 16, 13, 21)]
r = np.random.default_rng(11)
for i in range(64):
    d = r.uniform(236, 300); T.append((r.uniform(-.74, .74)*d, d, r.uniform(11, 18), r.uniform(10, 16), 100+i))
for i in range(9):
    d = r.uniform(205, 232); T.append((r.choice([-1, 1])*r.uniform(.12, .7)*d, d, r.uniform(9, 14), r.uniform(9, 13), 200+i))
# shadows, thrown right and slightly towards us, broken by light through the leaves
dap = noise(H, W, 120, 3, 9, 2)
sh = np.zeros((H, W), np.float32)
for x, d, h, w, s in T:
    if d > 235: continue
    q = ((X-(x+.42*w))/(w*.72))**2 + ((D-(d-.04*w))/(w*.40))**2
    sh = np.maximum(sh, np.clip(1.25-q, 0, 1)*np.clip((dap-.36)*5, .15, 1))
im = np.where(land, im-sh*np.where(path, 80, 84), im)
im = np.clip(im, 30, 250).astype(np.uint8)

# ---------- grass strokes ----------
P = 190000; px = rng.integers(0, W, P); py = rng.integers(0, H, P); ok = land[py, px] & ~path[py, px]
px, py = px[ok], py[ok]; o = np.argsort(py); px, py = px[o], py[o]
for a, b in zip(px, py):
    d = D[b, a]; L = min(17, 170/d)*rng.uniform(.6, 1.4)
    if L < 2: L = 2
    if rng.random() > .35+.65*fine[b, a]: continue
    v = int(np.clip(int(im[b, a]) + rng.choice([-62, -40, 34]), 40, 246)); k = rng.normal(0, .28)
    cv2.line(im, (int(a), int(b)), (int(a+k*L), int(b-L)), v, 1, cv2.LINE_AA)

# ---------- trees ----------
S = 4
def seg(p, q, w0, w1, tone):
    p = np.array(p, float); q = np.array(q, float); t = q-p; L = math.hypot(*t)
    if L < .1: return
    nrm = np.array([-t[1], t[0]])/L
    poly = np.array([p+nrm*w0/2, q+nrm*w1/2, q-nrm*w1/2, p-nrm*w0/2])
    cv2.fillPoly(im, [np.round(poly*2**S).astype(np.int32)], tone, cv2.LINE_AA, S)
def limb(P0, P1, bend, w0, w1, tone, r, n=9):
    """A tapering, slightly crooked branch; returns its points."""
    P0, P1 = np.array(P0, float), np.array(P1, float); v = P1-P0; nv = np.array([-v[1], v[0]])
    t = np.linspace(0, 1, n)[:, None]; L = math.hypot(*v)
    pts = P0+v*t+nv*(bend*np.sin(math.pi*t))+r.normal(0, .012*L, (n, 2))*np.sin(math.pi*t)
    ws = np.linspace(w0, w1, n)
    for i in range(n-1):
        seg(pts[i], pts[i+1], ws[i], ws[i+1], tone)
        if ws[i+1] > 2.5: cv2.circle(im, tuple(int(k*16) for k in pts[i+1]), int(ws[i+1]*8), tone, -1, cv2.LINE_AA, 4)
    return pts, ws
def spray(cx, cy, R, ls, base, ink, r, dens):
    """A rounded mass of leaves, lit from the upper left."""
    n = max(6, int(dens*math.pi*R*R*.8/(ls*ls*1.3))); th = r.uniform(0, 2*math.pi, n); ph = r.uniform(0, 6)
    rr = R*np.sqrt(r.random(n))*(1+.17*np.sin(3*th+ph)+.09*np.sin(7*th+2*ph))
    X_, Y_ = cx+rr*np.cos(th)*1.2, cy+rr*np.sin(th)*.78
    lit = (-.55*np.cos(th)-.83*np.sin(th))*rr/R
    tone = np.clip(base+58*lit+r.normal(0, 30, n), 22, 232)
    an = r.uniform(0, math.pi, n); l = ls*r.uniform(.55, 1.35, n); w = l*r.uniform(.35, .6, n); ca, sa = np.cos(an), np.sin(an)
    Q = np.stack([np.stack([X_+ca*l, Y_+sa*l], 1), np.stack([X_-sa*w, Y_+ca*w], 1), np.stack([X_-ca*l, Y_-sa*l], 1), np.stack([X_+sa*w, Y_-ca*w], 1)], 1)
    Q = np.round(Q*2**S).astype(np.int32)
    for j in np.argsort(lit+r.normal(0, .35, n)): cv2.fillPoly(im, [Q[j]], ink(tone[j]), cv2.LINE_AA, S)
def tree(x, d, h, w, seed):
    r = np.random.default_rng(seed); sc = F/d; bx, by = proj(x, d); bx = float(bx); by = float(by)
    hp, wp = h*sc, w*sc; haze = min(1, d/330)
    ink = lambda v: int(np.clip(v+(208-v)*haze*.60, 0, 255))
    if bx+wp < -80 or bx-wp > W+80: return
    bare = r.uniform(.22, .30); cy = by-hp*(bare+(1-bare)*.50); ry = hp*(1-bare)*.52; rx = wp/2
    ls = float(np.clip(.10*sc, 1.35, 3.6)); big = hp > 300
    # sprays through the crown: a ragged ellipsoid, wider low down
    nC = 190 if hp > 600 else 120 if big else 62 if hp > 120 else 24
    C = []
    while len(C) < nC:
        q = r.uniform(-1, 1, 2); k = math.hypot(*q)
        if k > 1 or r.random() > .30+.75*k: continue
        C.append((bx+q[0]*rx*(1+.10*q[1])*r.uniform(.9, 1.06), cy+q[1]*ry, k))
    C = np.array(C); R = math.sqrt(rx*ry/nC)*1.32
    tone = lambda c: 134-40*(c[1]-cy)/ry-26*(c[0]-bx)/rx
    order = np.argsort(C[:, 1]*-1+r.normal(0, ry*.25, nC)); back, front = order[:int(nC*.45)], order[int(nC*.45):]
    for k in back: spray(C[k, 0], C[k, 1], R*r.uniform(.8, 1.25), ls, tone(C[k])-22, ink, r, .95)
    # trunk running up into the crown, with limbs rising to the sprays
    tw = max(1.3, .040*hp); topp = (bx+r.normal(0, .05)*hp, by-hp*.80); bark = 78
    tr, tws = limb((bx, by), topp, r.normal(0, .025), tw, tw*.16, ink(bark), r, 16)
    used = []
    for k in r.permutation(nC):
        c = C[k]; f = (by-c[1])/hp-.10-.30*abs(c[0]-bx)/rx
        if len(used) >= (17 if big else 9): break
        if f < bare*.92 or f > .72 or abs(c[0]-bx) < rx*.25 or any(abs(f-g_) < .022 for g_ in used): continue
        used.append(f); i = int(f/.80*15)
        w0 = max(1, tws[i]*r.uniform(.24, .42)); pts, _ = limb(tr[i], (c[0], c[1]), -np.sign(c[0]-bx)*r.uniform(-.02, .15), w0, max(.8, w0*.22), ink(bark-6), r)
        if hp > 200:
            for _ in range(3):
                j = r.integers(3, 8); e = pts[j]+r.normal(0, R*.8, 2)-[0, R*.4]; limb(pts[j], e, r.normal(0, .1), max(.8, w0*.3), .7, ink(bark), r, 5)
    if tw > 6:                                                   # bark: light on the left, furrows, shade on the right
        for i in range(12):
            p, q, ww = tr[i], tr[i+1], tws[i]
            for _ in range(int(ww*2.6)):
                o = r.uniform(-.48, .48); t0 = r.random(); L = r.uniform(.15, .55); e, g_ = p+(q-p)*t0, p+(q-p)*(t0+L)
                v = 196 if r.random() < .62-.95*o else 34
                cv2.line(im, (int((e[0]+o*ww)*16), int(e[1]*16)), (int((g_[0]+(o+r.normal(0, .03))*ww)*16), int(g_[1]*16)), v, 1, cv2.LINE_AA, 4)
        for _ in range(int(tw*5)):
            a = bx+r.normal(0, tw*.85); cv2.line(im, (int(a), int(by+r.uniform(-1, 9))), (int(a+r.normal(0, 3)), int(by-r.uniform(3, 13))), int(r.choice([64, 90, 200])), 1, cv2.LINE_AA)
    for k in front: spray(C[k, 0], C[k, 1], R*r.uniform(.7, 1.15), ls, tone(C[k]), ink, r, .95)
for t in sorted(T, key=lambda t: -t[1]): tree(*t)
if '--paint' in sys.argv: cv2.imwrite('/tmp/park-paint.png', im)

# ---------- pencil: the hero's treatment, with a second, broader pass for the soft tone ----------
src = cv2.medianBlur(im, 3).astype(np.float32)
def dodge(sig):
    b = cv2.GaussianBlur(255-src, (0, 0), sig); return (255-np.clip(src*255/np.maximum(255-b, 1), 0, 255))/255
d = np.clip((dodge(13)-.06)/.55, 0, 1)**.85
soft = cv2.GaussianBlur(dodge(90), (0, 0), 2.2); d = 1-(1-d)*(1-.42*np.clip((soft-.05)/.6, 0, 1))
x = np.linspace(0, 1, W)[None, :]; y = np.linspace(0, 1, H)[:, None]; wob = (noise(H, W, 6, 4, 21)-.5)
def fade(v, a):
    t = np.clip((v+wob*a*.9)/a, 0, 1); return t*t*(3-2*t)
d = d*fade(x-.01, .11)*fade(.99-x, .11)*fade(y-.01, .15)*fade(.99-y, .22)
ink = np.array([30, 34, 33]); out = 255*(1-d[..., None])+ink*d[..., None]
Image.fromarray(out.astype('uint8')).save(OUT, 'WEBP', quality=72, method=6)
print('Wrote', OUT)
