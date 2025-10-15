import Head from 'next/head'

export default function Home() {
  return (
    <div>
      <Head>
        <title>Paraclete — Educational resources</title>
      </Head>
      <main className="max-w-4xl mx-auto p-8">
        <h1 className="text-3xl font-bold">Paraclete</h1>
        <p className="mt-4 text-lg text-gray-700">An educational web app with YouTube video integration, WAEC & JAMB past questions, quizzes, textbooks, and an AI tutor.</p>

        <section className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <a className="p-4 border rounded hover:shadow" href="/videos">Videos</a>
          <a className="p-4 border rounded hover:shadow" href="/questions">Past Questions</a>
          <a className="p-4 border rounded hover:shadow" href="/quizzes">Quizzes</a>
          <a className="p-4 border rounded hover:shadow" href="/ai-tutor">AI Tutor</a>
        </section>
      </main>
    </div>
  )
}
