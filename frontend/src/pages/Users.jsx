import { useEffect, useState, useContext } from "react";
import { api } from "../services/api";
import { AuthContext } from "../context/AuthContext";

function Users() {
  const [users, setUsers] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await api.get("/users");
        setUsers(res.data);
      } catch {
        console.log("Fetch users error");
      }
    };
    
    loadUsers();
  }, []);

  // 🔹 Follow / Unfollow
  const toggleFollow = async (id) => {
    try {
      const res = await api.put(`/users/${id}/follow`);

      setUsers((prev) =>
        prev.map((u) =>
          u._id === id
            ? {
                ...u,
                followers: res.data.followers,
              }
            : u
        )
      );
    } catch {
      console.log("Follow error");
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-6 space-y-4">
      <h2 className="text-2xl font-semibold">👥 Users</h2>

      {users
        .filter((u) => u._id !== user._id)
        .map((u) => {
          const isFollowing = u.followers?.includes(user._id);

          return (
            <div
              key={u._id}
              className="bg-white p-4 rounded-lg shadow flex justify-between items-center"
            >
              <div className="flex items-center">
                <img
                  src={`https://i.pravatar.cc/40?u=${u._id}`}
                  alt="avatar"
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <h4 className="font-medium">{u.username}</h4>
                  <p className="text-sm text-gray-600">
                    Followers: {u.followers?.length || 0}
                  </p>
                </div>
              </div>

              <button
                onClick={() => toggleFollow(u._id)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  isFollowing
                    ? "bg-gray-300 text-gray-700 hover:bg-gray-400"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
            </div>
          );
        })}
    </div>
  );
}

export default Users;
