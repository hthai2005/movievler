import { query } from '../../../lib/db'

// GET /api/episodes/[id] - Lấy chi tiết một episode
// PUT /api/episodes/[id] - Cập nhật episode
// DELETE /api/episodes/[id] - Xóa episode
export default async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      const episodes = await query('SELECT * FROM episodes WHERE id = ?', [id])

      if (!episodes || !Array.isArray(episodes) || episodes.length === 0) {
        return res.status(404).json({ success: false, error: 'Episode not found' })
      }

      res.status(200).json({ success: true, data: episodes[0] })
    } catch (error) {
      console.error('Error fetching episode:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch episode' })
    }
  } else if (req.method === 'PUT') {
    try {
      const { 
        season_number, 
        episode_number, 
        title, 
        description, 
        duration, 
        thumbnail, 
        video_url,
        release_date
      } = req.body

      // Kiểm tra episode có tồn tại không
      const existing = await query('SELECT * FROM episodes WHERE id = ?', [id])
      if (!existing || !Array.isArray(existing) || existing.length === 0) {
        return res.status(404).json({ success: false, error: 'Episode not found' })
      }

      // Kiểm tra nếu season_number và episode_number thay đổi, có trùng không
      if (season_number && episode_number) {
        const movie_id = existing[0].movie_id
        const duplicate = await query(
          'SELECT * FROM episodes WHERE movie_id = ? AND season_number = ? AND episode_number = ? AND id != ?',
          [movie_id, season_number, episode_number, id]
        )
        if (duplicate && Array.isArray(duplicate) && duplicate.length > 0) {
          return res.status(400).json({ 
            success: false, 
            error: 'Episode with this season and episode number already exists' 
          })
        }
      }

      // Cập nhật episode
      await query(
        `UPDATE episodes 
         SET season_number = COALESCE(?, season_number),
             episode_number = COALESCE(?, episode_number),
             title = COALESCE(?, title),
             description = ?,
             duration = ?,
             thumbnail = ?,
             video_url = ?,
             release_date = ?
         WHERE id = ?`,
        [season_number || null, episode_number || null, title || null, description || null, 
         duration || null, thumbnail || null, video_url || null, release_date || null, id]
      )

      // Lấy episode đã cập nhật
      const updatedEpisode = await query('SELECT * FROM episodes WHERE id = ?', [id])

      const episodeData = Array.isArray(updatedEpisode) && updatedEpisode.length > 0 ? updatedEpisode[0] : (updatedEpisode || null)

      if (!episodeData) {
        throw new Error('Failed to retrieve updated episode')
      }

      res.status(200).json({ 
        success: true, 
        message: 'Episode updated successfully',
        data: episodeData
      })
    } catch (error) {
      console.error('Error updating episode:', error)
      res.status(500).json({ success: false, error: 'Failed to update episode', details: error.message })
    }
  } else if (req.method === 'DELETE') {
    try {
      // Kiểm tra episode có tồn tại không
      const existing = await query('SELECT * FROM episodes WHERE id = ?', [id])
      if (!existing || !Array.isArray(existing) || existing.length === 0) {
        return res.status(404).json({ success: false, error: 'Episode not found' })
      }

      // Xóa episode
      await query('DELETE FROM episodes WHERE id = ?', [id])

      res.status(200).json({ 
        success: true, 
        message: 'Episode deleted successfully' 
      })
    } catch (error) {
      console.error('Error deleting episode:', error)
      res.status(500).json({ success: false, error: 'Failed to delete episode', details: error.message })
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

