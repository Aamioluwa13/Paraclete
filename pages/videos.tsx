import { useEffect, useState } from 'react'

type VideoItem = {
  id: { videoId: string }
  snippet: { title: string; description: string; thumbnails: any }
}

function extractVideoId(url: string) {
  try {
    // Support common YouTube URL forms
    const u = new URL(url)
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v') || null
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1) || null
    return null
  } catch {
    return null
  }
}

export default function VideosPage() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<VideoItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<'search' | 'my'>('search')

  // My videos state (stored in localStorage)
  const [myUrl, setMyUrl] = useState('')
  const [myVideos, setMyVideos] = useState<string[]>([])

  useEffect(() => {
    const raw = localStorage.getItem('paraclete:myVideos')
    if (raw) setMyVideos(JSON.parse(raw))
  }, [])

  useEffect(() => {
    localStorage.setItem('paraclete:myVideos', JSON.stringify(myVideos))
  }, [myVideos])

  async function search(e?: React.FormEvent) {
    e?.preventDefault()
    setError(null)
    if (!q) return
    try {
      const res = await fetch(`/api/youtube-search?q=${encodeURIComponent(q)}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Search failed')
      setResults(json.items || [])
    } catch (err: any) {
      setError(err.message || String(err))
    }
  }

  function addMyVideo() {
    const id = extractVideoId(myUrl.trim())
    if (!id) return setError('Invalid YouTube URL')
    if (myVideos.includes(id)) return setError('Video already added')
    setMyVideos(prev => [id, ...prev])
    setMyUrl('')
    setError(null)
  }

  function removeMyVideo(id: string) {
    setMyVideos(prev => prev.filter(x => x !== id))
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold">Videos</h1>

      <div className="mt-4 flex gap-2">
        <button className={`px-3 py-1 rounded ${tab === 'search' ? 'bg-blue-600 text-white' : 'border'}`} onClick={() => setTab('search')}>Search</button>
        <button className={`px-3 py-1 rounded ${tab === 'my' ? 'bg-blue-600 text-white' : 'border'}`} onClick={() => setTab('my')}>My Videos</button>
      </div>

      {tab === 'search' && (
        <>
          <form onSubmit={search} className="mt-4 flex gap-2">
            <input value={q} onChange={e => setQ(e.target.value)} className="flex-1 p-2 border rounded" placeholder="Search YouTube (e.g., Mathematics WAEC)" />
            <button className="px-4 py-2 bg-blue-600 text-white rounded">Search</button>
          </form>

          {error && <p className="mt-4 text-red-600">{error}</p>}

          <div className="mt-6 grid grid-cols-1 gap-6">
            {results.map((it) => (
              <div key={(it as any).id.videoId} className="border rounded p-2">
                <h3 className="font-semibold">{it.snippet.title}</h3>
                <div className="mt-2">
                  <iframe title={it.snippet.title} width="560" height="315" src={`https://www.youtube.com/embed/${it.id.videoId}`} allowFullScreen></iframe>
                </div>
                <p className="text-sm text-gray-600 mt-2">{it.snippet.description}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'my' && (
        <div className="mt-4">
          <div className="flex gap-2">
            <input value={myUrl} onChange={e => setMyUrl(e.target.value)} className="flex-1 p-2 border rounded" placeholder="Paste your YouTube video URL here" />
            <button onClick={addMyVideo} className="px-4 py-2 bg-green-600 text-white rounded">Add</button>
          </div>
          {error && <p className="mt-2 text-red-600">{error}</p>}

          <div className="mt-6 grid grid-cols-1 gap-6">
            {myVideos.map(id => (
              <div key={id} className="border rounded p-2">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">My video</h3>
                  <button onClick={() => removeMyVideo(id)} className="text-sm text-red-600">Remove</button>
                </div>
                <div className="mt-2">
                  <iframe title={id} width="560" height="315" src={`https://www.youtube.com/embed/${id}`} allowFullScreen></iframe>
                </div>
              </div>
            ))}
            {myVideos.length === 0 && <p className="text-gray-600">No videos added yet.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
