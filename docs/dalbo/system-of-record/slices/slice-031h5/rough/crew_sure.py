"""crew.py's answers for this computer, 24 times over, each beside how far luck alone could move it. python3 -I -B crew_sure.py"""
import importlib.util, sys, math
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
sp = importlib.util.spec_from_file_location("crew", Path(__file__).with_name("crew.py")); crew = importlib.util.module_from_spec(sp); sys.modules["crew"] = crew; sp.loader.exec_module(crew)
R = 24; C = (2, 3, 5, 8)
def one(a): p, c, s = a; return a, crew.play(s, c, 13, **crew.P[p])
if __name__ == "__main__":
    with ProcessPoolExecutor(6) as ex: got = dict(ex.map(one, [(p, c, s) for p in crew.P for c in C for s in range(R)], chunksize=4))
    def ms(p, c, k): x = [got[p, c, s][k] for s in range(R)]; x = [y for y in x if y == y]; m = sum(x) / len(x); return m, math.sqrt(sum((y - m) ** 2 for y in x) / (len(x) - 1) / len(x))
    a, b, d = crew.P
    for c in C:
        print(f"{c} clankers, busy {ms(a, c, 'busy')[0]:.0%}")
        for name, x, y in (("most 9, then 7, for today's", b, a), ("quick runs past, for not", d, b)):
            print("   ", name.ljust(28), "  ".join(f"{k} {ms(y,c,k)[0]:.1f} to {ms(x,c,k)[0]:.1f} ({ms(x,c,k)[0]-ms(y,c,k)[0]:+.1f}, luck {2*math.hypot(ms(x,c,k)[1], ms(y,c,k)[1]):.1f})" for k in ("landing", "long", "short", "dev")))
