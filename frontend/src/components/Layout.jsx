import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="main-content">{children}</main>
      <footer className="footer">
        <div className="container">
          <p>Land Registry Management System — React + Flask</p>
        </div>
      </footer>
    </>
  );
}
