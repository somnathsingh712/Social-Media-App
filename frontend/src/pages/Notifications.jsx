import { useState, useEffect, useContext } from "react";
import { api } from "../services/api";
import { FaBell } from "react-icons/fa";
import { AuthContext } from "../context/AuthContext";

export default function Notifications() {
  const { socket } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const getNotificationMessage = (notification) => {
    const sender = notification.from?.username || "Someone";

    if (notification.type === "follow") {
      return `${sender} started following you`;
    }

    if (notification.type === "like") {
      return `${sender} liked your post`;
    }

    if (notification.type === "comment") {
      return `${sender} commented on your post`;
    }

    return "You have a new notification";
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const res = await api.get("/users/notifications");
        setNotifications(res.data);

        const unread = res.data.filter((n) => !n.read).map((n) => n._id);
        if (unread.length > 0) {
          await Promise.all(
            unread.map((id) => api.put(`/users/notifications/${id}/read`))
          );
        }
      } catch (err) {
        console.log("Notifications not yet available:", err);
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket]);

  return (
    <div className="max-w-2xl mx-auto mt-6">
      <div className="flex items-center mb-6">
        <FaBell className="text-blue-600 mr-3 text-2xl" />
        <h2 className="text-2xl font-semibold">Notifications</h2>
      </div>

      {loading && <p className="text-center text-gray-500">Loading...</p>}

      {notifications.length === 0 && !loading && (
        <div className="text-center py-12">
          <FaBell className="text-gray-300 text-5xl mx-auto mb-4" />
          <p className="text-gray-500">No notifications yet</p>
        </div>
      )}

      <div className="space-y-3">
        {notifications.map((notification) => (
          <div
            key={notification._id}
            className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <p className="text-gray-800">{getNotificationMessage(notification)}</p>
            {notification.createdAt && (
              <p className="text-xs text-gray-400 mt-2">
                {new Date(notification.createdAt).toLocaleString()}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
