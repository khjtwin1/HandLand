import { useState } from "react";
import type { FormEvent } from "react";
import { changePassword, deleteAccount, getToken } from "../api/auth";
import { ApiError } from "../api/client";
import Button from "../components/Button";
import CharacterImage from "../components/CharacterImage";
import ReportContent from "../components/ReportContent";
import { useAuth } from "../hooks/useAuth";
import "../styles/mypage.css";

type Panel = "password" | "delete" | null;

// 마이페이지: 프로필(로그아웃·비밀번호 변경·회원 탈퇴 포함) → 학습 리포트
export default function MyPage() {
  const { user, logout } = useAuth();
  const [panel, setPanel] = useState<Panel>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [nextConfirm, setNextConfirm] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  // 입력칸 열기/닫기: 열 때마다 입력값과 메시지를 비워요
  const togglePanel = (target: Exclude<Panel, null>) => {
    setPanel((prev) => (prev === target ? null : target));
    setCurrent("");
    setNext("");
    setNextConfirm("");
    setError("");
    setNotice("");
  };

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    const token = getToken();
    if (!token) return;
    if (next !== nextConfirm) {
      setError("새 비밀번호가 서로 달라요");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await changePassword(token, current, next, nextConfirm);
      setPanel(null);
      setCurrent("");
      setNext("");
      setNextConfirm("");
      setNotice("비밀번호를 바꿨어요");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "비밀번호를 바꾸지 못했어요");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (event: FormEvent) => {
    event.preventDefault();
    const token = getToken();
    if (!token) return;
    setBusy(true);
    setError("");
    try {
      await deleteAccount(token, current);
      logout(); // 토큰을 지우고 로그인 전 화면으로
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "탈퇴하지 못했어요");
      setBusy(false);
    }
  };

  const cancelButton = (
    <Button variant="outline" type="button" onClick={() => togglePanel(panel!)}>
      취소
    </Button>
  );

  return (
    <main className="mypage">
      <h1 className="mypage__title">마이페이지</h1>

      <section className="mypage__card" aria-label="내 정보">
        <div className="mypage__top">
          <div className="mypage__profile">
            <CharacterImage look={user.look} className="mypage__character" />
            <div>
              <p className="mypage__name">{user.name}</p>
              <p className="mypage__info">
                Lv.{user.level} · 핸드코인 {user.coins}
              </p>
              <p className="mypage__info">아이디 {user.login_id}</p>
            </div>
          </div>

          <div className="mypage__actions">
            <Button variant="outline" onClick={logout}>
              로그아웃
            </Button>
            <Button
              variant="outline"
              aria-expanded={panel === "password"}
              onClick={() => togglePanel("password")}
            >
              비밀번호 변경
            </Button>
            <Button
              variant="outline"
              className="mypage__danger"
              aria-expanded={panel === "delete"}
              onClick={() => togglePanel("delete")}
            >
              회원 탈퇴
            </Button>
          </div>
        </div>

        {notice && (
          <p className="mypage__notice" role="status">
            {notice}
          </p>
        )}

        {panel === "password" && (
          <form className="mypage__form" onSubmit={handleChangePassword}>
            <label className="mypage__label" htmlFor="current-password">
              현재 비밀번호
            </label>
            <input
              id="current-password"
              className="mypage__input"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
            <label className="mypage__label" htmlFor="new-password">
              새 비밀번호
            </label>
            <input
              id="new-password"
              className="mypage__input"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
            />
            <label className="mypage__label" htmlFor="new-password-confirm">
              새 비밀번호 확인
            </label>
            <input
              id="new-password-confirm"
              className="mypage__input"
              type="password"
              autoComplete="new-password"
              value={nextConfirm}
              onChange={(e) => setNextConfirm(e.target.value)}
            />
            {error && (
              <p className="mypage__error" role="alert">
                {error}
              </p>
            )}
            <div className="mypage__buttons">
              {cancelButton}
              <Button
                type="submit"
                disabled={busy || !current || !next || !nextConfirm}
              >
                변경하기
              </Button>
            </div>
          </form>
        )}

        {panel === "delete" && (
          <form className="mypage__form" onSubmit={handleDelete}>
            <p className="mypage__warn">
              탈퇴하면 학습 기록, 아이템, 만든 방이 모두 지워지고 되돌릴 수
              없어요. 계속하려면 비밀번호를 입력해 주세요.
            </p>
            <label className="mypage__label" htmlFor="delete-password">
              비밀번호
            </label>
            <input
              id="delete-password"
              className="mypage__input"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
            {error && (
              <p className="mypage__error" role="alert">
                {error}
              </p>
            )}
            <div className="mypage__buttons">
              {cancelButton}
              <Button
                type="submit"
                className="mypage__delete-button"
                disabled={busy || current === ""}
              >
                탈퇴하기
              </Button>
            </div>
          </form>
        )}
      </section>

      <ReportContent />
    </main>
  );
}
