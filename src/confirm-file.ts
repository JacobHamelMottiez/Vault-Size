import type { TAbstractFile, TFile } from 'obsidian';

// Snapshot the values shown in the confirmation dialog. TFile is mutable.
export function confirmFile(file: TFile) {
    const { path, stat: { mtime, size } } = file;
    return (current: TAbstractFile | null) =>
        current === file && file.path === path && file.stat.mtime === mtime && file.stat.size === size;
}
