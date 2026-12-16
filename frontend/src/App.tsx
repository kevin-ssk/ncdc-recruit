import './App.css';
import { useEffect, useRef } from 'react';
import { useAppDispatch } from './store/hooks';
import { setSelectedPage } from './store/pageSlice';
import { setPages } from './store/pagesSlice';
import { useGetContentsQuery } from './store/api/baseApi';
import Sidebar from './components/Sidebar';
import MainArea from './components/MainArea';

function App() {
  const dispatch = useAppDispatch();
  const { data: contents, error } = useGetContentsQuery();
  const hasInitializedPage = useRef(false);

  useEffect(() => {
    if (!contents) {
      return;
    }

    dispatch(setPages(contents));

    if (!hasInitializedPage.current) {
      const firstPage = contents[0];
      if (firstPage) {
        dispatch(setSelectedPage(firstPage));
      }
      hasInitializedPage.current = true;
    }
  }, [contents, dispatch]);

  return (
    <div className="app-shell">
      <Sidebar />
      <MainArea error={error} />
    </div>
  );
}

export default App;
