import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";
import ProfileMenu from "./ProfileMenu";
import "../styles/components/Header.css";

const MENUS = [
  { to: "/map", label: "학습하기" },
  { to: "/game", label: "게임하기" },
  { to: "/closet", label: "내 캐릭터" },
];

// 상단 메뉴
export default function Header() {
  return (
    <header className="header">
      <Link className="header__logo" to="/" aria-label="핸드랜드 홈">
        <Logo />
      </Link>

      <nav className="header__nav" aria-label="주요 메뉴">
        {MENUS.map((menu) => (
          <NavLink
            key={menu.to}
            to={menu.to}
            className={({ isActive }) =>
              isActive ? "header__link header__link--active" : "header__link"
            }
          >
            {menu.label}
          </NavLink>
        ))}
      </nav>

      <div className="header__actions">
        <Link className="header__chip" to="/game">
          클래스 코드 입장
        </Link>
        <ProfileMenu />
      </div>
    </header>
  );
}
