import { query, getConnection } from '../../../lib/db'

// GET /api/movies - Lấy danh sách tất cả phim
// POST /api/movies - Tạo phim mới
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const movies = await query(`
        SELECT 
          m.*,
          GROUP_CONCAT(DISTINCT g.name) as genres,
          GROUP_CONCAT(DISTINCT CONCAT(a.id, ':', a.name, ':', a.image)) as actors
        FROM movies m
        LEFT JOIN movie_genres mg ON m.id = mg.movie_id
        LEFT JOIN genres g ON mg.genre_id = g.id
        LEFT JOIN movie_actors ma ON m.id = ma.movie_id
        LEFT JOIN actors a ON ma.actor_id = a.id
        GROUP BY m.id
        ORDER BY m.id ASC
      `)

      // Format kết quả
      const formattedMovies = movies.map(movie => ({
        id: movie.id,
        title: movie.title,
        description: movie.description,
        year: movie.year,
        duration: movie.duration,
        rating: movie.rating,
        image: movie.image,
        background: movie.background,
        type: movie.type,
        seasons: movie.seasons,
        episodes: movie.episodes,
        video_url: movie.video_url || null,
        trailer_url: movie.trailer_url || null,
        genres: movie.genres ? movie.genres.split(',').filter(g => g) : [],
        actors: movie.actors ? movie.actors.split(',').filter(a => a).map(actor => {
          const parts = actor.split(':')
          if (parts.length >= 2) {
            return { 
              id: parseInt(parts[0]) || 0, 
              name: parts[1] || '', 
              image: parts[2] || '' 
            }
          }
          return null
        }).filter(a => a) : []
      }))

      res.status(200).json({ success: true, data: formattedMovies })
    } catch (error) {
      console.error('Error fetching movies:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch movies' })
    }
  } else if (req.method === 'POST') {
    // Tạo phim mới
    try {
      const { 
        title, 
        description, 
        year, 
        duration, 
        rating, 
        image, 
        background, 
        type, 
        seasons, 
        episodes,
        video_url,
        trailer_url,
        genres = [],
        actor_ids = []
      } = req.body

      // Validate required fields
      if (!title) {
        return res.status(400).json({ success: false, error: 'Title is required' })
      }

      const connection = await getConnection()
      try {
        await connection.beginTransaction()

        // Insert movie - thử với video_url và trailer_url trước, nếu lỗi thì dùng version cơ bản
        let result
        try {
          // Thử insert với đầy đủ các trường
          [result] = await connection.execute(
            `INSERT INTO movies (title, description, year, duration, rating, image, background, type, seasons, episodes, video_url, trailer_url)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, description || null, year || null, duration || null, rating || null, 
             image || null, background || null, type || 'Movie', seasons || null, episodes || null,
             video_url || null, trailer_url || null]
          )
        } catch (insertError) {
          // Nếu lỗi do thiếu cột video_url/trailer_url, thử lại không có các trường đó
          if (insertError.code === 'ER_BAD_FIELD_ERROR' && 
              (insertError.message.includes('video_url') || insertError.message.includes('trailer_url'))) {
            console.log('video_url/trailer_url columns not found, using basic insert')
            [result] = await connection.execute(
              `INSERT INTO movies (title, description, year, duration, rating, image, background, type, seasons, episodes)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [title, description || null, year || null, duration || null, rating || null, 
               image || null, background || null, type || 'Movie', seasons || null, episodes || null]
            )
          } else {
            throw insertError
          }
        }

        const movieId = result.insertId

        // Insert genres
        if (genres && genres.length > 0) {
          for (const genreName of genres) {
            // Tìm hoặc tạo genre
            let [genreRows] = await connection.execute(
              'SELECT id FROM genres WHERE name = ?',
              [genreName]
            )

            let genreId
            if (genreRows.length === 0) {
              // Tạo genre mới
              const [genreResult] = await connection.execute(
                'INSERT INTO genres (name) VALUES (?)',
                [genreName]
              )
              genreId = genreResult.insertId
            } else {
              genreId = genreRows[0].id
            }

            // Link movie với genre
            await connection.execute(
              'INSERT IGNORE INTO movie_genres (movie_id, genre_id) VALUES (?, ?)',
              [movieId, genreId]
            )
          }
        }

        // Insert actors
        if (actor_ids && actor_ids.length > 0) {
          for (const actorId of actor_ids) {
            await connection.execute(
              'INSERT IGNORE INTO movie_actors (movie_id, actor_id) VALUES (?, ?)',
              [movieId, actorId]
            )
          }
        }

        await connection.commit()

        // Lấy phim vừa tạo
        const [newMovie] = await connection.execute(
          'SELECT * FROM movies WHERE id = ?',
          [movieId]
        )

        res.status(201).json({ 
          success: true, 
          message: 'Movie created successfully',
          data: newMovie[0] 
        })
      } catch (error) {
        await connection.rollback()
        throw error
      } finally {
        connection.release()
      }
    } catch (error) {
      console.error('Error creating movie:', error)
      res.status(500).json({ success: false, error: 'Failed to create movie', details: error.message })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

