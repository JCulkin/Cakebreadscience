/* Question bank for Cakebread Questing (formerly the Spec Quiz). Every question has a PERMANENT id: spec point + number, e.g. 'P3.5-03' = Physics 3.5, question 3.
   Campaign progress is saved against these ids, so NEVER renumber, reuse or delete an id: give a new question the next free number
   for its point, and if a question is wrong, fix its wording rather than replacing it. Randomised calculations live in gens.js.
   M(id, question, [correct, wrong, wrong, wrong], explanation)  → multiple choice (options are shuffled at runtime)
   T(id, statement, true|false, explanation)                     → true or false
   MH / TH → the same, marked ★ harder (level 3)
   WRONG ANSWERS: each one should be a mistake a real student makes (a misconception, a mixed-up word, a slip in the maths),
   about as long as the right answer and in the same style. No joke options: one silly option turns four choices into three.
   Keep to the Edexcel International GCSE Science (Double Award) wording and scope.

   DIFFICULTY LEVELS (23 Nov). Every question gets q.lv = 1, 2 or 3:
     1 = recall: a fact, a name, a definition, most true/false
     2 = use it: explain why, apply it to a new situation, a calculation, read a diagram or data
     3 = ★ harder: several steps, data to interpret, or a trap most students fall into (MH/TH, hard generators and diagrams)
   MH/TH are always 3; generators and diagram questions are 2 (3 if marked hard); M/T are sorted into 1 or 2 by _autoLevel.
   To set a level by hand, add the id to LEVEL below. q.hard stays true exactly when lv is 3, so older code keeps working.
   Levels are used by: missions and Practice (questions climb 1 → 3), the dungeon floors, XP (5/7/10), the quiz
   level picker and team points (100/150/200), and the admin Questions table. */
const QUESTIONS = [];
const LEVEL = {   // set by hand (23 Nov): ★ questions that are really one step go down; unit traps go up
  'P1.19-05': 1, 'P8.2-04': 2, 'P8.7-04': 2, 'P2.11-03': 2, 'P2.11-05': 2, 'P1.3-04': 2, 'P3.11-08': 2, 'P7.2-03': 2,
  'P8.3-04': 2, 'P8.4-04': 2, 'P8.5-04': 2, 'P2.6-04': 2, 'P6.7-04': 2, 'P5.17-04': 2, 'P5.5-04': 2, 'P5.6-04': 2,
  'P2.7-03': 2, 'P5.19-04': 3, 'P5.19-05': 3, 'P3.22-01': 2, 'P6.6-02': 2, 'P7.8-01': 2, 'P5.17-02': 2, 'P3.19-01': 2,
  'P4.12-01': 1,
  'C1.17-01': 2, 'C1.26-01': 2, 'C1.26-02': 2, 'C1.26-03': 2, 'C1.29-01': 2, 'C1.46-05': 2, 'C1.40-01': 2, 'C2.29-04': 2,
  'C2.30-04': 2, 'C2.5-05': 2, 'C2.3-04': 2, 'C4.21-04': 2, 'C4.24-04': 2, 'C4.26-04': 2, 'C4.3-05': 2, 'C1.25-04': 2,
  'C4.14-04': 2, 'C1.39-07': 2, 'C1.46-07': 2, 'C1.14-04': 2, 'C1.48-03': 2, 'C2.13-05': 2, 'C1.21-05': 2,
  'B3.19-05': 1, 'B3.9-05': 2, 'B2.82-05': 2, 'B2.71-05': 2, 'B2.30-05': 2, 'B2.37-05': 2, 'B3.32-04': 2, 'B3.27-04': 2,
  'B3.26-04': 2, 'B4.6-05': 2, 'B4.1-05': 2, 'B2.59-04': 2, 'B2.2-05': 2, 'B2.1-05': 2, 'B2.9-05': 2, 'B2.7-04': 2,
  'B2.38-03': 2, 'B2.35-03': 2, 'B2.68-04': 2, 'B2.54-04': 2, 'B2.60-04': 2, 'B2.86-04': 2, 'B2.91-04': 2, 'B3.13-04': 2,
  'B3.29-04': 2, 'B5.3-05': 2, 'B2.83-04': 2, 'B2.16-02': 2, 'B2.39-01': 2, 'B3.24-02': 2,
};
const _sp = id => id.split('-')[0];
const _txt = h => String(h).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ' ').trim(), _w = h => _txt(h).split(/\s+/).length;
const _THINK = /^(why|explain|suggest|predict|how does|how do|how would|what would|what happens|what will|a student|a teacher|which conclusion|which statement best|which is the best|which change|which would)|\bbecause\b|\bso that\b|\bif\b|\bwould\b|\bmost likely\b|\bbest explains?\b|\bcalculate\b|\d+(\.\d+)?\s?(g|kg|cm|mm|m|s|N|J|W|V|A|Ω|°C|%|mol|dm³|cm³|Hz|kPa|Pa)\b/i;
function _autoLevel(q) {
  if (q.gen || q.dg) return 2;
  const s = _txt(q.q);
  if ('tf' in q) return _w(s) >= 20 || /\bbecause\b|\bso\b|\btherefore\b/i.test(s) ? 2 : 1;
  return _THINK.test(s) || _w(s) >= 18 || q.o.reduce((n, o) => n + _w(o), 0) / q.o.length >= 9 ? 2 : 1;
}
function setLevel(q) { q.lv = LEVEL[q.id] || (q.hard ? 3 : _autoLevel(q)); q.hard = q.lv === 3; return q; }   // also used by gens.js and diagq.js
const lvLabel = q => q && q.lv ? `Level ${q.lv}${q.lv === 3 ? ' ★' : ''}` : '';   // how a level is shown to students
function M(id, q, o, x) { QUESTIONS.push(setLevel({ id, s: _sp(id), q, o, x })); }
function T(id, q, tf, x) { QUESTIONS.push(setLevel({ id, s: _sp(id), q, tf, x })); }
function MH(id, q, o, x) { QUESTIONS.push(setLevel({ id, s: _sp(id), q, o, x, hard: true })); }   // ★ harder
function TH(id, q, tf, x) { QUESTIONS.push(setLevel({ id, s: _sp(id), q, tf, x, hard: true })); }
/* Question data lives in questions-bio.js, questions-chem.js and questions-phys.js (loaded right after this file). */
