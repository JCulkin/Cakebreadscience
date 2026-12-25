/* Cakebread Science — Synthetic Lesson Exam Bank renderer (v2.0)
   Drop-in component for Class Slides (deck.html) and Revision Notes (index.html).
   Usage:
     <div data-comp="examq" data-id="B2f-01"></div>
     <div data-comp="examq" data-id="B2f-01" data-part="b"></div>
     <div data-comp="examq" data-topic="P8"></div>
   Supports explicit Single + Double Award vs Double Award only labelling,
   AO1/AO2/AO3 tags, CORMS/Show-that/Evaluate mark schemes, and diagrams.js (DG).
   Zero past-paper content. */
(function () {
  const BASE = '/lessons/assets/exam-bank/';
  const CSS_HREF = '/lessons/assets/exam-bank.css';
  const cache = {};

  function ensureCss() {
    if (typeof document === 'undefined') return;
    if (!document.querySelector('link[href*="exam-bank.css"]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = CSS_HREF;
      (document.head || document.documentElement).appendChild(l);
    }
  }
  ensureCss();

  function esc(s) {
    return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  function topicFromId(id) {
    return String(id || '').split('-')[0];
  }

  function partCourse(p) {
    if (p.course === 'DA' || p.sa === false || p.da === true) return 'DA';
    return 'SA+DA';
  }

  function questionCourse(q, parts) {
    const ps = parts || q.parts || [];
    if (!ps.length) return q.course || ((q.sa === false || q.da === true) ? 'DA' : 'SA+DA');
    const hasSA = ps.some(p => partCourse(p) === 'SA+DA');
    const hasDA = ps.some(p => partCourse(p) === 'DA');
    if (hasSA && hasDA) return 'MIXED';
    if (hasDA && !hasSA) return 'DA';
    return 'SA+DA';
  }

  function courseBadgeHtml(course, compact) {
    const sm = compact ? ' sm' : '';
    if (course === 'DA') {
      return `<span class="eb-badge course-da${sm}" title="Double Award only (not assessed on Single Award)">${compact ? 'DA only' : 'Double Award only'}</span>`;
    }
    if (course === 'MIXED') {
      return `<span class="eb-badge course-mixed${sm}" title="Contains both Single + Double Award core parts and Double Award only extension parts">${compact ? 'SA+DA / DA' : 'Single + Double (+ DA parts)'}</span>`;
    }
    return `<span class="eb-badge course-sa${sm}" title="Assessed on both Single Award and Double Award">${compact ? 'Single + Double' : 'Single + Double Award'}</span>`;
  }

  function kindLabel(kind) {
    const map = {
      corms: 'CORMS design',
      'show-that': 'Show that',
      evaluate: 'Evaluate / AO3',
      'table-fill': 'Table completion',
      cloze: 'Complete sentences',
      calc: 'Calculation'
    };
    return map[kind] || '';
  }

  async function loadTopic(code) {
    if (!cache[code]) {
      cache[code] = fetch(BASE + code + '.json', { cache: 'no-store' }).then(r => {
        if (!r.ok) throw new Error('Could not load exam bank topic ' + code);
        return r.json();
      });
    }
    return cache[code];
  }

  async function loadManifest() {
    if (!cache._manifest) {
      cache._manifest = fetch(BASE + 'manifest.json', { cache: 'no-store' }).then(r => {
        if (!r.ok) throw new Error('Could not load exam bank manifest');
        return r.json();
      });
    }
    return cache._manifest;
  }

  function renderDiagram(diag) {
    if (!diag) return '';
    if (diag.source === 'dg' && typeof DG !== 'undefined') {
      const d = DG.make(diag.maker, !!diag.hard, diag.seed);
      return d && d.svg ? d.svg : '';
    }
    if (diag.source === 'chem' && window.Lesson && typeof Lesson[diag.fn] === 'function') {
      return Lesson[diag.fn](diag.arg) || '';
    }
    return '';
  }

  function renderTable(tbl, cls) {
    if (!tbl) return '';
    const head = `<thead><tr>${tbl.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>`;
    const body = `<tbody>${tbl.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
    return `<table class="${cls || 'eb-tbl'}">${head}${body}</table>`;
  }

  function renderNotesQuestion(q, onlyPart, opts) {
    const courseFilter = (opts && opts.courseFilter) || 'all'; // 'all' | 'sa' | 'da'
    const student = !!(opts && opts.studentMode);
    const qNum = opts && opts.num ? opts.num : 0;
    let parts = onlyPart ? q.parts.filter(p => p.label === onlyPart) : q.parts.slice();
    if (courseFilter === 'sa') parts = parts.filter(p => partCourse(p) === 'SA+DA');
    if (courseFilter === 'da') parts = parts.filter(p => partCourse(p) === 'DA');
    if (!parts.length) return '';

    const single = onlyPart ? parts[0] : null;
    const totMarks = parts.reduce((t, p) => t + p.marks, 0);
    const svg = (single && single.hideDiagram) ? '' : renderDiagram(q.diagram);
    const tbl = (single && single.hideTable) ? '' : renderTable(q.table, 'eb-tbl');
    const stim = (single && single.stimulus) ? single.stimulus : q.stimulus;
    const hasVis = !!(svg || tbl);
    const qCourse = questionCourse(q, parts);
    const qIsDa = qCourse === 'DA';
    const cardCourseCls = qIsDa ? ' da-only' : qCourse === 'MIXED' ? ' mixed-card' : ' sa-card';

    const partsHtml = parts.map(p => {
      const ms = p.markScheme;
      const isChain = ms.style === 'chain';
      const isCalc = ms.style === 'calc';
      const isCorms = p.kind === 'corms' || ms.style === 'corms';
      const pCourse = partCourse(p);
      const pIsDa = pCourse === 'DA';
      const pCls = (pIsDa ? ' da-only' : ' sa-part') + (student && qIsDa ? ' in-da-card' : '');
      const ptsHtml = ms.points.map((pt, idx) => {
        const link = isChain && pt.link && idx < ms.points.length - 1
          ? `<div class="eb-link"><span>↓</span><i>${esc(pt.link)}</i></div>` : '';
        const defCode = isCalc ? 'M' + (idx + 1) : 'MP' + (idx + 1);
        const codeSpan = student
          ? (isCorms && pt.code ? `<span class="eb-pt-code">${esc(pt.code)}</span>` : '')
          : `<span class="eb-pt-code">${esc(pt.code || defCode)}</span>`;
        return `<label class="eb-pt"><input type="checkbox" data-max="${p.marks}">${codeSpan}<span class="eb-pt-txt">${pt.text}</span></label>${link}`;
      }).join('');
      const acc = ms.accept && ms.accept.length ? `<div class="eb-acc"><b>${student ? 'Also accepted:' : 'Accept:'}</b> ${ms.accept.map(esc).join('; ')}</div>` : '';
      const ign = !student && ms.ignore && ms.ignore.length ? `<div class="eb-ign"><b>Ignore:</b> ${ms.ignore.map(esc).join('; ')}</div>` : '';
      const rej = ms.reject && ms.reject.length ? `<div class="eb-rej"><b>${student ? 'Tip — avoid saying:' : 'Watch out (do not allow):'}</b> ${ms.reject.map(esc).join('; ')}</div>` : '';
      const ecf = ms.ecf ? `<div class="eb-ecf"><b>${student ? 'Error carried forward:' : 'ECF:'}</b> ${esc(ms.ecf)}</div>` : '';
      const pTbl = p.table ? `<div class="eb-ptbl">${renderTable(p.table, 'eb-tbl')}</div>` : '';
      const kLbl = kindLabel(p.kind);
      const metaPills = student
        ? (pIsDa && !qIsDa ? `<span class="eb-da-chip">Double Award</span>` : '')
        : [
            courseBadgeHtml(pCourse, true),
            p.ao ? `<span class="eb-badge ao">${esc(p.ao)}</span>` : '',
            kLbl ? `<span class="eb-badge kind">${esc(kLbl)}</span>` : ''
          ].filter(Boolean).join(' ');
      const ruleTxt = (ms.rule || `${p.marks} ${p.marks === 1 ? 'mark' : 'marks'}`) + (ms.ora ? (student ? ' · or reverse argument' : ' · ORA (or reverse argument)') : '');
      const msTitle = student
        ? (isCorms ? 'Tick each CORMS point you included' : 'Tick each point you included')
        : isCorms
          ? 'CORMS experimental design mark scheme'
          : isChain
            ? 'Linked chain mark scheme'
            : isCalc
              ? 'Worked calculation mark scheme'
              : 'Mark scheme';
      const cmdRe = new RegExp('^' + p.command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+', 'i');
      const bodyText = cmdRe.test(p.text) ? `<span class="eb-cmd">${esc(p.command)}</span> ${p.text.replace(cmdRe, '')}` : p.text;
      const partLabelInline = parts.length > 1 ? `<b class="eb-plbl-n" data-orig-lbl="${esc(p.label)}">(${esc(p.label)})</b> ` : '';
      const qBlock = student
        ? `<div class="eb-pq">
            <div class="eb-pq-main">
              ${metaPills ? `<div class="eb-pq-meta">${metaPills}</div>` : ''}
              <div class="eb-pq-txt">${partLabelInline}${bodyText}</div>
            </div>
            <span class="eb-pmk">${p.marks} ${p.marks === 1 ? 'mark' : 'marks'}</span>
          </div>`
        : `<div class="eb-pq">
            <div class="eb-pq-main">
              <div class="eb-pq-meta">${partLabelInline}${metaPills}</div>
              <div class="eb-pq-txt">${bodyText}</div>
            </div>
            <span class="eb-pmk">[${p.marks}]</span>
          </div>`;
      return `<div class="eb-part${pCls}" data-marks="${p.marks}">
        ${qBlock}
        ${pTbl}
        <textarea class="eb-ans" placeholder="${student ? 'Jot down your key points here before checking…' : 'Write your answer before opening the mark scheme…'}"></textarea>
        <details class="eb-ms-det">
          <summary><span class="eb-ms-lbl">${student ? 'Check your answer' : 'Show mark scheme'}</span><span class="eb-ms-score" data-score>0 / ${p.marks}</span></summary>
          <div class="eb-ms-in">
            <div class="eb-ms-top"><span>${msTitle}</span><span>${esc(ruleTxt)}</span></div>
            <div class="eb-ms-pts">${ptsHtml}</div>
            ${acc || ign || rej || ecf ? `<div class="eb-notes">${acc}${ign}${ecf}${rej}</div>` : ''}
          </div>
        </details>
      </div>`;
    }).join('');

    const headHtml = student
      ? `<div class="eb-head">
          <div class="eb-head-l">${qNum ? `<span class="eb-qnum" data-qnum>Question ${qNum}</span>` : ''}<span class="eb-title">${esc(q.title)}</span></div>
          <div class="eb-badges">${qIsDa ? `<span class="eb-da-chip">Double Award</span>` : ''}<span class="eb-badge marks">${totMarks} ${totMarks === 1 ? 'mark' : 'marks'}</span></div>
        </div>`
      : `<div class="eb-head">
          <div class="eb-head-l"><span class="eb-id">${esc(q.id)}</span><span class="eb-title">${esc(q.title)}</span></div>
          <div class="eb-badges">${courseBadgeHtml(qCourse, false)}${q.spec.map(s => `<span class="eb-badge spec">${esc(s)}</span>`).join('')}<span class="eb-badge marks">${totMarks} ${totMarks === 1 ? 'mark' : 'marks'}</span></div>
        </div>`;

    const visDaCls = (svg && q.diagram && q.diagram.daOnly) ? ' da-only' : '';
    return `<article class="eb-card${cardCourseCls}" data-qid="${esc(q.id)}" data-course="${esc(qCourse)}">
      ${headHtml}
      <div class="eb-body">
        <div class="eb-stim${hasVis ? ' has-vis' : ''}">
          <div class="eb-stim-txt">${stim}${svg && tbl ? tbl : ''}</div>
          ${hasVis ? `<div class="eb-vis${visDaCls}">${svg || tbl}</div>` : ''}
        </div>
        ${partsHtml}
      </div>
    </article>`;
  }

  function renderImgFigure(imgSpec, cls) {
    if (!imgSpec || !imgSpec.src) return '';
    const bg = imgSpec.bg ? `background:${esc(imgSpec.bg)};` : '';
    const fit = imgSpec.fit === 'contain' ? 'contain' : 'cover';
    const pad = fit === 'contain' ? 'padding:12px;' : '';
    const cap = imgSpec.cap ? `<figcaption class="eb-photo-cap">${esc(imgSpec.cap)}</figcaption>` : '';
    return `<figure class="${cls}"><div class="eb-photo-frame" style="${bg}${pad}"><img decoding="async" src="${esc(imgSpec.src)}" alt="${esc(imgSpec.alt || imgSpec.cap || '')}" style="object-fit:${fit}"></div>${cap}</figure>`;
  }

  function renderSlideQuestionView(q, parts, single, stim, svg, tbl, imgSpec) {
    const multi = parts.length > 1;
    const useImg = !svg && !tbl && !!(imgSpec && imgSpec.src);
    const tableOnly = !svg && !!tbl;
    const stackTbl = !!(tableOnly && q.table && q.table.rows && (
      q.table.rows.length >= 5 ||
      (q.table.rows.length >= 4 && q.table.rows.some(r => r.some(c => String(c).length > 42)))
    ));
    const hasVis = !!(svg || (tbl && !stackTbl) || useImg);
    const isMixedQ = questionCourse(q, parts) === 'MIXED';
    const qLines = parts.map(p => {
      const lbl = multi ? `<span class="ebq-lbl">(${p.label})</span> ` : '';
      const daPill = (isMixedQ && partCourse(p) === 'DA') ? '<span class="eb-da-pill" title="Double Award only">DA</span>' : '';
      const mk = ` <span class="ebq-mk">[${p.marks}]</span>`;
      const pTbl = p.table ? `<div class="ebq-ptbl">${renderTable(p.table, 'eb-slide-tbl')}</div>` : '';
      return `<div class="ebq-part">${lbl}${daPill}${p.text}${mk}${pTbl}</div>`;
    }).join('');
    const listCls = multi ? (parts.length >= 3 ? ' ebq-3' : ' ebq-2') : ' ebq-1';
    const visCol = useImg
      ? `<div class="ebq-vis ebq-img-only">${renderImgFigure(imgSpec, 'eb-photo')}</div>`
      : hasVis
      ? `<div class="ebq-vis${tableOnly ? ' tbl-only' : ''}">${svg ? `<div class="ebq-fig">${svg}</div>` : ''}${tbl ? `<div class="ebq-fig ebq-fig-tbl">${tbl}</div>` : ''}</div>`
      : '';
    return {
      maxStep: 0,
      html: `<div class="ebq-wrap${hasVis ? ' has-vis' : ''}${tableOnly && !stackTbl ? ' tbl-only' : ''}${stackTbl ? ' stack-tbl' : ''}${useImg ? ' has-photo' : ''}">
        <div class="ebq-text${listCls}">
          <div class="ebq-stim">${stim}</div>
          ${stackTbl ? `<div class="ebq-ptbl ebq-stim-tbl">${tbl}</div>` : ''}
          <div class="ebq-qs">${qLines}</div>
        </div>
        ${visCol}
      </div>`
    };
  }

  function renderSlideAnswerView(q, parts, revealed, showPartLbl, imgSpec, svg, tbl, refMode) {
    const multi = parts.length > 1;
    const onCls = revealed ? ' on' : '';
    const rejects = [];
    parts.slice().sort((a, b) => (b.marks - a.marks) || ((b.markScheme.style === 'chain' ? 1 : 0) - (a.markScheme.style === 'chain' ? 1 : 0))).forEach(p => {
      (p.markScheme.reject || []).forEach(r => {
        if (rejects.length < 2 && !rejects.includes(r)) rejects.push(r);
      });
    });

    const allowRef = refMode !== 'none';
    const refSvg = allowRef && svg && refMode !== 'table' ? svg : '';
    const refTbl = allowRef && !refSvg && tbl ? tbl : '';
    const totalPtsRef = parts.reduce((n, p) => n + p.markScheme.points.length, 0);
    const refTblWide = !!(refTbl && q.table && (
      q.table.headers.length >= 4 ||
      q.table.rows.length >= 5 ||
      (q.table.rows.length <= 2 && totalPtsRef >= 5) ||
      q.table.rows.some(r => r.some(c => String(c).length > 36))
    ));
    const hasSideImg = !refSvg && !refTbl && !!(imgSpec && imgSpec.src);
    const hasSide = !!(refSvg || (refTbl && !refTblWide) || hasSideImg);
    const sideHtml = refSvg
      ? `<div class="eba-side eba-ref-dg"><div class="eba-ref-box">${refSvg}</div></div>`
      : (refTbl && !refTblWide)
      ? `<div class="eba-side eba-ref-tbl"><div class="eba-ref-box eba-ref-box-tbl">${refTbl}</div></div>`
      : hasSideImg
      ? `<div class="eba-side">${renderImgFigure(imgSpec, 'eb-photo eba-photo')}</div>`
      : '';
    const topRefHtml = (refTbl && refTblWide)
      ? `<div class="eba-ref-top">${refTbl}</div>`
      : '';

    if (!multi) {
      const p = parts[0];
      const ms = p.markScheme;
      const isChain = ms.style === 'chain';
      const isCalc = ms.style === 'calc';
      const isCorms = p.kind === 'corms' || ms.style === 'corms';
      const nPts = ms.points.length;
      const maxStep = Math.max(1, nPts);
      const dense = nPts >= 6 ? ' xdense' : nPts >= 5 ? ' dense' : nPts >= 4 ? ' med' : '';
      const labelPrefix = showPartLbl ? `<span class="eba-qlbl">(${p.label})</span> ` : '';
      const ruleTxt = (ms.rule || `${p.marks} ${p.marks === 1 ? 'mark' : 'marks'}`) + (ms.ora ? ' · ORA' : '');
      const kicker = isCorms ? `CORMS mark scheme — ${ruleTxt}` : isChain ? `Mark scheme — ${ruleTxt}` : isCalc ? `Worked calculation — ${ruleTxt}` : `Mark scheme — ${ruleTxt}`;

      const trap = rejects.length
        ? `<div class="eba-trap${onCls}" data-s="${maxStep}"><span class="eba-trap-tag">Watch out — do not allow:</span> ${rejects.map(esc).join('; ')}</div>`
        : '';

      if (allowRef && p.table && p.table.rows) {
        const blankRe = /^\s*\(([ivx]+)\)\s*[…\.]+/i;
        let blankIdx = 0;
        let blankCount = 0;
        p.table.rows.forEach(r => r.forEach(c => { if (blankRe.test(String(c))) blankCount++; }));
        if (blankCount > 0 && blankCount === nPts) {
          const head = p.table.headers.map(h => `<th>${h}</th>`).join('');
          const body = p.table.rows.map(r => '<tr>' + r.map(c => {
            if (blankRe.test(String(c))) {
              const pt = ms.points[blankIdx++];
              const st = blankIdx;
              return `<td class="eba-fill-cell"><span class="eba-fill-ans${onCls}" data-s="${st}">${pt.text} <span class="eba-fill-mk">[1]</span></span></td>`;
            }
            return `<td>${c}</td>`;
          }).join('') + '</tr>').join('');
          return {
            maxStep,
            html: `<div class="eba-wrap eba-fill-wrap">
              <div class="eba-qbar">
                <div class="eba-qtxt">${labelPrefix}${p.text}</div>
                <span class="eba-qmk">[${p.marks}]</span>
              </div>
              <div class="eba-kicker${onCls}" data-s="1">${esc(kicker)}</div>
              <div class="eba-fill-box"><table class="eb-slide-tbl eba-fill-tbl"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
              ${trap}
            </div>`
          };
        }
      }

      const rows = ms.points.map((pt, i) => {
        const st = i + 1;
        const conn = isChain && pt.link && i < nPts - 1
          ? `<div class="eba-conn${onCls}" data-s="${st + 1}"><span class="eba-rail"></span><span class="eba-link">↓ ${esc(pt.link)}</span></div>` : '';
        const badgeTxt = isCorms && pt.code ? pt.code : String(i + 1);
        return `<div class="eba-step${onCls}" data-s="${st}">
          <span class="eba-num${isCorms ? ' corms' : ''}">${esc(badgeTxt)}</span>
          <span class="eba-txt">${pt.text}</span>
          <span class="eba-mk">[1]</span>
        </div>${conn}`;
      }).join('');

      const bodyHtml = hasSide
        ? `<div class="eba-body">
            <div class="eba-main">
              <div class="eba-kicker${onCls}" data-s="1">${esc(kicker)}</div>
              <div class="eba-spine${isChain ? ' chain' : ''}">${rows}</div>
              ${trap}
            </div>
            ${sideHtml}
          </div>`
        : `${topRefHtml}<div class="eba-kicker${onCls}" data-s="1">${esc(kicker)}</div>
          <div class="eba-spine${isChain ? ' chain' : ''}">${rows}</div>
          ${trap}`;

      return {
        maxStep,
        html: `<div class="eba-wrap${dense}${hasSide ? ' has-img' : ''}${topRefHtml ? ' has-top-ref' : ''}">
          <div class="eba-qbar">
            <div class="eba-qtxt">${labelPrefix}${p.text}</div>
            <span class="eba-qmk">[${p.marks}]</span>
          </div>
          ${bodyHtml}
        </div>`
      };
    }

    const maxStep = parts.length;
    const totalPts = parts.reduce((n, p) => n + p.markScheme.points.length, 0);
    const dense = (parts.length >= 3 || totalPts >= 5) ? ' dense' : '';

    const isMixedAns = questionCourse(q, parts) === 'MIXED';
    const blocks = parts.map((p, pi) => {
      const st = pi + 1;
      const ms = p.markScheme;
      const isChain = ms.style === 'chain';
      const daPill = (isMixedAns && partCourse(p) === 'DA') ? '<span class="eb-da-pill" title="Double Award only">DA</span>' : '';
      const qLine = `<div class="eba-mp-q"><span class="eba-qlbl">(${p.label})</span> ${daPill}<span>${p.text}</span> <span class="eba-qmk-sm">[${p.marks}]</span></div>`;
      let aBody = '';
      if (ms.points.length === 1) {
        aBody = `<div class="eba-mp-one"><span class="eba-tick">✓</span><span class="eba-txt">${ms.points[0].text}</span></div>`;
      } else {
        aBody = `<div class="eba-mp-pts">${ms.points.map((pt, idx) => {
          const lead = isChain && idx > 0
            ? `<span class="eba-arr">↓</span>`
            : `<span class="eba-num sm">${idx + 1}</span>`;
          const linkInline = isChain && pt.link && idx < ms.points.length - 1
            ? ` <i class="eba-inline-link">${esc(pt.link)}</i>` : '';
          return `<div class="eba-mp-pt">${lead}<span class="eba-txt">${pt.text}${linkInline}</span></div>`;
        }).join('')}</div>`;
      }
      return `<div class="eba-mp-blk${onCls}" data-s="${st}">${qLine}${aBody}</div>`;
    }).join('');

    const trap = rejects.length
      ? `<div class="eba-trap${onCls}" data-s="${maxStep}"><span class="eba-trap-tag">Watch out — do not allow:</span> ${rejects.map(esc).join('; ')}</div>`
      : '';

    const mpBody = hasSide
      ? `<div class="eba-body">
          <div class="eba-main">
            <div class="eba-mp-list">${blocks}</div>
            ${trap}
          </div>
          ${sideHtml}
        </div>`
      : `${topRefHtml}<div class="eba-mp-list">${blocks}</div>${trap}`;

    return {
      maxStep,
      html: `<div class="eba-wrap eba-multi${dense}${hasSide ? ' has-img' : ''}${topRefHtml ? ' has-top-ref' : ''}">
        ${mpBody}
      </div>`
    };
  }

  function renderSlideQuestion(q, onlyPart, revealed, hideHd, view, partsFilter, imgSpec, refMode) {
    let parts = q.parts;
    if (partsFilter && partsFilter.length) {
      parts = q.parts.filter(p => partsFilter.includes(p.label));
    } else if (onlyPart) {
      const found = q.parts.find(p => p.label === onlyPart);
      parts = found ? [found] : [q.parts[0]];
    }
    const single = parts.length === 1 ? parts[0] : null;
    const stim = (single && single.stimulus) ? single.stimulus : q.stimulus;
    const svg = (single && single.hideDiagram) ? '' : renderDiagram(q.diagram);
    const tbl = (single && single.hideTable) ? '' : renderTable(q.table, 'eb-slide-tbl');

    if (view === 'question') {
      return renderSlideQuestionView(q, parts, single, stim, svg, tbl, imgSpec);
    }
    if (view === 'answer') {
      return renderSlideAnswerView(q, parts, revealed, !!(partsFilter && partsFilter.length), imgSpec, svg, tbl, refMode || 'auto');
    }

    const totMarks = parts.reduce((t, p) => t + p.marks, 0);
    const vis = svg ? `<div class="eb-slide-fig">${svg}</div>` : '';
    const tblHtml = tbl ? `<div class="eb-slide-fig eb-slide-fig-tbl">${tbl}</div>` : '';
    const hasRight = !!(vis || tblHtml);
    const tableOnly = !svg && !!tbl;
    const onCls = revealed ? ' on' : '';
    const qCourse = questionCourse(q, parts);

    const multi = parts.length > 1;
    const qLines = parts.map(p => {
      const lbl = multi ? `<span class="eb-plbl">(${p.label})</span> ` : '';
      const daPill = (qCourse === 'MIXED' && partCourse(p) === 'DA') ? '<span class="eb-da-pill" title="Double Award only">DA</span>' : '';
      const mk = multi ? ` <span class="eb-pmk-in">[${p.marks}]</span>` : '';
      return `<div class="eb-pq-s">${lbl}${daPill}${p.text}${mk}</div>`;
    }).join('');
    const bannerCls = multi ? (parts.length >= 3 ? ' dense' : ' multi') : '';
    const banner = `<div class="eb-slide-banner${bannerCls}">
      <div class="eb-slide-banner-txt">
        <div class="eb-stim-s">${stim}</div>
        ${qLines}
      </div>
      <div class="eb-mk-pill">[${totMarks}]</div>
    </div>`;

    const rejects = [];
    parts.slice().sort((a, b) => (b.marks - a.marks) || ((b.markScheme.style === 'chain' ? 1 : 0) - (a.markScheme.style === 'chain' ? 1 : 0))).forEach(p => {
      (p.markScheme.reject || []).forEach(r => {
        if (rejects.length < 2 && !rejects.includes(r)) rejects.push(r);
      });
    });

    let msHtml = '';
    let maxStep = 1;

    if (!multi) {
      const p = parts[0];
      const ms = p.markScheme;
      const isChain = ms.style === 'chain';
      const isCalc = ms.style === 'calc';
      const isCorms = p.kind === 'corms' || ms.style === 'corms';
      const nPts = ms.points.length;
      maxStep = Math.max(1, nPts);
      const compactMs = nPts >= 4 ? ' compact' : '';
      const msTitle = isCorms ? 'Mark scheme — CORMS' : isChain ? 'Mark scheme — linked chain' : isCalc ? 'Mark scheme — worked calculation' : 'Mark scheme';
      const rows = ms.points.map((pt, i) => {
        const st = i + 1;
        const link = isChain && pt.link && i < nPts - 1
          ? `<div class="eb-slide-link${onCls}" data-s="${st + 1}"><span>↓</span><i>${esc(pt.link)}</i></div>` : '';
        return `<div class="eb-slide-pt${onCls}" data-s="${st}"><span class="eb-slide-num">${esc(isCorms && pt.code ? pt.code : String(i + 1))}</span><span class="eb-slide-pt-txt">${pt.text}</span><span class="eb-slide-pt-mk">[1]</span></div>${link}`;
      }).join('');
      msHtml = `<div class="eb-slide-ms${compactMs}">
        <div class="eb-slide-ms-hd${onCls}" data-s="1">
          <span class="lbl">${msTitle}</span>
          <span class="rule">${esc((ms.rule || p.marks + ' marks') + (ms.ora ? ' · ORA' : ''))}</span>
        </div>
        <div class="eb-slide-pts">${rows}</div>
      </div>`;
    } else {
      maxStep = parts.length;
      const totalPts = parts.reduce((n, p) => n + p.markScheme.points.length, 0);
      const denseCls = (totalPts >= 5 || parts.length >= 3) ? ' dense' : '';
      const partBlocks = parts.map((p, pi) => {
        const st = pi + 1;
        const ms = p.markScheme;
        const isChain = ms.style === 'chain';
        if (ms.points.length === 1) {
          return `<div class="eb-mp-card eb-mp-one${onCls}" data-s="${st}">
            <span class="eb-mp-tag">(${p.label})</span>
            <span class="eb-mp-txt">${ms.points[0].text}</span>
            <span class="eb-mp-mk">[${p.marks}]</span>
          </div>`;
        }
        const ptsRows = ms.points.map((pt, idx) => {
          const arrow = isChain && idx > 0 ? '<span class="eb-mp-arr">↓</span>' : `<span class="eb-mp-dot">${idx + 1}</span>`;
          return `<div class="eb-mp-row">${arrow}<span class="eb-mp-txt">${pt.text}</span></div>`;
        }).join('');
        return `<div class="eb-mp-card${onCls}" data-s="${st}">
          <div class="eb-mp-hd">
            <span class="eb-mp-lbl"><span class="eb-mp-tag">(${p.label})</span> ${isChain ? 'Linked mark scheme' : 'Mark scheme'}</span>
            <span class="eb-mp-rule">${esc(ms.rule || p.marks + ' marks')}</span>
          </div>
          <div class="eb-mp-list">${ptsRows}</div>
        </div>`;
      }).join('');
      msHtml = `<div class="eb-slide-ms eb-slide-ms-multi${denseCls}">
        <div class="eb-slide-ms-hd${onCls}" data-s="1">
          <span class="lbl">Mark scheme — all parts</span>
          <span class="rule">Click to reveal (${parts.map(p => p.label).join(' → ')})</span>
        </div>
        <div class="eb-mp-stack">${partBlocks}</div>
      </div>`;
    }

    const trapBox = rejects.length
      ? `<div class="eb-slide-trap${onCls}" data-s="${maxStep}"><span class="eb-trap-lbl">Watch out — do not say:</span> ${rejects.map(esc).join('; ')}</div>`
      : '';
    const hdHtml = hideHd ? '' : `<div class="eb-slide-hd"><h2>Exam question — ${esc(q.id)}</h2>${courseBadgeHtml(qCourse, false)}</div>`;

    const rightCol = hasRight
      ? `<div class="eb-slide-r${tableOnly ? ' tbl-only' : ''}">${vis}${tblHtml}${trapBox}</div>`
      : '';
    const leftTrap = !hasRight ? trapBox : '';

    return {
      maxStep,
      html: `<div class="eb-slide">
        ${hdHtml}
        ${banner}
        <div class="eb-slide-row${tableOnly ? ' tbl-only' : ''}">
          <div class="eb-slide-l">${msHtml}${leftTrap}</div>
          ${rightCol}
        </div>
      </div>`
    };
  }

  function wireSelfMark(root) {
    root.querySelectorAll('.eb-ms-det').forEach(det => {
      const boxes = [...det.querySelectorAll('input[type="checkbox"]')];
      const badge = det.querySelector('[data-score]');
      if (!boxes.length || !badge) return;
      const max = +boxes[0].dataset.max || boxes.length;
      const update = () => {
        let c = 0;
        boxes.forEach(b => {
          b.closest('.eb-pt').classList.toggle('checked', b.checked);
          if (b.checked) c++;
        });
        const sc = Math.min(c, max);
        badge.textContent = sc + ' / ' + max;
        badge.classList.toggle('has-score', sc > 0);
        const card = det.closest('.eb-card');
        if (card) {
          const anyTicked = !!card.querySelector('.eb-ms-det input[type="checkbox"]:checked');
          card.classList.toggle('eb-attempted', anyTicked);
          const wrap = card.closest('.eb-student');
          if (wrap && wrap._syncTabs) wrap._syncTabs();
        }
      };
      boxes.forEach(b => b.addEventListener('change', update));
    });
  }

  function syncMixedCards(root) {
    if (!root) return;
    const hideDa = typeof document !== 'undefined' && document.body && document.body.classList.contains('hide-da');
    root.querySelectorAll('.eb-card').forEach(card => {
      const allParts = [...card.querySelectorAll('.eb-part')];
      if (!allParts.length) return;
      const visParts = hideDa ? allParts.filter(p => !p.classList.contains('da-only')) : allParts;
      const tot = visParts.reduce((s, p) => s + (+p.dataset.marks || 0), 0);
      const mkBadge = card.querySelector('.eb-badge.marks');
      if (mkBadge && tot > 0) mkBadge.textContent = tot + (tot === 1 ? ' mark' : ' marks');
      const letters = 'abcdefghij';
      visParts.forEach((p, idx) => {
        const lbl = p.querySelector('.eb-plbl-n');
        if (!lbl) return;
        if (visParts.length <= 1) {
          lbl.style.display = 'none';
        } else {
          lbl.style.display = '';
          lbl.textContent = hideDa ? `(${letters[idx] || idx + 1})` : `(${lbl.dataset.origLbl || letters[idx]})`;
        }
      });
      const stim = card.querySelector('.eb-stim');
      const vis = card.querySelector('.eb-vis');
      if (stim && vis && vis.classList.contains('da-only')) {
        stim.classList.toggle('has-vis', !hideDa);
      }
    });
  }

  function wireStudentPager(wrap) {
    const cards = [...wrap.querySelectorAll(':scope > .eb-card')];
    if (cards.length <= 1) {
      syncMixedCards(wrap);
      if (typeof MutationObserver !== 'undefined') {
        new MutationObserver(() => syncMixedCards(wrap)).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      }
      return;
    }
    const nav = wrap.querySelector('.eb-nav');
    const tabsEl = wrap.querySelector('.eb-tabs');
    const toggleBtn = wrap.querySelector('.eb-showall');
    const pager = wrap.querySelector('.eb-pager');
    const prevBtn = wrap.querySelector('.eb-prev');
    const nextBtn = wrap.querySelector('.eb-next');
    const countEl = wrap.querySelector('.eb-pcount');
    let cur = 0;
    let showAll = false;

    const visibleCards = () => {
      const hideDa = document.body.classList.contains('hide-da');
      return cards.filter(c => !(hideDa && c.classList.contains('da-only')));
    };

    const sync = () => {
      syncMixedCards(wrap);
      const vis = visibleCards();
      if (!vis.length) {
        if (nav) nav.style.display = 'none';
        if (pager) pager.style.display = 'none';
        return;
      }
      if (nav) nav.style.display = '';
      if (cur >= vis.length) cur = vis.length - 1;
      if (cur < 0) cur = 0;

      vis.forEach((c, idx) => {
        const qn = c.querySelector('[data-qnum]');
        if (qn) qn.textContent = `Question ${idx + 1}`;
      });

      cards.forEach(c => {
        const idx = vis.indexOf(c);
        if (idx === -1) {
          c.classList.remove('eb-active');
          c.classList.add('eb-hidden');
        } else {
          const on = showAll || idx === cur;
          c.classList.toggle('eb-active', on);
          c.classList.toggle('eb-hidden', !on);
        }
      });

      if (tabsEl) {
        tabsEl.innerHTML = vis.map((c, idx) => {
          const isDa = c.classList.contains('da-only');
          const done = c.classList.contains('eb-attempted');
          const active = !showAll && idx === cur;
          return `<button type="button" role="tab" class="eb-tab${active ? ' on' : ''}${done ? ' done' : ''}" data-idx="${idx}" aria-selected="${active ? 'true' : 'false'}">Q${idx + 1}${isDa ? '<span class="eb-tab-da">DA</span>' : ''}${done ? '<span class="eb-tab-ok" aria-label="checked">✓</span>' : ''}</button>`;
        }).join('');
        tabsEl.querySelectorAll('.eb-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            showAll = false;
            cur = +btn.dataset.idx;
            sync();
          });
        });
      }

      if (toggleBtn) {
        toggleBtn.textContent = showAll ? 'One at a time' : `Show all ${vis.length}`;
      }
      if (pager) {
        pager.style.display = showAll || vis.length <= 1 ? 'none' : '';
      }
      if (prevBtn) prevBtn.disabled = cur === 0;
      if (nextBtn) nextBtn.disabled = cur >= vis.length - 1;
      if (countEl) countEl.textContent = `Question ${cur + 1} of ${vis.length}`;
    };

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        showAll = !showAll;
        sync();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (cur > 0) {
          cur--;
          sync();
          nav && nav.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const vis = visibleCards();
        if (cur < vis.length - 1) {
          cur++;
          sync();
          nav && nav.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    wrap._syncTabs = sync;
    sync();

    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => sync());
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function widenVerticalIonicSvg(svg) {
    // Convert tall vertical DG.make('ionic') formation diagrams (atoms above ↓ above ions) into
    // wide left-to-right (atoms → ions) on Class Slides so every shell/charge renders ~2x larger.
    const kids = Array.from(svg.children);
    const arrowIdx = kids.findIndex(k => k.tagName.toLowerCase() === 'path' && /^M[\d.]+\s+[\d.]+v34$/i.test((k.getAttribute('d') || '').trim()));
    if (arrowIdx < 2 || !kids[arrowIdx + 1]) return;
    const topGs = kids.slice(0, arrowIdx).filter(k => k.tagName.toLowerCase() === 'g');
    const rest = kids.slice(arrowIdx + 2);
    const legIdx = rest.findIndex(k => k.tagName.toLowerCase() === 'g' && /electron/i.test(k.textContent || ''));
    if (legIdx < 2) return;
    const botGs = rest.slice(0, legIdx).filter(k => k.tagName.toLowerCase() === 'g');
    const legG = rest[legIdx];
    const extraTxt = rest.slice(legIdx + 1);
    const parseTr = g => {
      const m = (g.getAttribute('transform') || '').match(/translate\(([-.\d]+)\s+([-.\d]+)\)/);
      return m ? [parseFloat(m[1]), parseFloat(m[2])] : null;
    };
    const topPos = topGs.map(parseTr).filter(Boolean);
    const botPos = botGs.map(parseTr).filter(Boolean);
    if (!topPos.length || !botPos.length) return;
    // Pull left (metal) column closer to right (non-metal) column to eliminate wasted horizontal gap
    const topMinX = Math.min(...topPos.map(p => p[0]));
    const topMaxX = Math.max(...topPos.map(p => p[0]));
    const botMinX = Math.min(...botPos.map(p => p[0]));
    const botMaxX = Math.max(...botPos.map(p => p[0]));
    const topPull = (topMaxX - topMinX > 84) ? (topMaxX - topMinX - 76) : 0;
    const botPull = (botMaxX - botMinX > 98) ? (botMaxX - botMinX - 92) : 0;
    topGs.forEach((g, i) => {
      const p = topPos[i];
      if (p && p[0] <= topMinX + 2 && topPull > 0) {
        p[0] += topPull;
        g.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
      }
    });
    const topMidY = (Math.min(...topPos.map(p => p[1])) + Math.max(...topPos.map(p => p[1]))) / 2;
    const botMidY = (Math.min(...botPos.map(p => p[1])) + Math.max(...botPos.map(p => p[1]))) / 2;
    const dy = topMidY - botMidY;
    const arrowX = topMaxX + 38;
    const dx = (arrowX + 38) - (botMinX + botPull - 26);
    botGs.forEach((g, i) => {
      const p = botPos[i];
      if (!p) return;
      const nx = (p[0] <= botMinX + 2 ? p[0] + botPull : p[0]) + dx;
      const ny = p[1] + dy;
      p[0] = nx;
      p[1] = ny;
      g.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`);
    });
    kids[arrowIdx].setAttribute('d', `M${arrowX.toFixed(1)} ${topMidY.toFixed(1)}h22`);
    kids[arrowIdx + 1].setAttribute('d', `M${(arrowX + 30).toFixed(1)} ${topMidY.toFixed(1)}l-10 -6.5v13z`);
    const allMaxY = Math.max(...topPos.map(p => p[1]), ...botPos.map(p => p[1])) + 60;
    const totalMidX = (Math.min(...topPos.map(p => p[0])) + Math.max(...botPos.map(p => p[0]))) / 2;
    legG.setAttribute('transform', `translate(${(totalMidX - 140).toFixed(1)} ${allMaxY.toFixed(1)})`);
    legG.querySelectorAll('text').forEach(t => t.setAttribute('font-size', '13.5'));
    extraTxt.forEach(t => {
      if (t.tagName.toLowerCase() === 'text') {
        t.setAttribute('x', (totalMidX + 145).toFixed(1));
        t.setAttribute('y', allMaxY.toFixed(1));
        t.setAttribute('font-size', '12.5');
      }
    });
  }

  function tightCropSlideSvgs(el, sec) {
    const run = () => {
      let pending = false;
      el.querySelectorAll('.ebq-fig svg, .eba-ref-box svg').forEach(svg => {
        if (svg.dataset.ebCropped) return;
        try {
          if (!svg.dataset.ebWidened) {
            widenVerticalIonicSvg(svg);
            svg.dataset.ebWidened = '1';
          }
          const bb = svg.getBBox();
          if (bb && bb.width > 10 && bb.height > 10) {
            const pad = Math.max(bb.width, bb.height) * 0.035;
            svg.setAttribute('viewBox', `${(bb.x - pad).toFixed(1)} ${(bb.y - pad).toFixed(1)} ${(bb.width + pad * 2).toFixed(1)} ${(bb.height + pad * 2).toFixed(1)}`);
            svg.dataset.ebCropped = '1';
          } else {
            pending = true;
          }
        } catch (e) {}
      });
      return !pending;
    };
    if (run() || !sec || typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver(() => {
      if (run()) obs.disconnect();
    });
    obs.observe(sec, { attributes: true, attributeFilter: ['class'] });
  }

  async function mount(el) {
    ensureCss();
    const id = el.dataset.id;
    const topic = el.dataset.topic || topicFromId(id);
    const onlyPart = el.dataset.part || '';
    const partsFilter = el.dataset.parts ? el.dataset.parts.split(',').map(s => s.trim()).filter(Boolean) : null;
    const view = el.dataset.view || '';
    const onSlide = el.dataset.mode === 'slide' || !!el.closest('#stage, #deck-src');
    const sec = onSlide ? el.closest('section.ps') : null;
    const hideHd = el.dataset.nohd === '1' || !!(sec && sec.querySelector(':scope > h2'));

    if (onSlide && view !== 'question' && el.dataset.reveal !== '1') {
      el.innerHTML = '<div class="eb-slide"><div class="eb-slide-ms" data-s="1"></div></div>';
    }

    try {
      const data = await loadTopic(topic);
      const idsFilter = el.dataset.ids ? el.dataset.ids.split(',').map(s => s.trim()).filter(Boolean) : null;
      const qs = id ? data.questions.filter(q => q.id === id)
        : idsFilter ? idsFilter.map(k => data.questions.find(q => q.id === k)).filter(Boolean)
        : data.questions;
      if (!qs.length) { el.textContent = 'Exam question not found: ' + (id || topic); return; }
      if (onSlide) {
        const pre = el.querySelector('[data-s="1"]');
        const alreadyShown = el.dataset.reveal === '1' || !!(pre && pre.classList.contains('on')) || !!(sec && sec.shown >= 1);
        const imgSpec = el.dataset.img ? {
          src: el.dataset.img,
          alt: el.dataset.alt || '',
          cap: el.dataset.cap || '',
          fit: el.dataset.fit || 'cover',
          bg: el.dataset.bg || ''
        } : null;
        const refMode = (el.dataset.ref || 'auto').toLowerCase();
        const res = renderSlideQuestion(qs[0], onlyPart, alreadyShown, hideHd, view, partsFilter, imgSpec, refMode);
        el.innerHTML = res.html;
        tightCropSlideSvgs(el, sec);
        if (sec) {
          sec.max = Math.max(sec.max || 0, res.maxStep);
          if (res.maxStep === 0) {
            const h = sec.querySelector('.hint');
            if (h) h.style.display = 'none';
          } else if (alreadyShown) {
            sec.shown = sec.max;
            el.querySelectorAll('[data-s]').forEach(e => e.classList.add('on'));
            const h = sec.querySelector('.hint');
            if (h) h.style.display = 'none';
          }
          const selParts = partsFilter && partsFilter.length
            ? qs[0].parts.filter(p => partsFilter.includes(p.label))
            : onlyPart ? qs[0].parts.filter(p => p.label === onlyPart) : qs[0].parts;
          if (questionCourse(qs[0], selParts) === 'DA' && !sec.querySelector(':scope > .stag.da')) {
            sec.insertAdjacentHTML('afterbegin', '<i class="stag da"></i>');
          }
        }
      } else {
        const multiQ = qs.length > 1;
        const navHtml = multiQ
          ? `<div class="eb-nav"><div class="eb-tabs" role="tablist" aria-label="Choose an exam question"></div><button type="button" class="eb-showall">Show all</button></div>`
          : '';
        const pagerHtml = multiQ
          ? `<div class="eb-pager"><button type="button" class="eb-prev">← Previous</button><span class="eb-pcount"></span><button type="button" class="eb-next">Next question →</button></div>`
          : '';
        el.innerHTML = `<div class="eb-wrap eb-student">${navHtml}${qs.map((q, i) => renderNotesQuestion(q, onlyPart, { studentMode: true, num: i + 1 })).join('')}${pagerHtml}</div>`;
        const wrap = el.querySelector('.eb-student');
        wireSelfMark(el);
        if (wrap) wireStudentPager(wrap);
      }
    } catch (e) {
      el.textContent = 'Could not load exam question: ' + e.message;
    }
  }

  const L = window.Lesson = window.Lesson || {};
  L.comps = L.comps || {};
  L.comps.examq = mount;
  window.CBSExamBank = {
    loadManifest,
    loadTopic,
    partCourse,
    questionCourse,
    renderNotesQuestion,
    renderSlideQuestion: (q, onlyPart, revealed, hideHd, view, partsFilter) => renderSlideQuestion(q, onlyPart, revealed, hideHd, view, partsFilter).html,
    wireSelfMark,
    mount
  };
})();
