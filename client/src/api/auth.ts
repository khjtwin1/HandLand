import { request } from "./client";
import type { Look } from "../constants/character";

export interface User {
  id: number;
  login_id: string;
  name: string;
  level: number;
  coins: number;
  look: Look; // 꾸민 캐릭터 모습
}

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

const TOKEN_KEY = "handland_token";

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // 저장 실패 시 새로고침하면 로그아웃되지만 이번 접속은 계속 가능
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // 무시
  }
}

// 로그인: 성공하면 토큰을 저장하고 사용자 정보를 돌려줌
export async function login(loginId: string, password: string): Promise<User> {
  const data = await request<LoginResponse>("/auth/login", {
    method: "POST",
    body: { login_id: loginId, password },
  });
  saveToken(data.access_token);
  return data.user;
}

// 저장된 토큰으로 내 정보 조회(새로고침해도 로그인 유지)
export function fetchMe(token: string): Promise<User> {
  return request<User>("/auth/me", { token });
}

// 회원가입: 기관에서 등록한 아이디만 가입할 수 있고, 성공하면 바로 로그인까지 이어서 한다
export async function signup(
  loginId: string,
  password: string,
  passwordConfirm: string,
  name: string,
): Promise<User> {
  await request<{ message: string }>("/auth/signup", {
    method: "POST",
    body: {
      login_id: loginId,
      password,
      password_confirm: passwordConfirm,
      name,
    },
  });
  return login(loginId, password);
}

// 회원 탈퇴: 비밀번호를 한 번 더 확인해요
export function deleteAccount(token: string, password: string) {
  return request<{ message: string }>("/auth/me", {
    method: "DELETE",
    body: { password },
    token,
  });
}

// 비밀번호 변경: 현재 비밀번호를 확인하고 새 비밀번호로 바꿔요
export function changePassword(
  token: string,
  currentPassword: string,
  newPassword: string,
  newPasswordConfirm: string,
) {
  return request<{ message: string }>("/auth/password", {
    method: "POST",
    body: {
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirm: newPasswordConfirm,
    },
    token,
  });
}
