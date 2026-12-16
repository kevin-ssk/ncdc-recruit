import { useEffect, useMemo, useRef, useState } from 'react';
import cancelIcon from '../assets/img/icon/cancel.svg';
import editIcon from '../assets/img/icon/edit.svg';
import saveIcon from '../assets/img/icon/save.svg';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectFocus, setFocus } from '../store/focusSlice';
import { setSelectedPage } from '../store/pageSlice';
import { updatePage } from '../store/pagesSlice';
import { useUpdateContentMutation } from '../store/api/baseApi';
import { isValidDetail } from '../utils/TextValidator';
import Throttle from '../utils/Throttle';
import Button from './Button';

function Content() {
  const selectedPage = useAppSelector((state) => state.page.selectedPage);
  const dispatch = useAppDispatch();
  const focus = useAppSelector(selectFocus);
  const [updateContent, { error: updateError, isLoading: isSaving }] =
    useUpdateContentMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(selectedPage.body ?? '');
  const [inputDraft, setInputDraft] = useState(draft);
  const latestInputDraft = useRef(draft);
  const draftThrottle = useMemo(
    () =>
      new Throttle((value: string) => {
        setInputDraft(value);
        setDraft(value);
      }),
    [],
  );
  const isDraftValid = isValidDetail(inputDraft);

  useEffect(() => () => draftThrottle.cancel(), [draftThrottle]);

  if (selectedPage.body === null) {
    return null;
  }

  const startEditing = () => {
    draftThrottle.cancel();
    const body = selectedPage.body ?? '';
    latestInputDraft.current = body;
    setDraft(body);
    setInputDraft(body);
    dispatch(setFocus('content'));
    setIsEditing(true);
  };

  const cancelEditing = () => {
    draftThrottle.cancel();
    const body = selectedPage.body ?? '';
    latestInputDraft.current = body;
    setDraft(body);
    setInputDraft(body);
    dispatch(setFocus(undefined));
    setIsEditing(false);
  };

  const saveEditing = async () => {
    draftThrottle.flush();
    const body = latestInputDraft.current;
    if (!isValidDetail(body)) {
      return;
    }

    const result = await updateContent({
      id: selectedPage.id,
      title: selectedPage.title ?? '',
      body,
    });
    if (!('data' in result) || !result.data) {
      return;
    }

    dispatch(setSelectedPage(result.data));
    dispatch(updatePage(result.data));
    dispatch(setFocus(undefined));
    setIsEditing(false);
  };

  return (
    <div
      className={
        focus !== undefined && focus !== 'content'
          ? 'focus-disabled'
          : undefined
      }
    >
      {!isEditing && (
        <Button
          variant="primary"
          size="wide"
          className="content-edit-toggle"
          type="button"
          aria-label="Edit text"
          onClick={startEditing}
          icon={editIcon}
        >
          Edit
        </Button>
      )}

      {isEditing ? (
        <>
          {updateError && (
            <p role="alert">本文の保存に失敗しました。</p>
          )}
          <textarea
            className="content-card content-editor"
            aria-label="Content"
            defaultValue={draft}
            aria-invalid={!isDraftValid}
            aria-describedby={
              isDraftValid ? undefined : 'content-validation-error'
            }
            onChange={(event) => {
              const value = event.target.value;
              latestInputDraft.current = value;
              draftThrottle.call(value);
            }}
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
    </div>
  );
}

export default Content;
