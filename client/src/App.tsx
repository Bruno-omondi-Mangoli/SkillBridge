import { Link, Route, Routes } from 'react-router-dom'
import ListingsPage from './pages/ListingsPage'
import ListingDetailPage from './pages/ListingDetailPage'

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
        <Route path="/" element={<ListingsPage />} />
        <Route path="/listings/:id" element={<ListingDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
