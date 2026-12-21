/**
 * Invoice Generator
 * Author: Mustafa Jadoun
 *
 * Plain JS, no build step. State lives in two objects:
 *   settings – things that rarely change (your details, bank, logo, invoice counter)
 *   state    – the invoice being edited (number, dates, client, line items)
 * Both are saved to localStorage, so a refresh never loses work.
 * The PDF is drawn with jsPDF as real text (selectable, small, sharp),
 * not as a screenshot of the page.
 */
(function () {
    'use strict';

    // ============================================================
    // CONFIG – defaults used the first time the tool is opened.
    // After that, edit them in the "Your details" card in the UI.
    // ============================================================
    const DEFAULTS = {
        from: {
            name: 'Mustafa Jadoun',
            title: 'Web Developer',
            address: '55 Kirkton Avenue',
            city: 'Glasgow',
            postcode: 'G13 3SB',
            phone: '07460 032396',
            email: 'mjadoon133@gmail.com'
        },
        bank: {
            name: 'Mustafa Jadoun',
            sort: '40-12-62',
            acc: '44225368'
        },
        rate: 25,
        terms: '14',
        currency: 'GBP',
        vat: 0
    };

    // Embedded copy of logo.png so the PDF always has a logo,
    // even when the page is opened straight from disk (file://).
    const DEFAULT_LOGO = 'data:image/png;base64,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';

    const STORAGE = { draft: 'invoice-generator:draft:v2', settings: 'invoice-generator:settings:v2' };
    const MAX_LOGO_BYTES = 750 * 1024;
    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // ============================================================
    // SMALL HELPERS
    // ============================================================
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const pad2 = n => String(n).padStart(2, '0');
    const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
    const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
    const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

    const store = {
        get(key) {
            try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
        }
    };

    // Money formatting – Intl handles separators; narrowSymbol gives "$" not "US$".
    const formatters = {};
    function money(amount, currency) {
        const cur = currency || state.inv.cur;
        if (!formatters[cur]) {
            try {
                formatters[cur] = new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol' });
            } catch (e) {
                formatters[cur] = new Intl.NumberFormat('en-GB', { style: 'currency', currency: cur });
            }
        }
        return formatters[cur].format(amount || 0);
    }

    // Dates are handled as local calendar days. new Date('2026-12-21') is UTC midnight,
    // which shows the previous day for anyone west of UTC, so parse the parts instead.
    function todayISO() {
        const d = new Date();
        return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }
    function parseISO(s) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
        return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
    }
    function fmtDate(d) {
        return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : '—';
    }

    // ============================================================
    // STATE
    // ============================================================
    const savedSettings = store.get(STORAGE.settings) || {};
    const settings = {
        from: Object.assign({}, DEFAULTS.from, savedSettings.from),
        bank: Object.assign({}, DEFAULTS.bank, savedSettings.bank),
        logo: typeof savedSettings.logo === 'string' ? savedSettings.logo : null,
        seq: Number.isInteger(savedSettings.seq) ? savedSettings.seq : 1,
        seqMonth: savedSettings.seqMonth || ''
    };

    function currentMonthKey() {
        const d = new Date();
        return `${d.getFullYear()}${pad2(d.getMonth() + 1)}`;
    }
    // Sequential numbers per month: INV202612001, INV202612002 …
    function suggestedInvoiceNumber() {
        const month = currentMonthKey();
        if (settings.seqMonth !== month) { settings.seqMonth = month; settings.seq = 1; }
        return `INV${month}${String(settings.seq).padStart(3, '0')}`;
    }

    function newItem(id, from) {
        return { id, desc: '', rate: from ? from.rate : DEFAULTS.rate, qty: 1, unit: from ? from.unit : 'hrs' };
    }

    function freshInvoice() {
        return {
            inv: { number: suggestedInvoiceNumber(), date: todayISO(), terms: DEFAULTS.terms, cur: DEFAULTS.currency, vat: DEFAULTS.vat },
            client: { name: '', email: '', phone: '', address: '', city: '', postcode: '' },
            items: [newItem(1)],
            nextId: 2
        };
    }

    function loadDraft() {
        const d = store.get(STORAGE.draft);
        if (!d || !d.inv || !d.client || !Array.isArray(d.items) || !d.items.length) return null;
        const fresh = freshInvoice();
        return {
            inv: Object.assign(fresh.inv, d.inv),
            client: Object.assign(fresh.client, d.client),
            items: d.items.map((it, i) => Object.assign(newItem(i + 1), it)),
            nextId: Math.max(d.nextId || 0, ...d.items.map(it => num(it.id) + 1))
        };
    }

    let state = loadDraft() || freshInvoice();

    // "from.*" and "bank.*" live in settings, everything else in state.
    const rootFor = group => (group === 'from' || group === 'bank') ? settings : state;

    let saveTimer = 0;
    function save() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveNow, 250);
    }
    function saveNow() {
        clearTimeout(saveTimer);
        store.set(STORAGE.draft, state);
        return store.set(STORAGE.settings, settings);
    }

    // ============================================================
    // CALCULATIONS
    // ============================================================
    function calc() {
        const lines = state.items.map(it => {
            const desc = String(it.desc || '').split('\n').map(s => s.trim()).filter(Boolean);
            return { item: it, bullets: desc, amount: round2(num(it.rate) * num(it.qty)) };
        });
        const subtotal = round2(lines.reduce((s, l) => s + l.amount, 0));
        const vatRate = clamp(num(state.inv.vat), 0, 100);
        const vat = round2(subtotal * vatRate / 100);
        const issued = parseISO(state.inv.date);
        const terms = parseInt(state.inv.terms, 10) || 0;
        let due = null;
        if (issued && terms) { due = new Date(issued); due.setDate(due.getDate() + terms); }
        return {
            lines, subtotal, vatRate, vat, total: round2(subtotal + vat),
            issuedText: fmtDate(issued),
            dueText: terms ? fmtDate(due) : 'On receipt'
        };
    }

    function clientLines() {
        const c = state.client;
        return [c.address, [c.city, c.postcode].filter(Boolean).join(' '), c.phone, c.email].filter(Boolean);
    }
    function fromLines() {
        const f = settings.from;
        return [f.title, f.address, [f.city, f.postcode].filter(Boolean).join(' '), f.phone].filter(Boolean);
    }
    const logoSrc = () => settings.logo || DEFAULT_LOGO;

    // ============================================================
    // RENDERING – form
    // ============================================================
    function bindForm() {
        $$('[data-bind]').forEach(el => {
            const [group, key] = el.dataset.bind.split('.');
            const val = rootFor(group)[group][key];
            el.value = val == null ? '' : val;
        });
        renderLogo();
    }

    function renderItems() {
        const wrap = $('#items');
        const tpl = $('#itemTemplate');
        const frag = document.createDocumentFragment();
        state.items.forEach((it, i) => {
            const node = tpl.content.firstElementChild.cloneNode(true);
            node.dataset.id = it.id;
            $('.item__label', node).textContent = `Item ${i + 1}`;
            const rm = $('[data-action="remove"]', node);
            rm.setAttribute('aria-label', `Remove item ${i + 1}`);
            rm.disabled = state.items.length === 1;
            rm.title = rm.disabled ? 'An invoice needs at least one item' : 'Remove item';
            ['desc', 'rate', 'qty', 'unit'].forEach(f => { $(`[data-field="${f}"]`, node).value = it[f]; });
            frag.appendChild(node);
        });
        wrap.replaceChildren(frag);
    }

    function renderLogo() {
        $$('.logo-img').forEach(img => { img.src = logoSrc(); });
    }

    // ============================================================
    // RENDERING – preview (all user text goes through esc())
    // ============================================================
    function renderPaper(t) {
        const f = settings.from, b = settings.bank, c = state.client, inv = state.inv;
        const cl = clientLines();
        const rows = t.lines.map(l => `
            <tr>
                <td><ul>${(l.bullets.length ? l.bullets : ['No description']).map(x => `<li${l.bullets.length ? '' : ' class="placeholder"'}>${esc(x)}</li>`).join('')}</ul></td>
                <td class="num">${esc(money(num(l.item.rate)))}</td>
                <td class="num">${esc(num(l.item.qty))} ${esc(l.item.unit)}</td>
                <td class="num strong">${esc(money(l.amount))}</td>
            </tr>`).join('');
        const hasBank = b.name || b.sort || b.acc;

        $('#paper').innerHTML = `
            <div class="p-head">
                <img src="${esc(logoSrc())}" alt="${esc(f.title || 'Logo')}">
                <div class="p-title"><b>INVOICE</b><span>${esc(inv.number)}</span></div>
            </div>
            <div class="p-meta">
                <div><div class="cap">Issued</div><div class="strong">${esc(t.issuedText)}</div></div>
                <div><div class="cap">Due</div><div class="strong">${esc(t.dueText)}</div></div>
                <div><div class="cap">Balance due</div><div class="due-amount">${esc(money(t.total))}</div></div>
            </div>
            <div class="p-parties">
                <div>
                    <div class="cap">From</div>
                    <div class="who">${esc(f.name)}</div>
                    <div class="lines">${esc(fromLines().join('\n'))}</div>
                    ${f.email ? `<a href="mailto:${esc(f.email)}">${esc(f.email)}</a>` : ''}
                </div>
                <div>
                    <div class="cap">Bill to</div>
                    <div class="who${c.name ? '' : ' placeholder'}">${esc(c.name || 'Client name')}</div>
                    <div class="lines${cl.length ? '' : ' placeholder'}">${esc(cl.length ? cl.join('\n') : 'Address and contact details')}</div>
                </div>
            </div>
            <table class="p-table">
                <thead><tr class="cap">
                    <th>Description</th><th class="c-rate">Rate</th><th class="c-qty">Qty</th><th class="c-amt">Amount</th>
                </tr></thead>
                <tbody>${rows}</tbody>
            </table>
            <div class="p-totals">
                <div><span>Subtotal</span><span>${esc(money(t.subtotal))}</span></div>
                <div><span>VAT${t.vatRate ? ` (${esc(t.vatRate)}%)` : ''}</span><span>${t.vatRate ? esc(money(t.vat)) : '—'}</span></div>
                <div class="grand"><span>Balance due (${esc(inv.cur)})</span><span>${esc(money(t.total))}</span></div>
            </div>
            ${hasBank ? `
            <div class="p-pay">
                <div class="cap">Pay by bank transfer</div>
                <div class="p-pay__grid">
                    <div><small>Account name</small><span class="strong">${esc(b.name)}</span></div>
                    <div><small>Sort code</small><span class="strong mono">${esc(b.sort)}</span></div>
                    <div><small>Account number</small><span class="strong mono">${esc(b.acc)}</span></div>
                </div>
                <p>Please use <span class="mono strong">${esc(inv.number)}</span> as the payment reference.</p>
            </div>` : ''}
            <div class="p-foot">${f.email ? `Questions about this invoice? Email <a href="mailto:${esc(f.email)}">${esc(f.email)}</a> · ` : ''}Thank you for your business.</div>`;
    }

    let frame = 0;
    function scheduleRender() {
        if (frame) return;
        frame = requestAnimationFrame(() => { frame = 0; render(); });
    }

    function render() {
        const t = calc();
        t.lines.forEach(l => {
            const out = $(`.item[data-id="${l.item.id}"] [data-field="amount"]`);
            if (out) out.value = money(l.amount);
        });
        $$('[data-out="number"]').forEach(el => { el.textContent = state.inv.number || '—'; });
        $$('[data-out="total"]').forEach(el => { el.textContent = money(t.total); });
        renderPaper(t);
    }

    // ============================================================
    // EVENTS
    // ============================================================
    function onFieldInput(e) {
        const el = e.target;
        if (el.dataset.bind) {
            const [group, key] = el.dataset.bind.split('.');
            rootFor(group)[group][key] = el.value;
        } else if (el.dataset.field) {
            const card = el.closest('.item');
            const it = card && state.items.find(x => String(x.id) === card.dataset.id);
            if (!it) return;
            it[el.dataset.field] = el.value;
        } else {
            return;
        }
        el.removeAttribute('aria-invalid');
        save();
        scheduleRender();
    }

    function addItem() {
        const last = state.items[state.items.length - 1];
        state.items.push(newItem(state.nextId++, last));
        renderItems();
        save();
        scheduleRender();
        const cards = $$('#items .item');
        const desc = $('[data-field="desc"]', cards[cards.length - 1]);
        desc.focus();
        desc.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    function removeItem(id) {
        if (state.items.length <= 1) return;
        state.items = state.items.filter(x => String(x.id) !== String(id));
        renderItems();
        save();
        scheduleRender();
    }

    function newInvoice() {
        const dirty = state.client.name || state.items.some(it => it.desc.trim());
        if (dirty && !confirm('Start a new invoice? The client and line items will be cleared. Your details and bank details stay.')) return;
        state = freshInvoice();
        bindForm();
        renderItems();
        saveNow();
        render();
        toast('New invoice started');
    }

    function onLogoChosen(e) {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        if (!/^image\/(png|jpeg)$/.test(file.type)) return toast('Logo must be a PNG or JPG', true);
        if (file.size > MAX_LOGO_BYTES) return toast('Logo is too big, please keep it under 750 KB', true);
        const reader = new FileReader();
        reader.onload = () => {
            settings.logo = reader.result;
            renderLogo();
            scheduleRender();
            if (!saveNow()) toast('Logo updated, but the browser could not save it for next time', true);
            else toast('Logo updated');
        };
        reader.readAsDataURL(file);
    }

    function resetLogo() {
        settings.logo = null;
        renderLogo();
        scheduleRender();
        saveNow();
    }

    let toastTimer = 0;
    function toast(msg, isError) {
        const el = $('#toast');
        el.textContent = msg;
        el.classList.toggle('is-error', !!isError);
        el.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('is-visible'), 3500);
    }

    function validate() {
        const problems = [];
        const flag = (el, msg) => { if (el) el.setAttribute('aria-invalid', 'true'); problems.push({ el, msg }); };
        if (!state.inv.number.trim()) flag($('[data-bind="inv.number"]'), 'Add an invoice number');
        if (!parseISO(state.inv.date)) flag($('[data-bind="inv.date"]'), 'Pick an invoice date');
        if (!state.client.name.trim()) flag($('#clientName'), 'Add the client name');
        if (calc().total <= 0) flag($('#items [data-field="rate"]'), 'The invoice total is zero');
        if (problems.length) {
            const first = problems[0];
            if (first.el) first.el.focus();
            toast(problems.map(p => p.msg).join(' · '), true);
            return false;
        }
        return true;
    }

    async function onDownload() {
        if ($('#downloadBtn').disabled || !validate()) return;
        if (!window.jspdf || !window.jspdf.jsPDF) {
            toast('PDF library did not load. Check your internet connection and refresh.', true);
            return;
        }
        const btn = $('#downloadBtn');
        btn.setAttribute('aria-busy', 'true');
        btn.disabled = true;
        try {
            const fileName = await buildPdf();
            // Move the counter on only when the suggested number was used.
            if (state.inv.number === suggestedInvoiceNumber()) settings.seq += 1;
            saveNow();
            toast(`Downloaded ${fileName}`);
        } catch (err) {
            console.error('PDF generation failed:', err);
            toast('Could not create the PDF. Please try again.', true);
        } finally {
            btn.removeAttribute('aria-busy');
            btn.disabled = false;
        }
    }

    // ============================================================
    // PDF – drawn natively with jsPDF (A4, mm)
    // ============================================================
    const C = {
        ink: [23, 23, 26], body: [42, 41, 37], muted: [107, 103, 95], soft: [85, 82, 76],
        accent: [180, 35, 53], line: [228, 225, 218], rowLine: [236, 233, 226], panel: [246, 244, 240]
    };
    const PT = 0.3528; // 1pt in mm

    function loadImageSize(src) {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
            img.onerror = () => resolve(null);
            img.src = src;
        });
    }

    async function buildPdf() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
        const t = calc();
        const f = settings.from, b = settings.bank, inv = state.inv;
        const W = 210, H = 297, M = 18, R = W - M, CW = W - 2 * M;
        const BOTTOM = H - 22; // keep clear of the footer
        let y = M;

        const font = (size, style, color) => {
            doc.setFont('helvetica', style || 'normal');
            doc.setFontSize(size);
            doc.setTextColor(...(color || C.body));
        };
        const lh = size => size * PT * 1.45;
        // Small spaced capitals. jsPDF's align:'right' ignores charSpace, so measure it ourselves.
        const cap = (text, x, yy, align) => {
            const s = text.toUpperCase(), cs = 0.25;
            font(6.8, 'bold', C.muted);
            const w = doc.getTextWidth(s) + cs * (s.length - 1);
            doc.text(s, align === 'right' ? x - w : x, yy, { charSpace: cs });
        };
        const hline = (yy, color, width, x1 = M, x2 = R) => {
            doc.setDrawColor(...color);
            doc.setLineWidth(width);
            doc.line(x1, yy, x2, yy);
        };

        doc.setProperties({
            title: `Invoice ${inv.number}`,
            subject: `Invoice for ${state.client.name}`,
            author: f.name,
            creator: 'Invoice Generator'
        });

        // ---- Header: logo + INVOICE
        const logo = logoSrc();
        const size = await loadImageSize(logo);
        if (size && size.w && size.h) {
            let lhgt = 6, lw = lhgt * size.w / size.h;
            if (lw > 60) { lw = 60; lhgt = lw * size.h / size.w; }
            const fmt = /^data:image\/jpe?g/.test(logo) ? 'JPEG' : 'PNG';
            try { doc.addImage(logo, fmt, M, y + 2, lw, lhgt); } catch (e) { console.warn('Logo skipped', e); }
        }
        font(22, 'bold', C.ink);
        const title = 'INVOICE', titleSpace = 1.1;
        const titleW = doc.getTextWidth(title) + titleSpace * (title.length - 1);
        doc.text(title, R - titleW, y + 7, { charSpace: titleSpace });
        font(9, 'normal', C.muted);
        doc.text(inv.number, R, y + 13, { align: 'right' });
        y += 20;

        // ---- Meta strip
        hline(y, C.line, 0.25);
        const col3 = CW / 3;
        const meta = [['Issued', t.issuedText, C.ink], ['Due', t.dueText, C.ink], ['Balance due', money(t.total), C.accent]];
        meta.forEach(([k, v, color], i) => {
            cap(k, M + i * col3, y + 5.5);
            font(9.5, 'bold', color);
            doc.text(v, M + i * col3, y + 10.5);
        });
        y += 14.5;
        hline(y, C.line, 0.25);
        y += 9;

        // ---- From / Bill to
        const half = CW / 2, colW = half - 6;
        const partyBlock = (x, label, name, lines, email) => {
            let yy = y;
            cap(label, x, yy);
            yy += 5.5;
            font(10, 'bold', name ? C.ink : C.muted);
            doc.splitTextToSize(name || 'Client name', colW).forEach(s => { doc.text(s, x, yy); yy += lh(10); });
            font(9, 'normal', C.body);
            lines.forEach(line => {
                doc.splitTextToSize(line, colW).forEach(s => { doc.text(s, x, yy); yy += lh(9); });
            });
            if (email) {
                font(9, 'normal', C.accent);
                doc.textWithLink(email, x, yy, { url: `mailto:${email}` });
                yy += lh(9);
            }
            return yy;
        };
        const yFrom = partyBlock(M, 'From', f.name, fromLines(), f.email);
        const yTo = partyBlock(M + half, 'Bill to', state.client.name, clientLines(), '');
        y = Math.max(yFrom, yTo) + 7;

        // ---- Items table
        const xAmt = R, xQty = R - 30, xRate = R - 54;
        const descW = xRate - 22 - M - 4;
        const tableHeader = () => {
            cap('Description', M, y);
            cap('Rate', xRate, y, 'right');
            cap('Qty', xQty, y, 'right');
            cap('Amount', xAmt, y, 'right');
            y += 3;
            hline(y, C.ink, 0.45);
            y += 6;
        };
        const newPage = () => {
            doc.addPage();
            y = M;
        };
        tableHeader();

        const rowLh = lh(9);
        t.lines.forEach(l => {
            const bullets = l.bullets.length ? l.bullets : ['No description'];
            font(9); // measure with the font the text is drawn in
            const wrapped = bullets.map(s => doc.splitTextToSize(s, descW));
            // Keep a short row together; long rows can flow over pages line by line.
            const rowHeight = wrapped.reduce((n, w) => n + w.length, 0) * rowLh + 6;
            if (y + Math.min(rowHeight, 40) > BOTTOM) { newPage(); tableHeader(); }

            const top = y;
            font(9, 'normal', C.body);
            doc.text(money(num(l.item.rate)), xRate, top, { align: 'right' });
            doc.text(`${num(l.item.qty)} ${l.item.unit}`, xQty, top, { align: 'right' });
            font(9, 'bold', C.ink);
            doc.text(money(l.amount), xAmt, top, { align: 'right' });

            wrapped.forEach(parts => {
                parts.forEach((s, i) => {
                    if (y > BOTTOM) { newPage(); tableHeader(); }
                    font(9, 'normal', l.bullets.length ? C.ink : C.muted);
                    if (i === 0) doc.text('•', M + 0.5, y);
                    doc.text(s, M + 4, y);
                    y += rowLh;
                });
            });
            y += 1;
            hline(y, C.rowLine, 0.2);
            y += 5.5;
        });

        // ---- Totals
        if (y + 26 > BOTTOM) newPage();
        y += 1;
        const tx = R - 66;
        const totalRow = (label, value, opts = {}) => {
            font(opts.size || 9, opts.bold ? 'bold' : 'normal', opts.labelColor || C.body);
            doc.text(label, tx, y);
            font(opts.valueSize || 9, opts.bold ? 'bold' : 'normal', opts.valueColor || C.body);
            doc.text(value, R, y, { align: 'right' });
        };
        totalRow('Subtotal', money(t.subtotal));
        y += 5.5;
        totalRow(t.vatRate ? `VAT (${t.vatRate}%)` : 'VAT', t.vatRate ? money(t.vat) : '—');
        y += 3.5;
        hline(y, C.ink, 0.45, tx, R);
        y += 6.5;
        totalRow(`Balance due (${inv.cur})`, money(t.total), { bold: true, labelColor: C.ink, valueColor: C.accent, valueSize: 12 });
        y += 11;

        // ---- Payment panel
        if (b.name || b.sort || b.acc) {
            const panelH = 27;
            if (y + panelH > BOTTOM) newPage();
            doc.setFillColor(...C.panel);
            doc.roundedRect(M, y, CW, panelH, 2, 2, 'F');
            const px = M + 6, pcol = (CW - 12) / 3;
            cap('Pay by bank transfer', px, y + 7);
            [['Account name', b.name], ['Sort code', b.sort], ['Account number', b.acc]].forEach(([k, v], i) => {
                font(7.8, 'normal', C.muted);
                doc.text(k, px + i * pcol, y + 13);
                font(9.5, 'bold', C.ink);
                doc.text(v || '—', px + i * pcol, y + 17.5);
            });
            font(7.8, 'normal', C.soft);
            doc.text(`Please use ${inv.number} as the payment reference.`, px, y + 23);
            y += panelH;
        }

        // ---- Footer on every page (+ page numbers when more than one)
        const pages = doc.getNumberOfPages();
        for (let p = 1; p <= pages; p++) {
            doc.setPage(p);
            font(7.8, 'normal', C.muted);
            if (p === pages) {
                const msg = f.email
                    ? `Questions about this invoice? Email ${f.email} · Thank you for your business.`
                    : 'Thank you for your business.';
                doc.text(msg, W / 2, H - 12, { align: 'center' });
            }
            if (pages > 1) {
                doc.text(inv.number, M, H - 7);
                doc.text(`Page ${p} of ${pages}`, R, H - 7, { align: 'right' });
            }
        }

        const safe = s => String(s).trim().replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '');
        const fileName = `Invoice-${safe(inv.number) || 'draft'}-${safe(state.client.name) || 'client'}.pdf`;
        doc.save(fileName);
        return fileName;
    }

    // ============================================================
    // INIT
    // ============================================================
    function init() {
        const form = $('#editor');
        form.addEventListener('input', onFieldInput);
        form.addEventListener('change', onFieldInput);
        form.addEventListener('submit', e => e.preventDefault());

        $('#items').addEventListener('click', e => {
            const btn = e.target.closest('[data-action="remove"]');
            if (btn) removeItem(btn.closest('.item').dataset.id);
        });
        $('#addItemBtn').addEventListener('click', addItem);
        $('#newInvoiceBtn').addEventListener('click', newInvoice);
        $('#downloadBtn').addEventListener('click', onDownload);
        $('#logoInput').addEventListener('change', onLogoChosen);
        $('#logoResetBtn').addEventListener('click', resetLogo);

        // Ctrl/Cmd + S downloads the PDF instead of saving the web page.
        document.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); onDownload(); }
        });
        window.addEventListener('pagehide', saveNow);

        bindForm();
        renderItems();
        render();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
