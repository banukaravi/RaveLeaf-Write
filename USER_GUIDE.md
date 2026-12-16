# RaveLeaf Write user guide

## Workspace and recovery

RaveLeaf Write stores editable documents in its native file format.

### Workspace

Open Settings with Ctrl+, or the gear in the title bar. The appearance panel controls dark mode, white paper, stronger contrast and larger controls. Use the arrow keys, Home and End to move among ribbon tabs, then Enter to select. Use F11 to enter fullscreen writing and Esc to leave.

Shortcuts can be reassigned from the available key combinations. Reusing a key swaps assignments. The Ribbon panel can hide or reorder optional tabs. File and Home stay available.

### Local copies

- Recovery is scheduled after edits, with a default interval of 1.5 seconds. An interruption can lose changes made since the last successful recovery write.
- Automatic saving to an existing native document is opt-in under Settings > Saving. Imported Word files and unsaved tabs require an explicit first save.
- Overwriting a native file retains up to ten previous saves by default. History follows the file path on this computer. Turning history off leaves existing versions in place. A smaller nonzero limit trims history on the next overwrite.
- The separate .bak option keeps the last contents beside overwritten files, including exports. A backup of an export uses the original export format.
- Open File > History & recovery (Ctrl+Shift+H) to compare an earlier version or recovery draft in a separate tab. Save the copy under a new name. The original stays open.
- History, backups and drafts can contain sensitive document content. They are local files and do not protect against loss of the drive.

### Desktop checks before release

1. Run npm run electron:verbose. Try switching between tabs, closing a dirty tab and opening the settings dialog from both the start screen and editor.
2. Type in Sinhala and Tamil using real keyboard input, including combined characters. Check selection, backspace, undo, save, reopen and export.
3. With expendable test files, check recovery after an unexpected exit, external edits, overwrite warnings and history while automatic saving is enabled.
4. Compare preview, PDF and paper output with a multipage document containing pictures, tables, footnotes and a heading near a page boundary. Check portrait and landscape.
5. Open a Word export in Word. Import is approximate. Check images, numbering, multi-section layouts and formatting manually. Keep the native document for future edits. Merged rows taller than the printable area may still split.

Run npm test for automated checks, npm run lint for linting and npm run build for the production renderer.

## Desktop testing

This is a development build. Use copies of documents when testing file exchange.

### Start

Run `npm run electron:dev` from the project folder after installing the dependencies. The desktop window provides the native file commands. The Vite page alone cannot save local files.

### Save and recover

* **Ctrl+N** creates a blank tab. **Ctrl+O** opens a file. Use File → Recent to reopen a document.
* **Ctrl+S** saves the current document. **Ctrl+Shift+S** opens Save As. Choose the native RaveLeaf Write format for continued editing. Existing native JSON documents work too.
* The previous saved version is kept next to the original as `.bak`. Open a backup in the editor and use Save As to write a separate file. A later save replaces that backup.
* An unsaved tab gets a local recovery copy approximately 1.5 seconds after edits begin. Copies live in the Electron user data folder under `drafts`. Recent paths, backups and recovery copies contain private information and stay on disk. A normal save clears that tab's recovery copy. Closing a tab and confirming Discard removes its recovery copy.
* After a restart, recovered tabs have no write access to their original file. Save the recovered version under a new name and compare it with the last saved version.
* Closing the window while changes are pending offers a warning. The newest edits can still be lost if the process stops before the recovery write finishes.

### Editing

* Use **Format** for paragraph spacing, indentation, list levels, heading appearance and local font discovery. Copy format captures character formatting. Select another phrase and choose Apply format.
* **Layout** includes custom paper dimensions in millimetres, page numbering and rulers. Ruler grips adjust the four edges independently. The ticks mark inches. Use Layout to enter exact pixel values. Select a page in the status bar to jump to it.
* **Insert** includes tables and images. Select an image to set its width or resize it from any corner. Choose which side of the image the text wraps around. Select adjacent table cells to merge them.
* **Ctrl+Tab** and **Ctrl+Shift+Tab** cycle through documents. **Ctrl+J** justifies text. **Ctrl+Enter** inserts a manual page break. **Ctrl+F** finds text and **Ctrl+H** opens replacement controls. Search stays within each paragraph. **Esc** exits preview or focus mode.
* Use **File → Open** for Word, plain text and HTML. Imported documents open as editable copies. Word conversion can change layout, styling, links, numbering, images and review information. Verify exports in a separate reader.

### Release checks

Run `npm test`, `npm run lint` and `npm run build`. The tests use Node's built-in TypeScript support. A successful build alone does not qualify this version for release.

The following desktop checks remain open.

1. Open two test files, edit both, switch tabs and verify undo histories stay independent. Save one and recover the other after restarting.
2. Edit an open document outside the app. Verify that saving warns about the conflict and Save As preserves both copies.
3. Compare the same document at 50%, 100% and 200% zoom. Test a long paragraph, deleting across a page boundary, wrapped images, tall rows and tables across pages. A single oversized row or code block may overflow.
4. Check spelling suggestions and local font availability on the target system. Test keyboard navigation and both themes.
5. Compare the print preview, exported PDF and printed output for each paper size and orientation. Check repeated headers, footers, page numbers, blank pages and clipped content.
6. Use a disposable copy of a real 100-page thesis with figures and tables to measure opening, typing, scrolling, memory and save time on the intended 8 GB laptop. The synthetic tests only exercise data handling and page arithmetic.

## Academic writing

### References and citations

1. Choose Academic → References & Cite → New source. Enter one author as “Family, Given” and separate authors with semicolons. Enter an organization as a single name. Save the source.
2. Place the cursor in a paragraph, open References & Cite and choose Cite. The first citation creates References at the end unless the document already has a reference list. Contents & lists can restore a deleted list.
3. Select APA, Harvard, IEEE or Vancouver in the ribbon. Author-date lists sort alphabetically. Numbered lists follow first citation order. Select an entry in References to find its first use. Changes to a source apply throughout the document. Remove citations before removing a record.
4. Save in the native format to keep editable sources, including uncited records. External copies contain static references. Manual references from older documents keep numeric labels until you enter structured details.

The built-in styles use plain-text formatting for common journal articles, books, theses and websites. Check typography, author names, abbreviations, missing data and institution-specific requirements before submission. Other imported item types use the journal article form and may need editing.

### Zotero

Open Zotero and enable local application access in Settings → Advanced. Enter a term in References & Cite, choose Search Zotero and add a result. The editor requests up to 50 matches from the local personal library. You can also import a CSL JSON array up to 10 MB. Repeated imports skip matching DOI values or, without a DOI, matching title, author and year. Imported records are independent copies. Editing them does not change Zotero.

### Thesis tools

University thesis and Science thesis use automatic chapter numbers and Roman front matter. Adjust Roman front pages in Layout if the front matter grows. In other documents, enable Chapter numbers on the Academic ribbon. Use Heading 1, 2 and 3 in sequence. Select Unnumbered heading for front matter. Remove manually typed heading numbers before enabling automatic numbers.

Use Symbols for Greek letters, operators, chemistry symbols and raised or lowered digits. In Equation, select the numbering checkbox to make the equation available under Cross-reference. Ctrl+click a reference to find its figure, table or equation. A missing caption marker means the target was removed or its numbering was turned off.

## Advanced document editing

### Editing controls

- In Format, choose Manage styles to save the current paragraph spacing, alignment, indentation, widow setting and text formatting under a name. Apply affects whole target paragraphs. Select a saved name and update from a new sample to reformat all linked paragraphs. Delete detaches the style and leaves the current appearance intact. Styles belong to the native document.
- In Format, choose Copy format, select the destination text and choose Apply format. Turn off Include paragraph to copy only text formatting. Repeat keeps the painter available for more selections while Format is open.
- In Layout, put the cursor in a top-level paragraph and choose Section break. The next page starts with a copy of the preceding header and footer. Edit either on a page in that section. A normal page break continues the current section. Page numbering remains document-wide.
- In Layout, choose Two or Three under Columns for adjacent paragraphs or headings. One unwraps the group. Balanced groups move together. Groups taller than the usable page revert to one column in the editor and PDF. Split long selections into smaller groups to retain columns.
- In Format, enable Widow/orphan control for selected paragraphs. Where space permits, pagination keeps the first two lines and last two lines together.
- Select cells to adjust vertical alignment, padding and border width. The table toolbar also toggles the header row and header column.
- In Academic, choose Equation. Select part of the expression before inserting a fraction or root to wrap it. Replace the example denominator b as needed. The palette includes Greek and calculus symbols. The editor uses a limited MathML notation.

### File compatibility

Save editable originals in the native format. Earlier versions lack the columns node. DOCX export now includes section text, columns, widow settings, font properties and cell formatting. Import still uses Mammoth and can flatten these features. Equations export as static notation. Word may paginate differently.

### Verification

Run the commands below in addition to checking print preview and PDF. The renderer test supplies a synthetic width for manual breaks. It cannot verify line positions. On Windows check two sections spanning several pages, wrapped paragraphs with footnotes, a long column group and a table near a page boundary. Confirm that deleting a section break rejoins the sections and undo restores both headers.

## Stability and recovery checks

### Save and recovery behavior

- Closing an edited tab or window offers Save, Don't Save and Cancel. Canceling a save keeps the document open. Closing an entire window defers discards until all prompts have been answered. Saves already completed remain on disk.
- Repeated save requests share an in-flight write. Closing waits for it and checks for newer edits. A failed or canceled write stops the close.
- Startup reads each recovery file separately and checks the editor schema. Unreadable drafts stay on disk. When a native document cannot be parsed and an adjacent .bak exists, the editor offers a separate backup copy.
- If the renderer exits unexpectedly while the desktop process remains alive, the desktop can offer to reopen the workspace. A full application crash still requires reopening the program. Only completed recovery writes survive.
- Hidden tabs keep editor state and undo history. Only the visible tab mounts page controls, toolbars and layout observers. Large images and undo histories still consume memory.

### Reproducible checks

Use Node 24 with dependencies installed. From the project folder run

~~~powershell
npm test
npm run lint
npm run test:renderer
npm run test:desktop
~~~

The Node tests include an abrupt child process exit, recovery with an unreadable neighboring draft and a 125-page synthetic research document. The renderer suite loads the production UI in jsdom with a simulated desktop bridge. It checks recovery, tab switches, canceled saves and discards. It has no real layout engine.

The desktop test runs a separate Electron window with a temporary profile and scripted dialog choices. It intentionally crashes only the test renderer. It checks 125 page surfaces, typed text, restart and close decisions. A successful run prints PASS. A runtime startup failure is not a passing test.

Before a stable release, compare a long document with mixed tables, images and scripts in Print Preview, PDF and physical print. Measure memory while switching between large documents on the target machine.

## Academic writing practice

Open **University thesis** on the start screen for a general thesis structure. Adapt the headings and page layout to your department's requirements. The template starts with three Roman-numbered sheets. If the front matter grows, change **Layout → Roman front pages** to match. **Start at** controls the first Arabic page number.

### A short practice document

1. Add an image and select it. Choose **Academic → Figure caption**. Enter the description without a number.
2. Position the cursor in a paragraph. Choose **Cross-reference** and select your caption. Add another figure caption earlier in the document. The later caption and its reference should both change to Figure 2.
3. Add **Heading 1** and **Heading 2** paragraphs. Put the cursor at the start of a paragraph and choose **Academic → Contents & lists → Table of contents**. Use the same menu to insert a list of figures or tables. An existing list is reused.
4. Open **References & Cite**, choose **New source**, enter the details and save. Choose **Cite** beside the saved source. The first citation creates a References list if needed.
5. Use **Footnote** for a short page note or **Endnote** for a longer note collected at the end of the document. Footnotes are limited to 180 characters.
6. Click an existing field and choose **Edit** in the Academic tab to change it. A deleted caption leaves a visible missing-caption warning on its references.
7. Save in the native RaveLeaf Write format to keep fields, links, note text and numbering editable.

### Formula input

| Tool | Input | Result |
|---|---|---|
| Formula | `H2SO4` | H₂SO₄ |
| Formula | `Cr^3+` | Cr³⁺ |
| Formula | `SO4^2-` | SO₄²⁻ |
| Equation | `q_e = \frac{(C_0-C_e)V}{m}` | Uptake equation with subscripts and a stacked fraction |
| Equation | `\sqrt{x^2+y^2}` | Square root with powers |

The equation editor supports a limited math notation. It uses MathML for display. Full LaTeX, chemical structures, and automatic reaction balancing are outside this version.

### Export checks

Word, Markdown, HTML and plain-text copies use static labels and list text. Equations use their typed source, and footnote text appears at the end. These exports do not include live Word fields. Check print preview and PDF before submitting, especially for long lists, notes near a page boundary, equations, and tables. Check each reference against its original source.
