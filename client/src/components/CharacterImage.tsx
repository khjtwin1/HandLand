import { characterSrc } from "../constants/character";
import type { Look } from "../constants/character";

interface CharacterImageProps {
  look: Look | null | undefined;
  className?: string;
  alt?: string;
}

// 꾸민 캐릭터 이미지 (프로필, 정답 팝업, 대결 화면에서 같이 씀)
export default function CharacterImage({
  look,
  className,
  alt = "",
}: CharacterImageProps) {
  return <img className={className} src={characterSrc(look)} alt={alt} />;
}
