import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './LoginPage.css'

function LoginPage() {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/db/Login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include', // Sallitaan JWT-cookien vastaanottaminen ja lähettäminen
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Kirjautuminen epäonnistui.')
      }

      login(data)

      navigate('/')

    } catch (error) {
      console.log(error)

      setMessage(
        error.message || 'Kirjautuminen epäonnistui.'
      )
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <h1>Kirjaudu sisään</h1>

        <form onSubmit={handleSubmit}>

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
            Kirjaudu sisään
          </button>

        </form>

        {message && (
          <p className="message">
            {message}
          </p>
        )}

      </div>
    </div>
  )
}

export default LoginPage