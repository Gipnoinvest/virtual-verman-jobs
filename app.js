/* ============================================================
   Логика: таблица, фильтры, pipeline, модалка, копирование.
   ============================================================ */

(function () {
    const byId = (id) => document.getElementById(id);
    const skillsById = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
    let activeFilter = 'all';

    /* ---------------- Фильтры ---------------- */
    function buildFilters() {
        const wrap = byId('filters');
        const stagesUsed = [...new Set(SKILLS.map((s) => s.stage))];
        stagesUsed.forEach((key) => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.dataset.filter = key;
            btn.textContent = STAGES[key] ? STAGES[key].title : key;
            wrap.appendChild(btn);
        });
        wrap.addEventListener('click', (e) => {
            const btn = e.target.closest('.filter-btn');
            if (!btn) return;
            activeFilter = btn.dataset.filter;
            wrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            renderTable();
        });
    }

    /* ---------------- Таблица ---------------- */
    function renderTable() {
        const body = byId('skills-body');
        body.innerHTML = '';
        const list = SKILLS.filter((s) => activeFilter === 'all' || s.stage === activeFilter);

        list.forEach((s) => {
            const stage = STAGES[s.stage] || { title: s.stage };
            const tr = document.createElement('tr');
            tr.dataset.id = s.id;

            const air = s.live
                ? '<span class="air-live">В эфире</span>'
                : `<span class="cell-air">${s.air || '—'}</span>`;

            tr.innerHTML = `
                <td>
                    <div class="cell-tool">
                        ${s.plugin ? '<span class="tool-star">★</span>' : ''}
                        <span>${s.name}</span>
                    </div>
                </td>
                <td class="cell-desc">${s.description || ''}</td>
                <td><span class="tag tag-${s.stage}">${stage.title}</span></td>
                <td>${air}</td>
                <td>
                    <span class="row-open" aria-label="Открыть">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
                    </span>
                </td>`;
            tr.addEventListener('click', () => openModal(s.id));
            body.appendChild(tr);
        });
    }

    /* ---------------- Pipeline ---------------- */
    function initPipeline() {
        const toggle = byId('pipeline-toggle');
        const wrapper = byId('pipeline-wrapper');
        toggle.addEventListener('click', () => {
            const hidden = wrapper.style.display === 'none';
            wrapper.style.display = hidden ? 'block' : 'none';
            toggle.lastChild.textContent = hidden ? ' Скрыть Pipeline' : ' Показать Pipeline';
        });
        document.querySelectorAll('.stage-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                const id = chip.dataset.id;
                if (skillsById[id]) openModal(id);
            });
        });
    }

    /* ---------------- Модалка ---------------- */
    const overlay = byId('modal-overlay');

    function setSection(sectionId, show) {
        const el = byId(sectionId);
        if (el) el.style.display = show ? 'block' : 'none';
    }

    function openModal(id) {
        const s = skillsById[id];
        if (!s) return;
        const stage = STAGES[s.stage] || { title: s.stage };

        byId('modal-badge').textContent = stage.title;
        byId('modal-title').textContent = s.name;
        byId('modal-meta').textContent =
            (s.plugin ? '⭐ Плагин · ' : '') + (s.live ? 'В эфире' : (s.air && s.air !== '—' ? s.air : 'В разработке'));
        byId('modal-detail').textContent = s.detail || s.description || '';

        /* Пример работы */
        if (s.example && s.example.length) {
            const chat = byId('example-chat');
            chat.innerHTML = '';
            s.example.forEach((m) => {
                const b = document.createElement('div');
                b.className = 'chat-bubble ' + (m.role === 'user' ? 'chat-user' : 'chat-assistant');
                b.textContent = m.text;
                chat.appendChild(b);
            });
            setSection('section-example', true);
        } else {
            setSection('section-example', false);
        }

        /* Компоненты плагина */
        if (s.components && s.components.length) {
            const box = byId('plugin-components');
            box.innerHTML = '';
            s.components.forEach((c) => {
                const item = document.createElement('div');
                item.className = 'plugin-comp';
                item.innerHTML = `
                    <span class="plugin-comp-icon">${c.icon || '🔹'}</span>
                    <div>
                        <div class="plugin-comp-name">${c.name}</div>
                        <div class="plugin-comp-desc">${c.desc || ''}</div>
                    </div>`;
                box.appendChild(item);
            });
            setSection('section-components', true);
        } else {
            setSection('section-components', false);
        }

        /* Инструкция */
        const code = byId('modal-code');
        const preview = byId('instruction-preview');
        if (s.instruction) {
            code.textContent = s.instruction;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }

        /* Материалы */
        renderLinkItems('material-items', 'section-materials', s.materials);

        /* Скилл */
        renderLinkItems('skill-items', 'section-skill', s.skill);

        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        overlay.querySelector('.modal-scroll').scrollTop = 0;
    }

    function renderLinkItems(itemsId, sectionId, arr) {
        const box = byId(itemsId);
        if (!arr || !arr.length) { setSection(sectionId, false); return; }
        box.innerHTML = '';
        arr.forEach((it) => {
            const el = document.createElement(it.url ? 'a' : 'div');
            el.className = 'section-item';
            if (it.url) { el.href = it.url; el.target = '_blank'; el.rel = 'noopener'; }
            el.innerHTML = `
                <span class="item-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
                </span>
                <span>${it.label || it.url}</span>`;
            box.appendChild(el);
        });
        setSection(sectionId, true);
    }

    function closeModal() {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    /* ---------------- Копирование / скачивание ---------------- */
    function initModalActions() {
        byId('modal-close').addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

        byId('btn-copy').addEventListener('click', () => {
            const text = byId('modal-code').textContent;
            navigator.clipboard.writeText(text).then(showCopied).catch(() => {
                const ta = document.createElement('textarea');
                ta.value = text; document.body.appendChild(ta); ta.select();
                document.execCommand('copy'); document.body.removeChild(ta);
                showCopied();
            });
        });

        byId('btn-download-txt').addEventListener('click', () => {
            const text = byId('modal-code').textContent;
            const name = (byId('modal-title').textContent || 'instruction').trim();
            const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = name.replace(/[^\wа-яА-Я0-9\- ]/gi, '').trim() + '.txt';
            document.body.appendChild(a); a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        });
    }

    function showCopied() {
        const el = byId('copy-success');
        el.classList.add('show');
        setTimeout(() => el.classList.remove('show'), 1600);
    }

    /* ---------------- Init ---------------- */
    document.addEventListener('DOMContentLoaded', () => {
        buildFilters();
        renderTable();
        initPipeline();
        initModalActions();
    });
})();
