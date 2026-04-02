import { NextResponse } from 'next/server'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'

function isValidPassword(pw) {
  return typeof pw === 'string'
}
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

const getPool = () => {
  const cfg = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'madtrek',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  }
  if (!global.__wpPool) global.__wpPool = mysql.createPool(cfg)
  return global.__wpPool
}

export async function POST(req) {
  try {
    const body = await req.json()
  const { username, email, password } = body || {}
  if (!username || !email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  if (!isValidPassword(password)) return NextResponse.json({ error: 'Invalid password' }, { status: 400 })
  const pool = getPool()
  const prefix = process.env.WP_TABLE_PREFIX || 'wp_'
    // check existing user
    const [rows] = await pool.query(`SELECT ID FROM \`${prefix}users\` WHERE user_login = ? OR user_email = ? LIMIT 1`, [username, email])
    if (rows && rows.length) return NextResponse.json({ error: 'Username or email already exists' }, { status: 409 })
  // hash password using bcrypt (new accounts) so Node side stores modern hashes
  // bcryptjs is pure-js and avoids native build steps
  const saltRounds = 10
  const bcryptHash = await bcrypt.hash(password, saltRounds)
  // keep compatibility: store bcrypt hash in user_pass (WP will not recognize it by default)
  const hashed = bcryptHash
  const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
  // sanitize user_nicename from username: lower-case and replace spaces with dashes
  const nicename = username.toLowerCase().replace(/\s+/g, '-')
  const [queryResult] = await pool.query(`INSERT INTO \`${prefix}users\` (user_login, user_pass, user_nicename, user_email, user_registered, display_name) VALUES (?, ?, ?, ?, ?, ?)`, [username, hashed, nicename, email, now, username])
    // add wp_usermeta for role
    const userId = queryResult.insertId
    await pool.query(`INSERT INTO \`${prefix}usermeta\` (user_id, meta_key, meta_value) VALUES (?, ?, ?)`, [userId, `${prefix}capabilities`, 'a:1:{s:10:"subscriber";b:1;}'])
    await pool.query(`INSERT INTO \`${prefix}usermeta\` (user_id, meta_key, meta_value) VALUES (?, ?, ?)`, [userId, `${prefix}user_level`, '0'])
    // Set user_id cookie
    const res = NextResponse.json({ 
      success: true, 
      user: {
        id: userId,
        username: username,
        email: email,
        display_name: username,
        user_nicename: nicename
      }
    })
    
    // Set cookie like in login route
    res.headers.set('Set-Cookie', `user_id=${userId}; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`)
    return res
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
