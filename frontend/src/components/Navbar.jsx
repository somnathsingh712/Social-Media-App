import { Link, useNavigate } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { FaSearch, FaBell, FaHome, FaUsers, FaUser } from "react-icons/fa";
import { api } from "../services/api";

export default function Navbar() {
  const { user, logout, socket } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get("/users/notifications/unread");
        setUnreadCount(res.data.unread || 0);
      } catch {
        setUnreadCount(0);
      }
    };

    fetchUnread();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = () => {
      setUnreadCount((prev) => prev + 1);
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${searchQuery}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    const confirm = window.confirm(
      `Are you sure you want to logout? (User: ${user?.username})`
    );
    if (confirm) {
      logout();
      navigate("/login");
    }
  };

  return (
    <header className="bg-white/90 backdrop-blur-sm fixed inset-x-0 top-0 shadow-md py-4 px-6 flex justify-between items-center z-10">
      <div className="text-2xl font-extrabold text-blue-600">
        <Link to="/">SocialApp</Link>
      </div>

      <nav className="flex items-center space-x-2 md:space-x-4">
        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center">
          <div className="relative">
            <input
              className="px-3 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <FaSearch className="absolute right-3 top-2.5 text-gray-400" />
          </div>
        </form>

        {/* Search mobile icon */}
        <Link
          to="/search"
          className="md:hidden text-gray-600 hover:text-gray-800 transition-colors"
          title="Search"
        >
          <FaSearch className="text-lg" />
        </Link>

        {/* Home */}
        <Link
          to="/"
          className="text-gray-600 hover:text-gray-800 transition-colors"
          title="Feed"
        >
          <FaHome className="text-lg" />
        </Link>

        {/* Users */}
        <Link
          to="/users"
          className="text-gray-600 hover:text-gray-800 transition-colors"
          title="Users"
        >
          <FaUsers className="text-lg" />
        </Link>

        {/* Notifications */}
        <Link
          to="/notifications"
          onClick={() => setUnreadCount(0)}
          className="text-gray-600 hover:text-gray-800 transition-colors relative"
          title="Notifications"
        >
          <FaBell className="text-lg" />
          {unreadCount > 0 && (
            <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        {/* Profile */}
        <Link
          to={`/profile/${user?._id || user?.id}`}
          className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
          title="Profile"
        >
          <img
            src={`https://i.pravatar.cc/32?u=${user?._id}`}
            alt="me"
            className="w-8 h-8 rounded-full"
          />
        </Link>

        {/* Logout with confirmation */}
        <button
          onClick={handleLogout}
          className="text-red-500 hover:text-red-700 transition-colors px-2 py-1 bg-red-100 rounded text-sm flex items-center"
          title={`Logout ${user?.username}`}
        >
          Sign Out
        </button>
      </nav>

      {/* User session indicator */}
      <div className="text-xs text-gray-600 ml-auto">
        Logged in as: <span className="font-semibold text-gray-800">{user?.username}</span>
      </div>
    </header>
  );
}
