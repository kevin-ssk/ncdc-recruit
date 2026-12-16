import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setFocus } from '../store/focusSlice';
import { setSelectedPage } from '../store/pageSlice';
import { updatePage } from '../store/pagesSlice';
import { useUpdateContentMutation } from '../store/api/baseApi';
import { isValidTitle } from '../utils/TextValidator';
import Content from './Content';
import Title from './Title';

interface MainAreaProps {
  error?: unknown;
}

function MainArea({ error }: MainAreaProps) {
  const selectedPage = useAppSelector((state) => state.page.selectedPage);
  const pages = useAppSelector((state) => state.pages);
  const dispatch = useAppDispatch();
  const canEditTitle = pages.some((page) => page.id === selectedPage.id);
  const [updateContent, { error: updateError, isLoading: isSavingTitle }] =
    useUpdateContentMutation();
  const [isTitleEditing, setIsTitleEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(selectedPage.title ?? '');

  const startTitleEdit = () => {
    setTitleDraft(selectedPage.title ?? '');
    dispatch(setFocus('title'));
    setIsTitleEditing(true);
  };

  const cancelTitleEdit = () => {
    setTitleDraft(selectedPage.title ?? '');
    dispatch(setFocus(undefined));
    setIsTitleEditing(false);
  };

  const saveTitleEdit = async (draft: string) => {
    if (!isValidTitle(draft)) {
      return;
    }

    const nextTitle = draft.trim();

    const result = await updateContent({
      id: selectedPage.id,
      title: nextTitle,
      body: selectedPage.body ?? '',
    });
    if (!('data' in result) || !result.data) {
      return;
    }

    dispatch(setSelectedPage(result.data));
    dispatch(updatePage(result.data));
    dispatch(setFocus(undefined));
    setIsTitleEditing(false);
  };

  return (
    <main className="main-area">
      {Boolean(error) && (
        <p role="alert">コンテンツ一覧の取得に失敗しました。</p>
      )}
      {updateError && <p role="alert">タイトルの保存に失敗しました。</p>}
      <section className="workspace" aria-label="作品の内容">
        <Title
          isEditing={isTitleEditing}
          draft={titleDraft}
          setDraft={setTitleDraft}
          onStartEdit={startTitleEdit}
          onCancelEdit={cancelTitleEdit}
          onSaveEdit={saveTitleEdit}
          isSaving={isSavingTitle}
          isEditDisabled={!canEditTitle}
        />

        {canEditTitle ? <Content /> : <p>表示するものはありません</p>}
      </section>

      <footer className="site-footer">
        <span>Copyright © 2021 Sample</span>
        <span className="company-link">運営会社</span>
      </footer>
    </main>
  );
}

export default MainArea;
