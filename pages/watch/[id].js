import Head from 'next/head'
import Header from '../../components/Header'
import Comments from '../../components/Comments'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

// Helper function to extract YouTube video ID from URL
const getVideoId = (url) => {
  if (!url) return null
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/)
  return match ? match[1] : null
}

export default function WatchMovie() {
  const router = useRouter()
  const { id } = router.query
  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isPlaying, setIsPlaying] = useState(true) // Auto play khi có video
  const [selectedSeason, setSelectedSeason] = useState(1)
  const [selectedEpisode, setSelectedEpisode] = useState(1)
  const [episodes, setEpisodes] = useState([])
  const [loadingEpisodes, setLoadingEpisodes] = useState(false)

  // Load movie details from API
  useEffect(() => {
    if (id) {
      loadMovieDetails(id)
    }
  }, [id])

  const loadMovieDetails = async (movieId) => {
    if (!movieId) return
    
    try {
      setLoading(true)
      const res = await fetch(`/api/movies/${movieId}`)
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }
      
      const data = await res.json()
      if (data.success && data.data) {
        const movieData = {
          ...data.data,
          genres: Array.isArray(data.data.genres) ? data.data.genres : (data.data.genres || []),
          cast: data.data.cast || []
        }
        setMovie(movieData)
        
        // Load episodes if TV Series
        if (movieData.type === 'TV Show' || movieData.type === 'TV Series') {
          loadEpisodes(movieId)
        }
        
        // Save to watch history in database (không block, chạy async)
        if (typeof window !== 'undefined') {
          const userData = localStorage.getItem('user')
          if (userData) {
            try {
              const user = JSON.parse(userData)
              // Save to database (không await để không block)
              fetch('/api/watch-history', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  userId: user.id,
                  movieId: Number(movieId),
                  seasonNumber: null, // Sẽ update sau khi chọn episode
                  episodeNumber: null
                })
              }).catch(error => {
                console.error('Error saving watch history:', error)
              })
            } catch (error) {
              console.error('Error parsing user data:', error)
            }
          }
        }
      } else {
        console.error('Movie not found:', data.error)
        alert('Không tìm thấy phim. Vui lòng thử lại.')
      }
    } catch (error) {
      console.error('Error loading movie:', error)
      alert('Lỗi khi tải thông tin phim: ' + (error.message || 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  const loadEpisodes = async (movieId) => {
    try {
      setLoadingEpisodes(true)
      const res = await fetch(`/api/episodes?movieId=${movieId}`)
      const data = await res.json()
      if (data.success) {
        setEpisodes(data.data || [])
        // Set default season and episode
        if (data.data && data.data.length > 0) {
          const firstSeason = data.data[0].season_number || 1
          const firstEpisode = data.data[0].episode_number || 1
          setSelectedSeason(firstSeason)
          setSelectedEpisode(firstEpisode)
          
          // Update watch history với episode đã chọn
          updateWatchHistory(movieId, firstSeason, firstEpisode)
        }
      }
    } catch (error) {
      console.error('Error loading episodes:', error)
      setEpisodes([])
    } finally {
      setLoadingEpisodes(false)
    }
  }

  const updateWatchHistory = async (movieId, seasonNum, episodeNum) => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          const user = JSON.parse(userData)
          await fetch('/api/watch-history', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: user.id,
              movieId: Number(movieId),
              seasonNumber: seasonNum,
              episodeNumber: episodeNum
            })
          })
        } catch (error) {
          console.error('Error updating watch history:', error)
        }
      }
    }
  }

  // Get video URL from movie or current episode
  const getVideoUrl = () => {
    if (movie && (movie.type === 'TV Show' || movie.type === 'TV Series')) {
      // TV Series: use episode video_url
      const currentEp = episodes.find(
        ep => ep.season_number === selectedSeason && ep.episode_number === selectedEpisode
      )
      return currentEp?.video_url || null
    } else {
      // Movie: use movie video_url
      return movie?.video_url || null
    }
  }

  const videoUrl = getVideoUrl()
  
  // Extract YouTube video ID if it's a YouTube URL
  const getYouTubeVideoId = (url) => {
    if (!url) return null
    // Handle embed URLs: https://www.youtube.com/embed/VIDEO_ID
    const embedMatch = url.match(/youtube\.com\/embed\/([^&\s]+)/)
    if (embedMatch) return embedMatch[1]
    // Handle watch URLs: https://www.youtube.com/watch?v=VIDEO_ID
    const watchMatch = url.match(/youtube\.com\/watch\?v=([^&\s]+)/)
    if (watchMatch) return watchMatch[1]
    // Handle short URLs: https://youtu.be/VIDEO_ID
    const shortMatch = url.match(/youtu\.be\/([^&\s]+)/)
    if (shortMatch) return shortMatch[1]
    return null
  }

  const videoId = videoUrl ? getYouTubeVideoId(videoUrl) : null
  const isYouTubeVideo = !!videoId
  const isDirectVideo = videoUrl && !isYouTubeVideo

  // Get current episode for TV Series
  const currentEpisode = movie && (movie.type === 'TV Show' || movie.type === 'TV Series')
    ? episodes.find(ep => ep.season_number === selectedSeason && ep.episode_number === selectedEpisode)
    : null

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (loading || !movie) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-dark">
        <p className="text-gray-900 dark:text-white">Loading...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Watch {movie.title} - MovieVler</title>
        <meta name="description" content={`Watch ${movie.title} on MovieVler`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </Head>
      
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display overflow-x-hidden">
        <div className="layout-container flex h-full grow flex-col">
          <div className="flex flex-1 justify-center py-5">
            <div className="layout-content-container flex flex-col max-w-[960px] flex-1">
              <Header />
              
              <main className="flex-1 px-4 md:px-0 mt-6">
                {/* Video Player */}
                <div className="relative flex items-center justify-center bg-black bg-cover bg-center aspect-video rounded-lg overflow-hidden" 
                     data-alt={`A dramatic movie scene from ${movie.title}`}
                     style={{ 
                       backgroundImage: videoUrl ? 'none' : `url("${movie.background || movie.image}")`
                     }}>
                  {isYouTubeVideo ? (
                    // YouTube video
                    <iframe
                      className="w-full h-full absolute inset-0"
                      src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&controls=1&showinfo=0&fs=1&iv_load_policy=3`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      frameBorder="0"
                    ></iframe>
                  ) : isDirectVideo ? (
                    // Direct video URL (embed or direct link)
                    <iframe
                      className="w-full h-full absolute inset-0"
                      src={videoUrl.includes('youtube.com/embed') 
                        ? `${videoUrl}?autoplay=1&rel=0&modestbranding=1&controls=1&showinfo=0&fs=1&iv_load_policy=3`
                        : videoUrl}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      frameBorder="0"
                      scrolling="no"
                    ></iframe>
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full h-full bg-black/50">
                      <span className="material-symbols-outlined text-white/60 mb-4" style={{ fontSize: '64px' }}>
                        play_circle
                      </span>
                      <p className="text-white/80 text-lg font-medium">Video không khả dụng</p>
                      <p className="text-white/60 text-sm mt-2">Video cho {movie.title} chưa được cung cấp</p>
                    </div>
                  )}
                </div>

                {/* Movie Info */}
                <div className="mt-6 px-4 md:px-0">
                  <h1 className="text-gray-900 dark:text-white tracking-light text-[32px] font-bold leading-tight text-left">{movie.title}</h1>
                  <div className="flex gap-3 flex-wrap items-center pt-1">
                    <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">
                      {movie.year}
                    </p>
                    {movie.rating && (
                      <>
                        <span className="text-gray-600 dark:text-white/60">|</span>
                        <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">{movie.rating}</p>
                      </>
                    )}
                    {movie.duration && (
                      <>
                        <span className="text-gray-600 dark:text-white/60">|</span>
                        <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">{movie.duration}</p>
                      </>
                    )}
                    {movie.seasons && (
                      <>
                        <span className="text-gray-600 dark:text-white/60">|</span>
                        <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">{movie.seasons} {movie.seasons === 1 ? 'Season' : 'Seasons'}</p>
                      </>
                    )}
                    {movie.episodes && (
                      <>
                        <span className="text-gray-600 dark:text-white/60">|</span>
                        <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">{movie.episodes.split('/')[1]} {movie.episodes.split('/')[1] === '1' ? 'Episode' : 'Episodes'}</p>
                      </>
                    )}
                    <span className="text-gray-600 dark:text-white/60">|</span>
                    <p className="text-gray-600 dark:text-white/60 text-sm font-normal leading-normal">{movie.genres.join(', ')}</p>
                  </div>
                  <p className="text-gray-800 dark:text-white text-base font-normal leading-normal pt-3 max-w-prose">
                    {movie.description}
                  </p>
                </div>

                {/* Episodes Section (chỉ hiển thị cho TV Series) */}
                {movie && (movie.type === 'TV Show' || movie.type === 'TV Series') && (
                  <div className="mt-8 px-4 md:px-0">
                    {loadingEpisodes ? (
                      <div className="text-center py-8">
                        <p className="text-gray-600 dark:text-white/60">Loading episodes...</p>
                      </div>
                    ) : episodes.length > 0 ? (
                      <>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                          <h2 className="text-gray-900 dark:text-white text-xl font-bold">Episodes</h2>
                          <div className="flex items-center gap-4 w-full sm:w-auto">
                            <div className="relative">
                              <select 
                                className="form-select appearance-none bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white border border-gray-200 dark:border-none rounded-md pl-4 pr-10 py-2 text-sm font-medium focus:ring-2 focus:ring-primary"
                                value={selectedSeason}
                                onChange={(e) => {
                                  const newSeason = Number(e.target.value)
                                  setSelectedSeason(newSeason)
                                  // Set first episode of selected season
                                  const seasonEpisodes = episodes.filter(ep => ep.season_number === newSeason)
                                  if (seasonEpisodes.length > 0) {
                                    setSelectedEpisode(seasonEpisodes[0].episode_number)
                                  }
                                }}
                              >
                                {Array.from(new Set(episodes.map(ep => ep.season_number))).sort().map(seasonNum => (
                                  <option key={seasonNum} value={seasonNum}>Season {seasonNum}</option>
                                ))}
                              </select>
                              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-white/70">
                                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>expand_more</span>
                              </div>
                            </div>
                            {(() => {
                              const seasonEpisodes = episodes.filter(ep => ep.season_number === selectedSeason)
                              const currentEpIndex = seasonEpisodes.findIndex(ep => ep.episode_number === selectedEpisode)
                              const hasNext = currentEpIndex >= 0 && currentEpIndex < seasonEpisodes.length - 1
                              return hasNext && (
                                <button 
                                  onClick={() => {
                                    const nextEp = seasonEpisodes[currentEpIndex + 1]
                                    setSelectedEpisode(nextEp.episode_number)
                                  }}
                                  className="flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-md text-sm font-medium transition-colors flex-1 sm:flex-none"
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>skip_next</span>
                                  <span>Next Episode</span>
                                </button>
                              )
                            })()}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                          {episodes
                            .filter(ep => ep.season_number === selectedSeason)
                            .sort((a, b) => a.episode_number - b.episode_number)
                            .map((episode) => (
                            <button 
                              key={`${episode.season_number}-${episode.episode_number}`}
                              onClick={() => setSelectedEpisode(episode.episode_number)}
                              className={`flex items-center gap-4 p-3 rounded-lg text-left transition-colors w-full ${
                                selectedEpisode === episode.episode_number
                                  ? 'bg-primary/20 ring-2 ring-primary relative' 
                                  : 'bg-white/5 hover:bg-white/10'
                              }`}
                            >
                              {selectedEpisode === episode.episode_number && (
                                <div className="absolute top-2 right-2 text-primary">
                                  <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: "'FILL' 1" }}>
                                    play_circle
                                  </span>
                                </div>
                              )}
                              <div className={`text-lg font-bold w-6 text-center ${
                                selectedEpisode === episode.episode_number ? 'text-primary' : 'text-white/60'
                              }`}>
                                {episode.episode_number}
                              </div>
                              <div 
                                className="flex-shrink-0 w-32 h-20 bg-cover bg-center rounded" 
                                data-alt={`Episode ${episode.episode_number} thumbnail`}
                                style={{ backgroundImage: `url("${episode.thumbnail || movie.image}")` }}
                              ></div>
                              <div className="flex-1">
                                <h4 className="text-gray-900 dark:text-white font-medium text-sm">{episode.title}</h4>
                                <p className="text-gray-600 dark:text-white/60 text-xs mt-1">{episode.duration || 'N/A'}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-gray-600 dark:text-white/60">No episodes available yet.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Comments Section */}
                <Comments movieId={movie.id} />
              </main>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

