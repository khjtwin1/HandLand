import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import RequireAuth from "./components/RequireAuth";
import AuthProvider from "./contexts/AuthProvider";
import { useAuth } from "./hooks/useAuth";
import ClosetPage from "./pages/ClosetPage";
import GamePage from "./pages/GamePage";
import HomePage from "./pages/HomePage";
import LearnPage from "./pages/LearnPage";
import LoginPage from "./pages/LoginPage";
import MapPage from "./pages/MapPage";
import MyPage from "./pages/MyPage";
import QuizPage from "./pages/QuizPage";
import RoomPage from "./pages/RoomPage";
import SignupPage from "./pages/SignupPage";
import "./styles/app.css";

// 이미 로그인했으면 홈으로
function LoginRoute() {
  const { user, loading, setUser } = useAuth();

  if (loading) {
    return <div className="app-loading">불러오는 중...</div>;
  }
  if (user) {
    return <Navigate to="/" replace />;
  }
  return <LoginPage onLogin={setUser} />;
}

// 회원가입도 로그인과 같은 규칙: 이미 로그인했으면 홈으로
function SignupRoute() {
  const { user, loading, setUser } = useAuth();

  if (loading) {
    return <div className="app-loading">불러오는 중...</div>;
  }
  if (user) {
    return <Navigate to="/" replace />;
  }
  return <SignupPage onSignup={setUser} />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />
          <Route path="/signup" element={<SignupRoute />} />
          <Route element={<RequireAuth />}>
            {/* 문제 풀이는 상단 메뉴 없이 전체 화면으로 */}
            <Route path="/stages/:stageId/quiz" element={<QuizPage />} />
            {/* 게임 방(대기실, 진행)도 상단 메뉴 없는 전체 화면 */}
            <Route path="/game/:code" element={<RoomPage />} />
            {/* 메인 화면도 상단 메뉴 없이 전체 화면으로 */}
            <Route path="/" element={<HomePage />} />
            <Route element={<AppLayout />}>
              <Route path="/map" element={<MapPage />} />
              {/* 수어연습은 탐험 지도로 합쳐졌어요 */}
              <Route path="/practice" element={<Navigate to="/map" replace />} />
              <Route path="/mypage" element={<MyPage />} />
              <Route path="/stages/:stageId/learn" element={<LearnPage />} />
              <Route path="/closet" element={<ClosetPage />} />
              <Route path="/report" element={<Navigate to="/mypage" replace />} />
              <Route path="/game" element={<GamePage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
