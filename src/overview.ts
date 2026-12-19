import { Modal, App, Setting, setIcon } from 'obsidian';
import { CategoryModal } from './files';
import type VaultSizePlugin from './main';
import { extensionLabel, formatBytes } from './stats';
import { colorFor } from './preferences';

export class VaultSizeModal extends Modal {
    private showCategory(extension: string) {
        new CategoryModal(this.plugin, extension, () => {
            if (this.contentEl.isConnected) this.render();
        }, () => this.close()).open();
    }

    plugin: VaultSizePlugin;

    constructor(app: App, plugin: VaultSizePlugin) {
        super(app);
        this.plugin = plugin;
    }

    onOpen() {
        this.plugin.dialogs.add(this);
        this.render();
    }

    private render() {
        const { contentEl } = this;
        contentEl.empty();
        this.modalEl.addClass('vault-size-dialog');
        contentEl.addClass('vault-size-modal');

        this.titleEl.setText('Vault statistics');
        const stats = this.plugin.currentStats();

        // Overall stats
        const overallDiv = contentEl.createDiv({ cls: 'vault-stats-overall' });

        const totalSizeDiv = overallDiv.createDiv({ cls: 'stat-item' });
        totalSizeDiv.createDiv({ text: 'Total size', cls: 'stat-label' });
        totalSizeDiv.createDiv({
            text: formatBytes(stats.totalSize),
            cls: 'stat-value'
        });

        const totalFilesDiv = overallDiv.createDiv({ cls: 'stat-item' });
        totalFilesDiv.createDiv({ text: 'Total files', cls: 'stat-label' });
        totalFilesDiv.createDiv({
            text: stats.totalFiles.toString(),
            cls: 'stat-value'
        });

        // File type breakdown
        if (!stats.totalFiles) {
            contentEl.createEl('p', { text: 'No files found in this vault.' });
            return;
        }
        new Setting(contentEl).setName('Breakdown by file type').setHeading();

        // Interactive donut chart
        const chartContainer = contentEl.createDiv({ cls: 'donut-chart-container' });

        // Create the donut chart wrapper with SVG for interactive segments
        const donutWrapper = chartContainer.createDiv({ cls: 'donut-wrapper' });

        // Create SVG for interactive pie chart
        const svgNS = "http://www.w3.org/2000/svg";
        const svg = contentEl.ownerDocument.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", "0 0 200 200");
        svg.setAttribute("class", "donut-svg");

        const centerX = 100;
        const centerY = 100;
        const radius = 90;
        const holeRadius = 60;

        let currentAngle = -90; // Start at top

        // Create each segment as a path
        for (const fileType of stats.fileTypes) {
            const color = colorFor(this.plugin.settings, fileType.extension);
            const percentage = stats.totalSize ? (fileType.totalSize / stats.totalSize) * 100 : 0;
            if (!percentage) continue;
            const angle = Math.min(359.999, percentage * 3.6);

            // Create path for donut segment
            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;

            const startRadians = (startAngle * Math.PI) / 180;
            const endRadians = (endAngle * Math.PI) / 180;

            const x1 = centerX + radius * Math.cos(startRadians);
            const y1 = centerY + radius * Math.sin(startRadians);
            const x2 = centerX + radius * Math.cos(endRadians);
            const y2 = centerY + radius * Math.sin(endRadians);

            const x3 = centerX + holeRadius * Math.cos(endRadians);
            const y3 = centerY + holeRadius * Math.sin(endRadians);
            const x4 = centerX + holeRadius * Math.cos(startRadians);
            const y4 = centerY + holeRadius * Math.sin(startRadians);

            const largeArc = angle > 180 ? 1 : 0;

            const pathData = [
                `M ${x1} ${y1}`,
                `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
                `L ${x3} ${y3}`,
                `A ${holeRadius} ${holeRadius} 0 ${largeArc} 0 ${x4} ${y4}`,
                'Z'
            ].join(' ');

            const path = contentEl.ownerDocument.createElementNS(svgNS, "path");
            path.setAttribute("d", pathData);
            path.setAttribute("fill", color);
            path.setAttribute("class", "donut-segment");
            path.setAttribute("data-extension", fileType.extension);
            path.addEventListener('click', () => this.showCategory(fileType.extension));

            // Add hover tooltip
            const title = contentEl.ownerDocument.createElementNS(svgNS, "title");
            title.textContent = `${extensionLabel(fileType.extension)}\n${formatBytes(fileType.totalSize)} (${percentage.toFixed(1)}%)\n${fileType.count} files`;
            path.appendChild(title);

            // Hover effects
            path.addEventListener('mouseenter', () => {
                path.setAttribute("class", "donut-segment donut-segment-hover");
                // Highlight corresponding legend item
                const legendItems = contentEl.querySelectorAll('.donut-legend-item');
                legendItems.forEach((item: HTMLElement) => {
                    const itemExt = item.querySelector('.legend-ext-name')?.textContent;
                    if (itemExt === extensionLabel(fileType.extension)) {
                        item.addClass('legend-item-active');
                    }
                });
            });

            path.addEventListener('mouseleave', () => {
                path.setAttribute("class", "donut-segment");
                // Remove highlight from legend
                const legendItems = contentEl.querySelectorAll('.donut-legend-item');
                legendItems.forEach((item: HTMLElement) => {
                    item.removeClass('legend-item-active');
                });
            });

            svg.appendChild(path);
            currentAngle = endAngle;
        }

        donutWrapper.appendChild(svg);

        // Center label showing total
        const centerLabel = donutWrapper.createDiv({ cls: 'donut-center-label' });
        centerLabel.createDiv({
            text: 'Total',
            cls: 'center-label-title'
        });
        centerLabel.createDiv({
            text: formatBytes(stats.totalSize),
            cls: 'center-label-value'
        });
        centerLabel.createDiv({
            text: `${stats.totalFiles} files`,
            cls: 'center-label-files'
        });

        // Interactive legend with percentages
        const legend = chartContainer.createDiv({ cls: 'donut-legend' });

        for (const fileType of stats.fileTypes) {
            const color = colorFor(this.plugin.settings, fileType.extension);
            const percentage = stats.totalSize ? (fileType.totalSize / stats.totalSize) * 100 : 0;

            const legendItem = legend.createDiv({ cls: 'donut-legend-item' });
            legendItem.setAttribute('role', 'button');
            legendItem.tabIndex = 0;
            legendItem.onclick = () => this.showCategory(fileType.extension);
            legendItem.onkeydown = event => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    legendItem.click();
                }
            };

            // Color indicator
            legendItem.createDiv({ cls: 'legend-color-box' }).setCssProps({ '--vs-color': color });

            // Text info
            const legendInfo = legendItem.createDiv({ cls: 'legend-info' });

            const legendName = legendInfo.createDiv({ cls: 'legend-name' });
            legendName.createSpan({
                text: extensionLabel(fileType.extension),
                cls: 'legend-ext-name'
            });
            legendName.createSpan({
                text: `${percentage.toFixed(1)}%`,
                cls: 'legend-percentage'
            });

            const legendDetails = legendInfo.createDiv({ cls: 'legend-details' });
            legendDetails.createSpan({
                text: formatBytes(fileType.totalSize),
                cls: 'legend-size'
            });
            legendDetails.createSpan({
                text: ` • ${fileType.count} files`,
                cls: 'legend-count'
            });

            setIcon(legendItem.createSpan({ cls: 'vs-chevron' }), 'chevron-right');
            // Make it interactive - highlight corresponding segment
            legendItem.addEventListener('mouseenter', () => {
                legendItem.addClass('legend-item-active');
                // Highlight corresponding donut segment
                const segments = svg.querySelectorAll('.donut-segment');
                segments.forEach((segment: SVGPathElement) => {
                    if (segment.getAttribute('data-extension') === fileType.extension) {
                        segment.setAttribute('class', 'donut-segment donut-segment-hover');
                    } else {
                        segment.setAttribute('class', 'donut-segment donut-segment-dimmed');
                    }
                });
            });

            legendItem.addEventListener('mouseleave', () => {
                legendItem.removeClass('legend-item-active');
                // Remove highlight from all segments
                const segments = svg.querySelectorAll('.donut-segment');
                segments.forEach((segment: SVGPathElement) => {
                    segment.setAttribute('class', 'donut-segment');
                });
            });
        }

    }

    onClose() {
        this.plugin.dialogs.delete(this);
        const { contentEl } = this;
        contentEl.empty();
    }
}
