# Vault Size

See how much space your Obsidian vault uses. Select a file type in the chart to find its largest files, preview a file, or open it in a new tab.

> **AI disclosure**
>
> I used AI to generate this plugin’s code. The plugin runs locally in Obsidian and never sends your notes to an AI service.

Vault Size 1.2.0 requires **Obsidian desktop 1.7.2 or later**.

![Opening Vault Size from the status bar, selecting PNG files, previewing the largest image, and opening it in a new tab.](./assets/vault-size.gif)

[Download the walkthrough (MP4, 12 seconds)](https://github.com/JacobHamelMottiez/Vault-Size/raw/refs/heads/master/assets/vault-size.mp4)

## Install

Open [Vault Size in the Obsidian directory](https://community.obsidian.md/plugins/vault-size), select **Add to Obsidian**, then install and enable it.

### Manual installation

1. From the [latest release](https://github.com/JacobHamelMottiez/Vault-Size/releases/latest), download the three individual assets `main.js`, `manifest.json`, and `styles.css`.
2. Close Obsidian. Create `.obsidian/plugins/vault-size/` inside the vault and place the three files directly in that folder. If you use a custom configuration folder, substitute its name for `.obsidian`.
3. Reopen Obsidian. In **Settings → Community plugins**, enable community plugins if necessary, then enable **Vault Size**.

## Find large files

In this sample vault, just six PNG images use **46%** of the space. Select **.png** to see them in size order, then choose **Ridge profile.png** to preview the largest one.

![Vault statistics for 92 files totaling 12.71 MB. The six PNG images use 5.84 MB, more than any other file type.](./assets/vault-statistics.png)

- Select the size in the status bar, use the database icon in the ribbon, or run **Vault Size: View vault statistics** in the command palette.
- Select a chart segment or a legend entry. The file list starts with the largest file of that type. Each bar compares a file to the largest file in the same list. **Show more** loads another 50 rows.
- Select a file name or the eye icon for a preview. Use **Open file** to open it in a new tab. Preview support depends on the format and the desktop app. Supported text files up to 4 MB show their first 20,000 characters as plain text.
- To move a file to the vault's hidden `.trash` folder, select the trash icon, check the path, and confirm **Move to trash**. **Links may break.** If you change your mind, select **Cancel**. To restore a trashed file, move it back to its original location using your operating system's file manager.

In **Settings → Vault Size**, toggle the icon, set a status bar format such as `Used {size}`, or change colors for extensions in your vault. If you omit `{size}`, the total appears at the end.

## What the total includes

Vault Size sums the byte sizes of files reported by Obsidian's vault API, including attachments. The chart groups extensions case-insensitively. Each unit is 1,024 times the preceding unit. The status bar updates about a second after the last file change. Reopen the overview to refresh a snapshot after changes outside the plugin.

Hidden folders such as `.obsidian` and `.trash` are generally excluded. Moving a file to the vault trash can lower the displayed total while the file still occupies disk space. This action always uses the vault trash, even if your general deletion preference differs.

## Privacy

The plugin works locally. Totals use file metadata. A preview loads the selected file, and **Open file** hands it to Obsidian. The plugin stores display preferences in its own `data.json`. It has no account, analytics, network service, or automatic cleanup. The only file move is the one you confirm.

## Support development

If Vault Size helped you track down a large attachment, you can [buy me a coffee][coffee] to support my work. Thank you!

[<img src="./assets/black-button.png" alt="Buy Me a Coffee" width="180">][coffee]

[coffee]: https://buymeacoffee.com/jacobhamelmottiez

## Development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run lint
npm test
npm run build
node scripts/check-release.mjs
```

TypeScript source lives in `src/`. The production build generates `main.js` with esbuild. Use `npm run dev` to rebuild on edits. The release files are `main.js`, `manifest.json`, and `styles.css`. Keep local data, dependencies, and the generated bundle out of commits.

### Smoke test in a disposable vault

1. Start with an empty vault, enable the plugin, and verify the empty state. Add two notes, an image, and a throwaway file. Reopen the overview and check the count, chart, and size order.
2. Preview a note and the image. Open one in a new tab. Change the format and a color, restart Obsidian, and verify both persist.
3. Cancel a trash operation on the throwaway file. Confirm it still exists. Repeat and confirm the move, verify the file in `.trash`, then restore it.
4. Disable and re-enable the plugin. Check for a single status item and a single ribbon button.

## License

Released under the [MIT license](LICENSE).
