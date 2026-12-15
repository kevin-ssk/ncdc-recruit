import { render, screen, waitFor } from '@testing-library/react';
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

  it('renders the default reading layout', () => {
    render(<App />);

    expect(screen.getByRole('navigation', { name: 'ページ一覧' }))
      .toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: '坊ちゃん' }))
      .toBeInTheDocument();
    expect(screen.getByText('ServiceName')).toBeInTheDocument();
    expect(screen.getByText('羅生門')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit title' }))
      .toBeInTheDocument();
    expect(
      screen.getAllByText(/親譲りの無鉄砲で小供の時から損ばかりしている/),
    ).toHaveLength(6);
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
