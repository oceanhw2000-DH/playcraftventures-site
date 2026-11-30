"""Generate Launch colour overrides from the compiled app CSS + podcast.css (app bundle stays unedited).
Hue-based remap: violet/purple/indigo/pink -> coin gold, cyan/sky/blue/teal -> sunrise amber,
near-black neutrals -> deep space navy, Tailwind grays/white -> warm off-whites. Alpha is preserved.
Usage: python3 gen_theme.py  (rewrites the GENERATED block inside ../launch.css)"""
import re, colorsys, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
EXACT = {  # neutrals
    (10, 10, 15): (7, 11, 22), (13, 13, 20): (10, 16, 32), (19, 19, 26): (15, 22, 41), (16, 16, 24): (13, 19, 36),
    (209, 213, 219): (221, 214, 200), (156, 163, 175): (185, 178, 164), (107, 114, 128): (150, 143, 131), (255, 255, 255): (246, 241, 231),
}
def remap(r, g, b):
    if (r, g, b) in EXACT: return EXACT[(r, g, b)]
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255); h *= 360
    if s < 0.35 or l < 0.18 or l > 0.9: return None
    if 245 <= h <= 335:   nh, ns, lo, hi = 42, 0.88, 0.42, 0.84   # violet family -> gold
    elif 170 <= h < 245:  nh, ns, lo, hi = 26, 0.95, 0.56, 0.8   # cyan/blue family -> sunrise amber
    else: return None
    nr, ng, nb = colorsys.hls_to_rgb(nh / 360, min(hi, max(lo, l)), ns)
    return round(nr * 255), round(ng * 255), round(nb * 255)

HEX = re.compile(r'#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b')
RGB = re.compile(r'rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)\s*(?:([,/])\s*([^)]+))?\)')
def sub_value(v):
    changed = [False]
    def fhex(m):
        x = m.group(1)
        if len(x) in (3, 4): x = ''.join(c * 2 for c in x)
        r, g, b = int(x[0:2], 16), int(x[2:4], 16), int(x[4:6], 16); a = x[6:8]
        n = remap(r, g, b)
        if not n: return m.group(0)
        changed[0] = True; return '#%02x%02x%02x%s' % (*n, a)
    def frgb(m):
        n = remap(int(m.group(1)), int(m.group(2)), int(m.group(3)))
        if not n: return m.group(0)
        changed[0] = True
        if m.group(4): return 'rgba(%d,%d,%d,%s)' % (*n, m.group(5).strip()) if m.group(4) == ',' else 'rgb(%d %d %d / %s)' % (*n, m.group(5).strip())
        return 'rgb(%d,%d,%d)' % n
    v = HEX.sub(fhex, v); v = RGB.sub(frgb, v)
    return v, changed[0]

def rules(css):
    """yield (at_prelude or None, selector, body) for flat rules, one level of @media nesting; skips @keyframes/@font-face."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S); i = 0; n = len(css)
    def block(j):
        d = 0
        for k in range(j, n):
            if css[k] == '{': d += 1
            elif css[k] == '}':
                d -= 1
                if d == 0: return k
        return n
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        pre = css[i:j].strip(); k = block(j)
        if pre.startswith('@media') or pre.startswith('@supports'):
            inner = css[j + 1:k]
            for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', inner): yield pre, sel.strip(), body
        elif not pre.startswith('@'):
            yield None, pre, css[j + 1:k]
        i = k + 1

def gen(path):
    out = []
    for at, sel, body in rules(open(path).read()):
        decls = []
        for d in body.split(';'):
            if ':' not in d: continue
            prop, val = d.split(':', 1)
            if 'mask' in prop: continue  # never touch masks (resetting the shorthand drops mask-composite)
            nv, ch = sub_value(val)
            if ch: decls.append('%s:%s' % (prop.strip(), nv.strip()))
        if not decls: continue
        sels = ','.join('html.pcv-launch ' + s.strip() if not s.strip().startswith(('html', ':root')) else s.strip() for s in sel.split(','))
        r = '%s{%s}' % (sels, ';'.join(decls))
        out.append('%s{%s}' % (at, r) if at else r)
    return out

lines = gen(os.path.join(ROOT, 'assets', 'index-0V_UXdEG.css')) + gen(os.path.join(ROOT, 'podcast.css'))
block = '/* GENERATED:BEGIN (src/gen_theme.py) */\n' + '\n'.join(lines) + '\n/* GENERATED:END */'
p = os.path.join(HERE, '..', 'launch.css'); css = open(p).read()
css = re.sub(r'/\* GENERATED:BEGIN.*?GENERATED:END \*/', lambda m: block, css, flags=re.S) if 'GENERATED:BEGIN' in css else css + '\n' + block + '\n'
open(p, 'w').write(css); print(len(lines), 'override rules')
