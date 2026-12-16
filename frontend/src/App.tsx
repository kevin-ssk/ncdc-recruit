import './App.css';
import { useEffect } from 'react';
import { useAppDispatch } from './store/hooks';
import { setPages } from './store/pagesSlice';
import { useGetContentsQuery } from './store/api/baseApi';
import Sidebar from './components/Sidebar';
import MainArea from './components/MainArea';

function App() {
  const dispatch = useAppDispatch();
  const { data: contents, error } = useGetContentsQuery();

  useEffect(() => {
    if (contents) {
      dispatch(setPages(contents));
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
