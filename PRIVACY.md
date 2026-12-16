# RaveLeaf Write privacy information

This describes the Windows desktop build. No account is required. The editor has no built-in analytics, cloud document sync or automatic crash-report upload. The editor code does not send your writing to AI services.

## What stays on your device

- Documents, exports and adjacent .bak copies are written to the destinations you choose. Folders managed by a cloud or network service follow that service's sharing and backup settings.
- The Electron user data folder holds recovery drafts, earlier versions, recent file paths and application storage. Pinned paths, display preferences, shortcuts and session data can remain in local storage.
- Drafts and version history can contain complete document text, embedded images and comments. The editor does not encrypt these copies separately. Anyone with access to those files may be able to read them.
- Recovery starts after edits. Saving successfully or explicitly discarding a tab normally clears its pending draft. By default ten previous versions are retained per native file path. Disabling history stops new versions and leaves existing ones in place. Disabling adjacent backups does not remove old .bak files.
- Development verbose mode writes logs under logs in the project directory. Errors can reveal paths or document details. Check logs before sharing them.

## Network and other services

Electron can download spelling dictionaries. External links and remote resources in opened or pasted content may cause network requests. Printing, operating system services and software used to open exports have their own data handling. Installing development dependencies and building the installer can download external tools.

## Removing local data

Save work you want to keep and close the editor first. Remove unwanted documents, exports and .bak files from their saved locations. The default Windows profile folder is `%APPDATA%\RaveLeaf Write`. The active folder can vary by installation. Confirm the location and save any recovery drafts you need before deleting a profile. Removing the profile clears local preferences and may permanently remove drafts and earlier versions. Uninstalling alone may leave these files behind.

## Academic references

The native document includes the reference records you add, including uncited records. These can also appear in recovery files and version history. Search Zotero sends the search terms you enter to the local Zotero desktop application on this computer. The editor requests bibliographic metadata only and does not change Zotero records. Importing a CSL JSON file works offline.
