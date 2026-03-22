import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { LoginPage } from "./auth/LoginPage";
import { AdminDashboardPage } from "./dashboard/AdminDashboardPage";
import { CollectorDashboard } from "./dashboard/CollectorDashboard";
import { UserDashboardPage } from "./dashboard/UserDashboardPage";
import { DevicesPage } from "./devices/DevicesPage";
import { GamificationPage } from "./gamification/GamificationPage";
import { MarketplacePage } from "./marketplace/MarketplacePage";
import { HistoryPage } from "./pages/HistoryPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProfilePage } from "./profile/ProfilePage";

function HomeRoute() {
  const role = localStorage.getItem("userRole") || "USER";

  if (role === "ADMIN") {
    return <AdminDashboardPage />;
  }

  if (role === "COLLECTOR") {
    return <CollectorDashboard />;
  }

  return <UserDashboardPage />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomeRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-dashboard"
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            <AdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user-dashboard"
        element={
          <ProtectedRoute allowedRoles={["USER"]}>
            <UserDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/devices"
        element={
          <ProtectedRoute allowedRoles={["USER"]}>
            <DevicesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute allowedRoles={["USER", "COLLECTOR"]}>
            <HistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute allowedRoles={["USER", "COLLECTOR", "ADMIN"]}>
            <GamificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/marketplace"
        element={
          <ProtectedRoute allowedRoles={["COLLECTOR"]}>
            <MarketplacePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={["USER", "COLLECTOR", "ADMIN"]}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
