import { fireEvent, render as renderPlain, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import i18n from '@/i18n';

import { AnswerControl } from './AnswerControl';

const mockMutate = jest.fn();
let mockState = { isPending: false, isError: false };
const render = (element: ReactElement) => renderPlain(<GestureHandlerRootView>{element}</GestureHandlerRootView>);

jest.mock('./hooks', () => ({ useSetAnswer: () => ({ mutate: mockMutate, ...mockState }) }));

describe('AnswerControl', () => {
  beforeEach(async () => {
    mockMutate.mockClear();
    mockState = { isPending: false, isError: false };
    await i18n.changeLanguage('en');
  });

  it('asks the question and answers "out" with one press', async () => {
    await render(<AnswerControl eventId="e-1" memberId="m-1" answer={undefined} open />);
    expect(screen.getByText('Are you coming?')).toBeTruthy();
    await fireEvent.press(screen.getByText("I can't come"));
    expect(mockMutate).toHaveBeenCalledWith({ eventId: 'e-1', memberId: 'm-1', status: 'out' }, expect.anything());
  });

  it('answers "in" through the screen-reader action of the slide, never through a tap', async () => {
    await render(<AnswerControl eventId="e-1" memberId="m-1" answer={undefined} open />);
    const slide = screen.getAllByLabelText("I'm in")[0];
    await fireEvent.press(slide);
    expect(mockMutate).not.toHaveBeenCalled();
    await fireEvent(slide, 'accessibilityAction', { nativeEvent: { actionName: 'activate' } });
    expect(mockMutate).toHaveBeenCalledWith({ eventId: 'e-1', memberId: 'm-1', status: 'in' }, expect.anything());
  });

  it('shows the answer given, and lets it be changed', async () => {
    await render(<AnswerControl eventId="e-1" memberId="m-1" answer="in" open />);
    expect(screen.getByText("You're in")).toBeTruthy();
    await fireEvent.press(screen.getByText('Change answer'));
    expect(screen.getByText("I can't come")).toBeTruthy();
  });

  it('names the child when a guardian answers', async () => {
    await render(<AnswerControl eventId="e-1" memberId="m-1" childName="Daan Bakker" answer="out" open />);
    expect(screen.getByText('Daan is not coming')).toBeTruthy();
  });

  it('says answers are closed once the event has started', async () => {
    await render(<AnswerControl eventId="e-1" memberId="m-1" answer={undefined} open={false} />);
    expect(screen.getByText('Answers are closed.')).toBeTruthy();
    expect(screen.queryByText("I can't come")).toBeNull();
  });

  it('says so when an answer was not saved', async () => {
    mockState = { isPending: false, isError: true };
    await render(<AnswerControl eventId="e-1" memberId="m-1" answer={undefined} open />);
    expect(screen.getByText('Your answer was not saved. Try again.')).toBeTruthy();
  });
});
