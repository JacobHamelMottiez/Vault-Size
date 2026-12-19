import { Modal, Notice, Plugin } from 'obsidian';
import { VaultSizeModal } from './overview';
import { VaultSizeSettingTab } from './settings';
import { loadPreferences, statusText, VaultSizeSettings } from './preferences';
import { calculateVaultStats, formatBytes, VaultStats } from './stats';

export default class VaultSizePlugin extends Plugin {
    settings: VaultSizeSettings;
    readonly dialogs = new Set<Modal>();
    private statusBarItem: HTMLElement;
    private updateTimeout?: number;
    private unloaded = false;
    private totalSize?: number;

    async onload() {
        this.unloaded = false;
        const data: unknown = await this.loadData();
        if (this.unloaded) return;
        this.settings = loadPreferences(data);
        this.addSettingTab(new VaultSizeSettingTab(this.app, this));

        const showStats = () => new VaultSizeModal(this.app, this).open();
        this.addRibbonIcon('database', 'View vault statistics', showStats);
        this.addCommand({ id: 'show-statistics', name: 'View vault statistics', callback: showStats });

        this.statusBarItem = this.addStatusBarItem();
        this.statusBarItem.setText('Calculating…');
        this.statusBarItem.addClass('mod-clickable');
        this.statusBarItem.setAttribute('role', 'button');
        this.statusBarItem.setAttribute('title', 'View vault statistics');
        this.statusBarItem.tabIndex = 0;
        this.registerDomEvent(this.statusBarItem, 'click', showStats);
        this.registerDomEvent(this.statusBarItem, 'keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                showStats();
            }
        });

        this.app.workspace.onLayoutReady(() => {
            if (this.unloaded) return;
            this.updateVaultSize();
            this.registerEvent(this.app.vault.on('create', () => this.scheduleUpdate()));
            this.registerEvent(this.app.vault.on('delete', () => this.scheduleUpdate()));
            this.registerEvent(this.app.vault.on('modify', () => this.scheduleUpdate()));
            this.registerEvent(this.app.vault.on('rename', () => this.scheduleUpdate()));
        });
    }

    private scheduleUpdate() {
        window.clearTimeout(this.updateTimeout);
        this.updateTimeout = window.setTimeout(() => this.updateVaultSize(), 1000);
    }

    // Only build and sort the per-type breakdown while the overview is open.
    private updateVaultSize() {
        this.totalSize = this.app.vault.getFiles().reduce((sum, file) => sum + file.stat.size, 0);
        this.paintStatus();
    }

    currentStats(): VaultStats {
        const stats = calculateVaultStats(this.app.vault.getFiles());
        this.totalSize = stats.totalSize;
        this.paintStatus();
        return stats;
    }

    private paintStatus() {
        if (this.totalSize === undefined || this.unloaded) return;
        this.statusBarItem.setText(statusText(this.settings, formatBytes(this.totalSize)));
    }

    async saveSettings() {
        this.paintStatus();
        try {
            await this.saveData(this.settings);
        } catch {
            new Notice('Could not save display preferences.');
        }
    }

    onunload() {
        this.unloaded = true;
        window.clearTimeout(this.updateTimeout);
        for (const dialog of [...this.dialogs].reverse()) dialog.close();
    }
}
