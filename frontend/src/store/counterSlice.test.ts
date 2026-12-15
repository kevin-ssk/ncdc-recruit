import reducer, {
  decrement,
  increment,
  incrementByAmount,
  initialState,
  reset,
} from './counterSlice';

describe('counter reducer', () => {
  it('returns the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('increments the counter', () => {
    expect(reducer(initialState, increment()).value).toBe(1);
  });

  it('decrements the counter', () => {
    expect(reducer(initialState, decrement()).value).toBe(-1);
  });

  it('increments by a given amount', () => {
    expect(reducer(initialState, incrementByAmount(5)).value).toBe(5);
  });

  it('resets the counter', () => {
    expect(reducer({ value: 10 }, reset()).value).toBe(0);
  });
});
