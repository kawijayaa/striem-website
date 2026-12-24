export const version = "2.2.0";
export const image = `ghcr.io/kawijayaa/striem:${version}`;
export const repo = "https://github.com/kawijayaa/striem";

// The desktop app's released version, such as "2.2.0", or null before there
// is one. Setting it turns the site's "not released yet" into downloads.
export const desktopVersion: string | null = "2.2.0";

const file = (name: string) => `${repo}/releases/download/v${desktopVersion}/Striem-${desktopVersion}-${name}`;
export const downloads = desktopVersion
  ? [["Linux", file("x86_64.AppImage")], ["Windows (preview)", file("x64-setup.exe")]]
  : [];
