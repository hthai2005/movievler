import Head from 'next/head'
import Link from 'next/link'
import Header from '../components/Header'
import Hero from '../components/Hero'
import MovieSection from '../components/MovieSection'
import Footer from '../components/Footer'
import { useState, useEffect } from 'react'
import { allMoviesData } from '../data/movies'

export default function Home() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  // Fetch movies from API
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const res = await fetch('/api/movies')
        const data = await res.json()
        if (data.success) {
          setMovies(data.data)
        } else {
          // Fallback to static data if API fails
          setMovies(allMoviesData)
        }
      } catch (error) {
        console.error('Error fetching movies:', error)
        // Fallback to static data
        setMovies(allMoviesData)
      } finally {
        setLoading(false)
      }
    }
    fetchMovies()
  }, [])

  // Popular Movies - lấy 8 phim đầu tiên
  const popularMovies = movies
    .slice(0, 8)
    .map(movie => ({
      ...movie,
      genre: Array.isArray(movie.genres) ? movie.genres.join(', ') : movie.genres,
      isFavourite: false
    }))

  // Most Searched Movies - lấy 8 phim tiếp theo
  const mostSearchedMovies = movies
    .slice(8, 16)
    .map(movie => ({
      ...movie,
      genre: Array.isArray(movie.genres) ? movie.genres.join(', ') : movie.genres,
      isFavourite: false
    }))

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
        <p className="text-gray-900 dark:text-white">Loading...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>MovieVler - Movie Streaming Homepage</title>
        <meta name="description" content="Watch amazing movies on MovieVler" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/pictures/fav-icon.png" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link href="https://fonts.gstatic.com" rel="preconnect" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display text-gray-800 dark:text-gray-200">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8">
          <Header />
          
          <main className="flex-grow">
            <Hero />
            
            {movies.length > 0 && (
              <>
                <MovieSection title="Popular" movies={popularMovies} />
                <MovieSection title="Most Searched" movies={mostSearchedMovies} />
              </>
            )}
            
            <div className="flex justify-center px-4 py-8">
              <Link href="/explore">
                <button className="px-6 py-2 bg-gray-200 dark:bg-white/10 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-white/20 transition-colors">
                  More
                </button>
              </Link>
            </div>
          </main>
          
          <Footer />
        </div>
      </div>
    </>
  )
}
