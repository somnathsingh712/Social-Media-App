import { useState, useEffect } from "react";
import { api } from "../services/api";
import { Link, useSearchParams } from "react-router-dom";
import { FaSearch } from "react-icons/fa";

export default function Search() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const search = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users?username=${query}`);
        setResults(res.data);
      } catch (err) {
        console.log("Search error:", err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(search, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="max-w-2xl mx-auto mt-6">
      <div className="bg-white p-4 rounded-lg shadow-lg mb-6">
        <div className="flex items-center">
          <FaSearch className="text-gray-400 mr-3" />
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="text-center text-gray-500">Searching...</p>}

      {!loading && query && results.length === 0 && (
        <p className="text-center text-gray-500">No users found</p>
      )}

      <div className="space-y-3">
        {results.map((user) => (
          <Link
            key={user._id}
            to={`/profile/${user._id}`}
            className="block bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center">
              <img
                src={`https://i.pravatar.cc/40?u=${user._id}`}
                alt="avatar"
                className="w-10 h-10 rounded-full mr-3"
              />
              <div>
                <p className="font-semibold">{user.username}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
