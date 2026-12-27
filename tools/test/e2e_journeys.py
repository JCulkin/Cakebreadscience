# End-to-end journey & 390px mobile layout tests for Cakebread Science.
# Runs automatically in GitHub Actions (.github/workflows/check.yml) with fakefb.js.
# Local run (requires Playwright):
#   python -m http.server 8765  (in one terminal)
#   python tools/test/e2e_journeys.py
import asyncio
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright

BASE = 'http://127.0.0.1:8765'
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fakefb.js'), encoding='utf-8').read()
USER = {'uid': 'u1', 'displayName': 'Tess Ten', 'email': 't@x.com'}


async def launch_browser(p):
    try:
        return await p.chromium.launch()
    except Exception:
        for exe in (
            r'C:\Program Files\Google\Chrome\Application\chrome.exe',
            r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
            r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        ):
            if os.path.isfile(exe):
                return await p.chromium.launch(executable_path=exe)
        raise

MOBILE_PAGES = [
    '/',
    '/today/',
    '/Flashcards/',
    '/quiz/quiz.html',
    '/quiz/practice.html',
    '/specifications/science.html',
    '/specifications/maths.html',
    '/lessons/',
    '/printables/',
    '/interactive/',
    '/interactive/living-cell/',
    '/interactive/respiration-lab/',
    '/interactive/carbon-allotropes/',
]


async def make_context(browser, viewport, user=USER):
    ctx = await browser.new_context(viewport=viewport)

    async def route_handler(route):
        url = route.request.url
        if url.startswith(BASE):
            return await route.continue_()
        body = FAKE if 'firebase-app' in url else ''
        await route.fulfill(status=200, body=body, content_type='application/javascript')

    await ctx.route('**/*', route_handler)
    pg = await ctx.new_page()
    await pg.goto(BASE + '/404.html')
    await pg.evaluate(
        """u => {
            localStorage.clear();
            localStorage.setItem('__fake_db', JSON.stringify({
                fs: { users: { u1: { displayName: 'Tess Ten', email: 't@x.com', year: 10 } } },
                rt: { gameAccess: { u1: { status: 'approved', games: 'approved' }, adm: { status: 'approved', games: 'approved' } } }
            }));
            if (u) {
                localStorage.setItem('__fake_user', JSON.stringify(u));
                localStorage.setItem('cbs.games.ok2', JSON.stringify({ uid: u.uid, games: 'approved' }));
            }
        }""",
        user,
    )
    return ctx, pg


def filter_errs(errs):
    return [
        e for e in errs
        if 'is not defined' not in e or not any(k in e for k in ('Chart', 'p5', 'THREE', 'Phaser', 'JSZip'))
    ]


async def main():
    failures = []

    def check(cond, msg):
        if not cond:
            failures.append(msg)
            print('  FAIL:', msg)
            if os.environ.get('GITHUB_ACTIONS') == 'true':
                print(f'::error::E2E journey failed: {msg}')
        else:
            print('  OK:', msg)

    async with async_playwright() as p:
        browser = await launch_browser(p)

        # ---------- 1. Desktop Functional Journeys ----------
        print('=== Desktop Functional Journeys (1280x800) ===')
        ctx, pg = await make_context(browser, {'width': 1280, 'height': 800})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:140]))

        # 1a. Flashcards Family Quiz modal opens and populates
        errs.clear()
        await pg.goto(BASE + '/Flashcards/?notour=1', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(1200)
        await pg.click('button:has-text("Family Quiz")')
        await pg.wait_for_timeout(400)
        fq_open = await pg.evaluate("() => document.getElementById('family-screen')?.classList.contains('open') || false")
        fq_cards = await pg.evaluate("() => document.querySelectorAll('#familyCards > *').length")
        check(not filter_errs(errs) and fq_open and fq_cards >= 1,
              f'Flashcards Family Quiz opens with cards (open={fq_open}, cards={fq_cards}, errs={filter_errs(errs)})')

        # 1b. Worksheet cross-layer top bar renders cleanly (sheet-links.js)
        errs.clear()
        await pg.goto(BASE + '/printables/worksheets/biology/ks4/1_living_organisms.html', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(800)
        has_bar = await pg.evaluate("() => !!document.querySelector('.cbs-home-bar')")
        check(not filter_errs(errs) and has_bar,
              f'Worksheet sheet-links.js renders without errors (bar={has_bar}, errs={filter_errs(errs)})')

        # 1c. Ionic & Covalent Bonding Mark Scheme renders all IONIC diagrams (incl. Li2O & CaF2)
        errs.clear()
        await pg.goto(BASE + '/printables/booklets/chemistry/ionic-covalent-bonding_ms.html', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(1000)
        ionic_stats = await pg.evaluate("""() => {
            const els = [...document.querySelectorAll('[data-ionic]')];
            const svgs = els.filter(el => el.querySelector('svg')).length;
            return { total: els.length, svgs };
        }""")
        check(not filter_errs(errs) and ionic_stats['total'] > 0 and ionic_stats['svgs'] == ionic_stats['total'],
              f'Ionic Bonding MS renders all IONIC SVGs ({ionic_stats}, errs={filter_errs(errs)})')

        # 1d. Lessons hub frozen Class Slides links point to deck.html#present
        errs.clear()
        await pg.goto(BASE + '/lessons/', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(1000)
        bad_slides = await pg.evaluate("""() => {
            return [...document.querySelectorAll('a[href^="/lessons/"]')]
                .filter(a => /Class Slides/i.test(a.textContent || ''))
                .map(a => a.getAttribute('href') || '')
                .filter(h => !h.includes('deck.html#present'));
        }""")
        check(not filter_errs(errs) and len(bad_slides) == 0,
              f'Lessons hub Class Slides links target deck.html#present (bad={bad_slides[:3]}, errs={filter_errs(errs)})')

        # 1e. Frozen Bio 1b kingdom-quiz loads all images cleanly
        errs.clear()
        bio1b = sorted(d.name for d in (Path(__file__).resolve().parents[2] / "lessons/biology/1b").glob('v*') if d.is_dir())[-1]
        await pg.goto(BASE + f'/lessons/biology/1b/{bio1b}/deck.html', wait_until='load', timeout=20000)
        await pg.wait_for_timeout(1200)
        kq_imgs = await pg.evaluate("""() => {
            const imgs = [...document.querySelectorAll('[data-comp="kingdom-quiz"] img')];
            const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
            return { total: imgs.length, broken };
        }""")
        check(not filter_errs(errs) and kq_imgs['total'] > 0 and len(kq_imgs['broken']) == 0,
              f'Bio 1b frozen kingdom-quiz images load ({kq_imgs}, errs={filter_errs(errs)})')

        # 1f. Practice question renders with zero leaked data-ok attributes
        errs.clear()
        await pg.goto(BASE + '/quiz/practice.html?point=P7.8&n=5', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(1200)
        leaked_ok = await pg.evaluate("() => document.querySelectorAll('[data-ok]').length")
        check(not filter_errs(errs) and leaked_ok == 0,
              f'Practice loads cleanly with no data-ok leak (leaked={leaked_ok}, errs={filter_errs(errs)})')

        # 1g. Set Work missing ?id= handled safely
        errs.clear()
        await pg.goto(BASE + '/work/', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(800)
        check(not filter_errs(errs), f'Set Work handles missing ?id= without errors (errs={filter_errs(errs)})')

        # 1h. Staging Review classifies checked items properly
        errs.clear()
        await pg.goto(BASE + '/staging-review/#other', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(1000)
        has_checked_filter = await pg.evaluate("""() => {
            return [...document.querySelectorAll('#filters .fbtn')].some(b => /Checked/i.test(b.textContent || ''));
        }""")
        check(not filter_errs(errs) and has_checked_filter,
              f'Staging Review Other tab shows Checked items cleanly (hasChecked={has_checked_filter}, errs={filter_errs(errs)})')

        # 1i. Shared school-PC sign-out isolation
        errs.clear()
        await pg.goto(BASE + '/today/?notour=1', wait_until='domcontentloaded', timeout=20000)
        await pg.wait_for_timeout(1000)
        await pg.evaluate("""() => {
            localStorage.setItem('cbs.plain', '1');
            localStorage.setItem('cbs.adventurer.nick', 'OldPupil');
            localStorage.setItem('cbs.year.cache', JSON.stringify({ uid: 'u1', year: 10 }));
        }""")
        await pg.click('button.out')
        await pg.wait_for_timeout(600)
        leaked_keys = await pg.evaluate("""() => {
            return ['cbs.plain', 'cbs.adventurer.nick', 'cbs.year.cache'].filter(k => localStorage.getItem(k) !== null);
        }""")
        check(len(leaked_keys) == 0, f'Sign-out clears shared-PC keys (remaining={leaked_keys})')

        await ctx.close()

        # ---------- 2. Phone 390x844 Overflow & Control-Overlap Gate ----------
        print('=== Phone 390x844 Layout, Overflow & Overlap Gate ===')
        mctx, mpg = await make_context(browser, {'width': 390, 'height': 844})
        merrs = []
        mpg.on('pageerror', lambda e: merrs.append(str(e)[:140]))

        for path in MOBILE_PAGES:
            merrs.clear()
            await mpg.goto(BASE + path, wait_until='domcontentloaded', timeout=20000)
            await mpg.wait_for_timeout(900)
            overflow = await mpg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
            check(not filter_errs(merrs) and overflow <= 2,
                  f'390px {path} clean & no horizontal overflow (overflow={overflow}px, errs={filter_errs(merrs)})')

            if path in ('/interactive/living-cell/', '/interactive/respiration-lab/'):
                key_sel = '.mol-key' if 'living-cell' in path else '.atom-key'
                boxes = await mpg.evaluate("""keySel => {
                    const r = s => {
                        const el = document.querySelector(s);
                        if (!el) return null;
                        const b = el.getBoundingClientRect();
                        return { x: b.left, y: b.top, r: b.right, b: b.bottom };
                    };
                    return { home: r('.cbs-home-float'), dock: r('.hud-bottom'), key: r(keySel) };
                }""", key_sel)
                home, dock, key = boxes['home'], boxes['dock'], boxes['key']
                home_overlap = bool(
                    home and dock and not (home['r'] <= dock['x'] or home['x'] >= dock['r'] or home['b'] <= dock['y'] or home['y'] >= dock['b'])
                )
                key_overlap = bool(key and dock and key['b'] > dock['y'])
                check(home and dock and not home_overlap and not key_overlap,
                      f'390px {path} zero HUD overlap (home={home}, key={key}, dock={dock})')

            if path == '/interactive/carbon-allotropes/':
                dup_bars = await mpg.evaluate("() => document.querySelectorAll('.cbs-home-bar').length")
                check(dup_bars == 0, f'390px {path} single header bar (cbs-home-bar count={dup_bars})')

        await mctx.close()
        await browser.close()

    if failures:
        print(f'\nE2E JOURNEYS FAILED ({len(failures)} failure(s))')
        sys.exit(1)
    print('\nE2E JOURNEYS OK: all desktop journeys and 390px mobile layout checks passed.')


asyncio.run(main())
