import { render, screen } from '@testing-library/react-native';

import i18n from '@/i18n';

import { AnswerBadge } from './AnswerBadge';

describe('AnswerBadge', () => {
  beforeEach(() => i18n.changeLanguage('en'));

  it('always shows a word, not only a colour', async () => {
    await render(<AnswerBadge answer="in" />);
    expect(screen.getByText('In')).toBeTruthy();
  });

  it('follows the interface language', async () => {
    await i18n.changeLanguage('nl');
    await render(<AnswerBadge answer="none" />);
    expect(screen.getByText('Geen antwoord')).toBeTruthy();
  });
});
