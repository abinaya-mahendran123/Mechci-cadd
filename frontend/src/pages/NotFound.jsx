import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="error-page-content pt-100 pb-100">
      <div className="container">
        <h1>404</h1>
        <h2>The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</h2>
        <Link to="/">Back to home</Link>
      </div>
    </section>
  )
}
