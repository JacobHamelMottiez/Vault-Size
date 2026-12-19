import { App, PluginSettingTab, Setting } from 'obsidian';
import type VaultSizePlugin from './main';
import { extensionOf, extensionLabel } from './stats';
import { colorFor } from './preferences';

interface DisplaySetting {
    name: string;
    desc?: string;
    searchable?: boolean;
    render: (row: Setting) => void;
}

export class VaultSizeSettingTab extends PluginSettingTab {
    constructor(app: App, private owner: VaultSizePlugin) {
        super(app, owner);
    }

    getSettingDefinitions(): DisplaySetting[] {
        const { owner } = this;
        const { settings } = owner;
        const definitions: DisplaySetting[] = [
            {
                name: 'Show icon in status bar',
                desc: 'Display the 📊 icon before the vault size.',
                render: row => {
                    row.addToggle(toggle => toggle.setValue(settings.showIcon)
                        .onChange(async value => {
                            settings.showIcon = value;
                            await owner.saveSettings();
                        }));
                },
            },
            {
                name: 'Status bar format',
                desc: 'Use {size} for the current size. If omitted, the size appears at the end.',
                render: row => {
                    row.addText(text => text.setPlaceholder('{size}').setValue(settings.statusBarFormat)
                        .onChange(async value => {
                            settings.statusBarFormat = value;
                            await owner.saveSettings();
                        }));
                },
            },
            {
                name: 'Extension colors',
                render: row => { row.setHeading(); },
            },
        ];

        const extensions = new Set<string>();
        for (const file of this.app.vault.getFiles()) extensions.add(extensionOf(file));
        for (const extension of [...extensions].sort()) {
            definitions.push({
                name: extensionLabel(extension),
                searchable: false,
                render: row => {
                    row.addColorPicker(color => {
                        color.setValue(colorFor(settings, extension)).onChange(async value => {
                            settings.extensionColors[extension] = value;
                            await owner.saveSettings();
                        });
                        row.addExtraButton(button => button.setIcon('reset').setTooltip('Reset to default')
                            .onClick(async () => {
                                delete settings.extensionColors[extension];
                                color.setValue(colorFor(settings, extension));
                                await owner.saveSettings();
                            }));
                    });
                },
            });
        }
        if (!extensions.size) {
            definitions.push({
                name: 'Add files to customize extension colors.',
                searchable: false,
                render: row => { row.setDisabled(true); },
            });
        }
        return definitions;
    }

    // Older releases call display() directly. Since 1.13 the app renders the definitions.
    display() {
        this.containerEl.empty();
        for (const definition of this.getSettingDefinitions()) {
            const row = new Setting(this.containerEl).setName(definition.name);
            if (definition.desc) row.setDesc(definition.desc);
            definition.render(row);
        }
    }
}
