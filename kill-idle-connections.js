/**
 * Script để kill các idle connections trong MySQL
 * Chạy: node kill-idle-connections.js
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

const killIdleConnections = async () => {
  let connection = null
  
  try {
    // Tạo connection riêng để kill connections
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'movievler'
    })

    console.log('🔍 Finding idle connections...\n')

    // Tìm idle connections (Sleep connections lâu hơn 60 giây)
    const [idleConnections] = await connection.execute(`
      SELECT ID, USER, HOST, TIME, DB, LEFT(INFO, 50) as QUERY
      FROM information_schema.PROCESSLIST
      WHERE COMMAND = 'Sleep' AND TIME > 60
      AND ID != CONNECTION_ID()
      ORDER BY TIME DESC
    `)

    if (idleConnections.length === 0) {
      console.log('✅ No idle connections found to kill')
      return
    }

    console.log(`⚠️  Found ${idleConnections.length} idle connections to kill:\n`)
    console.log('─'.repeat(100))
    console.log(
      'ID'.padEnd(8) +
      'USER'.padEnd(15) +
      'HOST'.padEnd(20) +
      'TIME (s)'.padEnd(10) +
      'DB'.padEnd(15) +
      'QUERY'
    )
    console.log('─'.repeat(100))

    idleConnections.forEach(conn => {
      console.log(
        String(conn.ID).padEnd(8) +
        (conn.USER || '').padEnd(15) +
        (conn.HOST || '').padEnd(20) +
        String(conn.TIME || 0).padEnd(10) +
        (conn.DB || '').padEnd(15) +
        (conn.QUERY || '')
      )
    })

    console.log(`\n🗑️  Killing ${idleConnections.length} idle connections...\n`)

    let killedCount = 0
    let errorCount = 0

    for (const conn of idleConnections) {
      try {
        await connection.execute(`KILL ${conn.ID}`)
        console.log(`✅ Killed connection ID: ${conn.ID} (User: ${conn.USER}, Time: ${conn.TIME}s)`)
        killedCount++
      } catch (error) {
        console.error(`❌ Failed to kill connection ID ${conn.ID}:`, error.message)
        errorCount++
      }
    }

    console.log(`\n📊 Summary:`)
    console.log(`   ✅ Successfully killed: ${killedCount}`)
    if (errorCount > 0) {
      console.log(`   ❌ Failed: ${errorCount}`)
    }

    // Kiểm tra lại số connections sau khi kill
    const [afterConnections] = await connection.execute('SHOW STATUS LIKE "Threads_connected"')
    console.log(`\n📈 Current connections after cleanup: ${afterConnections[0].Value}`)

  } catch (error) {
    console.error('❌ Error killing idle connections:', error.message)
    if (error.code === 'ER_CON_COUNT_ERROR') {
      console.error('\n⚠️  Cannot connect to MySQL - too many connections!')
      console.error('   Please restart MySQL server or increase max_connections')
    }
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
    }
  }
}

killIdleConnections().catch(console.error)
