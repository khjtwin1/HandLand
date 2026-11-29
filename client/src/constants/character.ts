// 캐릭터 꾸미기: 아이템 이름 -> 이미지 파일 이름 연결
// 캐릭터 이미지는 (베레모 색 × 표정 × 복장) 조합마다 한 장씩 있어요.
// assets/characters/<hair>-<face>-<outfit>.webp  예) blue-basic-none.webp
// 아이템 카드용 작은 이미지는 assets/items/<category>-<키>.webp

import type { ItemCategory } from "../api/shop";

// 장착 중인 아이템 이름 (없으면 null -> 기본 모습)
export type Look = Record<ItemCategory, string | null>;

export const EMPTY_LOOK: Look = { hair: null, face: null, outfit: null };

const KEYS: Record<ItemCategory, Record<string, string>> = {
  hair: {
    "파란 베레모": "blue",
    "노랑 베레모": "yellow",
    "민트 베레모": "mint",
    "핑크 베레모": "pink",
    "차콜 베레모": "charcoal",
  },
  face: {
    "기본 표정": "basic",
    "윙크 표정": "wink",
    "웃는 눈 표정": "smile",
  },
  outfit: {
    "하트 나비넥타이": "bowtie",
    "파란 스카프": "scarf",
  },
};

// 아무것도 안 입었을 때 보여줄 기본 모습
const DEFAULTS: Record<ItemCategory, string> = {
  hair: "blue",
  face: "basic",
  outfit: "none",
};

const characterFiles = import.meta.glob("../assets/characters/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;

const itemFiles = import.meta.glob("../assets/items/*.webp", {
  eager: true,
  import: "default",
}) as Record<string, string>;

// 꾸민 모습에 맞는 캐릭터 이미지 주소
export function characterSrc(look: Look | null | undefined): string {
  const l = look ?? EMPTY_LOOK;
  const key = (c: ItemCategory) =>
    (l[c] ? KEYS[c][l[c] as string] : undefined) ?? DEFAULTS[c];
  return (
    characterFiles[
      `../assets/characters/${key("hair")}-${key("face")}-${key("outfit")}.webp`
    ] ?? ""
  );
}

// 아이템 카드에 보여줄 작은 이미지 주소 (없으면 null)
export function itemThumbSrc(
  category: ItemCategory,
  name: string,
): string | null {
  const key = KEYS[category][name];
  if (!key) return null;
  return itemFiles[`../assets/items/${category}-${key}.webp`] ?? null;
}
