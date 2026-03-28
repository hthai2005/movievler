import { query, getConnection } from '../../../lib/db'

// GET /api/movies/[id] - Lấy chi tiết một phim
// PUT /api/movies/[id] - Cập nhật phim
// DELETE /api/movies/[id] - Xóa phim
export default async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      // Lấy thông tin phim
      const movies = await query(
        'SELECT * FROM movies WHERE id = ?',
        [id]
      )

      if (!movies || movies.length === 0) {
        return res.status(404).json({ success: false, error: 'Movie not found' })
      }

      const movie = movies[0]

      // Lấy genres
      const genres = await query(`
        SELECT g.id, g.name 
        FROM genres g
        INNER JOIN movie_genres mg ON g.id = mg.genre_id
        WHERE mg.movie_id = ?
      `, [id])

      // Lấy actors
      const actors = await query(`
        SELECT a.id, a.name, a.image
        FROM actors a
        INNER JOIN movie_actors ma ON a.id = ma.actor_id
        WHERE ma.movie_id = ?
      `, [id])

      const result = {
        ...movie,
        genres: genres.map(g => g.name),
        genre_ids: genres.map(g => g.id),
        cast: actors,
        actor_ids: actors.map(a => a.id)
      }

      res.status(200).json({ success: true, data: result })
    } catch (error) {
      console.error('Error fetching movie:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch movie' })
    }
  } else if (req.method === 'PUT') {
    // Cập nhật phim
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

      // Kiểm tra phim có tồn tại không
      const [existingMovies] = await query('SELECT * FROM movies WHERE id = ?', [id])
      if (!existingMovies || existingMovies.length === 0) {
        return res.status(404).json({ success: false, error: 'Movie not found' })
      }

      const connection = await getConnection()
      try {
        await connection.beginTransaction()

        // Cập nhật thông tin phim
        await connection.execute(
          `UPDATE movies 
           SET title = ?, description = ?, year = ?, duration = ?, rating = ?, 
               image = ?, background = ?, type = ?, seasons = ?, episodes = ?,
               video_url = ?, trailer_url = ?
           WHERE id = ?`,
          [title, description || null, year || null, duration || null, rating || null,
           image || null, background || null, type || 'Movie', seasons || null, episodes || null,
           video_url || null, trailer_url || null, id]
        )

        // Xóa genres cũ
        await connection.execute('DELETE FROM movie_genres WHERE movie_id = ?', [id])

        // Thêm genres mới
        if (genres && genres.length > 0) {
          for (const genreName of genres) {
            // Tìm hoặc tạo genre
            let [genreRows] = await connection.execute(
              'SELECT id FROM genres WHERE name = ?',
              [genreName]
            )

            let genreId
            if (genreRows.length === 0) {
              const [genreResult] = await connection.execute(
                'INSERT INTO genres (name) VALUES (?)',
                [genreName]
              )
              genreId = genreResult.insertId
            } else {
              genreId = genreRows[0].id
            }

            await connection.execute(
              'INSERT INTO movie_genres (movie_id, genre_id) VALUES (?, ?)',
              [id, genreId]
            )
          }
        }

        // Xóa actors cũ
        await connection.execute('DELETE FROM movie_actors WHERE movie_id = ?', [id])

        // Thêm actors mới
        if (actor_ids && actor_ids.length > 0) {
          for (const actorId of actor_ids) {
            await connection.execute(
              'INSERT INTO movie_actors (movie_id, actor_id) VALUES (?, ?)',
              [id, actorId]
            )
          }
        }

        await connection.commit()

        // Lấy phim đã cập nhật
        const [updatedMovie] = await connection.execute(
          'SELECT * FROM movies WHERE id = ?',
          [id]
        )

        res.status(200).json({ 
          success: true, 
          message: 'Movie updated successfully',
          data: updatedMovie[0] 
        })
      } catch (error) {
        await connection.rollback()
        throw error
      } finally {
        connection.release()
      }
    } catch (error) {
      console.error('Error updating movie:', error)
      res.status(500).json({ success: false, error: 'Failed to update movie', details: error.message })
    }
  } else if (req.method === 'DELETE') {
    // Xóa phim
    try {
      // Kiểm tra phim có tồn tại không
      const [existingMovies] = await query('SELECT * FROM movies WHERE id = ?', [id])
      if (!existingMovies || existingMovies.length === 0) {
        return res.status(404).json({ success: false, error: 'Movie not found' })
      }

      // Xóa phim (CASCADE sẽ tự động xóa các quan hệ)
      await query('DELETE FROM movies WHERE id = ?', [id])

      res.status(200).json({ 
        success: true, 
        message: 'Movie deleted successfully' 
      })
    } catch (error) {
      console.error('Error deleting movie:', error)
      res.status(500).json({ success: false, error: 'Failed to delete movie', details: error.message })
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

