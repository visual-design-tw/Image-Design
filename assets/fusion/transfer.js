// File drops only select a file. Validation, confirmation and network I/O stay in the host form.
(() => {
    const selector = '#file-picker, .drive-picker, #large-upload-form .file-box, .assignment-file-picker, [data-fusion-drop]';
    function findZone(target) {
        if (target.matches?.('input.catalog-input[type=file]')) return target.closest('label');
        return target.closest?.(selector);
    }
    const field = zone => zone.querySelector('input[type=file]');
    function warn(node) {
        if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) return;
        node.animate?.([{ translate: '0' }, { translate: '-4px' }, { translate: '3px' }, { translate: '0' }], 220);
    }
    function feedback(zone, message) {
        zone.querySelector('.drop-note')?.remove();
        if (!message) return;
        const note = document.createElement('span');
        note.className = 'drop-note';
        note.setAttribute('role', 'status');
        zone.append(note);
        note.textContent = message;
        warn(note);
    }
    function accept(zone, transfer) {
        const input = field(zone);
        if (!input) return feedback(zone, '請開啟 Google Drive，在專屬資料夾上傳。');
        if (input.matches(':disabled')) return;
        const file = transfer.files[0];
        if (!file || transfer.files.length !== 1 || transfer.items?.[0]?.webkitGetAsEntry?.()?.isDirectory)
            return feedback(zone, '請一次選擇一個檔案，不支援資料夾。');
        const formats = input.accept.toLowerCase().split(',').map(s => s.trim());
        if (!file.size || file.size > Number(input.dataset.maxBytes) || (input.accept && !formats.some(format =>
            format.startsWith('.') ? file.name.toLowerCase().endsWith(format) : format === file.type)))
            return feedback(zone, '檔案格式或大小不符，請重新選擇。');
        try {
            input.files = transfer.files;
        } catch {
            return feedback(zone, '請改用「選擇檔案」。');
        }
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    let over;
    function highlight(zone) {
        if (zone === over) return;
        over?.classList.remove('drop-target');
        over = zone;
        over?.classList.add('drop-target');
    }
    function handle(event) {
        if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return;
        const zone = findZone(event.target);
        if (!zone) return highlight(null);
        event.preventDefault();
        if (event.type === 'drop') {
            highlight(null);
            accept(zone, event.dataTransfer);
        } else {
            const allowed = field(zone)?.matches(':enabled');
            event.dataTransfer.dropEffect = allowed ? 'copy' : 'none';
            highlight(allowed ? zone : null);
        }
    }
    document.addEventListener('dragover', handle);
    document.addEventListener('dragenter', handle);
    document.addEventListener('drop', handle);
    document.addEventListener('dragleave', event => {
        if (over && !over.contains(event.relatedTarget)) highlight(null);
    });
    document.addEventListener('dragend', () => highlight(null));
    document.addEventListener('change', event => {
        if (!event.target.matches('input[type=file]')) return;
        const zone = findZone(event.target);
        if (!zone) return;
        feedback(zone, '');
        if (event.target.files.length && window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
            const icon = zone.querySelector('.file-icon, .assignment-file-picker-icon') || zone;
            icon.animate?.([{ scale: '.96' }, { scale: '1.01' }, { scale: '1' }], 260);
        }
    });
    function progress(node, percent) {
        if (!node) return;
        node.classList.toggle('fusion-transfer', Number.isFinite(percent));
        if (Number.isFinite(percent)) node.style.setProperty('--gear-angle', percent * 3.6 + 'deg');
        else node.style.removeProperty('--gear-angle');
    }
    window.FusionTransfer = { progress, warn };
})();
