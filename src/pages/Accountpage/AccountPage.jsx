import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './AccountPage.css'

function AccountPage() {
  const { user, loading, updateUser, logout } = useAuth()
  const navigate = useNavigate()

  const [nickname, setNickname] = useState('')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [deletePassword, setDeletePassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const updateNickname = async () => {
    try {
      const response = await fetch(`/api/db/UpdateNickname/${user.userid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ nickname })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Nimimerkin päivitys epäonnistui.')
      }

      updateUser({ nickname: data.nickname })
      setMessage('Nimimerkki päivitetty!')

    } catch (error) {
      setMessage(error.message || 'Nimimerkin päivitys epäonnistui.')
    }
  }

  const updateEmail = async () => {
    try {
      const response = await fetch(`/api/db/UpdateEmail/${user.userid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password: emailPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Sähköpostin päivitys epäonnistui.')
      }

      setEmailPassword('')
      updateUser({ email: data.email })
      setMessage('Sähköposti päivitetty!')

    } catch (error) {
      setMessage(error.message || 'Sähköpostin päivitys epäonnistui.')
    }
  }

  const updatePassword = async () => {
    try {
      const response = await fetch(`/api/db/UpdatePassword/${user.userid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          password: currentPassword,
          newPassword
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Salasanan vaihto epäonnistui.')
      }

      setMessage('Salasana päivitetty!')
      setCurrentPassword('')
      setNewPassword('')

    } catch (error) {
      setMessage(error.message || 'Salasanan vaihto epäonnistui.')
    }
  }

  const deleteAccount = async () => {

    const confirmDelete = window.confirm(
      'Haluatko varmasti poistaa käyttäjätilisi?'
    )

    if (!confirmDelete) return

    try {
      const response = await fetch(`/api/db/DeleteUser/${user.userid}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ password: deletePassword })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Tilin poistaminen epäonnistui.')
      }

      await logout()
      navigate('/')

    } catch (error) {
      setMessage(error.message || 'Tilin poistaminen epäonnistui.')
    }
  }

  if (loading) return null

  if (!user) {
    return (
      <div className="account-page">
        <div className="account-card">
          <p>
            <Link to="/login">Kirjaudu sisään</Link> nähdäksesi tilisi tiedot.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="account-page">
      <div className="account-card">

        <h2>Tiliasetukset</h2>

        <div className="user-info">
          <p>
            <strong>Nimimerkki:</strong> {user.nickname}
          </p>

          <p>
            <strong>Sähköposti:</strong> {user.email}
          </p>
        </div>

        <section className="account-section">
          <h2>Muuta tietoja</h2>

          <input
            className="account-input"
            type="text"
            placeholder="Uusi nimimerkki"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />

          <button
            className="account-btn"
            onClick={updateNickname}
          >
            Vaihda nimimerkki
          </button>

          <input
            className="account-input"
            type="email"
            placeholder="Uusi sähköposti"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="email-password">Vahvista sähköpostin vaihto nykyisellä salasanalla</label>
          <input
            id="email-password"
            className="account-input"
            type="password"
            autoComplete="current-password"
            value={emailPassword}
            onChange={(e) => setEmailPassword(e.target.value)}
          />

          <button
            className="account-btn"
            onClick={updateEmail}
            disabled={!email.trim() || !emailPassword}
          >
            Vaihda sähköposti
          </button>

          <input
            className="account-input"
            type={showPassword ? 'text' : 'password'}
            placeholder="Nykyinen salasana"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <input
            className="account-input"
            type={showPassword ? 'text' : 'password'}
            placeholder="Uusi salasana"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <label className="show-password-label">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
            />
            Näytä salasanat
          </label>

          <button
            className="account-btn"
            onClick={updatePassword}
          >
            Vaihda salasana
          </button>
        </section>

        <section className="account-section danger-section">
          <h2>Tilin poistaminen</h2>

          <label htmlFor="delete-password">Vahvista tilin poisto nykyisellä salasanalla</label>
          <input
            id="delete-password"
            className="account-input"
            type="password"
            autoComplete="current-password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />

          <button
            className="delete-btn"
            onClick={deleteAccount}
            disabled={!deletePassword}
          >
            Poista käyttäjätili
          </button>
        </section>

        {message && (
          <p className="message">
            {message}
          </p>
        )}

      </div>
    </div>
  )
}

export default AccountPage