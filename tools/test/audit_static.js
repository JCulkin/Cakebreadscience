#!/usr/bin/env node
/* Fast whole-site static bug-catcher for Cakebread Science (~2s, zero npm deps).
   Wired into .git/hooks/pre-push and .github/workflows/check.yml so common bug classes
   (syntax errors, missing JSON/image/component refs, CBSNet.fsGet misuse, regressions,
   unblocked staging-review pages) fail immediately before pushing.
   Run: node tools/test/audit_static.js */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'recipes', 'family', '.claude', '.gemini']);
const errors = [];
const warn = [];

function rel(p) {
  return path.relative(ROOT, p).replace(/\\/g, '/');
}

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name) || ent.name.startsWith('_tmp_')) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function fail(cat, file, msg) {
  errors.push(`[${cat}] ${file}: ${msg}`);
}

const allFiles = walk(ROOT);
const jsFiles = allFiles.filter(f => f.endsWith('.js') && !rel(f).startsWith('tools/'));
const toolJsFiles = allFiles.filter(f => f.endsWith('.js') && rel(f).startsWith('tools/'));
const htmlFiles = allFiles.filter(f => f.endsWith('.html') && !rel(f).startsWith('tools/') && !rel(f).startsWith('admin/templates/'));
const jsonFiles = allFiles.filter(f => f.endsWith('.json') && !rel(f).startsWith('tools/'));

/* 1. JS syntax check across all site & tool .js files */
for (const f of [...jsFiles, ...toolJsFiles]) {
  const src = fs.readFileSync(f, 'utf8').replace(/^#!.*\r?\n/, '');
  try {
    new Function(src);
  } catch (e) {
    fail('JS-SYNTAX', rel(f), e.message);
  }
}

/* 2. Inline <script> syntax check across all site .html files */
const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  let m, idx = 0;
  while ((m = scriptRe.exec(html)) !== null) {
    idx++;
    const attrs = m[1] || '';
    const body = (m[2] || '').trim();
    if (!body) continue;
    if (/\bsrc\s*=/.test(attrs)) continue;
    if (/type\s*=\s*["'](application\/|text\/|module|importmap)/i.test(attrs)) continue;
    try {
      new Function(body);
    } catch (e) {
      fail('HTML-SCRIPT', rel(f), `inline script #${idx}: ${e.message}`);
    }
  }
}

/* 3. JSON validity check */
for (const f of jsonFiles) {
  try {
    JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    fail('JSON', rel(f), e.message);
  }
}

/* 4. Exam Bank manifest & mark-sum integrity */
(function checkExamBank() {
  const dir = path.join(ROOT, 'lessons/assets/exam-bank');
  const manPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manPath)) return;
  const man = JSON.parse(fs.readFileSync(manPath, 'utf8'));
  const listed = new Set((man.topics || []).map(t => t.file).filter(Boolean));
  const onDisk = fs.readdirSync(dir).filter(n => /^[BCP]\d+[a-z0-9]*\.json$/i.test(n));
  for (const name of listed) {
    if (!fs.existsSync(path.join(dir, name))) {
      fail('EXAM-BANK', 'lessons/assets/exam-bank/manifest.json', `lists missing file "${name}"`);
    }
  }
  for (const name of onDisk) {
    if (!listed.has(name)) {
      fail('EXAM-BANK', 'lessons/assets/exam-bank/manifest.json', `file "${name}" exists on disk but is missing from manifest.json`);
    }
  }
  for (const name of onDisk) {
    const p = path.join(dir, name);
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    const qs = data.questions || [];
    const topicMeta = (man.topics || []).find(t => t.file === name);
    if (topicMeta && typeof topicMeta.questions === 'number' && topicMeta.questions !== qs.length) {
      fail('EXAM-BANK', 'lessons/assets/exam-bank/manifest.json', `${name}: manifest lists ${topicMeta.questions} questions, file has ${qs.length}`);
    }
    let fileMarks = 0;
    for (const q of qs) {
      if (Array.isArray(q.parts)) {
        const partSum = q.parts.reduce((s, pt) => s + (Number(pt.marks) || 0), 0);
        fileMarks += partSum;
        if (typeof q.marks === 'number' && partSum !== q.marks) {
          fail('EXAM-BANK', `lessons/assets/exam-bank/${name}`, `${q.id}: total marks (${q.marks}) != sum of part marks (${partSum})`);
        }
        for (const pt of q.parts) {
          const pts = (pt.markScheme && Array.isArray(pt.markScheme.points)) ? pt.markScheme.points : (Array.isArray(pt.mp) ? pt.mp : null);
          if (!pts) {
            fail('EXAM-BANK', `lessons/assets/exam-bank/${name}`, `${q.id}(${pt.label || pt.l || ''}): missing markScheme.points array`);
          } else if (typeof pt.marks === 'number' && pt.marks > 0 && pts.length < pt.marks) {
            fail('EXAM-BANK', `lessons/assets/exam-bank/${name}`, `${q.id}(${pt.label || pt.l || ''}): marks=${pt.marks} but only ${pts.length} marking point(s)`);
          }
        }
      } else if (Array.isArray(q.mp) && typeof q.marks === 'number' && q.marks > 0 && q.mp.length < q.marks) {
        fileMarks += q.marks;
        fail('EXAM-BANK', `lessons/assets/exam-bank/${name}`, `${q.id}: marks=${q.marks} but only ${q.mp.length} marking point(s)`);
      }
    }
    if (topicMeta && typeof topicMeta.marks === 'number' && topicMeta.marks !== fileMarks) {
      fail('EXAM-BANK', 'lessons/assets/exam-bank/manifest.json', `${name}: manifest lists ${topicMeta.marks} marks, file sums to ${fileMarks}`);
    }
  }
})();

/* 5. bio.js kingdom-quiz images & chem.js IONIC references */
(function checkLessonAssets() {
  const bioPath = path.join(ROOT, 'lessons/assets/bio.js');
  if (fs.existsSync(bioPath)) {
    const bioSrc = fs.readFileSync(bioPath, 'utf8');
    const imgDir = path.join(ROOT, 'lessons/biology/1b/img');
    const qm = bioSrc.match(/const\s+QUIZ\s*=\s*\[([\s\S]*?)\];/);
    if (qm && fs.existsSync(imgDir)) {
      for (const m of qm[1].matchAll(/\[\s*['"]([^'"]+)['"]\s*,/g)) {
        const fn = m[1].endsWith('.webp') ? m[1] : `${m[1]}.webp`;
        if (!fs.existsSync(path.join(imgDir, fn))) {
          fail('BIO-IMG', 'lessons/assets/bio.js', `kingdom-quiz image missing: lessons/biology/1b/img/${fn}`);
        }
      }
    }
  }

  const chemPath = path.join(ROOT, 'lessons/assets/chem.js');
  if (fs.existsSync(chemPath)) {
    const chemSrc = fs.readFileSync(chemPath, 'utf8');
    const mIonic = chemSrc.match(/var\s+IONIC\s*=\s*\{([\s\S]*?)\n\s*\};/);
    if (mIonic) {
      const ionicKeys = new Set();
      for (const km of mIonic[1].matchAll(/(?:^|\n)\s*['"]?([A-Za-z0-9_]+)['"]?\s*:\s*\{/g)) {
        ionicKeys.add(km[1]);
      }
      const ionicTargets = htmlFiles.filter(f => {
        const r = rel(f);
        return r.startsWith('printables/') || r.startsWith('lessons/');
      });
      for (const f of ionicTargets) {
        const html = fs.readFileSync(f, 'utf8');
        for (const tm of html.matchAll(/data-comp\s*=\s*["']ionic["'][^>]*>/gi)) {
          const tag = tm[0];
          const dm = tag.match(/data-(?:name|formula|compound)\s*=\s*["']([^"']+)["']/i);
          if (dm && !ionicKeys.has(dm[1])) {
            fail('CHEM-IONIC', rel(f), `references unknown IONIC compound "${dm[1]}" (not in lessons/assets/chem.js)`);
          }
        }
      }
    }
  }
})();

/* 6. Lessons manifest: frozen versions exist & split decks have deck.html */
(function checkLessonsManifest() {
  const lp = path.join(ROOT, 'lessons/lessons.json');
  if (!fs.existsSync(lp)) return;
  const data = JSON.parse(fs.readFileSync(lp, 'utf8'));
  for (const subj of data.subjects || []) {
    for (const sec of subj.sections || []) {
      for (const t of sec.topics || []) {
        const vers = t.versions || [];
        if (vers.length) {
          const latest = vers[vers.length - 1];
          const vDir = latest.startsWith('v') ? latest : 'v' + latest;
          const base = path.join(ROOT, 'lessons', subj.id, t.code, vDir);
          if (!fs.existsSync(path.join(base, 'index.html'))) {
            fail('LESSONS', 'lessons/lessons.json', `missing frozen index.html for ${subj.id}/${t.code}/${vDir}`);
          }
          if (t.split && !fs.existsSync(path.join(base, 'deck.html'))) {
            fail('LESSONS', 'lessons/lessons.json', `missing frozen deck.html for split topic ${subj.id}/${t.code}/${vDir}`);
          }
          if (t.split && fs.existsSync(path.join(base, 'deck.html'))) {
            const dhtml = fs.readFileSync(path.join(base, 'deck.html'), 'utf8');
            if (/data-comp\s*=\s*["']kingdom-quiz["']/i.test(dhtml) && !/data-img\s*=/i.test(dhtml)) {
              fail('LESSONS', `lessons/${subj.id}/${t.code}/${vDir}/deck.html`, 'kingdom-quiz missing data-img="../img/"');
            }
          }
        }
      }
    }
  }
})();

/* 7. Targeted regression & coding-hygiene guards across site code */
const codeFiles = [...jsFiles, ...htmlFiles].filter(f => !rel(f).includes('/_assets/') && !rel(f).startsWith('Elevenstudents/'));
for (const f of codeFiles) {
  const r = rel(f);
  const src = fs.readFileSync(f, 'utf8');

  // 7a. Never check bare window.SPEC_INDEX without typeof SPEC_INDEX (const SPEC_INDEX is not attached to window)
  for (const line of src.split(/\r?\n/)) {
    if (/\bwindow\.SPEC_INDEX\b/.test(line) && !/typeof\s+SPEC_INDEX\b/.test(line)) {
      fail('SPEC-INDEX', r, 'uses bare window.SPEC_INDEX without typeof SPEC_INDEX check (const SPEC_INDEX is not attached to window)');
      break;
    }
  }

  // 7b. CBSNet.fsGet returns a DocumentSnapshot ({ exists, data() }), NOT raw data
  // Catch patterns like: const doc = await CBSNet.fsGet(...); ... doc.work / doc.year / doc.course / doc.specQuiz
  for (const m of src.matchAll(/(?:const|let|var)\s+(\w+)\s*=\s*await\s+CBSNet\.fsGet\s*\(/g)) {
    const v = m[1];
    const after = src.slice(m.index, m.index + 600);
    const badProp = new RegExp(`\\b${v}\\.(work|year|course|specQuiz|questing|progress|settings|longAnswers|notesRead)\\b`);
    if (badProp.test(after) && !new RegExp(`\\b${v}\\.data\\s*\\(`).test(after)) {
      fail('CBSNET-FSGET', r, `reads field directly on CBSNet.fsGet() snapshot "${v}" without calling .data()`);
    }
  }
}

/* 8. Specific structural invariants that protect against past high-impact bugs */
(function checkInvariants() {
  // 8a. staging-review/site-changes.json status must be "review" or "checked" (never "approved")
  const scPath = path.join(ROOT, 'staging-review/site-changes.json');
  const netlifyPath = path.join(ROOT, 'netlify.toml');
  if (fs.existsSync(scPath)) {
    const sc = JSON.parse(fs.readFileSync(scPath, 'utf8'));
    const netlify = fs.existsSync(netlifyPath) ? fs.readFileSync(netlifyPath, 'utf8') : '';
    for (const it of sc.items || []) {
      if (it.status !== 'review' && it.status !== 'checked') {
        fail('STAGING-REVIEW', 'staging-review/site-changes.json', `item "${it.id}" has invalid status "${it.status}" (use "review" or "checked")`);
      }
      // Any item still in "review" must be blocked on live cakebreadscience.com in netlify.toml
      if (it.status === 'review' && it.previewUrl && netlify) {
        const cleanUrl = it.previewUrl.replace(/#.*$/, '');
        const bareDir = cleanUrl.endsWith('/') ? cleanUrl.slice(0, -1) : cleanUrl;
        const topDir = '/' + cleanUrl.split('/').filter(Boolean)[0] + '/*';
        if (
          !netlify.includes(`cakebreadscience.com${cleanUrl}`) &&
          !netlify.includes(`cakebreadscience.com${bareDir}`) &&
          !netlify.includes(`cakebreadscience.com${topDir}`)
        ) {
          fail('STAGING-LIVE-BLOCK', 'netlify.toml', `unapproved review item "${it.id}" (${cleanUrl}) is not blocked on live cakebreadscience.com`);
        }
      }
    }
  }

  // 8b. lessons/assets/study.css print must not force display:block!important on section.step
  const studyCss = path.join(ROOT, 'lessons/assets/study.css');
  if (fs.existsSync(studyCss)) {
    const css = fs.readFileSync(studyCss, 'utf8');
    const pm = css.match(/@media\s+print\s*\{[\s\S]*\}/);
    if (pm && /section\.step\s*\{[^}]*display\s*:\s*block\s*!important/i.test(pm[0])) {
      fail('PRINT-SA', 'lessons/assets/study.css', 'print rule uses display:block!important on section.step, leaking DA-only steps to Single Award');
    }
  }

  // 8c. breadventure/exp-world.js zone labels must not block hex clicks
  const expWorld = path.join(ROOT, 'breadventure/exp-world.js');
  if (fs.existsSync(expWorld)) {
    const src = fs.readFileSync(expWorld, 'utf8');
    if (src.includes('zone-label') && !/pointer-events=["']?none/i.test(src)) {
      fail('BREADVENTURE', 'breadventure/exp-world.js', 'zone labels must set pointer-events="none" so they never block hex clicks');
    }
  }

  // 8d. lessons/index.html split frozen lessons must link Class Slides to deck.html#present
  const lessonsIdx = path.join(ROOT, 'lessons/index.html');
  if (fs.existsSync(lessonsIdx)) {
    const src = fs.readFileSync(lessonsIdx, 'utf8');
    if (!src.includes('deck.html#present')) {
      fail('LESSONS-HUB', 'lessons/index.html', 'split frozen Class Slides links must target deck.html#present');
    }
  }
})();

if (errors.length) {
  console.error(`\nSTATIC AUDIT FAILED (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
  for (const e of errors) console.error('  ✗ ' + e);
  process.exit(1);
}

console.log(`STATIC AUDIT OK: ${jsFiles.length + toolJsFiles.length} JS files, ${htmlFiles.length} HTML files, ${jsonFiles.length} JSON files, Exam Bank, lesson assets, CBSNet & staging guards clean.`);
