# Vault Size

See how much space your Obsidian vault uses. Select a file type in the chart to find its largest files, preview a file, or open it in a new tab.

> **AI disclosure**
>
> I used AI to generate this plugin’s code. The plugin runs locally in Obsidian and never sends your notes to an AI service.

Vault Size 1.2.0 requires **Obsidian desktop 1.7.2 or later**.

![Opening Vault Size from the status bar, selecting PNG files, previewing the largest image, and opening it in a new tab.](./assets/vault-size.gif)

[Download the walkthrough (MP4, 12 seconds)](https://github.com/JacobHamelMottiez/Vault-Space-Plugin/raw/refs/heads/master/assets/vault-size.mp4)

## Install from GitHub

Already using Vault Size 1.1.0? Follow [the upgrade steps](#upgrading-from-110) first.

1. From the [latest release](https://github.com/JacobHamelMottiez/Vault-Space-Plugin/releases/latest), download the three individual assets `main.js`, `manifest.json`, and `styles.css`.
2. Close Obsidian. Create `.obsidian/plugins/vault-size/` inside the vault and place the three files directly in that folder. If you use a custom configuration folder, substitute its name for `.obsidian`.
3. Reopen Obsidian. In **Settings → Community plugins**, enable community plugins if necessary, then enable **Vault Size**.

## Upgrading from 1.1.0

The old release used `vault_size-plugin`. Obsidian treats `vault-size` as a separate plugin. **Keep the old copy disabled** when running the new one.

1. Back up your vault and disable **Vault Size Plugin** under **Settings → Community plugins**. Close Obsidian.
2. If the old folder contains `.obsidian/plugins/vault_size-plugin/data.json`, save a separate backup of that file. Leave the old folder in place until you have verified the new installation.
3. Install the three new release files in `.obsidian/plugins/vault-size/`. To keep your display preferences, copy the old `data.json` into that new folder before enabling the new plugin. If the destination already contains settings, back those up first. You can also start fresh.
4. Reopen Obsidian, enable **Vault Size**, and check your total, icon, status bar format, and extension colors. To roll back, disable the new copy before re-enabling the old one.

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
