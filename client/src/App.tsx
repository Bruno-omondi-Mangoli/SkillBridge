
import { Link, Route, Routes } from 'react-router-dom'

function Navbar() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="text-2xl font-bold text-blue-700">
          SkillBridge
        </Link>

        <div className="flex items-center gap-5">
          <Link to="/" className="text-gray-700 hover:text-blue-700">
            Home
          </Link>
          <Link to="/login" className="text-gray-700 hover:text-blue-700">
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
          >
            Get started
          </Link>
        </div>
      </nav>
    </header>
  )
}

function HomePage() {
  return (
    <main>
      <section className="bg-blue-50 px-6 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <p className="mb-4 font-semibold text-blue-700">
            Skills create opportunities
          </p>

          <h1 className="mb-6 text-4xl font-bold text-gray-900 md:text-6xl">
            Your skills can build your future.
          </h1>

          <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
            SkillBridge connects talented young people with customers who
            need their practical skills and services in their communities.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
            >
              Join SkillBridge
            </Link>

            <Link
              to="/login"
              className="rounded-lg border border-blue-700 px-6 py-3 font-semibold text-blue-700 hover:bg-blue-100"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-4 text-center text-3xl font-bold text-gray-900">
          What can you do with SkillBridge?
        </h2>

        <p className="mx-auto mb-10 max-w-2xl text-center text-gray-600">
          Whether you have a skill to offer or need help with a task,
          SkillBridge helps bring your community together.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          <article className="rounded-xl border border-gray-200 p-6">
            <h3 className="mb-3 text-xl font-semibold text-gray-900">
              Showcase your skills
            </h3>
            <p className="text-gray-600">
              Create a profile and let people discover the services you offer.
            </p>
          </article>

          <article className="rounded-xl border border-gray-200 p-6">
            <h3 className="mb-3 text-xl font-semibold text-gray-900">
              Find local services
            </h3>
            <p className="text-gray-600">
              Search for practical skills and services available in your area.
            </p>
          </article>

          <article className="rounded-xl border border-gray-200 p-6">
            <h3 className="mb-3 text-xl font-semibold text-gray-900">
              Build opportunities
            </h3>
            <p className="text-gray-600">
              Connect with people, request services and build trusted working
              relationships.
            </p>
          </article>
        </div>
      </section>
    </main>
  )
}

function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-20 text-center">
      <h1 className="mb-4 text-3xl font-bold text-gray-900">Welcome back</h1>
      <p className="text-gray-600">
        The login form will be added in Task T4.
      </p>
      <Link to="/" className="mt-6 inline-block font-semibold text-blue-700">
        Back to home
      </Link>
    </main>
  )
}

function RegisterPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-20 text-center">
      <h1 className="mb-4 text-3xl font-bold text-gray-900">
        Join SkillBridge
      </h1>
      <p className="text-gray-600">
        The registration form will be added in Task T4.
      </p>
      <Link to="/" className="mt-6 inline-block font-semibold text-blue-700">
        Back to home
      </Link>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="px-6 py-20 text-center">
      <h1 className="mb-4 text-3xl font-bold text-gray-900">
        Page not found
      </h1>
      <Link to="/" className="font-semibold text-blue-700">
        Return home
      </Link>
    </main>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
