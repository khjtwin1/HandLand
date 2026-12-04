import { useState } from "react";
import type { RoomState } from "../api/rooms";
import { CARD_KIND_LABEL } from "../constants/rules";
import CharacterImage from "./CharacterImage";

interface RoomWaitingProps {
  room: RoomState;
  error: string;
  starting: boolean;
  onStart: () => void;
  onLeave: () => void;
}

// 대기실
export default function RoomWaiting({
  room,
  error,
  starting,
  onStart,
  onLeave,
}: RoomWaitingProps) {
  const [copied, setCopied] = useState(false);
  const { settings } = room;

  // 참여 코드를 복사해서 친구에게 바로 보낼 수 있게
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // 복사가 막힌 환경에서는 그냥 코드를 보고 알려 주면 돼요
    }
  };

  return (
    <main className="room-waiting">
      <aside className="room-waiting__side">
        <section className="room-waiting__card">
          <p className="room-waiting__label">참여 코드</p>
          <p className="room-waiting__code">{room.code}</p>
          <button
            type="button"
            className="room-waiting__copy"
            onClick={copyCode}
          >
            {copied ? "복사했어요!" : "코드 복사"}
          </button>
        </section>

        <section className="room-waiting__card">
          <h1 className="room-waiting__kind">
            수어카드게임 - {CARD_KIND_LABEL[settings.card_kind]}
          </h1>
          <ul className="room-waiting__chips" aria-label="게임 설정">
            {settings.themes.map((theme) => (
              <li key={theme}>{theme}</li>
            ))}
            <li>{settings.question_count}문제</li>
            <li>문제당 {settings.time_limit}초</li>
          </ul>
        </section>

        {error && (
          <p className="room-waiting__error" role="alert">
            {error}
          </p>
        )}

        <div className="room-waiting__actions">
          {room.is_host ? (
            <button
              type="button"
              className="room-waiting__start"
              onClick={onStart}
              disabled={starting}
            >
              게임 시작
            </button>
          ) : (
            <p className="room-waiting__hint">
              방장이 시작하면 게임이 시작돼요
            </p>
          )}
          <button
            type="button"
            className="room-waiting__leave"
            onClick={onLeave}
          >
            나가기
          </button>
        </div>
      </aside>

      <section className="room-waiting__board" aria-label="참여자">
        <h2 className="room-waiting__count">
          참여자{" "}
          <strong>
            {room.player_count} / {settings.max_players}명
          </strong>
        </h2>
        <ul className="room-waiting__players">
          {room.players.map((p) => (
            <li key={p.user_id} className="room-waiting__player">
              {p.is_host && <small>방장</small>}
              <CharacterImage className="room-waiting__avatar" look={p.look} />
              <span>{p.name}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
