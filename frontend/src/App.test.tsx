import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { Provider } from 'react-redux';
import App from './App';
import { baseApi } from './store/api/baseApi';
import { store } from './store';
import { selectFocus, setFocus } from './store/focusSlice';
import { setSelectedPage } from './store/pageSlice';
import { resetPages, setPages } from './store/pagesSlice';
import MainMenuItems from './components/MainMenuItems';

const content = {
  id: 7,
  title: 'Fetched title',
  body: 'Fetched body',
  createdAt: '2025-04-04T00:00:00.000Z',
  updatedAt: '2025-04-04T00:00:00.000Z',
};
const selectedPage = content;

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
  let serverContents: typeof content[];
  let rejectUpdates: boolean;

  beforeEach(() => {
    store.dispatch({ type: 'counter/reset' });
    store.dispatch(setFocus(undefined));
    store.dispatch(setSelectedPage(selectedPage));
    store.dispatch(resetPages());
    store.dispatch(baseApi.util.resetApiState());
    serverContents = [content];
    rejectUpdates = false;
    vi.stubGlobal('Request', TestRequest);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const request =
          input instanceof TestRequest
            ? input
            : new TestRequest(String(input));

        if (request.method === 'PUT' && request.body) {
          if (rejectUpdates) {
            return new Response(JSON.stringify({ message: 'Update failed' }), {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            });
          }

          const index = serverContents.findIndex((item) =>
            request.url.endsWith(`/content/${item.id}`),
          );
          if (index !== -1) {
            serverContents[index] = {
              ...serverContents[index],
              ...request.body,
            };
          }
          return new Response(JSON.stringify(serverContents[index]), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (request.method === 'DELETE') {
          serverContents = serverContents.filter(
            (item) => !request.url.endsWith(`/content/${item.id}`),
          );
          return new Response(null, { status: 204 });
        }

        if (request.method === 'POST' && request.body) {
          const createdContent = {
            ...request.body,
            id: Math.max(0, ...serverContents.map((item) => item.id)) + 1,
            createdAt: '2025-04-04T00:00:00.000Z',
            updatedAt: '2025-04-04T00:00:00.000Z',
          };
          serverContents.push(createdContent);
          return new Response(JSON.stringify(createdContent), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        if (request.url.endsWith('/content')) {
          return new Response(JSON.stringify(serverContents), {
            headers: { 'Content-Type': 'application/json' },
          });
        }

        const requestedContent = serverContents.find((item) =>
          request.url.endsWith(`/content/${item.id}`),
        );
        if (requestedContent) {
          return new Response(JSON.stringify(requestedContent), {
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

  it('fetches contents and renders the reading layout', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(store.getState().pages).toEqual([content]);
    });

    expect(screen.getByRole('navigation', { name: 'ページ一覧' }))
      .toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Fetched title' }))
      .toBeInTheDocument();
    expect(screen.getByText('ServiceName')).toBeInTheDocument();
    expect(
      within(
        screen.getByRole('navigation', { name: 'ページ一覧' }),
      ).getByRole('button', { name: 'Fetched title' }),
    ).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Edit title' }))
      .toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit text' }))
      .toBeInTheDocument();
    expect(screen.getByText('Fetched body')).toBeInTheDocument();
  });

  it('selects the first fetched page on startup', async () => {
    const secondPage = { ...content, id: 8, title: 'Second page' };
    serverContents = [content, secondPage];
    store.dispatch(setSelectedPage(secondPage));

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(store.getState().pages).toEqual([content, secondPage]);
      expect(store.getState().page.selectedPage).toEqual(content);
    });
  });

  it('leaves the selected page unchanged and shows an empty state when no pages exist', async () => {
    serverContents = [];

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(
        baseApi.endpoints.getContents.select()(store.getState()).isSuccess,
      ).toBe(true);
    });

    expect(store.getState().pages).toEqual([]);
    expect(store.getState().page.selectedPage).toEqual(selectedPage);
    expect(screen.queryByRole('button', { name: 'Edit title' })).toBeNull();
    expect(screen.getByText('表示するものはありません')).toBeInTheDocument();
  });

  it('enters menu edit mode and supports deleting and creating pages', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(store.getState().pages).toEqual([content]);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Edit pages' }));

    expect(selectFocus(store.getState())).toBe('sidebar');
    expect(document.querySelector('.work-heading')).toHaveClass(
      'focus-disabled',
    );
    expect(
      screen.getByRole('button', { name: 'Edit text' }).parentElement,
    ).toHaveClass('focus-disabled');
    expect(
      screen.getByRole('button', { name: 'Done editing pages' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Delete page Fetched title' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create new page' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Create new page' }));
    await waitFor(() => {
      expect(store.getState().pages).toHaveLength(2);
    });
    expect(store.getState().page.selectedPage.title).toBe('New page');

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete page Fetched title' }),
    );
    await waitFor(() => {
      expect(store.getState().pages).toHaveLength(1);
    });
    expect(store.getState().pages[0].title).toBe('New page');

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete page New page' }),
    );
    await waitFor(() => {
      expect(store.getState().pages).toHaveLength(0);
    });
    expect(store.getState().page.selectedPage.title).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Done editing pages' }));
    expect(selectFocus(store.getState())).toBeUndefined();
  });

  it('does not render the content when the body is null', () => {
    store.dispatch(setSelectedPage({ ...selectedPage, body: null }));

    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('selects a page by id when its menu item is clicked', () => {
    const secondPage = {
      ...content,
      id: 8,
      title: 'Second page',
      body: 'Second page body',
    };
    store.dispatch(setPages([content, secondPage]));
    store.dispatch(setSelectedPage(content));

    render(
      <Provider store={store}>
        <MainMenuItems isEditing={false} />
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Second page' }));

    expect(store.getState().page.selectedPage).toEqual(secondPage);
    expect(screen.getByRole('button', { name: 'Second page' }))
      .toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Fetched title' }))
      .not.toHaveAttribute('aria-current');
  });

  it('edits the body in the Content component and saves it to the Redux state', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(store.getState().pages).toEqual([content]);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Edit text' }));

    expect(selectFocus(store.getState())).toBe('content');
    expect(document.querySelector('.work-heading')).toHaveClass(
      'focus-disabled',
    );
    expect(screen.getByRole('button', { name: 'Edit title' })).toBeDisabled();
    expect(document.querySelector('.sidebar')).toHaveClass('focus-disabled');
    const bodyInput = screen.getByRole('textbox', { name: 'Content' });
    expect(screen.queryByRole('button', { name: 'Edit text' }))
      .not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel content edit' }))
      .toBeInTheDocument();
    fireEvent.change(bodyInput, {
      target: { value: '更新した本文の内容です' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save content' }));

    await waitFor(() => {
      expect(store.getState().page.selectedPage.body).toBe(
        '更新した本文の内容です',
      );
      expect(store.getState().pages[0].body).toBe(
        '更新した本文の内容です',
      );
    });
    expect(selectFocus(store.getState())).toBeUndefined();
    expect(screen.getByText('更新した本文の内容です')).toBeInTheDocument();
  });

  it('edits and saves the selected page title', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(store.getState().pages).toEqual([content]);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Edit title' }));
    expect(selectFocus(store.getState())).toBe('title');
    expect(document.querySelector('.sidebar')).toHaveClass('focus-disabled');
    expect(
      screen.getByRole('button', { name: 'Edit text' }).parentElement,
    ).toHaveClass('focus-disabled');
    const titleInput = screen.getByRole('textbox', { name: 'Title' });
    fireEvent.change(titleInput, { target: { value: '坊っちゃん' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save title' }));

    await waitFor(() => {
      expect(store.getState().page.selectedPage.title).toBe('坊っちゃん');
      expect(store.getState().pages[0].title).toBe('坊っちゃん');
    });
    expect(selectFocus(store.getState())).toBeUndefined();
    expect(screen.getByRole('heading', { level: 1, name: '坊っちゃん' }))
      .toBeInTheDocument();
    expect(screen.getByRole('article', { name: '坊っちゃん本文' }))
      .toBeInTheDocument();
    expect(
      within(
        screen.getByRole('navigation', { name: 'ページ一覧' }),
      ).getByRole('button', { name: '坊っちゃん' }),
    ).toHaveAttribute('aria-current', 'page');
  });

  it('prevents saving titles and details outside the documented lengths', async () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    await waitFor(() => {
      expect(store.getState().pages).toEqual([content]);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Edit title' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'A'.repeat(51) },
    });
    expect(
      screen.getByRole('button', { name: 'Save title' }),
    ).toBeDisabled();
    expect(
      screen.getByText('タイトルは1文字以上、50文字以下で入力してください。'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel title edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit text' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Content' }), {
      target: { value: '短い本文' },
    });
    expect(
      screen.getByRole('button', { name: 'Save content' }),
    ).toBeDisabled();
    expect(
      screen.getByText('詳細は10文字以上、2000文字以下で入力してください。'),
    ).toBeInTheDocument();
  });

  it('does not update page state when a save request fails', async () => {
    rejectUpdates = true;

    render(
    <Provider store={store}>
      <App />
    </Provider>,
    );

    await waitFor(() => {
    expect(store.getState().pages).toEqual([content]);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Edit title' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
    target: { value: 'Failed title' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save title' }));

    expect(await screen.findByText('タイトルの保存に失敗しました。'))
    .toBeInTheDocument();
    expect(store.getState().page.selectedPage).toEqual(content);
    expect(store.getState().pages).toEqual([content]);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel title edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edit text' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Content' }), {
    target: { value: 'Failed body' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save content' }));

    expect(await screen.findByText('本文の保存に失敗しました。'))
    .toBeInTheDocument();
    expect(store.getState().page.selectedPage).toEqual(content);
    expect(store.getState().pages).toEqual([content]);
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
