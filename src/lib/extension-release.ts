// One place for the downloadable builds. When publishing a new release:
// run scripts/package-extension.ps1 and scripts/package-companion.ps1 in the
// parent repo, copy the "-download" extension zip and the companion zip into
// public/downloads, then update the version and both hashes here (a test
// checks them against the files).
export const EXTENSION_VERSION = "0.7.0";
export const EXTENSION_ZIP = `/downloads/8020-extension-v${EXTENSION_VERSION}.zip`;
export const EXTENSION_SHA256 =
  "75bf34764fb4d051cfe4ff80580fb7e4f41292cf370c2f1d3b4fcf610000b223";
// The download build carries a fixed public key, so every install gets this
// ID and the companion installer trusts it without extra setup.
export const EXTENSION_ID = "pmbemhkbddpopmlkmffpnfajaoggeafl";

export const COMPANION_ZIP = `/downloads/8020-companion-v${EXTENSION_VERSION}.zip`;
export const COMPANION_SHA256 =
  "0231b5c6903a7c04adb97a34a5551cb797214e8a11123b5cebed5e15c9c98388";

// Where every "Get 8020" button points. The Chrome Web Store listing is not
// live yet; switch this to the store URL once it is.
export const INSTALL_URL = "/download";
