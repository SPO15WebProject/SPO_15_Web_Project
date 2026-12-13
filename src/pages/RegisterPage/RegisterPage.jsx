import { useState } from 'react'
import { Link } from 'react-router-dom'
import './RegisterPage.css'

function RegisterPage() {
  const [nickname, setNickname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/db/CreateUser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nickname,
          email,
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Rekisteröityminen epäonnistui.')
      }

      setMessage('Käyttäjä luotu onnistuneesti!')
      console.log(data)

    } catch (error) {
      console.log(error)

      setMessage(
        error.message || 'Rekisteröityminen epäonnistui.'
      )
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1>Rekisteröidy</h1>

        <form onSubmit={handleSubmit}>

          <label>Käyttäjänimi</label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />

          <label>Sähköposti</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Salasana</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">
            Rekisteröidy
          </button>

        </form>

        {message && (
          <p className="message">
            {message}
          </p>
        )}

        {/* Kirjautumislinkki */}
        <p className="message">
          <Link to="/login">Kirjaudu Sisään</Link>
        </p>

      </div>
    </div>
  )
}

export default RegisterPage