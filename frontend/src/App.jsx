import { AuthProvider, useAuth } from "./context/AuthProvider";
import Login from "./Login";
import Dashboard from "./pages/Dashboard"; // Make sure to adjust your dashboard import path

// 🛠️ This wrapper component safely reads the auth state inside the Provider tree
function AppContent() {
  const { isAuthenticated, loading } = useAuth();

  // 1. Prevent screen flickering while checking if a token exists in localStorage
  if (loading) {
    return null; 
  }

  // 2. Conditionally render screens based on authentication status
  return isAuthenticated ? <Dashboard /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}