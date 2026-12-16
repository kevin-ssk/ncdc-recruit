import { useState } from 'react';
import cancelIcon from '../assets/img/icon/cancel.svg';
import editIcon from '../assets/img/icon/edit.svg';
import saveIcon from '../assets/img/icon/save.svg';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setSelectedPage } from '../store/pageSlice';
import { updatePage } from '../store/pagesSlice';
import { useUpdateContentMutation } from '../store/api/baseApi';
import { isValidDetail } from '../utils/TextValidator';
import Button from './Button';

function Content() {
  const selectedPage = useAppSelector((state) => state.page.selectedPage);
  const dispatch = useAppDispatch();
  const [updateContent, { error: updateError, isLoading: isSaving }] =
    useUpdateContentMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(selectedPage.body ?? '');
  const isDraftValid = isValidDetail(draft);

  if (selectedPage.body === null) {
    return null;
  }

  const startEditing = () => {
    setDraft(selectedPage.body ?? '');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraft(selectedPage.body ?? '');
    setIsEditing(false);
  };

  const saveEditing = async () => {
    if (!isValidDetail(draft)) {
      return;
    }

    const result = await updateContent({
      id: selectedPage.id,
      title: selectedPage.title ?? '',
      body: draft,
    });
    if (!('data' in result) || !result.data) {
      return;
    }

    dispatch(setSelectedPage(result.data));
    dispatch(updatePage(result.data));
    setIsEditing(false);
  };

  return (
    <>
      <Button
        variant="primary"
        size="wide"
        className={`content-edit-toggle${isEditing ? ' is-editing' : ''}`}
        type="button"
        aria-label="Edit text"
        onClick={startEditing}
        icon={editIcon}
      >
        Edit
      </Button>

      {isEditing ? (
        <>
          {updateError && (
            <p role="alert">本文の保存に失敗しました。</p>
          )}
          <textarea
            className="content-card content-editor"
            aria-label="Content"
            value={draft}
            aria-invalid={!isDraftValid}
            aria-describedby={
              isDraftValid ? undefined : 'content-validation-error'
            }
            onChange={(event) => setDraft(event.target.value)}
            autoFocus
          />
          {!isDraftValid && (
            <p id="content-validation-error" role="alert">
              詳細は10文字以上、2000文字以下で入力してください。
            </p>
          )}
          <div className="content-edit-actions">
            <Button
              variant="secondary"
              size="compact"
              type="button"
              aria-label="Cancel content edit"
              onClick={cancelEditing}
              icon={cancelIcon}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="compact"
              type="button"
              aria-label="Save content"
              onClick={saveEditing}
              icon={saveIcon}
              disabled={!isDraftValid || isSaving}
            >
              Save
            </Button>
          </div>
        </>
      ) : (
        <article
          className="content-card"
          aria-label={`${selectedPage.title ?? ''}本文`}
        >
          <p>{selectedPage.body}</p>
        </article>
      )}
    </>
  );
}

export default Content;
