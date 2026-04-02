import { NextResponse } from 'next/server'

export async function POST(req) {
  try {
    const body = await req.json()
    const { username, password } = body || {}
    if (!username || !password) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const wpUrl = `${process.env.API_URL}/madtrek/v1/validate-login`
    const params = new URLSearchParams({ username, password })
    const wpRes = await fetch(`${wpUrl}?${params.toString()}`, { method: 'POST' })

    if (!wpRes.ok) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const user = await wpRes.json()
    if (!user || !user.user_id) {
      return NextResponse.json({ error: 'Invalid credential' }, { status: 401 })
    }

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.user_id,
        username: user.username,
        email: user.user_email,
        display_name: user.display_name,
        user_nicename: user.user_nicename,
      },
    })

    res.headers.set(
      'Set-Cookie',
      `user_id=${user.user_id}; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`
    )

    return res
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}