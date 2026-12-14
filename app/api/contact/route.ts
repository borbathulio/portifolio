import { NextResponse } from 'next/server'
import { getPool } from '../../lib/db'

export const runtime = 'nodejs'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HTML_RE = /<[^>]*>/

type ContactPayload = { name?: unknown; email?: unknown; message?: unknown }

function validate(body: ContactPayload) {
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  const errors: string[] = []

  if (name.length < 2 || name.length > 120) errors.push('name')
  if (!EMAIL_RE.test(email) || email.length > 254) errors.push('email')
  if (message.length < 5 || message.length > 5000) errors.push('message')
  if (HTML_RE.test(name) || HTML_RE.test(message)) errors.push('html')

  return { data: { name, email, message }, errors }
}

export async function POST(request: Request) {
  let body: ContactPayload
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { data, errors } = validate(body)
  if (errors.length) {
    return NextResponse.json({ error: 'Validation failed', fields: errors }, { status: 422 })
  }

  const pool = getPool()
  if (!pool) {
    // No database configured (e.g. static preview deploy): accept without persisting
    return NextResponse.json({ ok: true, stored: false }, { status: 202 })
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      'INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3) RETURNING id',
      [data.name, data.email, data.message],
    )
    return NextResponse.json({ ok: true, stored: true, id: rows[0].id }, { status: 201 })
  } catch (err) {
    console.error('[api/contact] insert failed', err)
    return NextResponse.json({ error: 'Could not save message' }, { status: 500 })
  }
}
