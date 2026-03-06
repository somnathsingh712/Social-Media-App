import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useParams } from "react-router-dom";

export default function Following() {
  const { id } = useParams();
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    if (!id) return;
    
    const load = async () => {
      const res = await api.get(`/users/${id}/following`);
      setFollowing(res.data);
    };
    
    load();
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto mt-6">
      <h2 className="text-2xl font-semibold mb-4">Following</h2>

      <ul className="space-y-2">
        {following.map((user) => (
          <li
            key={user._id}
            className="bg-white p-3 rounded-lg shadow flex items-center"
          >
            <img
              src={`https://i.pravatar.cc/32?u=${user._id}`}
              alt="avatar"
              className="w-8 h-8 rounded-full mr-3"
            />
            {user.username}
          </li>
        ))}
      </ul>
    </div>
  );
}
