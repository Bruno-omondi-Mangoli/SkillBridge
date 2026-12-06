
import { useEffect, useState } from "react";
import {
  activateUser,
  getAdminListings,
  getAdminUsers,
  hideListing,
  restoreListing,
  suspendUser,
} from "../services/admin";
import type { AdminListing, AdminUser } from "../types/admin";

function AdminPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");
  const [userStatusFilter, setUserStatusFilter] = useState("ALL");

  const totalUsers = users.length;

  const totalProviders = users.filter(
    (user) => user.role === "PROVIDER",
  ).length;

  const totalCustomers = users.filter(
    (user) => user.role === "CUSTOMER",
  ).length;

  const totalListings = listings.length;

  const filteredUsers = users.filter((user) => {
    const search = userSearch.toLowerCase().trim();

    const matchesSearch =
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search);

    const matchesRole =
      userRoleFilter === "ALL" || user.role === userRoleFilter;

    const matchesStatus =
      userStatusFilter === "ALL" || user.status === userStatusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  async function loadDashboard() {
    try {
      const [usersData, listingsData] = await Promise.all([
        getAdminUsers(),
        getAdminListings(),
      ]);

      setError("");
      setUsers(usersData);
      setListings(listingsData);
    } catch {
      setError("Unable to load admin data. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let isActive = true;

    Promise.all([getAdminUsers(), getAdminListings()])
      .then(([usersData, listingsData]) => {
        if (isActive) {
          setError("");
          setUsers(usersData);
          setListings(listingsData);
        }
      })
      .catch(() => {
        if (isActive) {
          setError("Unable to load admin data. Please try again.");
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  async function handleUserStatus(user: AdminUser) {
    const action = user.status === "ACTIVE" ? "suspend" : "activate";
    const actionKey = `user-${user.id}`;

    setBusyAction(actionKey);
    setActionError("");

    try {
      if (action === "suspend") {
        await suspendUser(user.id);
      } else {
        await activateUser(user.id);
      }

      await loadDashboard();
    } catch {
      setActionError(`Unable to ${action} ${user.name}. Please try again.`);
    } finally {
      setBusyAction(null);
    }
  }

  async function handleListingStatus(listing: AdminListing) {
    const action = listing.status === "ACTIVE" ? "hide" : "restore";
    const actionKey = `listing-${listing.id}`;

    setBusyAction(actionKey);
    setActionError("");

    try {
      if (action === "hide") {
        await hideListing(listing.id);
      } else {
        await restoreListing(listing.id);
      }

      await loadDashboard();
    } catch {
      setActionError(
        `Unable to ${action} "${listing.title}". Please try again.`,
      );
    } finally {
      setBusyAction(null);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-12">
        <p className="text-gray-600" role="status">
          Loading admin dashboard...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="mb-4 text-red-700" role="alert">
          {error}
        </p>
        <button
          type="button"
          onClick={() => {
                setLoading(true);
                void loadDashboard();
              }}
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-700">
          Administration
        </p>
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-gray-600">
          Manage SkillBridge users and service listings.
        </p>
      </div>

      {actionError && (
        <p
          className="mb-6 rounded-lg bg-red-50 p-4 text-red-700"
          role="alert"
        >
          {actionError}
        </p>
      )}

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Dashboard overview">
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total users</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{totalUsers}</p>
        </article>
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Providers</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">{totalProviders}</p>
        </article>
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Customers</p>
          <p className="mt-2 text-3xl font-bold text-green-700">{totalCustomers}</p>
        </article>
        <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Service listings</p>
          <p className="mt-2 text-3xl font-bold text-purple-700">{totalListings}</p>
        </article>
      </section>

      <section className="mb-12">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-gray-900">
            User Management
          </h2>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
            {filteredUsers.length} matching users
          </span>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-3">
          <input
            type="search"
            value={userSearch}
            onChange={(event) => setUserSearch(event.target.value)}
            placeholder="Search by name or email"
            aria-label="Search users by name or email"
            className="rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />

          <select
            value={userRoleFilter}
            onChange={(event) => setUserRoleFilter(event.target.value)}
            aria-label="Filter users by role"
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All roles</option>
            <option value="CUSTOMER">Customers</option>
            <option value="PROVIDER">Providers</option>
            <option value="ADMIN">Admins</option>
          </select>

          <select
            value={userStatusFilter}
            onChange={(event) => setUserStatusFilter(event.target.value)}
            aria-label="Filter users by status"
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        {filteredUsers.length === 0 ? (
          <p className="rounded-lg border border-gray-200 p-6 text-gray-600">
            No users match your search or selected filters.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-5 py-4 font-semibold">Name</th>
                  <th className="px-5 py-4 font-semibold">Email</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-4 font-medium text-gray-900">
                      {user.name}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {user.email}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {user.role}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.status === "ACTIVE"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {user.role === "ADMIN" ? (
                        <span className="text-gray-500">Admin account</span>
                      ) : (
                        <button
                          type="button"
                          disabled={busyAction === `user-${user.id}`}
                          onClick={() => void handleUserStatus(user)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            user.status === "ACTIVE"
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-green-700 hover:bg-green-800"
                          }`}
                        >
                          {busyAction === `user-${user.id}`
                            ? "Please wait..."
                            : user.status === "ACTIVE"
                              ? "Suspend"
                              : "Reactivate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-gray-900">
            Listing Management
          </h2>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-800">
            {listings.length} listings
          </span>
        </div>

        {listings.length === 0 ? (
          <p className="rounded-lg border border-gray-200 p-6 text-gray-600">
            No listings found.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {listings.map((listing) => (
              <article
                key={listing.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <h3 className="text-lg font-bold text-gray-900">
                    {listing.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      listing.status === "ACTIVE"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {listing.status}
                  </span>
                </div>

                <p className="mb-2 text-sm text-gray-600">
                  {listing.description}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Provider:</strong> {listing.provider.name}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Email:</strong> {listing.provider.email}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Category:</strong> {listing.category.name}
                </p>
                <p className="mb-4 text-sm text-gray-600">
                  <strong>Location:</strong> {listing.location}
                </p>

                <button
                  type="button"
                  disabled={busyAction === `listing-${listing.id}`}
                  onClick={() => void handleListingStatus(listing)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                    listing.status === "ACTIVE"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-green-700 hover:bg-green-800"
                  }`}
                >
                  {busyAction === `listing-${listing.id}`
                    ? "Please wait..."
                    : listing.status === "ACTIVE"
                      ? "Hide listing"
                      : "Restore listing"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminPage;
