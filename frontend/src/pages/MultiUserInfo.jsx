export default function MultiUserInfo() {
  return (
    <div className="max-w-2xl mx-auto mt-6 bg-white p-6 rounded-lg shadow">
      <h1 className="text-3xl font-bold mb-4">Multi-User Support</h1>

      <div className="space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-600 p-4">
          <h2 className="font-semibold text-blue-900 mb-2">✅ This App Supports Multiple Users</h2>
          <p className="text-blue-800">
            Multiple users can log in with their own accounts and use the app independently.
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">🔐 How It Works:</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            <li><strong>Sign Up:</strong> Create a new account with unique username and email</li>
            <li><strong>Log In:</strong> Login with your credentials to get a secure token</li>
            <li><strong>Personal Session:</strong> Each user gets an isolated session with their own token</li>
            <li><strong>Your Feed:</strong> See posts only from users you follow + your own posts</li>
            <li><strong>Log Out:</strong> Click "Sign Out" in navbar to end your session</li>
          </ol>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">🌐 Testing Multiple Users:</h3>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li><strong>Same Device:</strong> Open app in 2 different browsers (Chrome & Firefox)</li>
            <li><strong>Different Tabs:</strong> Open multiple incognito tabs to test different users</li>
            <li><strong>Different Devices:</strong> Use phone, tablet, or another computer to login</li>
            <li>Each user will have their own personalized experience</li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">🔒 Data Privacy:</h3>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Each user only sees their own posts and posts from followed users</li>
            <li>Users cannot modify other users' posts</li>
            <li>Each session is protected by JWT authentication</li>
            <li>Logout clears all user data from the device</li>
          </ul>
        </div>

        <div className="bg-green-50 border-l-4 border-green-600 p-4">
          <h3 className="font-semibold text-green-900 mb-2">🚀 Try It Now:</h3>
          <p className="text-green-800">
            Sign out and create/login with a different account to experience multi-user features!
          </p>
        </div>
      </div>
    </div>
  );
}
