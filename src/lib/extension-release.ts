// One place for the downloadable builds. When publishing a new release:
// run scripts/package-extension.ps1 and scripts/package-companion.ps1 in the
// parent repo, copy the "-download" extension zip and the companion zip into
// public/downloads, then update the version and both hashes here (a test
// checks them against the files).
export const EXTENSION_VERSION = "0.6.0";
export const EXTENSION_ZIP = `/downloads/8020-extension-v${EXTENSION_VERSION}.zip`;
export const EXTENSION_SHA256 =
  "442cb87dccab59158b941642cfb42f18b7957c812895b4224b1156832a09eae8";
// The download build carries a fixed public key, so every install gets this
// ID and the companion installer trusts it without extra setup.
export const EXTENSION_ID = "pmbemhkbddpopmlkmffpnfajaoggeafl";

export const COMPANION_ZIP = `/downloads/8020-companion-v${EXTENSION_VERSION}.zip`;
export const COMPANION_SHA256 =
  "94e7ff9e995276d6175ce2bb42606fb00651d4df95733f39d26f9f4398c998fd";

// Where every "Get 8020" button points. The Chrome Web Store listing is not
// live yet; switch this to the store URL once it is.
export const INSTALL_URL = "/download";
