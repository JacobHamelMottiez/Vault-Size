import type { TFile } from 'obsidian';

interface FileTypeStats {
    extension: string;
    count: number;
    totalSize: number;
}

export interface VaultStats {
    totalSize: number;
    totalFiles: number;
    fileTypes: FileTypeStats[];
}

export function extensionOf(file: TFile): string {
    return file.extension.toLowerCase();
}

export function extensionLabel(extension: string): string {
    return extension ? '.' + extension : 'No extension';
}

export function calculateVaultStats(files: TFile[]): VaultStats {
    const fileTypeMap = new Map<string, FileTypeStats>();
    let totalSize = 0;
    let totalFiles = 0;

    for (const file of files) {
        totalSize += file.stat.size;
        totalFiles++;

        const ext = extensionOf(file);
        const existing = fileTypeMap.get(ext);

        if (existing) {
            existing.count++;
            existing.totalSize += file.stat.size;
        } else {
            fileTypeMap.set(ext, {
                extension: ext,
                count: 1,
                totalSize: file.stat.size
            });
        }
    }

    const fileTypes = Array.from(fileTypeMap.values())
        .sort((a, b) => b.totalSize - a.totalSize);

    return {
        totalSize,
        totalFiles,
        fileTypes
    };
}

export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.min(Math.floor(Math.log2(bytes) / 10), sizes.length - 1);

    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}
