import type { ItemCategory, ClosetData, ShopItem } from "../api/shop";
import type { Look } from "../constants/character";
import CharacterImage from "./CharacterImage";
import "../styles/components/CharacterPreview.css";

const LABEL: Record<ItemCategory, string> = {
  hair: "머리 스타일",
  face: "얼굴",
  outfit: "복장",
};

interface CharacterPreviewProps {
  equipped: ClosetData["equipped"];
  tryOn: Partial<Record<ItemCategory, ShopItem>>;
  onReset: () => void;
}

// 캐릭터 미리보기
export default function CharacterPreview({
  equipped,
  tryOn,
  onReset,
}: CharacterPreviewProps) {
  const trying = Object.keys(tryOn).length > 0;
  // 입어보는 아이템이 있으면 그걸 우선해서 보여줘요
  const look: Look = {
    hair: tryOn.hair?.name ?? equipped.hair?.name ?? null,
    face: tryOn.face?.name ?? equipped.face?.name ?? null,
    outfit: tryOn.outfit?.name ?? equipped.outfit?.name ?? null,
  };
  return (
    <section className="character-preview" aria-label="캐릭터 미리보기">
      {trying && <span className="character-preview__chip">입어보는 중</span>}
      <button
        type="button"
        className="character-preview__reset"
        onClick={onReset}
        disabled={!trying}
      >
        처음 모습으로
      </button>

      <div className="character-preview__figure">
        <CharacterImage look={look} alt="내 캐릭터" />
      </div>

      <ul className="character-preview__slots">
        {(Object.keys(LABEL) as ItemCategory[]).map((c) => (
          <li key={c}>
            <span>{LABEL[c]}</span>
            <strong>
              {tryOn[c]?.name ?? equipped[c]?.name ?? "아직 없어요"}
            </strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
