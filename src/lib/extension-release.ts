// One place for the downloadable builds. When publishing a new release:
// run scripts/package-extension.ps1 and scripts/package-companion.ps1 in the
// parent repo, copy the "-download" extension zip and the companion zip into
// public/downloads, then update the version and both hashes here (a test
// checks them against the files).
export const EXTENSION_VERSION = "0.6.0";
export const EXTENSION_ZIP = `/downloads/8020-extension-v${EXTENSION_VERSION}.zip`;
export const EXTENSION_SHA256 =
  "fc2fcc66aada5f5c9af23d5188c0698707115df6a20fab77f18320c37b9a6bc9";
// The download build carries a fixed public key, so every install gets this
// ID and the companion installer trusts it without extra setup.
export const EXTENSION_ID = "pmbemhkbddpopmlkmffpnfajaoggeafl";

export const COMPANION_ZIP = `/downloads/8020-companion-v${EXTENSION_VERSION}.zip`;
export const COMPANION_SHA256 =
  "1ef9cd0af185890b018e76a579fb4dc6cc7f723e8822f6a4da0e552b337b4869";

// Where every "Get 8020" button points. The Chrome Web Store listing is not
// live yet; switch this to the store URL once it is.
export const INSTALL_URL = "/download";
