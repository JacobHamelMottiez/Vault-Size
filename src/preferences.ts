export interface VaultSizeSettings {
    showIcon: boolean;
    statusBarFormat: string;
    extensionColors: Record<string, string>;
}

export const DEFAULT_SETTINGS: VaultSizeSettings = {
    showIcon: true,
    statusBarFormat: '{size}',
    extensionColors: {
        'md': '#00b894',
        'pdf': '#d63031',
        'png': '#fdcb6e',
        'jpg': '#fdcb6e',
        'jpeg': '#fdcb6e',
        'mp4': '#6c5ce7',
        'mp3': '#a29bfe',
        'txt': '#74b9ff',
        'docx': '#0984e3',
        'xlsx': '#00cec9'
    }
};

export function loadPreferences(data: unknown): VaultSizeSettings {
    const saved = (data ?? {}) as Partial<VaultSizeSettings>;
    const format = typeof saved.statusBarFormat === 'string' ? saved.statusBarFormat : DEFAULT_SETTINGS.statusBarFormat;
    // Extensions may collide with inherited keys such as "constructor".
    const extensionColors = Object.create(null) as Record<string, string>;
    for (const [key, value] of Object.entries(saved.extensionColors ?? {})) {
        if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) {
            extensionColors[key === 'no extension' ? '' : key.toLowerCase()] = value;
        }
    }
    return {
        showIcon: saved.showIcon !== false,
        // The old default embedded the icon even though it had its own toggle.
        statusBarFormat: format === '📊 {size}' ? '{size}' : format,
        extensionColors,
    };
}

export function colorFor(settings: VaultSizeSettings, extension: string): string {
    const fallback = DEFAULT_SETTINGS.extensionColors[extension];
    return settings.extensionColors[extension] ?? (typeof fallback === 'string' ? fallback : '#888888');
}

export function statusText(settings: VaultSizeSettings, size: string): string {
    const format = settings.statusBarFormat.trim();
    const display = format.includes('{size}') ? format.split('{size}').join(size) : (format + ' ' + size).trim();
    return (settings.showIcon ? '📊 ' : '') + display;
}
