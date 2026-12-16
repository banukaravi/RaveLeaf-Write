# RaveLeaf Write · Component inventory

16 December 2026 · Windows development checkout

## How to read the inventory

The lockfile contains 600 package paths, of which 537 have matching installed versions. The production inventory counts 120 paths. The four tables group entries by direct declaration first. The Scope column follows the lockfile independently. For example, @types/react is declared for development but also occurs in the production dependency graph. Electron is declared for development and provides the shipped desktop runtime.

Locked entries can include optional packages for other platforms. An installed package may only be used by a tool. These counts do not measure code in the executable. The licenses below are identifiers from package metadata except where indicated. See THIRD_PARTY_NOTICES.md and the runtime notices for terms. JSZip uses its MIT option.

## Project and integrations

- Windows desktop application built in TypeScript, TSX, JavaScript, HTML and CSS with Electron, React, Tiptap and ProseMirror.

- Document features include pagination, styles, search, tables, pictures, comments, tracked changes, templates, chapter numbering, citations, references, chemical notation and MathML equations.

- RaveLeaf Write stores native documents as JSON. Word exchange uses Mammoth and Docen. Electron provides PDF printing and spelling support. Other formats include HTML, plain text and Markdown.

- Zotero is optional. Local API lookup and CSL JSON import copy records into the document. Citation formatting uses project code.

- Build and release tools include Node.js, npm, Vite, TypeScript, electron-builder, ASAR, NSIS and PowerShell. Checks use Node tests, jsdom, Electron, Oxlint and the project notice and package verification scripts.

- README credits Darkwolf and development assistance from DeepSeek and OpenAI ChatGPT/Codex.

## Project files

**src/**  
Academic.css · academic.ts · AcademicBar.tsx · App.css · App.tsx · Bookmark.ts · closing.ts · CommentsSidebar.tsx · document.ts · DocumentTabs.tsx · editorSchema.ts · electron.d.ts · FontSize.ts · Formatting.tsx · formulas.ts · index.css · main.tsx · objectExtensions.ts · Objects.tsx · PageBreak.ts · pageFlow.ts · PageNavigator.tsx · Pagination.ts · ParagraphStyle.ts · Phase2.css · preferences.ts · QuickAccess.tsx · ReferenceManager.tsx · references.ts · Refinement.css · Ribbon.tsx · search.ts · SettingsPanel.tsx · StartScreen.tsx · styles.ts · templates.ts · TitleBar.tsx · TrackChangesPanel.tsx · Workspace.css

**electron/**  
diagnostics.cjs · main.cjs · preload.cjs · raveleaf-write.ico · raveleaf-write.png · storage.cjs · word.cjs · zotero.cjs

**public/**  
favicon.svg

**scripts/**  
notices.cjs · verify-package.cjs

**tests/**  
academic.test.mjs · advanced.test.mjs · desktop.cjs · diagnostics.test.mjs · editor.test.mjs · pageFlow.test.mjs · phase2.test.mjs · phase4.test.mjs · release.test.mjs · renderer.mjs · stability.test.mjs · writing.test.mjs

**licenses/**  
electron-builder.txt · NSIS-3.0.4.1.txt · tiptap-MIT.txt

**Root configuration and documentation**  
.gitignore · .oxlintrc.json · index.html · LICENSE · package-lock.json · package.json · PRIVACY.md · README.md · RELEASE.md · THIRD_PARTY_NOTICES.md · USER_GUIDE.md · tsconfig.app.json · tsconfig.json · tsconfig.node.json · vite.config.ts

## Direct application dependencies (25)

| Package path within node_modules | Version | License | Scope | Installed |
|---|---|---|---|---|
| @docen/docx | 0.7.0 | MIT | Production | Yes |
| @sereneinserenade/tiptap-comment-extension | 0.2.0 | MIT | Production | Yes |
| @tiptap/core | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-color | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-font-family | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-highlight | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-image | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-link | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-subscript | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-superscript | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-table | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-table-cell | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-table-header | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-table-row | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-text-align | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-text-style | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-underline | 2.27.3 | MIT | Production | Yes |
| @tiptap/pm | 2.27.3 | MIT | Production | Yes |
| @tiptap/react | 2.27.3 | MIT | Production | Yes |
| @tiptap/starter-kit | 2.27.3 | MIT | Production | Yes |
| lucide-react | 1.91.0 | ISC | Production | Yes |
| mammoth | 1.13.1 | BSD-2-Clause | Production | Yes |
| react | 19.3.1 | MIT | Production | Yes |
| react-dom | 19.3.1 | MIT | Production | Yes |
| tiptap-track-changes | 0.2.1 | MIT | Production | Yes |

## Direct development dependencies (16)

| Package path within node_modules | Version | License | Scope | Installed |
|---|---|---|---|---|
| @electron/asar | 3.4.1 | MIT | Dev | Yes |
| @types/node | 26.6.12 | MIT | Dev | Yes |
| @types/react | 19.3.4 | MIT | Production | Yes |
| @types/react-dom | 19.3.0 | MIT | Dev | Yes |
| @vitejs/devtools | 0.9.2 | MIT | Dev | Yes |
| @vitejs/devtools-rolldown | 0.9.2 | MIT | Dev | Yes |
| @vitejs/devtools-vite | 0.9.2 | MIT | Dev | Yes |
| @vitejs/plugin-react | 6.3.1 | MIT | Dev | Yes |
| concurrently | 10.1.0 | MIT | Dev | Yes |
| electron | 45.7.0 | MIT | Dev | Yes |
| electron-builder | 26.18.0 | MIT | Dev | Yes |
| jsdom | 26.1.0 | MIT | Dev | Yes |
| oxlint | 1.98.0 | MIT | Dev | Yes |
| typescript | 7.0.2 | Apache-2.0 | Dev | Yes |
| vite | 8.4.3 | MIT | Dev | Yes |
| wait-on | 9.5.1 | MIT | Dev | Yes |

## Indirect production dependencies (94)

| Package path within node_modules | Version | License | Scope | Installed |
|---|---|---|---|---|
| @docen/docx/node_modules/@tiptap/core | 3.29.2 | MIT | Production | Yes |
| @docen/docx/node_modules/@tiptap/extension-link | 3.29.2 | MIT | Production | Yes |
| @docen/docx/node_modules/@tiptap/markdown | 3.29.2 | MIT | Production | Yes |
| @docen/docx/node_modules/@tiptap/pm | 3.29.2 | MIT | Production | Yes |
| @docen/layout | 0.7.0 | MIT | Production | Yes |
| @docen/pretext | 0.7.0 | MIT | Production | Yes |
| @office-open/core | 0.14.4 | MIT | Production | Yes |
| @office-open/core/node_modules/@noble/hashes | 2.3.0 | MIT | Production | Yes |
| @office-open/docx | 0.14.4 | MIT | Production | Yes |
| @office-open/xml | 0.14.4 | MIT | Production | Yes |
| @popperjs/core | 2.11.8 | MIT | Production | Yes |
| @remirror/core-constants | 3.0.0 | MIT | Production | Yes |
| @tiptap/extension-blockquote | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-bold | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-bubble-menu | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-bullet-list | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-code | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-code-block | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-document | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-dropcursor | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-floating-menu | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-gapcursor | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-hard-break | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-heading | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-history | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-horizontal-rule | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-italic | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-list-item | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-ordered-list | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-paragraph | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-strike | 2.27.3 | MIT | Production | Yes |
| @tiptap/extension-text | 2.27.3 | MIT | Production | Yes |
| @types/use-sync-external-store | 0.0.6 | MIT | Production | Yes |
| @xmldom/xmldom | 0.8.15 | MIT | Production | Yes |
| argparse | 3.0.4 | PSF-2.0 | Production | Yes |
| base64-js | 1.5.1 | MIT | Production | Yes |
| core-util-is | 1.0.3 | MIT | Production | Yes |
| crelt | 1.0.7 | MIT | Production | Yes |
| csstype | 3.2.4 | MIT | Production | Yes |
| dingbat-to-unicode | 1.0.2 | BSD-2-Clause | Production | Yes |
| duck | 0.1.12 | BSD | Production | Yes |
| entities | 8.1.0 | BSD-2-Clause | Production | Yes |
| escape-string-regexp | 4.0.0 | MIT | Production | Yes |
| fast-deep-equal | 3.1.3 | MIT | Production | Yes |
| fflate | 0.8.3 | MIT | Production | Yes |
| image-meta | 0.2.2 | MIT | Production | Yes |
| immediate | 3.0.6 | MIT | Production | Yes |
| inherits | 2.0.4 | ISC | Production | Yes |
| isarray | 1.0.0 | MIT | Production | Yes |
| jszip | 3.10.2 | (MIT OR GPL-3.0-or-later) | Production | Yes |
| leafer-x-metafile | 0.2.0 | MIT | Production | Yes |
| lie | 3.3.0 | MIT | Production | Yes |
| linkify-it | 6.1.2 | MIT | Production | Yes |
| linkifyjs | 4.4.0 | MIT | Production | Yes |
| lop | 0.4.2 | BSD-2-Clause | Production | Yes |
| mammoth/node_modules/xmlbuilder | 10.1.1 | MIT | Production | Yes |
| markdown-it | 15.0.3 | MIT | Production | Yes |
| marked | 17.0.6 | MIT | Production | Yes |
| mdurl | 2.1.0 | MIT | Production | Yes |
| option | 0.2.4 | BSD-2-Clause | Production | Yes |
| orderedmap | 2.1.1 | MIT | Production | Yes |
| pako | 1.0.11 | (MIT AND Zlib) | Production | Yes |
| process-nextick-args | 2.0.1 | MIT | Production | Yes |
| prosemirror-changeset | 2.4.7 | MIT | Production | Yes |
| prosemirror-collab | 1.3.1 | MIT | Production | Yes |
| prosemirror-commands | 1.7.2 | MIT | Production | Yes |
| prosemirror-dropcursor | 1.8.4 | MIT | Production | Yes |
| prosemirror-gapcursor | 1.4.1 | MIT | Production | Yes |
| prosemirror-history | 1.5.3 | MIT | Production | Yes |
| prosemirror-inputrules | 1.7.0 | MIT | Production | Yes |
| prosemirror-keymap | 1.2.3 | MIT | Production | Yes |
| prosemirror-markdown | 1.14.2 | MIT | Production | Yes |
| prosemirror-menu | 1.3.2 | MIT | Production | Yes |
| prosemirror-model | 1.25.13 | MIT | Production | Yes |
| prosemirror-schema-basic | 1.2.5 | MIT | Production | Yes |
| prosemirror-schema-list | 1.6.1 | MIT | Production | Yes |
| prosemirror-state | 1.4.4 | MIT | Production | Yes |
| prosemirror-tables | 1.8.5 | MIT | Production | Yes |
| prosemirror-trailing-node | 3.0.0 | MIT | Production | Yes |
| prosemirror-transform | 1.13.0 | MIT | Production | Yes |
| prosemirror-view | 1.44.4 | MIT | Production | Yes |
| punycode.js | 2.3.1 | MIT | Production | Yes |
| readable-stream | 2.3.8 | MIT | Production | Yes |
| rope-sequence | 1.3.4 | MIT | Production | Yes |
| safe-buffer | 5.1.2 | MIT | Production | Yes |
| scheduler | 0.28.0 | MIT | Production | Yes |
| setimmediate | 1.0.5 | MIT | Production | Yes |
| string_decoder | 1.1.1 | MIT | Production | Yes |
| tippy.js | 6.3.7 | MIT | Production | Yes |
| uc.micro | 3.0.0 | MIT | Production | Yes |
| underscore | 1.13.8 | MIT | Production | Yes |
| use-sync-external-store | 1.7.0 | MIT | Production | Yes |
| util-deprecate | 1.0.2 | MIT | Production | Yes |
| w3c-keyname | 2.2.8 | MIT | Production | Yes |

## Indirect development dependencies (465)

| Package path within node_modules | Version | License | Scope | Installed |
|---|---|---|---|---|
| @asamuzakjp/css-color | 3.2.0 | MIT | Dev | Yes |
| @asamuzakjp/css-color/node_modules/lru-cache | 10.4.3 | ISC | Dev | Yes |
| @csstools/color-helpers | 5.1.0 | MIT-0 | Dev | Yes |
| @csstools/css-calc | 2.1.4 | MIT | Dev | Yes |
| @csstools/css-color-parser | 3.1.0 | MIT | Dev | Yes |
| @csstools/css-parser-algorithms | 3.0.5 | MIT | Dev | Yes |
| @csstools/css-tokenizer | 3.0.4 | MIT | Dev | Yes |
| @devframes/agentic | 1.4.0 | MIT | Dev | Yes |
| @devframes/hub | 1.4.0 | MIT | Dev | Yes |
| @devframes/hub-ui | 1.4.0 | MIT | Dev | Yes |
| @devframes/json-render | 1.4.0 | MIT | Dev | Yes |
| @devframes/json-render-ui | 1.4.0 | MIT | Dev | Yes |
| @devframes/plugin-inspect | 1.4.0 | MIT | Dev | Yes |
| @devframes/plugin-messages | 1.4.0 | MIT | Dev | Yes |
| @devframes/plugin-terminals | 1.4.0 | MIT | Dev | Yes |
| @devframes/service-open | 1.4.0 | MIT | Dev | Yes |
| @devframes/vite | 1.4.0 | MIT | Dev | Yes |
| @electron-internal/extract-zip | 1.0.11 | MIT | Dev | Yes |
| @electron/asar/node_modules/balanced-match | 1.0.2 | MIT | Dev | Yes |
| @electron/asar/node_modules/brace-expansion | 1.1.22 | MIT | Dev | Yes |
| @electron/asar/node_modules/minimatch | 3.1.5 | ISC | Dev | Yes |
| @electron/fuses | 1.8.0 | MIT | Dev | Yes |
| @electron/fuses/node_modules/ansi-styles | 4.3.0 | MIT | Dev | Yes |
| @electron/fuses/node_modules/chalk | 4.1.2 | MIT | Dev | Yes |
| @electron/fuses/node_modules/fs-extra | 9.1.0 | MIT | Dev | Yes |
| @electron/fuses/node_modules/supports-color | 7.2.0 | MIT | Dev | Yes |
| @electron/get | 5.1.0 | MIT | Dev | Yes |
| @electron/notarize | 2.5.0 | MIT | Dev | Yes |
| @electron/notarize/node_modules/fs-extra | 9.1.0 | MIT | Dev | Yes |
| @electron/osx-sign | 1.3.3 | BSD-2-Clause | Dev | Yes |
| @electron/osx-sign/node_modules/isbinaryfile | 4.0.10 | MIT | Dev | Yes |
| @electron/rebuild | 4.2.1 | MIT | Dev | Yes |
| @electron/universal | 2.0.3 | MIT | Dev | Yes |
| @electron/universal/node_modules/balanced-match | 1.0.2 | MIT | Dev | Yes |
| @electron/universal/node_modules/brace-expansion | 2.1.8 | MIT | Dev | Yes |
| @electron/universal/node_modules/fs-extra | 11.4.1 | MIT | Dev | Yes |
| @electron/universal/node_modules/minimatch | 9.0.9 | ISC | Dev | Yes |
| @electron/windows-sign | 1.2.2 | BSD-2-Clause | Dev | Yes |
| @electron/windows-sign/node_modules/fs-extra | 11.4.1 | MIT | Dev | Yes |
| @hapi/address | 5.1.1 | BSD-3-Clause | Dev | Yes |
| @hapi/formula | 3.0.2 | BSD-3-Clause | Dev | Yes |
| @hapi/hoek | 11.0.7 | BSD-3-Clause | Dev | Yes |
| @hapi/pinpoint | 2.0.1 | BSD-3-Clause | Dev | Yes |
| @hapi/tlds | 1.1.7 | BSD-3-Clause | Dev | Yes |
| @hapi/topo | 6.0.2 | BSD-3-Clause | Dev | Yes |
| @isaacs/fs-minipass | 4.0.1 | ISC | Dev | Yes |
| @json-render/core | 0.23.2 | Apache-2.0 | Dev | Yes |
| @malept/cross-spawn-promise | 2.0.0 | Apache-2.0 | Dev | Yes |
| @malept/flatpak-bundler | 0.4.0 | MIT | Dev | Yes |
| @malept/flatpak-bundler/node_modules/fs-extra | 9.1.0 | MIT | Dev | Yes |
| @modelcontextprotocol/client | 2.5.0 | Apache-2.0 | Dev | Yes |
| @modelcontextprotocol/core | 2.5.0 | Apache-2.0 | Dev | Yes |
| @modelcontextprotocol/server | 2.5.0 | Apache-2.0 | Dev | Yes |
| @noble/hashes | 1.8.2 | MIT | Dev | Yes |
| @opentelemetry/api | 1.9.1 | Apache-2.0 | Dev | Yes |
| @oxc-project/types | 0.161.0 | MIT | Dev | Yes |
| @oxlint/binding-android-arm-eabi | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-android-arm64 | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-darwin-arm64 | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-darwin-x64 | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-freebsd-x64 | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-arm-gnueabihf | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-arm-musleabihf | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-arm64-gnu | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-arm64-musl | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-ppc64-gnu | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-riscv64-gnu | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-riscv64-musl | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-s390x-gnu | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-x64-gnu | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-linux-x64-musl | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-openharmony-arm64 | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-win32-arm64-msvc | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-win32-ia32-msvc | 1.98.0 | MIT | Dev | No |
| @oxlint/binding-win32-x64-msvc | 1.98.0 | MIT | Dev | Yes |
| @peculiar/asn1-schema | 2.11.1 | MIT | Dev | Yes |
| @peculiar/json-schema | 1.1.12 | MIT | Dev | Yes |
| @peculiar/utils | 2.0.3 | MIT | Dev | Yes |
| @peculiar/webcrypto | 1.7.2 | MIT | Dev | Yes |
| @rolldown/binding-android-arm-eabi | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-android-arm64 | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-darwin-arm64 | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-darwin-x64 | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-freebsd-x64 | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-arm-gnueabihf | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-arm64-gnu | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-arm64-musl | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-ppc64-gnu | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-s390x-gnu | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-x64-gnu | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-linux-x64-musl | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-openharmony-arm64 | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-wasm32-wasi | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-win32-arm64-msvc | 1.4.0 | MIT | Dev | No |
| @rolldown/binding-win32-x64-msvc | 1.4.0 | MIT | Dev | Yes |
| @rolldown/debug | 1.5.0 | MIT | Dev | Yes |
| @rolldown/pluginutils | 1.1.2 | MIT | Dev | Yes |
| @sindresorhus/is | 4.6.0 | MIT | Dev | Yes |
| @standard-schema/spec | 1.1.0 | MIT | Dev | Yes |
| @szmarczak/http-timer | 4.0.6 | MIT | Dev | Yes |
| @types/cacheable-request | 6.0.3 | MIT | Dev | Yes |
| @types/debug | 4.1.13 | MIT | Dev | Yes |
| @types/fs-extra | 9.0.13 | MIT | Dev | Yes |
| @types/http-cache-semantics | 4.2.0 | MIT | Dev | Yes |
| @types/keyv | 3.1.4 | MIT | Dev | Yes |
| @types/ms | 2.1.0 | MIT | Dev | Yes |
| @types/responselike | 1.0.3 | MIT | Dev | Yes |
| @typescript/typescript-aix-ppc64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-darwin-arm64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-darwin-x64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-freebsd-arm64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-freebsd-x64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-arm | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-arm64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-loong64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-mips64el | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-ppc64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-riscv64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-s390x | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-linux-x64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-netbsd-arm64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-netbsd-x64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-openbsd-arm64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-openbsd-x64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-sunos-x64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-win32-arm64 | 7.0.2 | Apache-2.0 | Dev | No |
| @typescript/typescript-win32-x64 | 7.0.2 | Apache-2.0 | Dev | Yes |
| @vitejs/devtools-kit | 0.9.2 | MIT | Dev | Yes |
| abbrev | 4.0.0 | ISC | Dev | Yes |
| acorn | 8.19.2 | MIT | Dev | Yes |
| agent-base | 7.1.4 | MIT | Dev | Yes |
| ajv | 8.20.0 | MIT | Dev | Yes |
| ansi-regex | 6.6.0 | MIT | Dev | Yes |
| ansi-styles | 6.2.3 | MIT | Dev | Yes |
| app-builder-lib | 26.18.0 | MIT | Dev | Yes |
| app-builder-lib/node_modules/@electron/get | 3.1.0 | MIT | Dev | Yes |
| app-builder-lib/node_modules/@electron/get/node_modules/fs-extra | 8.1.0 | MIT | Dev | Yes |
| app-builder-lib/node_modules/@electron/get/node_modules/semver | 6.3.2 | ISC | Dev | Yes |
| app-builder-lib/node_modules/ci-info | 4.3.1 | MIT | Dev | Yes |
| app-builder-lib/node_modules/env-paths | 2.2.1 | MIT | Dev | Yes |
| app-builder-lib/node_modules/isexe | 3.1.5 | BlueOak-1.0.0 | Dev | Yes |
| app-builder-lib/node_modules/jsonfile | 4.0.0 | MIT | Dev | Yes |
| app-builder-lib/node_modules/semver | 7.7.4 | ISC | Dev | Yes |
| app-builder-lib/node_modules/universalify | 0.1.2 | MIT | Dev | Yes |
| app-builder-lib/node_modules/which | 5.0.0 | ISC | Dev | Yes |
| asn1js | 3.1.0 | BSD-3-Clause | Dev | Yes |
| async | 3.2.6 | MIT | Dev | Yes |
| async-exit-hook | 2.0.1 | MIT | Dev | Yes |
| asynckit | 0.4.0 | MIT | Dev | Yes |
| at-least-node | 1.0.0 | ISC | Dev | Yes |
| aws4 | 1.13.2 | MIT | Dev | Yes |
| axios | 1.22.0 | MIT | Dev | Yes |
| axios/node_modules/agent-base | 6.0.2 | MIT | Dev | Yes |
| axios/node_modules/https-proxy-agent | 5.0.1 | MIT | Dev | Yes |
| balanced-match | 4.0.4 | MIT | Dev | Yes |
| bluebird | 3.7.2 | MIT | Dev | Yes |
| boolean | 3.2.0 | MIT | Dev | Yes |
| brace-expansion | 5.1.4 | MIT | Dev | Yes |
| buffer-from | 1.1.2 | MIT | Dev | Yes |
| builder-util | 26.16.0 | MIT | Dev | Yes |
| builder-util-runtime | 9.7.0 | MIT | Dev | Yes |
| builder-util/node_modules/ansi-styles | 4.3.0 | MIT | Dev | Yes |
| builder-util/node_modules/chalk | 4.1.2 | MIT | Dev | Yes |
| builder-util/node_modules/supports-color | 7.2.0 | MIT | Dev | Yes |
| bytestreamjs | 2.0.1 | BSD-3-Clause | Dev | Yes |
| cac | 7.1.1 | MIT | Dev | Yes |
| cacheable-lookup | 5.0.4 | MIT | Dev | Yes |
| cacheable-request | 7.0.4 | MIT | Dev | Yes |
| call-bind-apply-helpers | 1.0.2 | MIT | Dev | Yes |
| chalk | 6.0.1 | MIT | Dev | Yes |
| chownr | 3.0.0 | BlueOak-1.0.0 | Dev | Yes |
| chromium-pickle-js | 0.2.0 | MIT | Dev | Yes |
| ci-info | 4.5.0 | MIT | Dev | Yes |
| cliui | 9.0.1 | ISC | Dev | Yes |
| cliui/node_modules/string-width | 7.2.0 | MIT | Dev | Yes |
| clone-response | 1.0.3 | MIT | Dev | Yes |
| color-convert | 2.0.1 | MIT | Dev | Yes |
| color-name | 1.1.4 | MIT | Dev | Yes |
| combined-stream | 1.0.8 | MIT | Dev | Yes |
| commander | 5.1.0 | MIT | Dev | Yes |
| compare-version | 0.1.2 | MIT | Dev | Yes |
| concat-map | 0.0.1 | MIT | Dev | Yes |
| confbox | 0.3.2 | MIT | Dev | Yes |
| cross-dirname | 0.1.0 | MIT | Dev | Yes |
| cross-spawn | 7.1.2 | MIT | Dev | Yes |
| crossws | 0.4.17 | MIT | Dev | Yes |
| cssstyle | 4.6.0 | MIT | Dev | Yes |
| data-urls | 5.0.0 | MIT | Dev | Yes |
| debug | 4.4.3 | MIT | Dev | Yes |
| decimal.js | 10.6.0 | MIT | Dev | Yes |
| decompress-response | 6.0.0 | MIT | Dev | Yes |
| decompress-response/node_modules/mimic-response | 3.1.0 | MIT | Dev | Yes |
| defer-to-connect | 2.0.1 | MIT | Dev | Yes |
| define-data-property | 1.1.4 | MIT | Dev | Yes |
| define-properties | 1.2.1 | MIT | Dev | Yes |
| delayed-stream | 1.0.0 | MIT | Dev | Yes |
| destr | 2.0.5 | MIT | Dev | Yes |
| detect-libc | 2.1.2 | Apache-2.0 | Dev | Yes |
| detect-node | 2.1.0 | MIT | Dev | Yes |
| devframe | 1.4.0 | MIT | Dev | Yes |
| diff | 9.0.0 | BSD-3-Clause | Dev | Yes |
| dir-compare | 4.2.0 | MIT | Dev | Yes |
| dir-compare/node_modules/balanced-match | 1.0.2 | MIT | Dev | Yes |
| dir-compare/node_modules/brace-expansion | 1.1.22 | MIT | Dev | Yes |
| dir-compare/node_modules/minimatch | 3.1.5 | ISC | Dev | Yes |
| dmg-builder | 26.18.0 | MIT | Dev | Yes |
| dotenv | 16.6.1 | BSD-2-Clause | Dev | Yes |
| dotenv-expand | 11.0.7 | BSD-2-Clause | Dev | Yes |
| dunder-proto | 1.0.1 | MIT | Dev | Yes |
| duplexer2 | 0.1.4 | BSD-3-Clause | Dev | Yes |
| ejs | 3.1.10 | Apache-2.0 | Dev | Yes |
| electron-builder-squirrel-windows | 26.18.0 | MIT | Dev | Yes |
| electron-builder/node_modules/ansi-regex | 5.0.1 | MIT | Dev | Yes |
| electron-builder/node_modules/ansi-styles | 4.3.0 | MIT | Dev | Yes |
| electron-builder/node_modules/chalk | 4.1.2 | MIT | Dev | Yes |
| electron-builder/node_modules/cliui | 8.0.1 | ISC | Dev | Yes |
| electron-builder/node_modules/emoji-regex | 8.0.0 | MIT | Dev | Yes |
| electron-builder/node_modules/string-width | 4.2.3 | MIT | Dev | Yes |
| electron-builder/node_modules/strip-ansi | 6.0.1 | MIT | Dev | Yes |
| electron-builder/node_modules/supports-color | 7.2.0 | MIT | Dev | Yes |
| electron-builder/node_modules/wrap-ansi | 7.0.0 | MIT | Dev | Yes |
| electron-builder/node_modules/yargs | 17.7.3 | MIT | Dev | Yes |
| electron-builder/node_modules/yargs-parser | 21.1.1 | ISC | Dev | Yes |
| electron-publish | 26.18.0 | MIT | Dev | Yes |
| electron-publish/node_modules/ansi-styles | 4.3.0 | MIT | Dev | Yes |
| electron-publish/node_modules/chalk | 4.1.2 | MIT | Dev | Yes |
| electron-publish/node_modules/supports-color | 7.2.0 | MIT | Dev | Yes |
| electron-winstaller | 5.4.0 | MIT | Dev | Yes |
| electron-winstaller/node_modules/fs-extra | 7.0.1 | MIT | Dev | Yes |
| electron-winstaller/node_modules/jsonfile | 4.0.0 | MIT | Dev | Yes |
| electron-winstaller/node_modules/universalify | 0.1.2 | MIT | Dev | Yes |
| electron/node_modules/@types/node | 24.19.5 | MIT | Dev | Yes |
| electron/node_modules/undici-types | 7.24.6 | MIT | Dev | Yes |
| emoji-regex | 10.6.0 | MIT | Dev | Yes |
| end-of-stream | 1.4.5 | MIT | Dev | Yes |
| env-paths | 3.0.0 | MIT | Dev | Yes |
| envinfo | 7.21.0 | MIT | Dev | Yes |
| err-code | 2.0.3 | MIT | Dev | Yes |
| es-define-property | 1.0.1 | MIT | Dev | Yes |
| es-errors | 1.3.0 | MIT | Dev | Yes |
| es-object-atoms | 1.1.2 | MIT | Dev | Yes |
| es-set-tostringtag | 2.1.0 | MIT | Dev | Yes |
| es6-error | 4.1.1 | MIT | Dev | Yes |
| escalade | 3.2.0 | MIT | Dev | Yes |
| eventsource | 3.0.7 | MIT | Dev | Yes |
| eventsource-parser | 3.1.1 | MIT | Dev | Yes |
| exponential-backoff | 3.1.3 | Apache-2.0 | Dev | Yes |
| exsolve | 1.3.1 | MIT | Dev | Yes |
| fast-uri | 3.1.9 | BSD-3-Clause | Dev | Yes |
| fdir | 6.5.0 | MIT | Dev | Yes |
| filelist | 1.0.6 | Apache-2.0 | Dev | Yes |
| filelist/node_modules/balanced-match | 1.0.2 | MIT | Dev | Yes |
| filelist/node_modules/brace-expansion | 2.1.8 | MIT | Dev | Yes |
| filelist/node_modules/minimatch | 5.1.9 | ISC | Dev | Yes |
| follow-redirects | 1.16.3 | MIT | Dev | Yes |
| form-data | 4.0.7 | MIT | Dev | Yes |
| fs-extra | 10.1.0 | MIT | Dev | Yes |
| fs.realpath | 1.0.0 | ISC | Dev | Yes |
| fsevents | 2.3.3 | MIT | Dev | No |
| function-bind | 1.1.2 | MIT | Dev | Yes |
| get-caller-file | 2.0.5 | ISC | Dev | Yes |
| get-east-asian-width | 1.7.0 | MIT | Dev | Yes |
| get-intrinsic | 1.3.0 | MIT | Dev | Yes |
| get-proto | 1.0.1 | MIT | Dev | Yes |
| get-stream | 5.2.0 | MIT | Dev | Yes |
| glob | 7.2.3 | ISC | Dev | Yes |
| glob/node_modules/balanced-match | 1.0.2 | MIT | Dev | Yes |
| glob/node_modules/brace-expansion | 1.1.22 | MIT | Dev | Yes |
| glob/node_modules/minimatch | 3.1.5 | ISC | Dev | Yes |
| global-agent | 3.0.0 | BSD-3-Clause | Dev | Yes |
| globalthis | 1.0.4 | MIT | Dev | Yes |
| gopd | 1.2.0 | MIT | Dev | Yes |
| got | 11.8.6 | MIT | Dev | Yes |
| graceful-fs | 4.2.12 | BlueOak-1.0.0 | Dev | Yes |
| h3 | 2.1.1 | MIT | Dev | Yes |
| has-flag | 4.0.0 | MIT | Dev | Yes |
| has-property-descriptors | 1.0.2 | MIT | Dev | Yes |
| has-symbols | 1.1.0 | MIT | Dev | Yes |
| has-tostringtag | 1.0.2 | MIT | Dev | Yes |
| hasown | 2.0.4 | MIT | Dev | Yes |
| hosted-git-info | 4.1.0 | ISC | Dev | Yes |
| html-encoding-sniffer | 4.0.0 | MIT | Dev | Yes |
| http-cache-semantics | 4.3.0 | BSD-2-Clause | Dev | Yes |
| http-proxy-agent | 7.0.2 | MIT | Dev | Yes |
| http2-wrapper | 1.0.3 | MIT | Dev | Yes |
| https-proxy-agent | 7.0.6 | MIT | Dev | Yes |
| iconv-lite | 0.6.3 | MIT | Dev | Yes |
| inflight | 1.0.6 | ISC | Dev | Yes |
| is-fullwidth-code-point | 3.0.0 | MIT | Dev | Yes |
| is-potential-custom-element-name | 1.0.1 | MIT | Dev | Yes |
| isbinaryfile | 5.0.7 | MIT | Dev | Yes |
| isexe | 2.0.0 | ISC | Dev | Yes |
| jake | 10.9.4 | Apache-2.0 | Dev | Yes |
| jiti | 2.7.0 | MIT | Dev | Yes |
| joi | 18.3.2 | BSD-3-Clause | Dev | Yes |
| jose | 6.3.1 | MIT | Dev | Yes |
| js-yaml | 4.3.3 | MIT | Dev | Yes |
| js-yaml/node_modules/argparse | 2.0.1 | Python-2.0 | Dev | Yes |
| json-buffer | 3.0.1 | MIT | Dev | Yes |
| json-schema-traverse | 1.0.0 | MIT | Dev | Yes |
| json-stringify-safe | 5.0.1 | ISC | Dev | Yes |
| json5 | 2.2.3 | MIT | Dev | Yes |
| jsonfile | 6.2.1 | MIT | Dev | Yes |
| keyv | 4.5.4 | MIT | Dev | Yes |
| lazy-val | 1.0.5 | MIT | Dev | Yes |
| lightningcss | 1.33.0 | MPL-2.0 | Dev | Yes |
| lightningcss-android-arm64 | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-darwin-arm64 | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-darwin-x64 | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-freebsd-x64 | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-linux-arm-gnueabihf | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-linux-arm64-gnu | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-linux-arm64-musl | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-linux-x64-gnu | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-linux-x64-musl | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-win32-arm64-msvc | 1.33.0 | MPL-2.0 | Dev | No |
| lightningcss-win32-x64-msvc | 1.33.0 | MPL-2.0 | Dev | Yes |
| local-pkg | 2.0.0 | MIT | Dev | Yes |
| lodash | 4.18.1 | MIT | Dev | Yes |
| lowercase-keys | 2.0.0 | MIT | Dev | Yes |
| lru-cache | 6.0.0 | ISC | Dev | Yes |
| matcher | 3.0.0 | MIT | Dev | Yes |
| math-intrinsics | 1.1.0 | MIT | Dev | Yes |
| mime | 2.6.0 | MIT | Dev | Yes |
| mime-db | 1.52.0 | MIT | Dev | Yes |
| mime-types | 2.1.35 | MIT | Dev | Yes |
| mimic-response | 1.0.1 | MIT | Dev | Yes |
| minimatch | 10.2.6 | BlueOak-1.0.0 | Dev | Yes |
| minimist | 1.2.8 | MIT | Dev | Yes |
| minipass | 7.1.3 | BlueOak-1.0.0 | Dev | Yes |
| minizlib | 3.1.0 | MIT | Dev | Yes |
| mkdirp | 0.5.6 | MIT | Dev | Yes |
| mlly | 1.8.2 | MIT | Dev | Yes |
| mlly/node_modules/confbox | 0.1.8 | MIT | Dev | Yes |
| mlly/node_modules/pkg-types | 1.3.1 | MIT | Dev | Yes |
| ms | 2.1.3 | MIT | Dev | Yes |
| nanoid | 3.3.20 | MIT | Dev | Yes |
| napi-windows-process-start-time | 0.1.0 | MIT | Dev | Yes |
| node-abi | 4.43.0 | MIT | Dev | Yes |
| node-api-version | 0.2.1 | MIT | Dev | Yes |
| node-gyp | 12.4.0 | MIT | Dev | Yes |
| node-gyp/node_modules/env-paths | 2.2.1 | MIT | Dev | Yes |
| node-gyp/node_modules/isexe | 4.0.0 | BlueOak-1.0.0 | Dev | Yes |
| node-gyp/node_modules/undici | 6.29.2 | MIT | Dev | Yes |
| node-gyp/node_modules/which | 6.0.1 | ISC | Dev | Yes |
| node-int64 | 0.4.0 | MIT | Dev | Yes |
| nopt | 9.0.0 | ISC | Dev | Yes |
| normalize-url | 6.1.0 | MIT | Dev | Yes |
| nostics | 1.4.0 | MIT | Dev | Yes |
| nwsapi | 2.2.28 | MIT | Dev | Yes |
| object-keys | 1.1.1 | MIT | Dev | Yes |
| obug | 3.0.0 | MIT | Dev | Yes |
| once | 1.4.0 | ISC | Dev | Yes |
| p-cancelable | 2.1.1 | MIT | Dev | Yes |
| p-limit | 3.1.0 | MIT | Dev | Yes |
| package-manager-detector | 1.10.0 | MIT | Dev | Yes |
| parse5 | 7.3.0 | MIT | Dev | Yes |
| parse5/node_modules/entities | 6.0.1 | BSD-2-Clause | Dev | Yes |
| path-is-absolute | 1.0.1 | MIT | Dev | Yes |
| path-key | 3.1.1 | MIT | Dev | Yes |
| pathe | 2.0.3 | MIT | Dev | Yes |
| pe-library | 0.4.1 | MIT | Dev | Yes |
| perfect-debounce | 2.1.0 | MIT | Dev | Yes |
| picocolors | 1.1.1 | ISC | Dev | Yes |
| picomatch | 4.0.7 | MIT | Dev | Yes |
| pkce-challenge | 5.0.2 | MIT | Dev | Yes |
| pkg-types | 2.4.0 | MIT | Dev | Yes |
| pkijs | 3.4.3 | BSD-3-Clause | Dev | Yes |
| pkijs/node_modules/@noble/hashes | 1.8.0 | MIT | Dev | Yes |
| plist | 3.1.0 | MIT | Dev | Yes |
| postcss | 8.5.35 | MIT | Dev | Yes |
| postject | 1.0.0-alpha.6 | MIT | Dev | Yes |
| postject/node_modules/commander | 9.5.0 | MIT | Dev | Yes |
| proc-log | 6.1.0 | ISC | Dev | Yes |
| progress | 2.0.3 | MIT | Dev | Yes |
| promise-retry | 2.0.1 | MIT | Dev | Yes |
| proper-lockfile | 4.1.2 | MIT | Dev | Yes |
| pump | 3.0.4 | MIT | Dev | Yes |
| punycode | 2.3.1 | MIT | Dev | Yes |
| pvtsutils | 1.3.6 | MIT | Dev | Yes |
| pvutils | 1.2.0 | MIT | Dev | Yes |
| quansync | 1.0.0 | MIT | Dev | Yes |
| quick-lru | 5.1.1 | MIT | Dev | Yes |
| read-binary-file-arch | 1.0.6 | MIT | Dev | Yes |
| require-directory | 2.1.1 | MIT | Dev | Yes |
| require-from-string | 2.0.2 | MIT | Dev | Yes |
| resedit | 1.7.2 | MIT | Dev | Yes |
| resolve-alpn | 1.2.1 | MIT | Dev | Yes |
| responselike | 2.0.1 | MIT | Dev | Yes |
| retry | 0.12.0 | MIT | Dev | Yes |
| rimraf | 2.6.3 | ISC | Dev | Yes |
| roarr | 2.15.4 | BSD-3-Clause | Dev | Yes |
| rolldown | 1.4.0 | MIT | Dev | Yes |
| rou3 | 1.0.0 | MIT | Dev | Yes |
| rrweb-cssom | 0.8.0 | MIT | Dev | Yes |
| rxjs | 7.8.2 | Apache-2.0 | Dev | Yes |
| safer-buffer | 2.1.2 | MIT | Dev | Yes |
| sanitize-filename | 1.6.5 | WTFPL OR ISC | Dev | Yes |
| sax | 1.6.1 | BlueOak-1.0.0 | Dev | Yes |
| saxes | 6.0.0 | ISC | Dev | Yes |
| semver | 7.8.6 | ISC | Dev | Yes |
| semver-compare | 1.0.0 | MIT | Dev | Yes |
| serialize-error | 7.0.1 | MIT | Dev | Yes |
| shebang-command | 2.0.0 | MIT | Dev | Yes |
| shebang-regex | 3.0.0 | MIT | Dev | Yes |
| shell-quote | 1.12.0 | MIT | Dev | Yes |
| signal-exit | 3.0.7 | ISC | Dev | Yes |
| simple-update-notifier | 2.0.0 | MIT | Dev | Yes |
| source-map | 0.6.1 | BSD-3-Clause | Dev | Yes |
| source-map-js | 1.3.0 | BSD-3-Clause | Dev | Yes |
| source-map-support | 0.5.21 | MIT | Dev | Yes |
| sprintf-js | 1.1.3 | BSD-3-Clause | Dev | Yes |
| srvx | 1.0.10 | MIT | Dev | Yes |
| stat-mode | 1.0.0 | MIT | Dev | Yes |
| string-width | 8.3.0 | MIT | Dev | Yes |
| strip-ansi | 7.2.0 | MIT | Dev | Yes |
| sumchecker | 3.0.1 | Apache-2.0 | Dev | Yes |
| supports-color | 11.0.0 | MIT | Dev | Yes |
| symbol-tree | 3.2.4 | MIT | Dev | Yes |
| tar | 7.5.24 | BlueOak-1.0.0 | Dev | Yes |
| tar/node_modules/yallist | 5.0.0 | BlueOak-1.0.0 | Dev | Yes |
| temp | 0.9.4 | MIT | Dev | Yes |
| temp-file | 3.4.0 | MIT | Dev | Yes |
| tiny-async-pool | 1.3.0 | MIT | Dev | Yes |
| tiny-async-pool/node_modules/semver | 5.7.3 | ISC | Dev | Yes |
| tinyexec | 1.5.1 | MIT | Dev | Yes |
| tinyglobby | 0.2.17 | MIT | Dev | Yes |
| tldts | 6.1.86 | MIT | Dev | Yes |
| tldts-core | 6.1.86 | MIT | Dev | Yes |
| tmp | 0.2.7 | MIT | Dev | Yes |
| tmp-promise | 3.0.3 | MIT | Dev | Yes |
| tough-cookie | 5.1.2 | BSD-3-Clause | Dev | Yes |
| tr46 | 5.1.1 | MIT | Dev | Yes |
| tree-kill | 1.2.2 | MIT | Dev | Yes |
| truncate-utf8-bytes | 1.0.2 | WTFPL | Dev | Yes |
| tslib | 2.9.1 | 0BSD | Dev | Yes |
| type-fest | 0.13.1 | (MIT OR CC0-1.0) | Dev | Yes |
| ufo | 1.6.4 | MIT | Dev | Yes |
| undici | 7.30.5 | MIT | Dev | Yes |
| undici-types | 8.9.0 | MIT | Dev | Yes |
| universalify | 2.0.1 | MIT | Dev | Yes |
| unzipper | 0.12.5 | MIT | Dev | Yes |
| unzipper/node_modules/fs-extra | 11.3.1 | MIT | Dev | Yes |
| utf8-byte-length | 1.0.5 | (WTFPL OR MIT) | Dev | Yes |
| w3c-xmlserializer | 5.0.0 | MIT | Dev | Yes |
| webcrypto-core | 1.9.2 | MIT | Dev | Yes |
| webidl-conversions | 7.0.0 | BSD-2-Clause | Dev | Yes |
| whatwg-encoding | 3.1.1 | MIT | Dev | Yes |
| whatwg-mimetype | 4.0.0 | MIT | Dev | Yes |
| whatwg-url | 14.2.0 | MIT | Dev | Yes |
| which | 2.0.2 | ISC | Dev | Yes |
| wrap-ansi | 9.0.2 | MIT | Dev | Yes |
| wrap-ansi/node_modules/string-width | 7.2.0 | MIT | Dev | Yes |
| wrappy | 1.0.2 | ISC | Dev | Yes |
| ws | 8.23.3 | MIT | Dev | Yes |
| xml-name-validator | 5.0.0 | Apache-2.0 | Dev | Yes |
| xmlbuilder | 15.1.1 | MIT | Dev | Yes |
| xmlchars | 2.2.0 | MIT | Dev | Yes |
| y18n | 5.0.8 | ISC | Dev | Yes |
| yallist | 4.0.0 | ISC | Dev | Yes |
| yargs | 18.2.0 | MIT | Dev | Yes |
| yargs-parser | 22.0.0 | ISC | Dev | Yes |
| yocto-queue | 0.1.0 | MIT | Dev | Yes |
| zigpty | 0.2.1 | MIT (license file) | Dev | Yes |
| zod | 4.6.7 | MIT | Dev | Yes |

## Electron 45.7.0 runtime files

chrome_100_percent.pak · chrome_200_percent.pak · d3dcompiler_47.dll · dxcompiler.dll · electron.exe · electron_wer.dll · ffmpeg.dll · icudtl.dat · LICENSE · LICENSES.chromium.html · locales · resources · resources.pak · snapshot_blob.bin · v8_context_snapshot.bin · version · vk_swiftshader.dll · vk_swiftshader_icd.json · vulkan-1.dll

## Chromium notice index (503 entries)

These names come from LICENSES.chromium.html in the Electron distribution. Some notices apply only to other platforms or configurations. This list can overlap with the npm tables. It does not establish which components are active in the Windows build.

1. 2-dim General Purpose FFT (Fast Fourier/Cosine/Sine Transform) Package
2. @bufbuild/protobuf
3. @puppeteer/replay
4. Abseil
5. abseil
6. Acorn, a tiny, fast JavaScript parser written in JavaScript.
7. adler2
8. aho-corasick
9. Alliance for Open Media Video Codec
10. Almost Native Graphics Layer Engine
11. Android Explicit Synchronization
12. Android NDK
13. Android Open Source Project - App Compat Library
14. Android SDK
15. android_system_properties
16. Anonymous Tokens
17. Anti-Grain Geometry
18. antlr4rust
19. anyhow
20. ARCore SDK
21. ARCore SDK client library for Chrome
22. ARM_NEON_2_x86_SSE
23. array-init
24. autocfg
25. AXE-CORE Accessibility Audit
26. base64
27. better_any
28. bit-set
29. bit-vec
30. bitflags
31. Blackmagic DeckLink SDK - Mac
32. blink HTMLTokenizer
33. BoringSSL
34. BoringSSL
35. Braille Translation Library
36. Brotli
37. bytemuck
38. bytemuck_derive
39. byteorder
40. byteorder-lite
41. bytes
42. C++ Big Interger Library
43. C++ port of zxcvbn, an advanced password strength estimation library.
44. calendrical_calculations
45. Cardboard SDK
46. CastCore Publics
47. CF
48. cfg-if
49. Checked in build outputs generated on Windows.
50. ChromeOS Components
51. ChromeVox
52. Chromium OS system API
53. ChromiumUpdater
54. chrono
55. CityHash
56. Closure Library
57. CodeMirror 5
58. CodeMirror 6
59. codespan-reporting
60. Compact Encoding Detection
61. Compact Language Detector v3
62. compiler-rt
63. Core ML Tools
64. core-foundation-sys
65. core_maths
66. cpu_features
67. cpuinfo
68. CrabbyAvif - Library for decoding AVIF files.
69. Crashpad
70. CRC32C
71. crc32fast
72. CSP Evaluator Core Library, a tool that allows developers to check if a Content Security Policy (CSP) serves as mitigation against XSS attacks
73. cxx
74. cxxbridge-flags
75. cxxbridge-macro
76. d3
77. d3
78. Darwin
79. Darwin configd
80. dav1d is an AV1 decoder :)
81. Dawn
82. Dependencies sourced from the upstream `chromium` repository
83. derivre
84. Devtools-Frontend
85. DFA UTF-8 Decoder
86. diplomat
87. diplomat-runtime
88. diplomat_core
89. DirectX-Shader-Compiler
90. displaydoc
91. dom-distiller-js
92. dragonbox
93. EasyList
94. EGL-Registry
95. Eigen
96. either
97. Emoji Segmenter
98. emoji-metadata
99. equivalent
100. etc1
101. Expat XML Parser
102. extended
103. FarmHash
104. fast_float
105. fdeflate
106. federated-compute
107. fend-core
108. ffmpeg
109. fft
110. Fiat-Crypto: Synthesizing Correct-by-Construction Code for Cryptographic Primitives
111. FideltyFX Single Pass Downsampler
112. fixed_decimal
113. flac
114. FlatBuffers
115. flate2
116. foldhash
117. font-types
118. fontconfig
119. FP16
120. FreeType
121. FreeType
122. Fuchsia GN SDK
123. Fuse.js
124. FXDiv
125. gemmlowp
126. General Purpose FFT (Fast Fourier/Cosine/Sine Transform) Package
127. getopt
128. getrandom
129. GifPlayer Animated GIF Library
130. gl-matrix
131. glibc
132. Google Chrome Content Analysis Connector Agent SDK
133. Google Closure Library
134. Google Double Conversion
135. Google Input Tools
136. google-glog&#x27;s symbolization library
137. googleapis
138. Granite
139. Gregory Pietsch getopt
140. grpc
141. gtk
142. harfbuzz
143. harfrust
144. hashbrown
145. Headers for DirectX APIs.
146. Headers for the Windows WebAuthn API (webauthn.dll)
147. Headers for WindowsAppsSDK
148. heck
149. Highway: C++ library for SIMD
150. Highway: C++ library for SIMD
151. hmac-sha256
152. hunspell
153. hunspell dictionaries
154. hyphenation-patterns
155. IAccessible2 COM interfaces for accessibility
156. iamf_tools
157. iana-time-zone
158. icu
159. icu_calendar
160. icu_calendar_data
161. icu_capi
162. icu_casemap
163. icu_casemap_data
164. icu_collections
165. icu_decimal
166. icu_decimal_data
167. icu_experimental
168. icu_experimental_data
169. icu_list
170. icu_list_data
171. icu_locale
172. icu_locale_core
173. icu_locale_data
174. icu_normalizer
175. icu_normalizer_data
176. icu_pattern
177. icu_plurals
178. icu_plurals_data
179. icu_properties
180. icu_properties_data
181. icu_provider
182. icu_provider_adapters
183. image
184. Implementation of WebDriver BiDi standard
185. In line A-law and u-law conversion routines
186. incremental-font-transfer
187. indexmap
188. Ink
189. inspector protocol
190. inspector protocol
191. International Phone Number Library
192. intl-messageformat
193. ipcz
194. ISimpleDOM COM interfaces for accessibility
195. itertools
196. itoa
197. ixdtf
198. JNI Zero
199. jpeg-encoder
200. jpeg-js
201. JSON for Modern C++
202. json5
203. jsoncpp
204. JSZip
205. jxl
206. jxl_macros
207. jxl_simd
208. jxl_transforms
209. Khronos header files
210. Kotlin Standard Library
211. lazy_static
212. legacy-javascript
213. Lens Protos
214. LevelDB: A Fast Persistent Key-Value Store
215. libaddressinput
216. libbrlapi
217. libc
218. libcxx
219. libcxxabi
220. libei
221. libgav1
222. libipp
223. libjingle XMPP and xmllite libraries
224. libjpeg-turbo
225. libm
226. libprotobuf-mutator
227. libsecret
228. libsrtp
229. Libtess2
230. LibTIFF
231. libunwind
232. libusbx
233. libutf
234. libvpx
235. libx11
236. libxcb-keysyms
237. libxml
238. libxslt
239. libyuv
240. libzip
241. Lighthouse
242. Lighthouse i18n.js
243. linux-syscall-support
244. Lit
245. Lit
246. Lit
247. litemap
248. LiteRT
249. Little CMS
250. llguidance
251. llvm-libc
252. lock_api
253. log
254. Lottie Web
255. lottie_ios
256. LZMA SDK
257. Mann-Whitney U Test
258. Mantle
259. Marked
260. Material color utilities
261. Material Web Components
262. MediaController Android sample.
263. MediaPipe
264. Mediapipe Tasks Vision
265. MediaStoreUtils Android sample.
266. memchr
267. memo-map
268. messageformat
269. Metrics Protos
270. Microsoft Authentication Library for JavaScript (MSAL.js) for Browser-Based Single-Page Applications
271. Microsoft Edge WebView2 SDK
272. minigbm
273. minijinja
274. miniz_oxide
275. mitt
276. mitt
277. ml_dtypes
278. modp base64 decoder
279. moxcms
280. Mozilla Personal Security Manager
281. Mozilla Windows Cert code
282. Multimedia Redirection API
283. murmur3
284. Nearby Connections Library
285. Netscape Portable Runtime (NSPR)
286. Node.js
287. num-bigint
288. num-complex
289. num-derive
290. num-integer
291. num-rational
292. num-traits
293. NVidia Control X Extension Library
294. oak
295. Oboe.js
296. Omnibox Protos
297. once_cell
298. One Euro Filter
299. Open Screen Protocol Library
300. OpenGL-Registry
301. OpenH264
302. OpenJPEG
303. opus
304. ordered-float
305. OTS (OpenType Sanitizer)
306. pako
307. parking_lot
308. parking_lot_core
309. parsel
310. Paul Hsieh&#x27;s SuperFastHash
311. PDFium
312. Perfetto
313. PFFFT: a pretty fast FFT.
314. plasma-wayland-protocols
315. png
316. Polymer
317. Polymer
318. potential_utf
319. pprof
320. primal-check
321. Private Join and Compute subset
322. proc-macro2
323. Protected Content Interface for libva
324. Protocol Buffers
325. Protocol Buffers (javascript)
326. protodatastore-cpp
327. PSM (Private Set Membership) client side
328. pthreadpool
329. Public Khronos WebGL Conformance Tests repository
330. Puffin deterministic deflate recompressor
331. Puppeteer Core
332. pxfm
333. pybind11
334. qr_code
335. QUICHE
336. quote
337. rapidhash
338. rapidhash
339. re2 - an efficient, principled regular expression library
340. ReactiveObjC
341. read-fonts
342. readability
343. Recurrent neural network for audio noise reduction
344. ref-cast
345. ref-cast-impl
346. regex-automata
347. regex-lite
348. regex-syntax
349. resb
350. rjsmin
351. rustfft
352. rustversion
353. rxjs
354. ryu
355. scopeguard
356. ScreenAI Library
357. Search Engines resources
358. Secure Message
359. Selenium Atoms
360. Sentencepiece
361. serde
362. serde_core
363. serde_derive
364. serde_json
365. serde_json_lenient
366. Sframe
367. sfv
368. shared-brotli-patch-decoder
369. simd-adler32
370. simdutf unicode transcoder
371. Simple Homomorphic Encryption Library with Lattices
372. simple-dns
373. simplejson
374. Sizzle
375. skera
376. Skia
377. skrifa
378. smallvec
379. SMHasher
380. Snappy: A fast compressor/decompressor
381. source-map-scopes-codec
382. Sparkle
383. Speech Dispatcher
384. Speech Rule Engine
385. SPIR-V Headers
386. SPIR-V Tools
387. SPIRV-Headers
388. SPIRV-Tools
389. spl sqrt floor
390. sqlite
391. Squirrel
392. stable_deref_trait
393. static_assertions
394. strck
395. strength_reduce
396. strum
397. strum_macros
398. subtle
399. SwiftShader
400. symphonia
401. symphonia-bundle-flac
402. symphonia-bundle-mp3
403. symphonia-codec-pcm
404. symphonia-codec-vorbis
405. symphonia-common
406. symphonia-core
407. symphonia-format-isomp4
408. symphonia-format-mkv
409. symphonia-format-ogg
410. symphonia-format-riff
411. symphonia-metadata
412. syn
413. synstructure
414. Tamachiyomi
415. temporal_capi
416. temporal_rs
417. TensorFlow Lite
418. TensorFlow Lite Support
419. TensorFlow Models
420. TensorFlow Text
421. tensorflow-federated
422. termcolor
423. Text Fragments Polyfill
424. The Chromium Project
425. The Diff Match and Patch libraries offer robust algorithms to perform the operations required for synchronizing plain text.
426. The ITU G.722 codec, encode and decode part.
427. The ruy matrix multiplication library
428. The USB ID Repository
429. third-party-web
430. thiserror
431. thiserror-impl
432. timezone_provider
433. Tiny CBOR
434. tinystr
435. toktrie
436. transpose
437. typed-arena
438. typed-path
439. UKey2
440. Unicode Common Locale Data Repository
441. unicode-ident
442. unicode-width
443. UnRAR source for decompressing .RAR and other files.
444. URI Template Parser
445. URL Pattern Library
446. url_parse
447. utf16_iter
448. utf8_iter
449. uuid
450. v4l-utils
451. V8 fork of fdlibm
452. V8 JavaScript Engine
453. Volk Meta loader for Vulkan API
454. Vulkan API headers
455. Vulkan Deps
456. Vulkan Loader Components
457. VulkanMemoryAllocator
458. Wasmparser
459. wayland
460. wayland-protocols
461. Web Vitals
462. WebKit
463. WebM container parser and writer.
464. WebP image encoder/decoder
465. WebRTC
466. Wicked Good XPath
467. winapi-util
468. Windows Template Library (WTL)
469. windows-link
470. windows-sys
471. windows-targets
472. windows_aarch64_msvc
473. windows_i686_msvc
474. windows_x86_64_msvc
475. woff2
476. write-fonts
477. write16
478. writeable
479. Wuffs (Wrangling Untrusted File Formats Safely)
480. x11proto
481. xdg-user-dirs
482. xml
483. XNNPACK
484. xnu
485. xxHash
486. yoke
487. yoke-derive
488. zerofrom
489. zerofrom-derive
490. zeroize
491. zeroize_derive
492. zerotrie
493. zerovec
494. zerovec-derive
495. zip
496. zlib
497. zlib
498. zmij
499. zod
500. zoneinfo64
501. Zstandard
502. zune-core
503. zune-jpeg
