import type { NextApiRequest, NextApiResponse } from 'next'
import fetch from 'node-fetch'

type Data = {
  items?: any[]
  error?: string
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  const q = (req.query.q as string) || ''
  if (!q) return res.status(400).json({ error: 'Missing q query parameter' })

  const key = process.env.YOUTUBE_API_KEY
  if (!key) return res.status(500).json({ error: 'YOUTUBE_API_KEY not configured' })

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      q,
      maxResults: '10',
      key,
      type: 'video'
    })

    const url = `https://www.googleapis.com/youtube/v3/search?${params.toString()}`
    const r = await fetch(url)
    if (!r.ok) {
      const text = await r.text()
      return res.status(r.status).json({ error: text })
    }
    const data = await r.json()
    return res.status(200).json({ items: data.items })
  } catch (err: any) {
    return res.status(500).json({ error: String(err.message || err) })
  }
}
