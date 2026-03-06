import { useState, useEffect, useContext } from "react";
import { api } from "../services/api";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { FaUsers } from "react-icons/fa";

export default function Sidebar() {
  const { user } = useContext(AuthContext);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [following, setFollowing] = useState(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        setLoading(true);
        const res = await api.get("/users");
        // Filter out current user and show up to 5 suggestions
        const filtered = res.data
          .filter((u) => u._id !== user?._id)
          .slice(0, 5);
        setSuggestedUsers(filtered);

        // Track who user is already following
        const followingSet = new Set(
          filtered
            .filter((u) => u.followers?.includes(user?._id))
            .map((u) => u._id)
        );
        setFollowing(followingSet);
      } catch (err) {
        console.log("Fetch suggestions error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user?._id) {
      fetchSuggestions();
    }
  }, [user?._id]);

  const toggleFollow = async (id) => {
    try {
      await api.put(`/users/${id}/follow`);
      
      setFollowing((prev) => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
        return newSet;
      });
    } catch (err) {
      console.log("Follow error:", err);
    }
  };

  return (
    <div className="hidden lg:block lg:w-80 bg-white rounded-lg shadow p-4 h-fit sticky top-24">
      <div className="flex items-center mb-4">
        <FaUsers className="text-blue-600 mr-2" />
        <h3 className="text-xl font-semibold">Suggested for You</h3>
      </div>

      {loading && <p className="text-center text-gray-500 text-sm">Loading...</p>}

      {suggestedUsers.length === 0 && !loading && (
        <p className="text-center text-gray-500 text-sm">No suggestions yet</p>
      )}

      <div className="space-y-3">
        {suggestedUsers.map((suggestedUser) => (
          <div
            key={suggestedUser._id}
            className="flex items-center justify-between p-3 hover:bg-gray-50 rounded transition"
          >
            <Link
              to={`/profile/${suggestedUser._id}`}
              className="flex items-center flex-1"
            >
              <img
                src={`https://i.pravatar.cc/32?u=${suggestedUser._id}`}
                alt="avatar"
                className="w-8 h-8 rounded-full mr-2"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">
                  {suggestedUser.username}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {suggestedUser.followers?.length || 0} followers
                </p>
              </div>
            </Link>

            <button
              onClick={() => toggleFollow(suggestedUser._id)}
              className={`ml-2 px-3 py-1 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                following.has(suggestedUser._id)
                  ? "bg-gray-200 text-gray-800 hover:bg-gray-300"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {following.has(suggestedUser._id) ? "Following" : "Follow"}
            </button>
          </div>
        ))}
      </div>

      <Link
        to="/users"
        className="mt-4 w-full block text-center bg-blue-50 text-blue-600 hover:bg-blue-100 py-2 rounded font-semibold transition"
      >
        Explore All Users
      </Link>
    </div>
  );
}
