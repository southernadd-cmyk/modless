import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header><div className="top"><a className="brand" href={import.meta.env.BASE_URL}>modless<span>.</span></a><span className="tagline">Human conversations. Artificial moderation.</span><span className="stage">Development build</span></div></header>
    <div className="layout">
      <aside aria-label="About Modless"><h2>MODLESS</h2><p className="selected">Discover</p><h2>OUR APPROACH</h2><p>Multiple sources. Real conversations. Transparent moderation.</p></aside>
      <main id="main"><h1>Discover</h1><p className="subtitle">Find discussions from across the web, in one place.</p>
      <section className="empty" aria-labelledby="empty-title"><h2 id="empty-title">Content discovery is not connected yet.</h2><p>This is the first development build. Live, attributed content feeds are the next step.</p><p>There are no simulated posts, votes or users.</p></section></main>
      <aside className="about" aria-label="Platform status"><h2>PLATFORM STATUS</h2><dl><dt>Content feeds</dt><dd>Not connected</dd><dt>Accounts</dt><dd>Not available</dd><dt>AI moderation</dt><dd>Not active</dd></dl><a href="https://github.com/southernadd-cmyk/modless">View development on GitHub</a></aside>
    </div><footer>Modless · Experimental platform · M01</footer>
  </>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
createRoot(root).render(<App />);
