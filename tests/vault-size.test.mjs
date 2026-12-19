import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmFile } from '../src/confirm-file.ts';
import { colorFor, loadPreferences, statusText } from '../src/preferences.ts';
import { calculateVaultStats, extensionLabel, formatBytes } from '../src/stats.ts';

function file(extension, size) {
    return { extension, path: 'fixture.' + extension, stat: { size, mtime: 1 } };
}

test('an empty vault and zero-byte files are counted correctly', () => {
    assert.deepEqual(calculateVaultStats([]), { totalSize: 0, totalFiles: 0, fileTypes: [] });
    const stats = calculateVaultStats([file('', 0)]);
    assert.equal(stats.totalFiles, 1);
    assert.equal(formatBytes(stats.totalSize), '0 B');
    assert.equal(extensionLabel(stats.fileTypes[0].extension), 'No extension');
});

test('groups by case-insensitive extension and sorts by bytes', () => {
    assert.deepEqual(calculateVaultStats([file('md', 11), file('PDF', 256), file('MD', 8)]), {
        totalFiles: 3,
        totalSize: 275,
        fileTypes: [
            { extension: 'pdf', count: 1, totalSize: 256 },
            { extension: 'md', count: 2, totalSize: 19 },
        ],
    });
});

test('formats exact unit boundaries', () => {
    assert.equal(formatBytes(1023), '1023.00 B');
    assert.equal(formatBytes(1024), '1.00 KB');
    assert.equal(formatBytes(1.5 * 1024 ** 2), '1.50 MB');
    assert.equal(formatBytes(1024 ** 5), '1.00 PB');
});

test('preserves compatible legacy display preferences and avoids duplicate icons', () => {
    const prefs = loadPreferences({
        showIcon: true,
        statusBarFormat: '📊 {size}',
        extensionColors: { PDF: '#ABC123', 'no extension': '#123456' },
    });
    assert.equal(statusText(prefs, '32 MB'), '📊 32 MB');
    assert.equal(colorFor(prefs, 'pdf'), '#ABC123');
    assert.equal(colorFor(prefs, ''), '#123456');
    prefs.statusBarFormat = 'Used {size}';
    prefs.showIcon = false;
    assert.equal(statusText(prefs, '32 MB'), 'Used 32 MB');
    prefs.statusBarFormat = 'Size';
    assert.equal(statusText(prefs, '32 MB'), 'Size 32 MB');
});

test('ignores invalid colors and handles property names as extensions', () => {
    const prefs = loadPreferences({ extensionColors: { md: 'invalid', constructor: '#123456' } });
    assert.equal(colorFor(prefs, 'constructor'), '#123456');
    assert.equal(colorFor(prefs, '__proto__'), '#888888');
    assert.equal(colorFor(prefs, 'md'), '#00b894');
    assert.equal(colorFor(loadPreferences(null), 'constructor'), '#888888');
});

test('trash confirmation rejects missing, replaced, renamed or modified files', () => {
    const original = file('md', 10);
    const unchanged = confirmFile(original);
    assert.equal(unchanged(original), true);
    assert.equal(unchanged(null), false);
    assert.equal(unchanged(file('md', 10)), false);
    original.path = 'new.md';
    assert.equal(unchanged(original), false);
    original.path = 'fixture.md';
    original.stat.size++;
    assert.equal(unchanged(original), false);
    original.stat.size--;
    original.stat.mtime++;
    assert.equal(unchanged(original), false);
});
