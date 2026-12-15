import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { config } from '../../config/env';

export interface Content {
  id: number;
  title: string | null;
  body: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentPayload {
  title: string;
  body: string;
}

export interface UpdateContentArgs extends ContentPayload {
  id: number;
}

export const baseApi = createApi({
  reducerPath: 'baseApi',
  baseQuery: fetchBaseQuery({
    baseUrl: config.apiBaseUrl,
  }),
  tagTypes: ['Content'],
  endpoints: (builder) => ({
    getContents: builder.query<Content[], void>({
      query: () => '/content',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Content' as const, id })),
              { type: 'Content', id: 'LIST' },
            ]
          : [{ type: 'Content', id: 'LIST' }],
    }),
    getContent: builder.query<Content, number>({
      query: (id) => `/content/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Content', id }],
    }),
    createContent: builder.mutation<Content, ContentPayload>({
      query: (body) => ({
        url: '/content',
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, error) =>
        error ? [] : [{ type: 'Content', id: 'LIST' }],
    }),
    updateContent: builder.mutation<Content, UpdateContentArgs>({
      query: ({ id, ...body }) => ({
        url: `/content/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: (_result, error, { id }) =>
        error
          ? []
          : [
              { type: 'Content', id },
              { type: 'Content', id: 'LIST' },
            ],
      onQueryStarted: async ({ id, title, body }, { dispatch, queryFulfilled }) => {
        const listPatch = dispatch(
          baseApi.util.updateQueryData('getContents', undefined, (draft) => {
            const content = draft.find((item) => item.id === id);
            if (content) {
              content.title = title;
              content.body = body;
            }
          }),
        );
        const detailPatch = dispatch(
          baseApi.util.updateQueryData('getContent', id, (draft) => {
            draft.title = title;
            draft.body = body;
          }),
        );

        try {
          const { data } = await queryFulfilled;
          dispatch(
            baseApi.util.updateQueryData('getContents', undefined, (draft) => {
              const index = draft.findIndex((item) => item.id === id);
              if (index !== -1) {
                draft[index] = data;
              }
            }),
          );
          dispatch(
            baseApi.util.updateQueryData('getContent', id, () => data),
          );
        } catch {
          listPatch.undo();
          detailPatch.undo();
        }
      },
    }),
    deleteContent: builder.mutation<void, number>({
      query: (id) => ({
        url: `/content/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, error, id) =>
        error
          ? []
          : [
              { type: 'Content', id },
              { type: 'Content', id: 'LIST' },
            ],
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        const listPatch = dispatch(
          baseApi.util.updateQueryData('getContents', undefined, (draft) => {
            const index = draft.findIndex((content) => content.id === id);
            if (index !== -1) {
              draft.splice(index, 1);
            }
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          listPatch.undo();
        }
      },
    }),
  }),
});

export const {
  useGetContentsQuery,
  useGetContentQuery,
  useCreateContentMutation,
  useUpdateContentMutation,
  useDeleteContentMutation,
} = baseApi;
