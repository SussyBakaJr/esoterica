
import { Link } from 'react-router-dom'
import { Search, Menu } from 'lucide-react'

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        ESOTERICA
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/collections">Collections</Link>
        <Link to="/discoveries">Discoveries</Link>
        <Link to="/knowledge">Athenaeum</Link>
        <Link to="/about">About</Link>
      </div>

      <div className="nav-icons">
        <button
          className="nav-icon-button"
          aria-label="Search archive"
        >
          <Search size={19} />
        </button>

        <button
          className="nav-icon-button"
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>
      </div>
    </nav>
  )
}

export default Navbar
