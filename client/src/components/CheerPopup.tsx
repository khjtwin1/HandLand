import { useAuth } from "../hooks/useAuth";
import CharacterImage from "./CharacterImage";
import "../styles/components/CheerPopup.css";

interface CheerPopupProps {
  title: string;
  sub: string;
  note?: string | null;
}

// 문제를 맞혔을 때 응원 팝업
export default function CheerPopup({ title, sub, note }: CheerPopupProps) {
  const { user } = useAuth();
  return (
    <div className="cheer-popup" role="status" aria-live="polite">
      <div className="cheer-popup__box">
        {/* 내가 꾸민 캐릭터가 응원해 줘요 */}
        <CharacterImage look={user?.look} />
        <p className="cheer-popup__title">{title}</p>
        <p className="cheer-popup__sub">{sub}</p>
        {note && <p className="cheer-popup__note">{note}</p>}
      </div>
    </div>
  );
}
