import mysql from 'mysql2/promise'

// Tạo connection pool để tái sử dụng connections
let pool = null

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'movievler',
      waitForConnections: true,
      connectionLimit: 10, // Giảm xuống 10 để tránh vượt quá MySQL max_connections
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    })
    
    // Xử lý lỗi pool
    pool.on('connection', (connection) => {
      // Chỉ log trong development để tránh spam
      if (process.env.NODE_ENV === 'development') {
        console.log('New connection established as id ' + connection.threadId)
      }
    })
    
    pool.on('error', (err) => {
      console.error('Database pool error:', err)
      if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.log('Database connection lost, pool will reconnect automatically')
      }
    })
  }
  return pool
}

// Helper function để thực thi query
export async function query(sql, params) {
  const pool = getPool()
  try {
    const [results] = await pool.execute(sql, params)
    return results
  } catch (error) {
    console.error('Database query error:', error)
    // Nếu lỗi là "Too many connections", thử đợi và retry với exponential backoff
    if (error.code === 'ER_CON_COUNT_ERROR') {
      console.warn('⚠️ Too many connections detected. This usually means MySQL max_connections is too low.')
      console.warn('   Please check MySQL max_connections setting and kill idle connections if needed.')
      
      // Retry với exponential backoff (1s, 2s, 4s)
      for (let attempt = 1; attempt <= 3; attempt++) {
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000)
        console.log(`Retrying query (attempt ${attempt}/3) after ${delay}ms...`)
        await new Promise(resolve => setTimeout(resolve, delay))
        
        try {
          const [results] = await pool.execute(sql, params)
          console.log(`✅ Query succeeded on retry attempt ${attempt}`)
          return results
        } catch (retryError) {
          if (retryError.code === 'ER_CON_COUNT_ERROR' && attempt < 3) {
            continue // Try again
          }
          console.error(`❌ Database query retry failed after ${attempt} attempts:`, retryError)
          throw retryError
        }
      }
    }
    throw error
  }
}

// Helper function để lấy một connection riêng (cho transactions)
// QUAN TRỌNG: Luôn nhớ release connection sau khi dùng xong!
export async function getConnection() {
  const pool = getPool()
  let retries = 3
  let delay = 1000
  
  while (retries > 0) {
    try {
      const connection = await pool.getConnection()
      
      // Set timeout để tự động release nếu quá lâu
      const timeout = setTimeout(() => {
        console.warn('⚠️ Connection timeout - releasing connection')
        connection.release()
      }, 300000) // 5 minutes
      
      // Override release để clear timeout
      const originalRelease = connection.release.bind(connection)
      connection.release = function() {
        clearTimeout(timeout)
        return originalRelease()
      }
      
      return connection
    } catch (error) {
      // Nếu lỗi là "Too many connections", thử đợi và retry với exponential backoff
      if (error.code === 'ER_CON_COUNT_ERROR' && retries > 1) {
        console.warn(`⚠️ Too many connections. Waiting ${delay}ms before retry (${4 - retries}/3)...`)
        await new Promise(resolve => setTimeout(resolve, delay))
        delay *= 2 // Exponential backoff
        retries--
      } else {
        console.error('❌ Failed to get connection:', error.message)
        throw error
      }
    }
  }
  
  throw new Error('Failed to get connection after retries')
}

// Helper function để đóng pool (dùng khi shutdown)
export async function closePool() {
  if (pool) {
    await pool.end()
    pool = null
    console.log('Database pool closed')
  }
}













