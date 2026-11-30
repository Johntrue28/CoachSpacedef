/**
 * Invitation links look like `<app address>/join/<token>`. A person may paste the whole link, the link
 * without "https://", or only the token.
 */
export function tokenFromLink(input: string): string | null {
  const text = input.trim();
  if (text === '') return null;
  const match = text.match(/\/join\/([A-Za-z0-9_-]+)\/?(?:[?#].*)?$/);
  if (match) return match[1];
  if (/^[A-Za-z0-9_-]{6,}$/.test(text)) return text;
  return null;
}

export function inviteLink(baseUrl: string, token: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/join/${token}`;
}
