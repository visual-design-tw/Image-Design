// Optional effects. Page state, focus, data fetching and form submission stay in index.html.
(() => {
    if (!Element.prototype.animate || !window.matchMedia) return;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 876px)');
    const ease = 'cubic-bezier(.18,.72,.22,1)';
    const animations = new Set();
    function play(node, frames, options = {}) {
        if (!node || !motion.matches) return;
        const animation = node.animate(frames, { duration: 240, easing: ease, ...options });
        animations.add(animation);
        animation.onfinish = animation.oncancel = () => animations.delete(animation);
        return animation;
    }
    const view = document.getElementById('main-view-container');
    let pageEntrance;
    function enter() {
        pageEntrance?.cancel();
        if (!motion.matches) return;
        const frames = [{ translate: '0 9px', opacity: .25 }, { translate: '0 0', opacity: 1 }];
        // The welcome artwork is the landing target, including during hydration.
        if (!view.querySelector('.studio-welcome')) {
            pageEntrance = play(view, frames);
            return;
        }
        const panels = view.querySelectorAll('#studio-panels > section');
        panels.forEach((item, i) => {
            play(item, frames, { delay: i * 32, fill: 'backwards', duration: 260 });
        });
    }
    let tilted;
    function flatten() {
        tilted?.style.removeProperty('transform');
        tilted = null;
    }
    view.addEventListener('pointermove', event => {
        if (!motion.matches || !fine.matches || event.pointerType === 'touch') return;
        const card = event.target.closest('#studio-panels > section, .overview-metric-card');
        if (card !== tilted) flatten();
        if (!card) return;
        tilted = card;
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        const y = (event.clientY - box.top) / box.height - .5;
        card.style.transform = 'perspective(1050px) rotateX(' + (-2 * y) + 'deg) rotateY(' + (2 * x) + 'deg)';
    });
    view.addEventListener('pointerleave', flatten);
    view.addEventListener('pointerdown', flatten);
    fine.addEventListener?.('change', flatten);

    const navItem = '#navigation-list [aria-current], #workspace-dock :is([aria-current],.is-current)';
    function navStart() {
        const active = Array.from(document.querySelectorAll(navItem)).find(el => el.offsetWidth);
        return active?.getBoundingClientRect();
    }
    function navEnd(previous) {
        if (!motion.matches || !previous) return;
        const active = Array.from(document.querySelectorAll(navItem)).find(el => el.offsetWidth);
        if (!active) return;
        const box = active.getBoundingClientRect();
        const dock = active.closest('#workspace-dock');
        const delta = dock ? previous.left - box.left : previous.top - box.top;
        if (Math.abs(delta) < 1) return;
        active.style.setProperty('--nav-start', dock ? delta + 'px 0' : '0 ' + delta + 'px');
        active.classList.add('sliding-selection');
    }

    let trigger;
    const origins = new WeakMap();
    const panels = new WeakMap();
    document.addEventListener('click', event => {
        const button = event.target.closest('button, [role="button"], a, summary, [onclick]');
        trigger = button && { rect: button.getBoundingClientRect(), time: performance.now() };
        if (button?.matches('button:enabled:not(.assignment-drag-handle)')) {
            play(button, [{ scale: .975 }, { scale: 1.012 }, { scale: 1 }], { duration: 200 });
        }
    }, true);
    function surface(panel, opening, duration) {
        if (!panel || !motion.matches || panel.closest('#boot-loader')) return false;
        panels.get(panel)?.cancel();
        if (opening) {
            origins.delete(panel);
            if (!trigger || performance.now() - trigger.time > 550) return false;
            const target = panel.getBoundingClientRect();
            const source = trigger.rect;
            trigger = null;
            if (!target.width || !source.width) return false;
            const dx = (source.x + source.width / 2 - target.x - target.width / 2) * .17;
            const dy = (source.y + source.height / 2 - target.y - target.height / 2) * .17;
            origins.set(panel, dx + 'px ' + dy + 'px');
        }
        if (!origins.has(panel)) return false;
        const from = { translate: origins.get(panel), scale: .84, opacity: 0 };
        const to = { translate: '0px 0px', scale: 1, opacity: 1 };
        const animation = play(panel, opening ? [from, to] : [to, from], {
            duration: opening ? 280 : duration, easing: opening ? ease : 'ease-in'
        });
        panels.set(panel, animation);
        return true;
    }

    function nudge(node) {
        play(node, [{ translate: '0' }, { translate: '-4px' }, { translate: '3px' },
            { translate: '-2px' }, { translate: '0' }], { duration: 250, easing: 'ease-out' });
    }
    document.addEventListener('invalid', event => {
        if (event.target.form?.querySelector(':invalid') === event.target) nudge(event.target);
    }, true);
    function feedback(node, type) {
        if (!node) return;
        if (type === 'error') return nudge(node);
        if (type !== 'success') return;
        play(node.querySelector('.fusion-check path'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
            { duration: 310, easing: 'ease-out' });
    }
    function review(previous, board) {
        if (!previous?.rows?.length || !board?.rows?.length || previous.manager !== board.manager) return;
        const before = new Map(previous.rows.map(row => [row.id, row.status]));
        const labels = new Map(Array.from(view.querySelectorAll('[data-catalog-case]'), el =>
            [el.dataset.catalogCase, el.querySelector('.catalog-state')]));
        for (const row of board.rows) {
            const label = labels.get(row.id);
            if (!label || !before.has(row.id) || before.get(row.id) === row.status) continue;
            play(label, [{ opacity: .1, translate: '0 4px' }, { opacity: 1, translate: '0' }]);
            if (row.status === 'approved') {
                label.prepend(document.querySelector('#toast-notif .fusion-check').cloneNode(true));
                feedback(label, 'success');
            }
        }
        // Never infer completion from a filtered list, a removal, or the first sync.
        if (before.size !== board.rows.length || board.rows.some(row => !before.has(row.id))) return;
        const complete = rows => rows.every(row => row.status === 'approved') ? 2 :
            rows.every(row => ['pending', 'approved'].includes(row.status)) ? 1 : 0;
        const level = complete(board.rows);
        if (level <= complete(previous.rows)) return;
        const target = view.querySelector('.catalog-guide-icon, [data-studio-inbox] .studio-panel-title h2');
        if (!target) return;
        const badge = document.createElement('span');
        badge.className = 'fusion-receipt';
        badge.setAttribute('role', 'status');
        const label = document.createElement('span');
        label.className = 'sr-only';
        badge.append(document.querySelector('#boot-loader .boot-loader__symbol').cloneNode(true), label);
        target.append(badge);
        label.textContent = (board.manager ? '全部收件' : '我負責的收件') + (level === 2 ? '已通過審核' : '已收齊');
        setTimeout(() => badge.remove(), 3200);
    }
    motion.addEventListener?.('change', () => {
        flatten();
        for (const animation of animations) animation.cancel();
    });
    window.FusionUI = { enter, navStart, navEnd, surface, feedback, nudge, review };
})();
