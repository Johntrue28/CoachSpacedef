import { inviteLink, tokenFromLink } from './invites';

describe('tokenFromLink', () => {
  it('reads the token from a full link, a link without scheme and a bare token', () => {
    expect(tokenFromLink('https://coachspaceproject--dev.expo.app/join/3f9c0a1b2c')).toBe('3f9c0a1b2c');
    expect(tokenFromLink('  coachspace.app/join/abc_DEF-123/  ')).toBe('abc_DEF-123');
    expect(tokenFromLink('https://coachspace.app/join/abc123?utm=whatsapp')).toBe('abc123');
    expect(tokenFromLink('3f9c0a1b2c')).toBe('3f9c0a1b2c');
  });

  it('refuses text that is not an invitation', () => {
    expect(tokenFromLink('')).toBeNull();
    expect(tokenFromLink('https://example.com/other/page')).toBeNull();
    expect(tokenFromLink('hello there')).toBeNull();
  });
});

describe('inviteLink', () => {
  it('joins the address and the token with one slash', () => {
    expect(inviteLink('https://coachspace.app/', 'abc123')).toBe('https://coachspace.app/join/abc123');
  });
});
