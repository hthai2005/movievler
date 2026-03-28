import { query } from '../../../lib/db'

// GET /api/watch-history?userId=1 - Lấy lịch sử xem phim của user
// POST /api/watch-history - Lưu hoặc cập nhật lịch sử xem phim
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { userId } = req.query

      if (!userId) {
        return res.status(400).json({ success: false, error: 'userId is required' })
      }

      const history = await query(`
        SELECT 
          wh.id,
          wh.user_id,
          wh.movie_id,
          wh.season_number,
          wh.episode_number,
          wh.watch_duration,
          wh.last_position,
          wh.watched_at,
          m.id as movie_id_full,
          m.title,
          m.description,
          m.year,
          m.duration,
          m.rating,
          m.image,
          m.background,
          m.type,
          GROUP_CONCAT(DISTINCT g.name) as genres
        FROM watch_history wh
        INNER JOIN movies m ON wh.movie_id = m.id
        LEFT JOIN movie_genres mg ON m.id = mg.movie_id
        LEFT JOIN genres g ON mg.genre_id = g.id
        WHERE wh.user_id = ?
        GROUP BY wh.id, m.id
        ORDER BY wh.watched_at DESC
        LIMIT 50
      `, [userId])

      // Format kết quả - cần lấy movie data từ movies table
      const formattedHistory = history.map(item => ({
        id: item.id,
        movieId: item.movie_id,
        userId: item.user_id,
        seasonNumber: item.season_number,
        episodeNumber: item.episode_number,
        watchDuration: item.watch_duration,
        lastPosition: item.last_position,
        watchedAt: item.watched_at,
        movie: {
          id: item.movie_id,
          title: item.title,
          description: item.description,
          year: item.year,
          duration: item.duration,
          rating: item.rating,
          image: item.image,
          background: item.background,
          type: item.type,
          genres: item.genres ? item.genres.split(',').filter(g => g) : []
        }
      }))

      res.status(200).json({ success: true, data: formattedHistory })
    } catch (error) {
      console.error('Error fetching watch history:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch watch history' })
    }
  } else if (req.method === 'POST') {
    try {
      const { userId, movieId, seasonNumber, episodeNumber, watchDuration, lastPosition } = req.body

      if (!userId || !movieId) {
        return res.status(400).json({ success: false, error: 'userId and movieId are required' })
      }

      // Kiểm tra đã có trong history chưa
      const existing = await query(
        'SELECT * FROM watch_history WHERE user_id = ? AND movie_id = ? AND (season_number = ? OR season_number IS NULL) AND (episode_number = ? OR episode_number IS NULL)',
        [userId, movieId, seasonNumber || null, episodeNumber || null]
      )

      if (existing && existing.length > 0) {
        // Update existing record
        await query(
          `UPDATE watch_history 
           SET watched_at = NOW(),
               watch_duration = COALESCE(?, watch_duration),
               last_position = COALESCE(?, last_position),
               season_number = ?,
               episode_number = ?
           WHERE id = ?`,
          [watchDuration || null, lastPosition || null, seasonNumber || null, episodeNumber || null, existing[0].id]
        )
        res.status(200).json({ success: true, message: 'Watch history updated' })
      } else {
        // Insert new record
        await query(
          'INSERT INTO watch_history (user_id, movie_id, season_number, episode_number, watch_duration, last_position) VALUES (?, ?, ?, ?, ?, ?)',
          [userId, movieId, seasonNumber || null, episodeNumber || null, watchDuration || null, lastPosition || null]
        )
        res.status(201).json({ success: true, message: 'Watch history saved' })
      }
    } catch (error) {
      console.error('Error saving watch history:', error)
      res.status(500).json({ success: false, error: 'Failed to save watch history' })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

