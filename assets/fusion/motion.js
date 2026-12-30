// Decorative only. The original print and the auth flow work without this script.
(() => {
    const poster = document.querySelector('#auth-section .fusion-poster');
    const template = document.getElementById('fusion-parts');
    if (!poster || !template || !Element.prototype.animate || !window.matchMedia ||
        !window.CSS?.supports('width', '1cqw')) return;

    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    // Travel in the illustrator's coordinates, angle, arrival delay, depth.
    const poses = {
        plinth: [0, 130, 0, 0, -.23],
        pencil: [-390, 66, -13, 70, .34],
        knife: [362, -129, 11, 130, .28],
        square: [-223, -171, -22, 100, .37],
        nut: [265, -336, 31, 190, .6],
        drill: [-294, -230, -14, 155, .64],
        bearing: [-370, 190, -32, 70, .47],
        gear: [60, 230, -54, 40, .32],
        caliper: [324, -87, 0, 180, .75],
        washer: [284, -148, -22, 160, .62],
        screw: [-223, 223, 0, 210, .88],
        compass: [-342, -112, -29, 215, .86],
        spring: [340, -258, 0, 240, 1.2],
        bolt: [290, -236, 8, 140, .78],
        plane: [314, 238, 21, 60, .57],
        hammer: [-394, 273, -18, 150, .74],
        dial: [12, 340, 15, 230, 1.05],
        hinge: [-116, 283, -23, 175, .98],
        clip: [-247, 200, -9, 130, 1.1],
        file: [172, 308, 13, 120, 1.02],
        pliers: [340, 211, 17, 160, 1.15],
        stamp: [152, 56, 30, 200, .42]
    };
    let machine, flight, origin, frame, revealTimer, centers = [];
    const exhibit = document.getElementById('fusion-exhibit');
    const launch = document.getElementById('fusion-launch');
    const ease = 'cubic-bezier(.19,.73,.2,1)';
    function layersOf(print) {
        return Array.from(print.querySelectorAll('[data-part]'), part => {
            const box = part.getBBox();
            return { part, name: part.dataset.part, x: box.x + box.width / 2, y: box.y + box.height / 2 };
        });
    }
    function revealTitle() {
        const title = document.getElementById('auth-title');
        const label = title.textContent;
        title.replaceChildren(...Array.from(label, (letter, index) => {
            const glyph = document.createElement('span');
            glyph.textContent = letter;
            glyph.style.animationDelay = index * 45 + 'ms';
            return glyph;
        }));
    }
    function assemble() {
        revealTitle();
        centers = layersOf(machine);
        const compact = poster.clientWidth < 600;
        const travel = compact ? .6 : 1;
        for (const part of machine.querySelectorAll('[data-part]')) {
            const name = part.dataset.part;
            const [x, y, angle, delay, depth] = poses[name];
            part.style.setProperty('--depth', depth);
            part.style.setProperty('--twist', name === 'gear' ? 2.5 : Math.sign(angle) * depth);
            const from = 'translate(' + x * travel + 'px,' + y * travel + 'px) rotate(' + angle + 'deg)';
            const keys = [
                { transform: from, opacity: .08, easing: ease },
                { transform: 'none', opacity: 1 }
            ];
            if (name === 'spring') {
                const stretch = scale => ' rotate(-37deg) scaleX(' + scale + ') rotate(37deg)';
                keys[0].transform += stretch(.52);
                keys.splice(1, 0,
                    { offset: .62, transform: 'translate(-19px,14px) rotate(0deg)' + stretch(1.1), opacity: 1, easing: ease },
                    { offset: .83, transform: 'translate(6px,-4px) rotate(0deg)' + stretch(.97), opacity: 1, easing: ease });
            }
            part.firstElementChild.animate(keys, { delay, duration: name === 'spring' ? 1130 : 960, fill: 'backwards' });
        }
        // Move only the jaw along its beam. Restore the seamless print at rest.
        const print = machine;
        print.classList.add('is-measuring');
        const jaw = print.querySelector('.sliding-jaw').animate(
            [{ transform: 'translate(165px,-44.21px)' }, { transform: 'none' }],
            { delay: 350, duration: 820, easing: ease, fill: 'backwards' });
        jaw.onfinish = () => print.classList.remove('is-measuring');
        print.querySelector('.screw-head').animate(
            [{ transform: 'rotate(-450deg)' }, { transform: 'rotate(0deg)' }],
            { delay: 210, duration: 960, easing: ease, fill: 'backwards' });
    }

    function resetDepth() {
        cancelAnimationFrame(frame);
        frame = 0;
        for (const key of ['--drift-x', '--drift-y', '--tilt']) poster.style.removeProperty(key);
        poster.classList.remove('gear-engaged');
        for (const { part } of centers) {
            part.style.removeProperty('--pull-x');
            part.style.removeProperty('--pull-y');
        }
    }
    poster.addEventListener('pointermove', event => {
        if (!motion.matches || flight || frame || !pointer.matches || event.pointerType === 'touch' || exhibit.open) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const rect = poster.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const x = .5 - (event.clientX - rect.left) / rect.width;
            const y = .5 - (event.clientY - rect.top) / rect.height;
            poster.style.setProperty('--drift-x', x * 52 + 'px');
            poster.style.setProperty('--drift-y', y * 38 + 'px');
            poster.style.setProperty('--tilt', (x - y * .4) * 3.4 + 'deg');
            if (!machine || rect.width < 520) return;
            // Map the pointer into the uncropped print, not the responsive frame.
            const art = machine.getBoundingClientRect();
            const px = 95 + (event.clientX - art.left) * 1520 / art.width;
            const py = 162 + (event.clientY - art.top) * 2036 / art.height;
            for (const { part, name, x: cx, y: cy } of centers) {
                const distance = Math.hypot(px - cx, py - cy);
                if (name === 'gear') poster.classList.toggle('gear-engaged', distance < 252);
                const pull = Math.max(0, 1 - distance / 310) * .17;
                part.style.setProperty('--pull-x', (px - cx) * pull + 'px');
                part.style.setProperty('--pull-y', (py - cy) * pull + 'px');
            }
        });
    });
    poster.addEventListener('pointerleave', resetDepth);
    poster.addEventListener('pointercancel', resetDepth);
    pointer.addEventListener?.('change', resetDepth);

    function clear() {
        clearTimeout(revealTimer);
        resetDepth();
        document.body.classList.remove('is-docking');
        poster.classList.remove('is-layered');
        flight?.remove();
        machine?.remove();
        centers = [];
        flight = machine = origin = null;
    }
    function reveal() {
        if (!poster.clientWidth || document.body.classList.contains('booting')) return;
        if (flight) clear();
        if (!motion.matches || machine || getComputedStyle(poster).containerType !== 'size') return;
        machine = template.content.firstElementChild.cloneNode(true);
        poster.append(machine);
        assemble();
        poster.classList.add('is-layered');
    }

    // Capture the visible frame before the dashboard replaces the login grid.
    function depart() {
        if (exhibit.open) exhibit.close();
        if (!motion.matches || !machine || !poster.clientWidth) return;
        origin = poster.getBoundingClientRect();
    }
    function arrive() {
        const hero = document.querySelector('.studio-welcome .fusion-art');
        if (!origin || !hero || !motion.matches || origin.bottom <= 0) return clear();
        const target = hero.getBoundingClientRect();
        if (!target.width || target.bottom <= 0 || target.top >= innerHeight) return clear();
        const { left, top, width, height } = origin;
        const dx = target.left + target.width / 2 - (left + width / 2);
        const dy = target.top + target.height / 2 - (top + height / 2);
        const scale = Math.min(.72, target.width / width);
        // Transfer the very same SVG, not a screenshot or a clone of the form.
        flight = poster.cloneNode(false);
        flight.classList.add('fusion-flight');
        Object.assign(flight.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' });
        flight.append(machine);
        document.body.append(flight);
        document.body.classList.add('is-docking');
        resetDepth();
        const print = machine.getBoundingClientRect();
        const cx = 855;
        const cy = 162 + (top + height / 2 - print.top) * 2036 / print.height;
        const layers = Array.from(machine.querySelectorAll('[data-part]'), part => ({
            part, box: part.getBBox(), transform: getComputedStyle(part).transform
        }));
        for (const { part, box, transform } of layers) {
            const x = cx - box.x - box.width / 2;
            const y = cy - box.y - box.height / 2;
            const spin = poses[part.dataset.part][2] * -.86;
            const backing = part.dataset.part === 'plinth';
            part.animate([
                { transform, opacity: 1 },
                { transform: 'translate(' + x * .82 + 'px,' + y * .87 + 'px) rotate(' + spin + 'deg) scale(.58)',
                    opacity: backing ? 0 : 1 }
            ], { duration: backing ? 270 : 770, easing: 'cubic-bezier(.42,0,.21,1)', fill: 'forwards' });
        }
        const landing = flight.animate([
            { transform: 'none', opacity: 1, maskSize: '420% 420%' },
            { offset: .68, opacity: 1, maskSize: '126% 126%' },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')', opacity: 0, maskSize: '100% 100%' }
        ], { duration: 820, easing: 'cubic-bezier(.44,0,.22,1)', fill: 'forwards' });
        const active = flight;
        landing.onfinish = landing.oncancel = () => { if (flight === active) clear(); };
        // The hero may be replaced when sync completes; reveal whichever copy is current.
        revealTimer = setTimeout(() => {
            if (flight === active) document.body.classList.remove('is-docking');
        }, 360);
    }

    function decorative(fn) {
        return (...args) => {
            try { return fn(...args); } catch (error) {
                clear();
                console.warn('FUSION: using static artwork', error);
            }
        };
    }

    // The exhibit owns only a clone of the illustration. Never move form controls
    // or replace the underlying page, even when opened with a draft in progress.
    const stage = exhibit.querySelector('.exhibit-stage');
    const canvas = stage.querySelector('.exhibit-print');
    const slider = exhibit.querySelector('input');
    const output = exhibit.querySelector('output');
    let layers = [], exhibitFrame, yaw = 0, pitch = 0;
    function project() {
        exhibitFrame = 0;
        const amount = slider.valueAsNumber / 100;
        const compact = stage.clientWidth < 680;
        const spread = compact ? .5 : 1;
        const zoom = 1 / (1 + amount * .52);
        canvas.style.transform = 'rotateX(' + pitch + 'deg) rotateY(' + yaw + 'deg) scale(' + zoom + ')';
        for (const { part, name, x, y } of layers) {
            const [dx, dy, turn, , depth] = poses[name];
            const tx = ((x - 855) * .53 + dx * spread) * amount + yaw * depth * 6;
            const ty = ((y - 1180) * .36 + dy * .53) * amount - pitch * depth * 6;
            part.style.transform = 'translate(' + tx + 'px,' + ty + 'px) rotate(' +
                (turn * amount + yaw * depth * .5) + 'deg) scale(' + (1 - amount * (name === 'plinth' ? .33 : .09)) + ')';
        }
    }
    function adjust(value, animated = false) {
        slider.value = String(Math.round(value));
        output.value = slider.value + '%';
        slider.setAttribute('aria-valuetext', '拆解 ' + output.value);
        stage.classList.toggle('is-settling', animated);
        if (!exhibitFrame) exhibitFrame = requestAnimationFrame(project);
    }
    function resetAngle() {
        pitch = yaw = 0;
        if (exhibit.open) adjust(slider.valueAsNumber, true);
    }
    function openExhibit() {
        if (exhibit.open || document.body.classList.contains('booting')) return;
        resetDepth();
        yaw = pitch = 0;
        const print = template.content.firstElementChild.cloneNode(true);
        print.removeAttribute('class');
        // Only the login version needs the articulated jaw and its fragment IDs.
        print.querySelectorAll('defs, .sliding-jaw, .rail-extension').forEach(node => node.remove());
        print.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        canvas.replaceChildren(print);
        exhibit.showModal();
        layers = layersOf(print);
        slider.value = '0';
        project();
        canvas.getBoundingClientRect();
        adjust(motion.matches ? 78 : 0, true);
    }
    if (typeof exhibit.showModal === 'function') {
        launch.disabled = false;
        launch.addEventListener('click', openExhibit);
    }
    exhibit.querySelector('[data-exit]').addEventListener('click', () => exhibit.close());
    exhibit.addEventListener('close', () => {
        if (exhibit.open) return;
        cancelAnimationFrame(exhibitFrame);
        exhibitFrame = pitch = yaw = 0;
        layers = [];
        canvas.replaceChildren();
        launch.focus({ preventScroll: true });
    });
    slider.addEventListener('input', () => adjust(slider.valueAsNumber));
    exhibit.querySelectorAll('[data-amount]').forEach(button => button.addEventListener('click', () => {
        resetAngle();
        adjust(Number(button.dataset.amount), true);
    }));
    stage.addEventListener('click', () => {
        resetAngle();
        adjust(0, true);
    });
    exhibit.addEventListener('wheel', event => {
        if (event.ctrlKey || !event.deltaY) return;
        event.preventDefault();
        const step = event.deltaMode ? 5 : Math.min(12, Math.max(1, Math.abs(event.deltaY) / 8));
        adjust(slider.valueAsNumber + Math.sign(event.deltaY) * step);
    }, { passive: false });
    stage.addEventListener('pointermove', event => {
        if (!motion.matches || !pointer.matches || event.pointerType === 'touch') return;
        const box = stage.getBoundingClientRect();
        if (!box.width || !box.height) return;
        yaw = ((event.clientX - box.left) / box.width - .5) * 24;
        pitch = (.5 - (event.clientY - box.top) / box.height) * 16;
        if (!exhibitFrame) exhibitFrame = requestAnimationFrame(project);
    });
    stage.addEventListener('pointerleave', resetAngle);
    exhibit.addEventListener('keydown', event => event.stopPropagation());
    addEventListener('resize', resetAngle);
    motion.addEventListener?.('change', resetAngle);
    window.FusionMotion = { reveal: decorative(reveal), depart: decorative(depart), arrive: decorative(arrive) };
    motion.addEventListener?.('change', () => motion.matches ? window.FusionMotion.reveal() : clear());
    addEventListener('resize', () => { if (flight) clear(); });
})();
