# Smoke test: opens ~60 pages signed in / as admin / signed out with a fake Firebase (fakefb.js) and prints any page errors.
# Run from the repo root: node tools/serve_local.js 8765  (in one terminal), then: py tools/test/smoke.py   (~2 min)
# Needs: py -m pip install playwright (uses bundled Chromium or local Chrome/Edge automatically)
import asyncio, os, sys
from playwright.async_api import async_playwright
B=(sys.argv[1].rstrip('/') if len(sys.argv)>1 else 'http://127.0.0.1:8765'); FAKE=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'fakefb.js'),encoding='utf-8').read()
PAGES=['/','/404.html','/today/','/breadventure/','/breadventure/adventurer-home.html','/breadventure/adventurer-mission.html',
'/breadventure/adventurer-map.html','/breadventure/adventurer-wardrobe.html','/breadventure/adventurer-create.html','/breadventure/adventurer-stats.html','/quiz/quiz.html',
'/quiz/practice.html','/quiz/reports.html','/quiz/diagram-lab.html','/Flashcards/','/printables/booklets/','/printables/booklets/biology-6-markers/','/printables/booklets/chemistry-6-markers/','/specifications/science.html','/specifications/biology.html',
'/specifications/chemistry.html','/specifications/physics.html','/specifications/maths.html','/leaderboards/','/admin/','/admin/review.html','/admin/study-guide.html','/admin/showcase.html','/guide/?id=x','/quiz/practice.html?subs=C1a,C1.37&n=15','/interactive/elements-game/','/interactive/cell-game/',
'/interactive/typing-game/','/interactive/living-cell/','/interactive/dc-circuits/','/interactive/motion-forces/','/interactive/rates-lab/','/interactive/photosynthesis-lab/','/interactive/optics-lab/','/interactive/radioactivity-lab/','/interactive/balancing-equations/','/interactive/breathing-heart/','/interactive/review/','/lessons/','/lessons/chemistry/1f/draft/','/lessons/chemistry/1f/draft/deck.html#present','/play/','/work/?id=x','/Elevenstudents/','/Elevenstudents/Games/snake.html',
'/printables/worksheets/science.html','/printables/','/interactive/physics-long-answer/','/interactive/physics-equations/','/how-to-use/','/research/','/ai-use/','/lessons/diff/','/staging-review/','/test.html','/mascot/']
USER={'uid':'u1','displayName':'Tess Ten','email':'t@x.com'}; ADMIN={'uid':'adm','displayName':'T','email':'culkincakebread@gmail.com'}
async def launch_browser(p):
  try: return await p.chromium.launch()
  except Exception:
    for exe in (r'C:\Program Files\Google\Chrome\Application\chrome.exe',r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'):
      if os.path.isfile(exe): return await p.chromium.launch(executable_path=exe)
    raise
async def main():
  async with async_playwright() as p:
    b=await launch_browser(p)
    total_bad=0
    for label,u in (('signed in',USER),('admin',ADMIN),('signed out',None)):
      ctx=await b.new_context(viewport={'width':1300,'height':900})
      async def rt(route):
        x=route.request.url
        if x.startswith(B): return await route.continue_()
        await route.fulfill(status=200,body=FAKE if 'firebase-app' in x else '',content_type='application/javascript')
      await ctx.route('**/*',rt)
      pg=await ctx.new_page(); await pg.goto(B+'/404.html')
      await pg.evaluate("u=>{localStorage.clear();localStorage.setItem('__fake_db',JSON.stringify({fs:{users:{u1:{displayName:'Tess Ten',email:'t@x.com',year:10}}},rt:{gameAccess:{u1:{status:'approved',games:'approved'},adm:{status:'approved',games:'approved'}}}}));if(u){localStorage.setItem('__fake_user',JSON.stringify(u));localStorage.setItem('cbs.games.ok2',JSON.stringify({uid:u.uid,games:'approved'}));}}",u)
      bad=0
      for path in PAGES:
        errs=[]; pg.on('pageerror',h:=lambda e:errs.append(str(e)[:110]))
        for attempt in range(2):
          errs.clear()
          try: await pg.goto(B+path,wait_until='domcontentloaded',timeout=35000); await pg.wait_for_timeout(1200); break
          except Exception as e:
            if attempt==0 and 'Timeout' in str(e): continue
            errs.append('LOAD '+str(e)[:60]); break
        pg.remove_listener('pageerror',h)
        errs=[e for e in errs if 'is not defined' not in e or not any(k in e for k in ('Chart','p5','THREE','Phaser','JSZip'))]
        if errs:
          bad+=1; print(f'[{label}] {path}: {errs[:2]}')
          if os.environ.get('GITHUB_ACTIONS')=='true': print(f'::error::Smoke [{label}] {path}: {errs[0]}')
      total_bad+=bad; print(label,'done, pages with errors:',bad); await ctx.close()
    await b.close()
    if total_bad: sys.exit(1)
asyncio.run(main())
