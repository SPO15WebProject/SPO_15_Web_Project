import { NavLink } from 'react-router-dom'
import SearchBar from '../SearchBar/SearchBar'
import Icon from '../Icon/Icon'
import { useAuth } from '../../context/AuthContext'
import './Navbar.css'

function NavButton({ to, icon, label, end = false }) {
  return (
    <NavLink to={to} end={end} className="navbar-link" title={label} aria-label={label}>
      <Icon name={icon} size={22} />
      <span className="navbar-link-label">{label}</span>
    </NavLink>
  )
}

function Navbar() {
  const { user, loading } = useAuth()

  return (
    <header className="navbar">
      <div className="navbar-left">
        <NavLink to="/" className="navbar-brand" aria-label="Etusivu">
          <Icon name="logo" size={165} className="navbar-logo" />
        </NavLink>

        <nav className="navbar-browse" aria-label="Elokuvien selaus">
          <NavButton to="/popular" icon="film" label="Suositut" />
          <NavButton to="/trending" icon="trending" label="Trendaavat" />
        </nav>
      </div>

      <div className="navbar-search">
        <SearchBar />
      </div>

      <nav className="navbar-actions" aria-label="Käyttäjän navigointi">
        {!loading && (
          user ? (
            <>
              <NavButton to="/groups" end icon="search" label="Selaa ryhmiä" />
              <NavButton to="/profile/groups" icon="group" label="Omat ryhmät" />
              <NavButton to="/mylists" icon="list" label="Omat listat" />

              <NavLink to="/profile" className="navbar-user" title="Profiili" aria-label="Profiili">
                <Icon name="user" />
                <span>{user.nickname}</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className="navbar-login">
                Kirjaudu
              </NavLink>

              <NavLink to="/register" className="navbar-register">
                Rekisteröidy
              </NavLink>
            </>
          )
        )}
      </nav>
    </header>
  )
}

export default Navbar
