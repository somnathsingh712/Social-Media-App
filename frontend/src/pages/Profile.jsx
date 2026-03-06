import { useEffect, useState, useContext } from "react";
import { api } from "../services/api";
import { useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Profile() {
  const { id } = useParams();
  const { user } = useContext(AuthContext); // Logged-in user

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingFollow, setUpdatingFollow] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/users/${id}/profile`);
        setProfile(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, [id]);

  const handleFollow = async () => {
    try {
      setUpdatingFollow(true);

      const res = await api.put(`/users/follow/${id}`);

      setProfile((prev) => ({
        ...prev,
        isFollowing: res.data.following,
        followersCount: res.data.followersCount
      }));

    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingFollow(false);
    }
  };

  if (loading) return <p className="text-center mt-6">Loading...</p>;
  if (!profile) return <p className="text-center mt-6">User not found</p>;

  const isOwnProfile = user?._id === id;

  return (
    <div className="max-w-md mx-auto mt-8 bg-white p-6 rounded-lg shadow text-center">
      <img
        src={`https://i.pravatar.cc/100?u=${profile._id}`}
        alt="avatar"
        className="w-24 h-24 rounded-full mx-auto mb-4"
      />
      <h2 className="text-2xl font-semibold mb-2">
        {profile.username}
      </h2>

      <div className="flex justify-center space-x-6 text-gray-700 mb-4">
        <p className="font-medium">{profile.postsCount} posts</p>
        <Link
          to={`/followers/${profile._id}`}
          className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
        >
          {profile.followersCount} followers
        </Link>
        <Link
          to={`/following/${profile._id}`}
          className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer"
        >
          {profile.followingCount} following
        </Link>
      </div>
      {!isOwnProfile && (
        <button
          onClick={handleFollow}
          disabled={updatingFollow}
          className={`mt-6 w-full px-4 py-2 rounded-md transition-colors ${
            profile.isFollowing
              ? "bg-gray-300 text-gray-800 hover:bg-gray-400"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {updatingFollow
            ? "Processing..."
            : profile.isFollowing
            ? "Unfollow"
            : "Follow"}
        </button>
      )}
    </div>
  );
}