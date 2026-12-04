import { useState, useEffect } from 'react'
import axios from 'axios'

/**
 * Hook joka etsii valitusta TMDB endpointista elokuva datan
 * @param {*} endpoint tmdb endpoint, e.g ./movies/popular
 * @returns {*} movies: data obj / loading: onko tiedot ladattu / error: error message / refetch: tietojen uudelleen hakeminen
 */
export default function useMovies(endpoint) {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [fetchCount, setFetchCount] = useState(0)

  // mahdollistaa tietojen hakemisen uudelleen samasta endpointista
  const refetch = () => {
    setFetchCount((prev) => prev + 1)
  }

  useEffect(() => {
    const controller = new AbortController()

    const fetchMovies = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await axios.get(endpoint, {
          signal: controller.signal,
        })
        console.log(response.data)
        setMovies(response.data)
      } catch (err) {
        if (axios.isCancel(err)) return /*axios cancel ei oikea error*/

        console.error('Elokuvien hakeminen epäonnistui:', err)
        setError('Elokuvien hakeminen epäonnistui.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchMovies()

    return () => controller.abort()
  }, [endpoint, fetchCount])

  return { movies, loading, error, refetch }
}