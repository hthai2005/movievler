import { query } from '../../../lib/db'

// GET /api/episodes?movieId=1 - Lấy danh sách episodes của một TV Series
// POST /api/episodes - Tạo episode mới
export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { movieId, season } = req.query

      if (!movieId) {
        return res.status(400).json({ success: false, error: 'movieId is required' })
      }

      let sql = 'SELECT * FROM episodes WHERE movie_id = ?'
      const params = [movieId]

      if (season) {
        sql += ' AND season_number = ?'
        params.push(season)
      }

      sql += ' ORDER BY season_number ASC, episode_number ASC'

      const episodes = await query(sql, params)

      res.status(200).json({ success: true, data: episodes })
    } catch (error) {
      console.error('Error fetching episodes:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch episodes' })
    }
  } else if (req.method === 'POST') {
    try {
      const { 
        movie_id, 
        season_number, 
        episode_number, 
        title, 
        description, 
        duration, 
        thumbnail, 
        video_url,
        release_date
      } = req.body

      // Validate required fields
      if (!movie_id || !season_number || !episode_number || !title) {
        return res.status(400).json({ 
          success: false, 
          error: 'movie_id, season_number, episode_number, and title are required' 
        })
      }

      // Kiểm tra episode đã tồn tại chưa
      const existing = await query(
        'SELECT * FROM episodes WHERE movie_id = ? AND season_number = ? AND episode_number = ?',
        [movie_id, season_number, episode_number]
      )

      if (existing && Array.isArray(existing) && existing.length > 0) {
        return res.status(400).json({ 
          success: false, 
          error: 'Episode already exists for this season and episode number' 
        })
      }

      // Insert episode
      const result = await query(
        `INSERT INTO episodes (movie_id, season_number, episode_number, title, description, duration, thumbnail, video_url, release_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [movie_id, season_number, episode_number, title, description || null, duration || null, 
         thumbnail || null, video_url || null, release_date || null]
      )

      // Lấy insertId từ result
      // result từ INSERT sẽ là một object có insertId, không phải array
      const insertId = result?.insertId || (Array.isArray(result) && result[0]?.insertId) || result?.[0]?.insertId
      
      if (!insertId) {
        console.error('Failed to get insert ID. Result:', result)
        throw new Error('Failed to get insert ID after creating episode')
      }

      const newEpisode = await query('SELECT * FROM episodes WHERE id = ?', [insertId])

      // newEpisode từ SELECT sẽ là array
      const episodeData = Array.isArray(newEpisode) && newEpisode.length > 0 ? newEpisode[0] : (newEpisode || null)

      if (!episodeData) {
        throw new Error('Failed to retrieve created episode')
      }

      res.status(201).json({ 
        success: true, 
        message: 'Episode created successfully',
        data: episodeData
      })
    } catch (error) {
      console.error('Error creating episode:', error)
      res.status(500).json({ success: false, error: 'Failed to create episode', details: error.message })
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

