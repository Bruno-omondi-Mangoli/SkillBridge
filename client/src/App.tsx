import { Link, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ListingsPage from './pages/ListingsPage'
import ListingDetailPage from './pages/ListingDetailPage'
import PublicProviderProfilePage from './pages/PublicProviderProfilePage'
import ProtectedRoute from './components/ProtectedRoute'
import ProviderProfilePage from './pages/ProviderProfilePage'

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
        <Route path="/providers/:id" element={<PublicProviderProfilePage />} />
        <Route element={<ProtectedRoute allowedRoles={["PROVIDER"]} />}>
          <Route path="/provider/profile" element={<ProviderProfilePage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
