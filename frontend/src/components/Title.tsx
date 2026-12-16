import { useEffect, useMemo, useRef, useState } from 'react';
import editIcon from '../assets/img/icon/edit.svg';
import { useAppSelector } from '../store/hooks';
import { selectFocus } from '../store/focusSlice';
import { isValidTitle } from '../utils/TextValidator';
import Throttle from '../utils/Throttle';
import Button from './Button';

interface TitleProps {
  isEditing: boolean;
  draft: string;
  setDraft: (draft: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (draft: string) => void;
  isSaving?: boolean;
  isEditDisabled?: boolean;
}

function Title({
  isEditing,
  draft,
  setDraft,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  isSaving = false,
  isEditDisabled = false,
}: TitleProps) {
  const title = useAppSelector((state) => state.page.selectedPage.title);
  const focus = useAppSelector(selectFocus);
  const [inputDraft, setInputDraft] = useState(draft);
  const latestInputDraft = useRef(draft);
  const draftThrottle = useMemo(
    () =>
      new Throttle((value: string) => {
        setInputDraft(value);
        setDraft(value);
      }),
    [setDraft],
  );
  const isDraftValid = isValidTitle(inputDraft);

  useEffect(() => {
    if (!isEditing) {
      latestInputDraft.current = draft;
      setInputDraft(draft);
    }
  }, [draft, isEditing]);

  useEffect(() => () => draftThrottle.cancel(), [draftThrottle]);

  const startEditing = () => {
    draftThrottle.cancel();
    latestInputDraft.current = draft;
    setInputDraft(draft);
    onStartEdit();
  };

  const cancelEditing = () => {
    draftThrottle.cancel();
    latestInputDraft.current = draft;
    onCancelEdit();
  };

  const saveEditing = () => {
    draftThrottle.flush();
    onSaveEdit(latestInputDraft.current);
  };

  console.log("■■■ focus", focus);

  return (
    <header
      className={`work-heading${
        focus !== undefined && focus !== 'title' ? ' focus-disabled' : ''
      }`}
    >
      {isEditing ? (
        <>
          <input
            className="title-input"
            type="text"
            aria-label="Title"
            defaultValue={draft}
            aria-invalid={!isDraftValid}
            aria-describedby={
              isDraftValid ? undefined : 'title-validation-error'
            }
            onChange={(event) => {
              const value = event.target.value;
              latestInputDraft.current = value;
              draftThrottle.call(value);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                saveEditing();
              }
              if (event.key === 'Escape') {
                cancelEditing();
              }
            }}
            autoFocus
          />
          {!isDraftValid && (
            <p id="title-validation-error" role="alert">
              タイトルは1文字以上、50文字以下で入力してください。
            </p>
          )}
          <div className="title-edit-actions">
            <Button
              variant="secondary"
              size="compact"
              type="button"
              aria-label="Cancel title edit"
              onClick={cancelEditing}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="compact"
              type="button"
              aria-label="Save title"
              onClick={saveEditing}
              disabled={!isDraftValid || isSaving}
            >
              Save
            </Button>
          </div>
        </>
      ) : (
        <>
          <h1>{title}</h1>
          {!isEditDisabled && (
            <Button
              variant="primary"
              size="wide"
              type="button"
              aria-label="Edit title"
              onClick={startEditing}
              disabled={focus !== undefined && focus !== 'title'}
              icon={editIcon}
            >
              Edit
            </Button>
          )}
        </>
      )}
    </header>
  );
}

export default Title;
