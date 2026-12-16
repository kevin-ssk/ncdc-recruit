import editIcon from '../assets/img/icon/edit.svg';
import { useAppSelector } from '../store/hooks';
import { isValidTitle } from '../utils/TextValidator';
import Button from './Button';

interface TitleProps {
  isEditing: boolean;
  draft: string;
  setDraft: (draft: string) => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  isSaving?: boolean;
}

function Title({
  isEditing,
  draft,
  setDraft,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  isSaving = false,
}: TitleProps) {
  const title = useAppSelector((state) => state.page.selectedPage.title);
  const isDraftValid = isValidTitle(draft);

  return (
    <header className="work-heading">
      {isEditing ? (
        <>
          <input
            className="title-input"
            type="text"
            aria-label="Title"
            value={draft}
            aria-invalid={!isDraftValid}
            aria-describedby={
              isDraftValid ? undefined : 'title-validation-error'
            }
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                onSaveEdit();
              }
              if (event.key === 'Escape') {
                onCancelEdit();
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
              onClick={onCancelEdit}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="compact"
              type="button"
              aria-label="Save title"
              onClick={onSaveEdit}
              disabled={!isDraftValid || isSaving}
            >
              Save
            </Button>
          </div>
        </>
      ) : (
        <>
          <h1>{title}</h1>
          <Button
            variant="primary"
            size="wide"
            type="button"
            aria-label="Edit title"
            onClick={onStartEdit}
            icon={editIcon}
          >
            Edit
          </Button>
        </>
      )}
    </header>
  );
}

export default Title;
