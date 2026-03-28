/**
 * Script để kiểm tra và quản lý MySQL connections
 * Chạy: node check-mysql-connections.js
 */

const mysql = require('mysql2/promise')
const { readFileSync } = require('fs')
const { join } = require('path')

// Load environment variables from .env.local if it exists
try {
  const envFile = readFileSync(join(__dirname, '.env.local'), 'utf8')
  envFile.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/)
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].trim()
    }
  })
} catch (error) {
  // .env.local không tồn tại, sử dụng env vars từ system
}

const checkConnections = async () => {
  let connection = null
  
  try {
    // Tạo connection riêng để kiểm tra (không dùng pool)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'movievler'
    })

    console.log('🔍 Checking MySQL connection status...\n')

    // 1. Kiểm tra max_connections
    const [maxConn] = await connection.execute('SHOW VARIABLES LIKE "max_connections"')
    console.log(`📊 Max Connections: ${maxConn[0].Value}`)

    // 2. Kiểm tra số connections hiện tại
    const [currentConn] = await connection.execute('SHOW STATUS LIKE "Threads_connected"')
    console.log(`📊 Current Connections: ${currentConn[0].Value}`)

    // 3. Liệt kê tất cả connections
    const [allConnections] = await connection.execute(`
      SELECT 
        ID,
        USER,
        HOST,
        DB,
        COMMAND,
        TIME,
        STATE,
        LEFT(INFO, 50) as QUERY
      FROM information_schema.PROCESSLIST
      ORDER BY TIME DESC
    `)

    console.log(`\n📋 All Active Connections (${allConnections.length}):`)
    console.log('─'.repeat(100))
    console.log(
      'ID'.padEnd(8) +
      'USER'.padEnd(15) +
      'HOST'.padEnd(20) +
      'DB'.padEnd(15) +
      'COMMAND'.padEnd(10) +
      'TIME'.padEnd(8) +
      'STATE'.padEnd(15) +
      'QUERY'
    )
    console.log('─'.repeat(100))

    allConnections.forEach(conn => {
      console.log(
        String(conn.ID).padEnd(8) +
        (conn.USER || '').padEnd(15) +
        (conn.HOST || '').padEnd(20) +
        (conn.DB || '').padEnd(15) +
        (conn.COMMAND || '').padEnd(10) +
        String(conn.TIME || 0).padEnd(8) +
        (conn.STATE || '').padEnd(15) +
        (conn.QUERY || '')
      )
    })

    // 4. Đếm connections theo user
    const [connByUser] = await connection.execute(`
      SELECT USER, COUNT(*) as count
      FROM information_schema.PROCESSLIST
      GROUP BY USER
    `)

    console.log(`\n👥 Connections by User:`)
    connByUser.forEach(row => {
      console.log(`   ${row.USER}: ${row.count}`)
    })

    // 5. Tìm idle connections (Sleep connections lâu hơn 60 giây)
    const [idleConnections] = await connection.execute(`
      SELECT ID, USER, HOST, TIME, DB
      FROM information_schema.PROCESSLIST
      WHERE COMMAND = 'Sleep' AND TIME > 60
      ORDER BY TIME DESC
    `)

    if (idleConnections.length > 0) {
      console.log(`\n⚠️  Found ${idleConnections.length} idle connections (Sleep > 60s):`)
      idleConnections.forEach(conn => {
        console.log(`   ID: ${conn.ID}, User: ${conn.USER}, Time: ${conn.TIME}s, DB: ${conn.DB || 'none'}`)
      })
      
      console.log(`\n💡 To kill idle connections, run:`)
      console.log(`   node kill-idle-connections.js`)
    } else {
      console.log(`\n✅ No idle connections found`)
    }

    // 6. Recommendations
    const maxConnValue = parseInt(maxConn[0].Value)
    const currentConnValue = parseInt(currentConn[0].Value)
    const usagePercent = (currentConnValue / maxConnValue * 100).toFixed(1)

    console.log(`\n📈 Connection Usage: ${usagePercent}% (${currentConnValue}/${maxConnValue})`)

    if (usagePercent > 80) {
      console.log(`\n⚠️  WARNING: Connection usage is high!`)
      console.log(`   Consider increasing max_connections in MySQL config`)
      console.log(`   Or kill idle connections to free up resources`)
    }

  } catch (error) {
    console.error('❌ Error checking connections:', error.message)
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

checkConnections().catch(console.error)

