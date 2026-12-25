// The Striem release the site offers: the latest on GitHub when it builds, or
// STRIEM_VERSION. A build for a release that lacks a package or its Docker
// image stops, which leaves the site that is already up.
export const repo = "https://github.com/kawijayaa/striem";

const get = (url, options) => fetch(url, { signal: AbortSignal.timeout(20_000), ...options });

async function latest() {
  // This address redirects to the release, without the API's rate limit.
  const { headers } = await get(`${repo}/releases/latest`, { method: "HEAD", redirect: "manual" });
  const found = headers.get("location")?.match(/\/releases\/tag\/v(\d+\.\d+\.\d+)$/);
  if (!found) throw new Error(`${repo}/releases/latest does not lead to a release such as v2.2.0`);
  return found[1];
}

// The config and the pages each load this file, so the first keeps its answer
// for the second.
export const version = (process.env.STRIEM_VERSION ||= await latest());

const file = (name) => `${repo}/releases/download/v${version}/Striem-${version}-${name}`;
export const downloads = [["Linux", file("x86_64.AppImage")], ["Windows (preview)", file("x64-setup.exe")]];
export const image = `ghcr.io/kawijayaa/striem:${version}`;

async function checkImage() {
  const { token } = await (await get("https://ghcr.io/token?scope=repository:kawijayaa/striem:pull")).json();
  const { ok } = await get(`https://ghcr.io/v2/kawijayaa/striem/manifests/${version}`, {
    method: "HEAD",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.oci.image.index.v1+json, application/vnd.docker.distribution.manifest.list.v2+json, application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json" },
  });
  if (!ok) throw new Error(`Striem ${version} has no Docker image yet: ${image}`);
}

export async function check() {
  await Promise.all([
    checkImage(),
    ...downloads.map(async ([, url]) => {
      if (!(await get(url, { method: "HEAD" })).ok) throw new Error(`Striem ${version} has no ${url}`);
    }),
  ]);
}
