import { expect, jest, test } from 'bun:test';
import { copyFeedback } from '../src/components/copy-feedback';

test('a second copy gets a full 1.8 seconds of feedback', () => {
  jest.useFakeTimers();
  try {
    const button = { textContent: 'Copy' };
    const show = copyFeedback(button);
    show('Copied');
    jest.advanceTimersByTime(1000);
    show('Copied');
    jest.advanceTimersByTime(1799);
    expect(button.textContent).toBe('Copied');
    jest.advanceTimersByTime(1);
    expect(button.textContent).toBe('Copy');
  } finally {
    jest.useRealTimers();
  }
});
