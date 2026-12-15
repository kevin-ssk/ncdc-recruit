import './App.css';
import editIcon from './assets/img/icon/edit.svg';
import logoIcon from './assets/img/icon/logo.svg';

const pages = [
  'こころ',
  '我輩は猫である',
  '坊ちゃん',
  '学問のすゝめ',
  '羅生門',
  '蜘蛛の糸',
  '走れメロス',
  '伊豆の踊子',
  '注文の多い料理店',
  '銀河鉄道の夜',
];

const excerpt =
  '親譲りの無鉄砲で小供の時から損ばかりしている。小学校に居る時分学校の二階から飛び降りて一週間ほど腰を抜かした事がある。なぜそんな無闇をしたと聞く人があるかも知れぬ。別段深い理由でもない。新築の二階から首を出していたら、同級生の一人が冗談に、いくら威張っても、そこから飛び降りる事は出来まい。弱虫やーい。と囃したからである。小使に負ぶさって帰って来た時、おやじが大きな眼をして二階ぐらいから飛び降りて腰を抜かす奴があるかと云ったから、この次は抜かさずに飛んで見せますと答えた。';

function EditButton({ label }: { label: string }) {
  return (
    <button className="edit-button" type="button" aria-label={label}>
      <img src={editIcon} alt="" />
      <span>Edit</span>
    </button>
  );
}

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand" aria-label="ServiceName">
          <img className="brand-logo" src={logoIcon} alt="" />
          <span className="brand-name">ServiceName</span>
        </div>

        <nav className="page-navigation" aria-label="ページ一覧">
          <ul>
            {pages.map((page) => (
              <li key={page}>
                <span
                  className={`page-link${page === '坊ちゃん' ? ' is-active' : ''}`}
                  aria-current={page === '坊ちゃん' ? 'page' : undefined}
                >
                  {page}
                </span>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-actions">
          <EditButton label="Edit pages" />
        </div>
      </aside>

      <main className="main-area">
        <section className="workspace" aria-label="作品の内容">
          <header className="work-heading">
            <h1>坊ちゃん</h1>
            <EditButton label="Edit title" />
          </header>

          <EditButton label="Edit text" />

          <article className="content-card" aria-label="坊ちゃん本文">
            {Array.from({ length: 6 }, (_, index) => (
              <p key={index}>{excerpt}</p>
            ))}
          </article>
        </section>

        <footer className="site-footer">
          <span>Copyright © 2021 Sample</span>
          <span className="company-link">運営会社</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
