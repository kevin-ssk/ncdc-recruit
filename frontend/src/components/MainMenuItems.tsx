import MainMenuItem from './MainMenuItem';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { initialState as initialPageState, setSelectedPage } from '../store/pageSlice';
import { useDeleteContentMutation } from '../store/api/baseApi';

interface MainMenuItemsProps {
  isEditing: boolean;
}

function MainMenuItems({ isEditing }: MainMenuItemsProps) {
  const pages = useAppSelector((state) => state.pages);
  const selectedPage = useAppSelector((state) => state.page.selectedPage);
  const dispatch = useAppDispatch();
  const [deleteContent, { error: deleteError, isLoading: isDeleting }] =
    useDeleteContentMutation();

  const deletePage = async (pageId: number) => {
    const result = await deleteContent(pageId);
    if ('error' in result) {
      return;
    }

    if (selectedPage.id === pageId) {
      const nextPage = pages.find((page) => page.id !== pageId);
      dispatch(setSelectedPage(nextPage ?? initialPageState.selectedPage));
    }
  };

  return (
    <>
      {deleteError && (
        <p className="sidebar-action-error" role="alert">
          ページの削除に失敗しました。
        </p>
      )}
      <ul>
        {pages.map((page) => (
          <MainMenuItem
            key={page.id}
            page={page.title ?? ''}
            selected={page.id === selectedPage.id}
            isEditing={isEditing}
            deleteDisabled={isDeleting}
            onSelect={() => dispatch(setSelectedPage(page))}
            onDelete={() => deletePage(page.id)}
          />
        ))}
      </ul>
    </>
  );
}

export default MainMenuItems;
