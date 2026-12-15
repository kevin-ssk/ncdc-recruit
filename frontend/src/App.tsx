import { useState } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { decrement, increment, incrementByAmount, reset } from './store/counterSlice';
import { useGetContentQuery, useGetContentsQuery } from './store/api/baseApi';
import { config } from './config/env';

function ContentDetails({ id }: { id: number }) {
  const content = useGetContentQuery(id);

  return (
    <section>
      <h3>GET /content/{id}</h3>
      {content.isFetching && <p>Loading...</p>}
      {content.isSuccess && (
        <pre>{JSON.stringify(content.data, null, 2)}</pre>
      )}
      {content.isError && (
        <pre>{JSON.stringify(content.error, null, 2)}</pre>
      )}
    </section>
  );
}

function App() {
  const count = useAppSelector((state) => state.counter.value);
  const dispatch = useAppDispatch();
  const [amount, setAmount] = useState(5);
  const contents = useGetContentsQuery();

  return (
    <main style={{ maxWidth: 680, margin: '40px auto', padding: '0 20px' }}>
      <h1>NCDC Recruit</h1>

      <section>
        <h2>API Base URL</h2>
        <p>{config.apiBaseUrl}</p>
      </section>

      <section>
        <h2>Counter</h2>
        <p>Count: {count}</p>
        <button type="button" onClick={() => dispatch(increment())}>Increment</button>{' '}
        <button type="button" onClick={() => dispatch(decrement())}>Decrement</button>{' '}
        <button type="button" onClick={() => dispatch(reset())}>Reset</button>
        <div style={{ marginTop: 12 }}>
          <label>
            Amount:{' '}
            <input
              aria-label="Amount"
              type="number"
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
            />
          </label>{' '}
          <button type="button" onClick={() => dispatch(incrementByAmount(amount))}>
            Add amount
          </button>
        </div>
      </section>

      <section>
        <h2>GET /content</h2>
        {contents.isFetching && <p>Loading...</p>}
        {contents.isSuccess && (
          <pre>{JSON.stringify(contents.data, null, 2)}</pre>
        )}
        {contents.isError && (
          <pre>{JSON.stringify(contents.error, null, 2)}</pre>
        )}
        {contents.data?.map(({ id }) => (
          <ContentDetails key={id} id={id} />
        ))}
      </section>
    </main>
  );
}

export default App;
