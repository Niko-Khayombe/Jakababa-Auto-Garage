import { Link } from 'react-router-dom';
import { useTitle } from '../hooks/useAsync';

export default function NotFound() {
  useTitle('Page not found — Jakababa Auto Garage');
  return (
    <section className="section">
      <div className="container-x text-center">
        <p className="font-display text-8xl text-accent">404</p>
        <h1 className="mt-2 text-4xl">This page isn’t here</h1>
        <p className="prose-muted mt-2">The link may be old, or the page was moved.</p>
        <Link to="/" className="btn btn-primary mt-6">Back to home</Link>
      </div>
    </section>
  );
}
