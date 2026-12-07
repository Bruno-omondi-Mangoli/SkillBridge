
import { Link, Route, Routes } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ListingsPage from './pages/ListingsPage'
import ListingDetailPage from './pages/ListingDetailPage'
import PublicProviderProfilePage from './pages/PublicProviderProfilePage'
import ProtectedRoute from './components/ProtectedRoute'
import ProviderProfilePage from './pages/ProviderProfilePage'
import CreateListingPage from './pages/CreateListingPage'
import MyRequestsPage from './pages/MyRequestsPage'
import IncomingRequestsPage from './pages/IncomingRequestsPage'
import MatchingPage from './pages/MatchingPage'
import AdminPage from './pages/AdminPage'
import { useAuth } from './context/useAuth'

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link to="/" className="text-2xl font-bold text-blue-700">
          SkillBridge
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <Link to="/" className="text-gray-700 hover:text-blue-700">
            Home
          </Link>

          {isAuthenticated && user?.role === 'CUSTOMER' && (
            <>
              <Link to="/matches" className="text-gray-700 hover:text-blue-700">
                Find Skills
              </Link>
              <Link to="/my-requests" className="text-gray-700 hover:text-blue-700">
                My Requests
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === 'PROVIDER' && (
            <>
              <Link
                to="/provider/create-listing"
                className="font-semibold text-blue-700 hover:text-blue-800"
              >
                Create Service
              </Link>

              <Link to="/provider/requests" className="text-gray-700 hover:text-blue-700">
                Incoming Requests
              </Link>

              <Link to="/provider/profile" className="text-gray-700 hover:text-blue-700">
                Provider Profile
              </Link>
            </>
          )}

          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link to="/admin" className="font-semibold text-blue-700 hover:text-blue-800">
              Admin Dashboard
            </Link>
          )}

          {isAuthenticated ? (
            <>
              <span className="text-sm text-gray-600">
                Welcome, {user?.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-blue-700">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
              >
                Get started
              </Link>
            </>
          )}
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

        <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
          <Route path="/matches" element={<MatchingPage />} />
          <Route path="/my-requests" element={<MyRequestsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['PROVIDER']} />}>
          <Route path="/provider/create-listing" element={<CreateListingPage />} />
          <Route path="/provider/profile" element={<ProviderProfilePage />} />
          <Route path="/provider/requests" element={<IncomingRequestsPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
