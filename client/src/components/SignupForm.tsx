import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { signup } from '../api/auth'
import type { User } from '../api/auth'
import { ApiError } from '../api/client'
import Button from './Button'
import TextField from './TextField'
import '../styles/components/LoginForm.css'

interface SignupFormProps {
  onSuccess: (user: User) => void
}

// 회원가입 폼: 누구나 가입할 수 있어요
export default function SignupForm({ onSuccess }: SignupFormProps) {
  const [loginId, setLoginId] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    // 서버에 보내기 전에 화면에서 먼저 검사
    if (!loginId.trim() || !name.trim() || !password || !passwordConfirm) {
      setError('모든 칸을 입력해 주세요')
      return
    }
    if (password.length < 4) {
      setError('비밀번호는 4자 이상이어야 해요')
      return
    }
    if (password !== passwordConfirm) {
      setError('비밀번호 확인이 일치하지 않아요')
      return
    }

    setError('')
    setLoading(true)
    try {
      // 가입에 성공하면 바로 로그인된 상태로 홈으로 이동
      const user = await signup(loginId.trim(), password, passwordConfirm, name.trim())
      onSuccess(user)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : '문제가 생겼어요. 잠시 후 다시 시도해 주세요')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <h1 className="login-form__title">회원가입</h1>
      <p className="login-form__desc">사용할 아이디와 비밀번호를 입력해 주세요</p>

      <TextField
        id="signup-id"
        label="아이디"
        value={loginId}
        onChange={(e) => setLoginId(e.target.value)}
        autoComplete="username"
        placeholder="사용할 아이디"
      />
      <TextField
        id="signup-name"
        label="이름"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoComplete="name"
        placeholder="이름을 입력하세요"
      />
      <TextField
        id="signup-password"
        label="비밀번호"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        placeholder="4자 이상"
      />
      <TextField
        id="signup-password-confirm"
        label="비밀번호 확인"
        type="password"
        value={passwordConfirm}
        onChange={(e) => setPasswordConfirm(e.target.value)}
        autoComplete="new-password"
        placeholder="비밀번호를 한 번 더 입력하세요"
      />

      {error && (
        <p className="login-form__error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" fullWidth disabled={loading}>
        {loading ? '가입 중...' : '가입하기'}
      </Button>

      <p className="login-form__footer">
        이미 계정이 있나요?
        <Link className="login-form__link" to="/login">
          로그인
        </Link>
      </p>
    </form>
  )
}
