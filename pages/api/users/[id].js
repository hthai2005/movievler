import { query } from '../../../lib/db'

// GET /api/users/[id] - Lấy thông tin một user
// PUT /api/users/[id] - Cập nhật thông tin user
// DELETE /api/users/[id] - Xóa user (chỉ admin)
export default async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      const users = await query(
        'SELECT id, username, email, name, avatar, created_at, updated_at FROM users WHERE id = ?',
        [id]
      )

      if (!users || users.length === 0) {
        return res.status(404).json({ success: false, error: 'User not found' })
      }

      res.status(200).json({ success: true, data: users[0] })
    } catch (error) {
      console.error('Error fetching user:', error)
      res.status(500).json({ success: false, error: 'Failed to fetch user' })
    }
  } else if (req.method === 'PUT') {
    try {
      const { name, email, avatar } = req.body

      // Kiểm tra user có tồn tại không
      const existing = await query('SELECT * FROM users WHERE id = ?', [id])
      if (!existing || existing.length === 0) {
        return res.status(404).json({ success: false, error: 'User not found' })
      }

      // Kiểm tra email có trùng không (nếu thay đổi)
      if (email && email !== existing[0].email) {
        const duplicate = await query('SELECT * FROM users WHERE email = ? AND id != ?', [email, id])
        if (duplicate && duplicate.length > 0) {
          return res.status(400).json({ success: false, error: 'Email already exists' })
        }
      }

      // Update user
      const updateFields = []
      const updateValues = []

      if (name !== undefined) {
        updateFields.push('name = ?')
        updateValues.push(name)
      }
      if (email !== undefined) {
        updateFields.push('email = ?')
        updateValues.push(email)
      }
      if (avatar !== undefined) {
        updateFields.push('avatar = ?')
        updateValues.push(avatar)
      }

      if (updateFields.length === 0) {
        return res.status(400).json({ success: false, error: 'No fields to update' })
      }

      updateValues.push(id)
      await query(
        `UPDATE users SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = ?`,
        updateValues
      )

      // Lấy user đã cập nhật
      const updated = await query(
        'SELECT id, username, email, name, avatar, created_at, updated_at FROM users WHERE id = ?',
        [id]
      )

      res.status(200).json({ success: true, data: updated[0] })
    } catch (error) {
      console.error('Error updating user:', error)
      res.status(500).json({ success: false, error: 'Failed to update user' })
    }
  } else if (req.method === 'DELETE') {
    try {
      // Kiểm tra user có tồn tại không
      const existing = await query('SELECT * FROM users WHERE id = ?', [id])
      if (!existing || existing.length === 0) {
        return res.status(404).json({ success: false, error: 'User not found' })
      }

      // Không cho phép xóa admin
      if (existing[0].username === 'admin' || existing[0].email === 'admin@movievler.com') {
        return res.status(400).json({ success: false, error: 'Cannot delete admin user' })
      }

      await query('DELETE FROM users WHERE id = ?', [id])

      res.status(200).json({ success: true, message: 'User deleted successfully' })
    } catch (error) {
      console.error('Error deleting user:', error)
      res.status(500).json({ success: false, error: 'Failed to delete user' })
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}



















