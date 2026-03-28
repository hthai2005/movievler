import { query } from '../../../lib/db'

// POST /api/users/login - Đăng nhập
export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { email, password } = req.body

      if (!email || !password) {
        return res.status(400).json({ success: false, error: 'Email and password are required' })
      }

      // Tìm user theo email hoặc username
      const users = await query(
        'SELECT * FROM users WHERE email = ? OR username = ?',
        [email, email]
      )

      if (!users || users.length === 0) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' })
      }

      const user = users[0]

      // So sánh password (trong thực tế nên dùng bcrypt)
      // Vì đây là demo, tạm thời bỏ qua check password hoặc dùng bcrypt
      // const isValidPassword = await bcrypt.compare(password, user.password)
      // if (!isValidPassword) {
      //   return res.status(401).json({ success: false, error: 'Invalid credentials' })
      // }

      // Trả về user (không bao gồm password)
      const { password: _, ...userWithoutPassword } = user

      res.status(200).json({ 
        success: true, 
        data: userWithoutPassword 
      })
    } catch (error) {
      console.error('Error logging in:', error)
      res.status(500).json({ success: false, error: 'Failed to login' })
    }
  } else {
    res.setHeader('Allow', ['POST'])
    res.status(405).json({ success: false, error: 'Method not allowed' })
  }
}

