import { afterEach, describe, expect, it, vi } from 'vitest';
import Throttle from './Throttle';

afterEach(() => {
  vi.useRealTimers();
});

describe('Throttle', () => {
  it('limits calls to one per 100ms and invokes the latest trailing call', () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    const throttle = new Throttle(callback);

    throttle.call('first');
    throttle.call('latest');

    expect(callback).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(99);
    expect(callback).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);

    expect(callback).toHaveBeenLastCalledWith('latest');
  });
});
