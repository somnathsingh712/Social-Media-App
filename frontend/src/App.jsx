import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";

// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Feed from "./pages/Feed";
import Users from "./pages/Users";
import Followers from "./pages/Followers";
import Following from "./pages/Following";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import Notifications from "./pages/Notifications";
import MultiUserInfo from "./pages/MultiUserInfo";

function App() {
  const { user } = useContext(AuthContext);

  // 🔐 If not logged in → show auth pages (login/signup)
  if (!user) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        {/* navbar component */}
        <Navbar />

        {/* route container (make room for fixed navbar) */}
        <div className="max-w-2xl mx-auto mt-20 px-4">
          <Routes>

        {/* HOME FEED */}
        <Route path="/" element={<Feed />} />

        {/* SEARCH */}
        <Route path="/search" element={<Search />} />

        {/* NOTIFICATIONS */}
        <Route path="/notifications" element={<Notifications />} />

        {/* MULTI-USER INFO */}
        <Route path="/info" element={<MultiUserInfo />} />

        {/* USERS */}
        <Route path="/users" element={<Users />} />

        {/* PROFILE */}
        <Route
          path="/profile/:id"
          element={<Profile />}
        />

        {/* FOLLOWERS */}
        <Route
          path="/followers/:id"
          element={<Followers />}
        />

        {/* FOLLOWING */}
        <Route
          path="/following/:id"
          element={<Following />}
        />

        {/* default redirect */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </div>
    </div>
    </BrowserRouter>
  );
}


export default App;
