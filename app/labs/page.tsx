import Link from "next/link";

export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <p id="wd-toc-name"><strong>Prithvi Manjunath Poojari</strong></p>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4">Lab 4</Link>
        </li>
        <li>
          <Link href="/labs/lab5">Lab 5</Link>
        </li>
        <li>
          <Link href="/labs/lab6">Lab 6</Link>
        </li>
        <li>
          <Link href="/">Kambaz</Link>
        </li>
        <li>
          <a id="wd-github" href="https://github.com/prithvipoojari/webdev-client" target="_blank" rel="noreferrer">
            GitHub repository
          </a>
        </li>
        <li>
          <a href="https://github.com/prithvipoojari/webdev-server" target="_blank" rel="noreferrer">
            Node server repository
          </a>
        </li>
        <li>
          <a href="https://webdev-server-a6-k1gm.onrender.com" target="_blank" rel="noreferrer">
            Render server
          </a>
        </li>
      </ul>
    </div>
  );
}