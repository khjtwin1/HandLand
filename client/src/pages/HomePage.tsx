import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import backgroundImage from "../assets/home/main-bg.webp";
import characterImage from "../assets/home/main-character.webp";
import coinIcon from "../assets/home/coin.svg";
import gearIcon from "../assets/home/gear.svg";
import playIcon from "../assets/home/play.svg";
import logoImage from "../assets/logo.svg";
import { getToken } from "../api/auth";
import { ApiError } from "../api/client";
import { fetchHome } from "../api/learning";
import type { ContinueInfo } from "../api/learning";
import CharacterImage from "../components/CharacterImage";
import { useAuth } from "../hooks/useAuth";
import "../styles/main.css";

// 아직 화면이 없는 메뉴는 눌러도 이동하지 않아요
// TODO: 수어 사전, 이용 가이드, 도움말 화면이 만들어지면 링크로 교체
const SUB_MENUS = [
  { to: "/mypage", label: "마이페이지" },
  { to: null, label: "수어 사전" },
  { to: "/game", label: "클래스 코드 입장" },
  { to: null, label: "이용 가이드" },
];

// 이어서 학습 알약 안의 안내 문구
function continueText(info: ContinueInfo | null | undefined) {
  if (info === undefined) return "불러오는 중...";
  if (info === null) return "모든 랜드를 깨웠어요";
  const stage = String(info.chapter_no).padStart(2, "0");
  return `STAGE ${stage} ${info.title}`;
}

// 로그인 후 처음 보이는 메인 화면
export default function HomePage() {
  const { user, logout } = useAuth();
  // undefined: 불러오는 중, null: 모든 스테이지 클리어
  const [info, setInfo] = useState<ContinueInfo | null | undefined>(undefined);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    fetchHome(token)
      .then((home) => setInfo(home.continue))
      .catch((e) => {
        // 토큰이 만료됐으면 다시 로그인
        if (e instanceof ApiError && e.status === 401) {
          logout();
          return;
        }
        // 이어서 학습 정보만 못 받아도 나머지 메뉴는 쓸 수 있게 둔다
        setInfo(null);
      });
  }, [logout]);

  const continueTo = info ? `/stages/${info.stage_id}/learn` : "/map";

  return (
    <main className="main">
      <img className="main__bg" src={backgroundImage} alt="" />
      <img className="main__character" src={characterImage} alt="" />

      {/* 로고 */}
      <Link className="main__logo" to="/" aria-label="핸드랜드 홈">
        <img className="main__logo-image" src={logoImage} alt="" />
        <span className="main__logo-text">핸드랜드</span>
      </Link>

      {/* 왼쪽 메뉴 */}
      <nav className="main__menu" aria-label="주요 메뉴">
        <Link className="main__continue" to={continueTo}>
          <img className="main__continue-play" src={playIcon} alt="" />
          <strong className="main__continue-title">이어서 학습</strong>
          <span className="main__continue-desc">{continueText(info)}</span>
        </Link>

        <section className="main__group" aria-labelledby="menu-learn">
          <h2 className="main__group-title" id="menu-learn">
            학습하기
          </h2>
          <div className="main__pills">
            <Link className="main__pill" to="/map">
              탐험 지도
            </Link>
            <Link className="main__pill" to={continueTo}>
              수어 연습
            </Link>
            <Link className="main__pill" to="/mypage">
              학습 리포트
            </Link>
          </div>
        </section>

        <section className="main__group" aria-labelledby="menu-game">
          <h2 className="main__group-title" id="menu-game">
            게임
          </h2>
          <div className="main__pills">
            <Link className="main__pill" to="/game">
              게임 플레이
            </Link>
          </div>
        </section>

        <section className="main__group" aria-labelledby="menu-character">
          <h2 className="main__group-title" id="menu-character">
            내 캐릭터
          </h2>
          <div className="main__pills">
            <Link className="main__pill" to="/closet">
              캐릭터 꾸미기
            </Link>
          </div>
        </section>

        <ul className="main__sub-menu">
          {SUB_MENUS.map((menu) => (
            <li key={menu.label}>
              {menu.to ? (
                <Link className="main__sub-link" to={menu.to}>
                  {menu.label}
                </Link>
              ) : (
                <button
                  type="button"
                  className="main__sub-link main__sub-link--soon"
                  disabled
                  title="준비 중이에요"
                >
                  {menu.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* 오른쪽 위: 핸드코인, 프로필, 설정 */}
      {user && (
        <div className="main__profile">
          <p className="main__coin" aria-label={`핸드코인 ${user.coins}개`}>
            <img className="main__coin-icon" src={coinIcon} alt="" />
            {user.coins.toLocaleString()}
          </p>
          <Link className="main__card" to="/mypage" aria-label="내 정보">
            <CharacterImage className="main__avatar" look={user.look} />
            <span className="main__card-text">
              <strong className="main__card-name">{user.name}</strong>
              <span className="main__card-level">LV.{user.level}</span>
            </span>
          </Link>
          <Link className="main__gear" to="/mypage" aria-label="설정">
            <img className="main__gear-icon" src={gearIcon} alt="" />
          </Link>
        </div>
      )}

      {/* 아래쪽: 공지, 도움말, 로그아웃 */}
      {/* TODO: 공지를 서버에서 받아오게 되면 교체 */}
      <p className="main__notice">
        <span className="main__notice-tag">공지</span>
        12월에 새 대륙 ‘감정 대륙’이 열려요
      </p>
      <div className="main__bottom-buttons">
        <button type="button" className="main__small-button" disabled>
          도움말
        </button>
        <button type="button" className="main__small-button" onClick={logout}>
          로그아웃
        </button>
      </div>
    </main>
  );
}
