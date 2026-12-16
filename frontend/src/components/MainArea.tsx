import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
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
  const dispatch = useAppDispatch();
  const [updateContent, { error: updateError, isLoading: isSavingTitle }] =
    useUpdateContentMutation();
  const [isTitleEditing, setIsTitleEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(selectedPage.title ?? '');

  const startTitleEdit = () => {
    setTitleDraft(selectedPage.title ?? '');
    setIsTitleEditing(true);
  };

  const cancelTitleEdit = () => {
    setTitleDraft(selectedPage.title ?? '');
    setIsTitleEditing(false);
  };

  const saveTitleEdit = async () => {
    if (!isValidTitle(titleDraft)) {
      return;
    }

    const nextTitle = titleDraft.trim();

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
        />

        <Content />
      </section>

      <footer className="site-footer">
        <span>Copyright © 2021 Sample</span>
        <span className="company-link">運営会社</span>
      </footer>
    </main>
  );
}

export default MainArea;
