import { Modal, Notice, setIcon, TFile } from 'obsidian';
import type VaultSizePlugin from './main';

import { extensionOf, formatBytes } from './stats';
import { colorFor } from './preferences';

import { confirmFile } from './confirm-file';

function action(parent: HTMLElement, icon: string, label: string, run: () => void) {
    const button = parent.createEl('button', {
        cls: 'clickable-icon',
        attr: { title: label, 'aria-label': label }
    });
    setIcon(button, icon);
    button.onclick = run;
    return button;
}

export class CategoryModal extends Modal {
    constructor(private plugin: VaultSizePlugin, private extension: string,
        private refresh: () => void, private closeOverview: () => void) {
        super(plugin.app);
    }

    onOpen() {
        this.plugin.dialogs.add(this);
        this.modalEl.addClass('vs-browser');
        this.render();
    }

    private render(limit = 50) {
        const files = this.app.vault.getFiles()
            .filter(file => extensionOf(file) === this.extension)
            .sort((a, b) => b.stat.size - a.stat.size || a.path.localeCompare(b.path));
        const total = files.reduce((sum, file) => sum + file.stat.size, 0);
        const root = this.contentEl;
        const scroll = root.querySelector('.vs-list')?.scrollTop ?? 0;
        root.empty();
        const head = root.createDiv({ cls: 'vs-head' });
        action(head, 'arrow-left', 'Back to vault statistics', () => this.close());
        const info = head.createDiv();
        const name = !this.extension ? 'Files without extensions' : '.' + this.extension;
        info.createEl('h2', { text: name });
        info.createEl('small', { text: files.length + (files.length === 1 ? ' file' : ' files') +
            ' · ' + formatBytes(total) });
        const list = root.createDiv({ cls: 'vs-list' });
        list.setCssProps({ '--vs-color': colorFor(this.plugin.settings, this.extension) });
        if (!files.length) list.createEl('p', { text: 'No files left in this category.' });
        const largest = files[0]?.stat.size || 1;
        const append = (start: number) => {
            for (const file of files.slice(start, limit)) {
                const row = list.createDiv({ cls: 'vs-row' });
                const preview = () => new FilePreview(this.plugin, file, () => {
                    this.close();
                    this.closeOverview();
                }).open();
                const entry = row.createEl('button', { cls: 'vs-entry', attr: { title: file.path } });
                entry.onclick = preview;
                const details = entry.createSpan();
                details.createSpan({ text: file.name });
                details.createEl('small', { text: file.parent?.path || '/' });
                const size = entry.createSpan({ cls: 'vs-size', text: formatBytes(file.stat.size) });
                size.setCssProps({ '--vs-share': (100 * file.stat.size / largest) + '%' });
                action(row, 'eye', 'Preview ' + file.name, preview);
                action(row, 'trash-2', 'Move to trash: ' + file.name, () => {
                    new TrashDialog(this.plugin, file, () => {
                        this.refresh();
                        if (root.isConnected) this.render(limit);
                    }).open();
                }).addClass('vs-trash');
            }
            if (limit < files.length) {
                const more = list.createEl('button', { text: 'Show more', cls: 'vs-more' });
                more.onclick = () => {
                    more.remove();
                    const next = limit;
                    limit += 50;
                    append(next);
                };
            }
        };
        append(0);
        list.scrollTop = scroll;
    }

    onClose() {
        this.plugin.dialogs.delete(this);
        this.contentEl.empty();
    }
}

class TrashDialog extends Modal {
    constructor(private plugin: VaultSizePlugin, private file: TFile, private done: () => void) {
        super(plugin.app);
    }

    onOpen() {
        this.plugin.dialogs.add(this);
        const { file, contentEl, app } = this;
        const { path, stat: { size } } = file;
        const unchanged = confirmFile(file);
        this.modalEl.addClass('vs-trash-dialog');
        this.titleEl.setText('Move file to vault trash?');
        contentEl.createEl('p', { text: path, cls: 'vs-path' });
        contentEl.createEl('p', { text: formatBytes(size) + ' · The file will move to .trash in your vault. Links to this file may break.' });
        const buttons = contentEl.createDiv({ cls: 'modal-button-container' });
        buttons.createEl('button', { text: 'Cancel' }).onclick = () => this.close();
        const confirm = buttons.createEl('button', { text: 'Move to trash', cls: 'mod-warning' });
        confirm.onclick = () => {
            if (confirm.disabled) return;
            confirm.disabled = true;
            if (!unchanged(app.vault.getAbstractFileByPath(path))) {
                new Notice('The file changed. Review the updated list.');
                this.close();
                this.done();
                return;
            }
            // This operation promises a recoverable move inside the vault, even when
            // the user has enabled permanent deletion in their general file preferences.
            void app.vault.trash(file, false).then(() => {
                this.close();
                this.done();
                new Notice('Moved to .trash: ' + path);
            }, () => {
                confirm.disabled = false;
                new Notice('Could not move ' + path + ' to the vault trash.');
            });
        };
    }

    onClose() {
        this.plugin.dialogs.delete(this);
        this.contentEl.empty();
    }
}

class FilePreview extends Modal {
    constructor(private plugin: VaultSizePlugin, private file: TFile, private opened: () => void) {
        super(plugin.app);
    }

    onOpen() {
        this.plugin.dialogs.add(this);
        const { file, contentEl, app } = this;
        this.modalEl.addClass('vs-browser');
        this.titleEl.setText(file.name);
        this.titleEl.addClass('vs-path');
        contentEl.createEl('small', { cls: 'vs-path', text: file.path + ' · ' + formatBytes(file.stat.size) });
        const view = contentEl.createDiv({ cls: 'vs-preview' });
        const fallback = () => view.setText('Preview unavailable for this file.');
        const ext = file.extension.toLowerCase();
        const url = app.vault.getResourcePath(file);
        if (/^(png|jpe?g|gif|webp|bmp|avif|svg)$/.test(ext)) {
            const image = view.createEl('img', { attr: { alt: file.name } });
            image.onerror = fallback;
            image.src = url;
        } else if (/^(mp3|wav|ogg|m4a|flac|opus|mp4|webm|mov|mkv|m4v)$/.test(ext)) {
            const media = view.createEl(/^(mp4|webm|mov|mkv|m4v)$/.test(ext) ? 'video' : 'audio');
            media.controls = true;
            media.preload = 'metadata';
            media.onerror = fallback;
            media.src = url;
        } else if (ext === 'pdf') {
            view.createEl('iframe', { attr: { src: url, title: file.name } });
        } else if (/^(md|txt|csv|json|canvas|css|js|ts|yaml|yml|log|xml|html|base)$/.test(ext)) {
            if (file.stat.size > 4 * 1024 * 1024) {
                view.setText('This file exceeds the 4 MB text preview limit.');
            } else {
                view.setText('Loading preview…');
                void app.vault.cachedRead(file).then(text => {
                    if (!view.isConnected) return;
                    view.empty();
                    view.createEl('pre', { text: text.slice(0, 20000) || 'Empty file' });
                    if (text.length > 20000) view.createEl('small', { text: 'Showing the first 20,000 characters.' });
                }, fallback);
            }
        } else fallback();
        const buttons = contentEl.createDiv({ cls: 'modal-button-container' });
        buttons.createEl('button', { text: 'Back to files' }).onclick = () => this.close();
        buttons.createEl('button', { text: 'Open file', cls: 'mod-cta' }).onclick = () => {
            void app.workspace.getLeaf(true).openFile(file).then(() => {
                this.close();
                this.opened();
            }, () => new Notice('Could not open ' + file.path));
        };
    }

    onClose() {
        this.plugin.dialogs.delete(this);
        this.contentEl.querySelector<HTMLMediaElement>('audio, video')?.pause();
        this.contentEl.empty();
    }
}
