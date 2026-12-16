# RaveLeaf Write

RaveLeaf Write is a desktop word processor for writing and reviewing documents. It supports multiple tabs, page layout, comments, tracked edits, academic tools, local recovery, Word exchange and PDF export.

**Development preview for Windows.** Keep a separate copy of important documents. Save editable originals in the native RaveLeaf Write format. Word conversion can change formatting, images, fields and pagination. Check the output before sharing or printing.

See [academic writing and advanced editing](USER_GUIDE.md#academic-writing) for the reference manager, Zotero, thesis templates and page controls.

## Run locally

Use Node.js 24 with npm on Windows. From the project directory run

~~~powershell
npm ci
npm run electron:dev
~~~

For local diagnostic logs use `npm run electron:verbose`. See [workspace and recovery instructions](USER_GUIDE.md#workspace-and-recovery) and [privacy information](PRIVACY.md).

## Build and verify

~~~powershell
npm test
npm run lint
npm run licenses:check
npm run electron:build
~~~

The Windows build checks notices before packaging and again in the unpacked application. See [release checks](RELEASE.md) for dependency updates and installer checks.

## Credits and terms

Developed by Darkwolf. Portions of the code and documentation were generated with AI tools including DeepSeek and OpenAI ChatGPT/Codex. AI assistance was used during development. The editor does not require an AI account to write documents.

Original project contributions are available under the [MIT License](LICENSE), including its warranty disclaimer and limitation of liability. The software is supplied as is. Keep the applicable copyright and permission notices when redistributing it.

Third-party components retain their own licenses. See [third-party notices](THIRD_PARTY_NOTICES.md). In a Windows installation, the project documents are in the legal folder and the Electron and Chromium notices are beside the executable. RaveLeaf Write is an independent project.
