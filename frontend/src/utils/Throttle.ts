import { throttle, type DebouncedFunc } from 'lodash';

class Throttle<Args extends unknown[]> {
  private readonly throttled: DebouncedFunc<(...args: Args) => void>;

  constructor(callback: (...args: Args) => void, wait = 100) {
    this.throttled = throttle(callback, wait);
  }

  call(...args: Args): void {
    this.throttled(...args);
  }

  flush(): void {
    this.throttled.flush();
  }

  cancel(): void {
    this.throttled.cancel();
  }
}

export default Throttle;
