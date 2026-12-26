/** "https://www.example.com/a%20b/" → "example.com/a b". Text that is not an address stays as it is. */
export function readableAddress(url: string): string {
  try {
    const { host, pathname, search } = new URL(url);
    return decodeURI(host.replace(/^www\./, '') + pathname.replace(/\/$/, '') + search);
  } catch {
    return url;
  }
}
