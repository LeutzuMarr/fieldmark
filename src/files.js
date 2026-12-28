// The digest binds an optional, privately shared file to a particular QR.
// It cannot authenticate either the issuer or the contents of that record.
export async function fingerprint(file) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .slice(0, -1)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
}
