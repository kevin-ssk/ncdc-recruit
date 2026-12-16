import deleteIcon from '../assets/img/icon/delete.svg';
import Button from './Button';

interface MainMenuItemProps {
  page: string;
  selected: boolean;
  isEditing: boolean;
  deleteDisabled: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function MainMenuItem({
  page,
  selected,
  isEditing,
  deleteDisabled,
  onSelect,
  onDelete,
}: MainMenuItemProps) {
  return (
    <li className="page-menu-item">
      <Button
        variant="menu"
        size="menu"
        type="button"
        className={`page-link${selected ? ' is-active' : ''}${isEditing ? ' is-menu-editing' : ''}`}
        aria-current={selected ? 'page' : undefined}
        onClick={onSelect}
      >
        {page}
      </Button>
      {isEditing && (
        <Button
          variant="icon"
          size="icon"
          className="page-delete-button"
          type="button"
          aria-label={page ? `Delete page ${page}` : 'Delete page'}
          onClick={onDelete}
          disabled={deleteDisabled}
          icon={deleteIcon}
        />
      )}
    </li>
  );
}

export default MainMenuItem;
