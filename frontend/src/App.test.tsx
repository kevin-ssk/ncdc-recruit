import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, vi } from 'vitest';
import App from './App';
import { baseApi } from './store/api/baseApi';
import { store } from './store';

const content = {
  id: 7,
  title: 'Fetched title',
  body: 'Fetched body',
  createdAt: '2025-04-04T00:00:00.000Z',
  updatedAt: '2025-04-04T00:00:00.000Z',
};

class TestRequest {
  method: string;
  body: { title: string; body: string } | undefined;

  constructor(public url: string, init?: RequestInit) {
    this.method = init?.method ?? 'GET';
    this.body =
      typeof init?.body === 'string'
        ? (JSON.parse(init.body) as { title: string; body: string })
        : undefined;
  }
}

describe('App', () => {
  let serverContent: typeof content | null;

  beforeEach(() => {
    store.dispatch({ type: 'counter/reset' });
    store.dispatch(baseApi.util.resetApiState());
    serverContent = content;
    vi.stubGlobal('Request', TestRequest);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const request =
          input instanceof TestRequest
            ? input
            : new TestRequest(String(input));

        if (request.method === 'PUT' && serverContent && request.body) {
          serverContent = { ...serverContent, ...request.body };
          return new Response(JSON.stringify(serverContent), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (request.method === 'DELETE') {
          serverContent = null;
          return new Response(null, { status: 204 });
        }

        if (request.url.endsWith('/content')) {
          return new Response(JSON.stringify(serverContent ? [serverContent] : []), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (request.url.endsWith('/content/7') && serverContent) {
          return new Response(JSON.stringify(serverContent), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return new Response(JSON.stringify({ message: 'Not Found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the API URL and updates the counter', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(await screen.findByRole('heading', { name: 'GET /content/7' }))
      .toBeInTheDocument();

    expect(screen.getByText('NCDC Recruit')).toBeInTheDocument();
    expect(screen.getByText('http://localhost:3000')).toBeInTheDocument();
    expect(screen.getByText('Count: 0')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));
    expect(screen.getByText('Count: 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Decrement' }));
    expect(screen.getByText('Count: 0')).toBeInTheDocument();
  });

  it('fetches and displays the content list and details on page load', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(await screen.findByRole('heading', { name: 'GET /content/7' }))
      .toBeInTheDocument();
    const detailSection = screen
      .getByRole('heading', { name: 'GET /content/7' })
      .closest('section');

    if (!detailSection) {
      throw new Error('Content detail section was not rendered');
    }

    expect(
      await within(detailSection).findByText(/"title": "Fetched title"/),
    ).toBeInTheDocument();
  });

  it('updates and removes content in the Redux API cache', async () => {
    await store.dispatch(baseApi.endpoints.getContents.initiate()).unwrap();

    await store
      .dispatch(
        baseApi.endpoints.updateContent.initiate({
          id: content.id,
          title: 'Updated title',
          body: 'Updated body',
        }),
      )
      .unwrap();

    await waitFor(() => {
      expect(
        baseApi.endpoints.getContents.select()(store.getState()).data?.[0]
          .title,
      ).toBe('Updated title');
    });
    await store
      .dispatch(baseApi.endpoints.deleteContent.initiate(content.id))
      .unwrap();

    const updatedContents = await store
      .dispatch(
        baseApi.endpoints.getContents.initiate(undefined, {
          forceRefetch: true,
        }),
      )
      .unwrap();

    expect(updatedContents).toEqual([]);
    expect(
      baseApi.endpoints.getContents.select()(store.getState()).data,
    ).toEqual([]);
  });
});
