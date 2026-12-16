import { useState } from 'react';
import editIcon from '../assets/img/icon/edit.svg';
import logoIcon from '../assets/img/icon/logo.svg';
import doneIcon from '../assets/img/icon/done.svg';
import plusIcon from '../assets/img/icon/+.svg';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectFocus, setFocus } from '../store/focusSlice';
import { setSelectedPage } from '../store/pageSlice';
import { useCreateContentMutation } from '../store/api/baseApi';
import Button from './Button';
import MainMenuItems from './MainMenuItems';

function Sidebar() {
  const [isEditingMenu, setIsEditingMenu] = useState(false);
  const dispatch = useAppDispatch();
  const focus = useAppSelector(selectFocus);
  const [createContent, { error: createError, isLoading: isCreating }] =
    useCreateContentMutation();

  const createPage = async () => {
    const result = await createContent({ title: 'New page', body: '' });
    if ('data' in result && result.data) {
      dispatch(setSelectedPage(result.data));
    }
  };

  return (
    <aside
      className={`sidebar${isEditingMenu ? ' is-editing-menu' : ''}${
        focus !== undefined && focus !== 'sidebar' ? ' focus-disabled' : ''
      }`}
    >
      <div className="brand" aria-label="ServiceName">
        <img className="brand-logo" src={logoIcon} alt="" />
        <span className="brand-name">ServiceName</span>
      </div>

      <nav className="page-navigation" aria-label="ページ一覧">
        <MainMenuItems isEditing={isEditingMenu} />
      </nav>

      {createError && (
        <p className="sidebar-action-error" role="alert">
          ページの作成に失敗しました。
        </p>
      )}

      <div className={`sidebar-actions${isEditingMenu ? ' is-editing-menu' : ''}`}>
        {isEditingMenu && (
          <Button
            variant="outline"
            size="wide"
            type="button"
            aria-label="Create new page"
            onClick={createPage}
            disabled={isCreating}
            icon={plusIcon}
          >
            New page
          </Button>
        )}
        <Button
          variant="primary"
          size="wide"
          type="button"
          aria-label={isEditingMenu ? 'Done editing pages' : 'Edit pages'}
          onClick={() => {
            const nextIsEditingMenu = !isEditingMenu;
            setIsEditingMenu(nextIsEditingMenu);
            dispatch(setFocus(nextIsEditingMenu ? 'sidebar' : undefined));
          }}
          icon={isEditingMenu ? doneIcon : editIcon}
        >
          {isEditingMenu ? 'Done' : 'Edit'}
        </Button>
      </div>
    </aside>
  );
}

export default Sidebar;
