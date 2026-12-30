"""Draws the About page background: the view down a grassy hill in a Leeds park. It comes in two shapes,
wide (public/assets/leeds-park-in-pencil.webp) and tall, for phones (leeds-park-in-pencil-tall.webp).
The headline sits in the sky and the text on the foreground, so both are drawn very lightly.
The scene is modelled (ground, paths, trees), painted in grey, then put through the same colour-dodge
pencil treatment as the home page hero (scripts/make-pencil.py).
Run: python3 scripts/make-park.py && python3 scripts/make-park.py --tall
(needs numpy, opencv-python and Pillow)"""
import math, sys
import numpy as np, cv2
from PIL import Image
OUT = next((a for a in sys.argv[1:] if a.endswith('.webp')), 'public/assets/leeds-park-in-pencil'+('-tall' if '--tall' in sys.argv else '')+'.webp')
TALL = '--tall' in sys.argv
W, H, F, HOR, CX = (1000, 4200, 1100, 1130, 470) if TALL else (2400, 1900, 1500, 950, 1200)   # CX: the column straight ahead
EYE = 2.4
PLAY = .21   # how strongly the play park shows: 0 hides it, 1 draws it like everything else
rng = np.random.default_rng(7)

# ---------- ground: down to a valley floor at 130 m, up the far side, and a grassy shoulder on the right ----------
def ease(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
def ground(x, d):
    d = np.asarray(d, float); x = np.asarray(x, float)
    near = -9.5*(1-np.clip(1-d/130, 0, 1)**1.5); far = 10*ease((d-135)/115)
    shoulder = 7.6*ease((x-1)/30)*ease((d-6)/46)*(1-ease((d-76)/40))
    return near + far + shoulder + 0.25*np.sin(x*.07+d*.05)*np.clip(d/40, 0, 1)
def proj(x, d, z=0.0):
    return CX + F*x/d, HOR + F*(EYE-ground(x, d)-z)/d
def noise(h, w, cells, octs=4, seed=0, ax=1.0):
    cells = max(2, cells*w/2048); r = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); a = 1; tot = 0
    for o in range(octs):
        n = r.random((max(2, int(cells*2**o*h/w*ax))+1, int(cells*2**o)+1)).astype(np.float32)
        out += a*cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC); tot += a; a *= .55
    return out/tot

dist = np.full((H, W), np.nan, np.float32); top = np.full(W, H, int); u = (np.arange(W)-CX)/F
rows = np.arange(H)[:, None]
for d in np.concatenate([np.arange(.7, 5, .004), np.arange(5, 60, .05), np.arange(60, 330, .2)]):
    r = np.clip(HOR+F*(EYE-ground(u*d, d))/d, 0, H).astype(int)
    m = r < top
    if m.any():
        for c in np.nonzero(m)[0]: dist[r[c]:top[c], c] = d
        top = np.minimum(top, r)
land = ~np.isnan(dist); D = np.where(land, dist, 1e3); X = u[None, :]*D

# ---------- paths ----------
kd = [4, 14, 30, 50, 70, 90, 110, 130, 150, 175, 205, 240, 265]
kx = [1.7, -.6, -4.4, -9.4, -14.5, -19.5, -23, -23, -18, -8, 4, 13, 17]
def smooth(q, a, b):
    g = np.linspace(a[0], a[-1], 1200); v = np.interp(g, a, b)
    v = np.convolve(np.pad(v, 75, mode='edge'), np.hanning(151)/np.hanning(151).sum(), 'valid')
    return np.interp(q, g, v)
xc = smooth(D, kd, kx); slope = np.gradient(smooth(np.arange(0, 330.), kd, kx)); sl = np.interp(D, np.arange(0, 330.), slope)
e1 = np.abs(X-xc)/np.sqrt(1+sl**2) - 1.75
e2 = np.abs(D-(134+4*np.sin(X/28)+.08*X)) - 1.5
xb = np.interp(D, [36, 40, 43.5, 47, 53, 60, 68, 76], [-5.9, -2.5, 2.5, 6.4, 9.2, 11, 12.4, 13.5]); e3 = np.where((D > 37) & (D < 75), np.abs(X-xb)/1.8-.75, 9)   # the way up to the play park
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
T = [(-10.2, 13, 17, 15, 1), (14.4, 17, 18, 15.5, 22),                       # overhanging, trunks out of the picture
     (4.2, 53, 21.5, 17.5, 3), (.2, 58, 17, 12, 4),                          # the big pair beside the path
     (17.6, 67, 9.5, 8.5, 5), (10.5, 84, 12, 9, 6), (24, 92, 12, 11, 7), (39, 88, 12.5, 14, 8), (52, 100, 14, 14, 9), (64, 96, 12, 13, 10)]
r = np.random.default_rng(5)
for i, d in enumerate([25, 31, 37.5, 44, 51, 58, 66, 74, 83, 92, 102]):         # the line of trees down the left
    T.append((float(np.interp(d, kd, kx))-r.uniform(5.2, 6.8), d, r.uniform(10.5, 13.5), r.uniform(7.5, 9.5), 30+i))
for i in range(12):
    d = r.uniform(118, 215); x = r.uniform(-.62, .5)*d
    if abs(x-np.interp(d, kd, kx)) > 7: T.append((x, d, r.uniform(11, 16), r.uniform(9, 13), 60+i))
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
P = int(190000*W*H/(2048*1100)); px = rng.integers(0, W, P); py = rng.integers(0, H, P); ok = land[py, px] & ~path[py, px]
px, py = px[ok], py[ok]; o = np.argsort(py); px, py = px[o], py[o]
for a, b in zip(px, py):
    d = D[b, a]; L = min(24, 170/d)*rng.uniform(.6, 1.4)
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
    ls = float(np.clip(.10*sc, 1.35, 3.6 if d > 20 else 4.6)); big = hp > 300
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
def wall():
    """The long brick wall on the brow."""
    global wm
    n = 60; xs = np.linspace(22.5, 56, n); ds = np.linspace(66, 58, n); r = np.random.default_rng(3)
    lo = np.array([proj(x, d, -.2) for x, d in zip(xs, ds)]); hi = np.array([proj(x, d, 2.3) for x, d in zip(xs, ds)])
    k = np.linspace(0, 1, n)[:, None]; hi = hi[0]+(hi[-1]-hi[0])*k
    cv2.fillPoly(im, [np.round(np.vstack([lo, hi[::-1]])*16).astype(np.int32)], 178, cv2.LINE_AA, 4)
    wm = np.zeros((H, W), np.float32); cv2.fillPoly(wm, [np.round(np.vstack([lo, hi[::-1]])*16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
    for c in np.linspace(0, 1, 11):
        L = lo+(hi-lo)*c
        for i in range(n-1):
            if c in (0, 1) or r.random() < .72: cv2.line(im, tuple(int(q*16) for q in L[i]), tuple(int(q*16) for q in L[i+1]), 70 if c == 1 else int(r.uniform(95, 140)), 1, cv2.LINE_AA, 4)
    for _ in range(420):
        i = r.integers(0, n); c = r.integers(0, 10)/10; p, q = lo[i]+(hi[i]-lo[i])*c, lo[i]+(hi[i]-lo[i])*(c+.1); j = r.uniform(-5, 5)
        cv2.line(im, (int((p[0]+j)*16), int(p[1]*16)), (int((q[0]+j)*16), int(q[1]*16)), int(r.uniform(105, 150)), 1, cv2.LINE_AA, 4)
    cv2.line(im, tuple(int(q) for q in lo[0]), tuple(int(q) for q in hi[0]), 90, 1, cv2.LINE_AA)
    im[land & (D < 57)] = bare_ground[land & (D < 57)]
done = False; bare_ground = im.copy()
for t in sorted(T, key=lambda t: -t[1]):
    if t[1] < 62 and not done: wall(); done = True
    tree(*t)
    hid = land & (D < t[1]-4); im[hid & (D < 80)] = bare_ground[hid & (D < 80)]          # nearer ground hides what stands behind it

# ---------- the play park: a faint outline only, seen through the trees at the end of the wall ----------
play = np.zeros((H, W), np.float32); PAD = 0
def pl(*pts, w=1.5):
    q = [proj(x, d, PAD-ground(x, d)+z) for x, d, z in pts]      # everything stands on one level pad
    for a, b in zip(q, q[1:]): cv2.line(play, tuple(int(v*16) for v in a), tuple(int(v*16) for v in b), 1.0, 2 if w > 1.5 else 1, cv2.LINE_AA, 4)
def net(x, d, R, h):                                       # spider web climbing frame
    base = [(x+R*math.cos(a), d+R*math.sin(a)) for a in np.linspace(.3, .3+2*math.pi, 7)]
    pl((x, d, 0), (x, d, h+.25), w=2)
    for a, b in base[:-1]: pl((x, d, h), (a, b, 0))
    for k in (.2, .4, .6, .8): pl(*[(x+(a-x)*k, d+(b-d)*k, h*(1-k)) for a, b in base])
def swings(x, d, w, h):
    for e in (0, w): pl((x+e-.7, d-.6, 0), (x+e, d, h), (x+e+.7, d+.6, 0), w=2)
    pl((x, d, h), (x+w, d, h), w=2)
    for k, sw in ((.25, .35), (.68, -.25)):
        a = x+w*k; pl((a, d, h), (a+sw, d, .55), (a+sw+.5, d, .55), (a+.5, d, h))
def slide(x, d, h):
    for e in (0, 1.1): pl((x+e, d, 0), (x+e, d, h+1.0), w=2)
    pl((x-.15, d, h+1.0), (x+.55, d, h+1.75), (x+1.25, d, h+1.0), (x-.15, d, h+1.0)); pl((x, d, h), (x+1.1, d, h))
    for z in np.arange(.4, h, .4): pl((x, d, z), (x+1.1, d, z))
    pl((x+1.1, d, h), (x+2.0, d, h*.62), (x+3.1, d, .35), (x+3.6, d, .3), w=2); pl((x+1.1, d, h+.35), (x+2.1, d, h*.62+.35), (x+3.6, d, .6))
PAD = float(ground(12, 73)); swings(9.4, 73, 4.2, 2.7); PAD = float(ground(17, 74)); net(17.4, 74, 2.5, 4.6); PAD = float(ground(21, 72)); slide(20.8, 72, 1.9)
play[land & (D < 66)] = 0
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
Y = np.arange(H)[:, None]; Xp = np.arange(W)[None, :]
def step(v, a, b): return ease((v+wob*(b-a)*.8-a)/(b-a))
if TALL: sky, words = .10+.90*step(Y, 640, 960), 1-.82*step(Y, 1400, 1610)
else:                                                     # leaves still frame the corners of the sky
    q = np.sqrt(((Xp-CX)/1010)**2+((Y-300)/330)**2)+wob*.35; sky = .05+.95*ease((q-.86)/.36); words = 1-.84*step(Y, 1215, 1375)
vignette = sky*words*fade(y+.004, .03); d = d*vignette
brick = .20+.10*(noise(H, W, 160, 2, 31, 3)-.5)*2; d = np.where((wm > .5) & (im < 250), 1-(1-d)*(1-np.clip(brick, 0, 1)*wm*vignette), d)
d = 1-(1-d)*(1-PLAY*np.clip(cv2.GaussianBlur(play, (0, 0), .6)*1.3, 0, 1)*(1-.5*d))
ink = np.array([30, 34, 33]); out = 255*(1-d[..., None])+ink*d[..., None]
Image.fromarray(out.astype('uint8')).save(OUT, 'WEBP', quality=72, method=6)
print('Wrote', OUT)
