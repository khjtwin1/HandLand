import type { User } from '../api/auth'
import Logo from '../components/Logo'
import MascotPanel from '../components/MascotPanel'
import SignupForm from '../components/SignupForm'
import '../styles/login.css'

interface SignupPageProps {
  onSignup: (user: User) => void
}

// 회원가입 화면: 로그인과 같은 배치(왼쪽 소개 패널 + 오른쪽 폼)
export default function SignupPage({ onSignup }: SignupPageProps) {
  return (
    <div className="login-page">
      <div className="login-page__panel">
        <MascotPanel />
      </div>
      <main className="login-page__main">
        <div className="login-page__logo">
          <Logo />
        </div>
        <SignupForm onSuccess={onSignup} />
      </main>
    </div>
  )
}
