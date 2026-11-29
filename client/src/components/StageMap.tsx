import type { MapStage } from "../api/learning";
import checkIcon from "../assets/icons/check.svg";
import flagIcon from "../assets/icons/flag.svg";
import lockIcon from "../assets/icons/lock.svg";
import islandImage from "../assets/map-island.webp";
import "../styles/components/StageMap.css";

interface StageMapProps {
  stages: MapStage[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

// 섬 그림(1025 x 868) 위의 스테이지 자리: [x%, y%]
// 일러스트에 발판이 6개(마지막은 별이 있는 목표 지점)라서 그 위치에 맞춰 올려요.
const PLATFORMS: [number, number][] = [
  [11.5, 63.5], // 01 왼쪽 아래
  [22.9, 36.7], // 02 왼쪽 위
  [50.7, 56.1], // 03 가운데
  [59.5, 34.6], // 04 가운데 위
  [78.0, 56.4], // 05 오른쪽
];
const GOAL: [number, number] = [80.0, 22.5]; // 목표(대륙 클리어) 발판
// 스테이지가 6개보다 많을 때는 해변에 자리를 더 만들어요 (TODO: 일러스트에 발판 추가되면 교체)
const EXTRA: [number, number][] = [
  [85.0, 73.0],
  [62.0, 82.0],
];

// 스테이지 번호(0부터)에 맞는 화면 위치
function positionOf(index: number, total: number): [number, number] {
  if (index === total - 1) return GOAL;
  if (index < PLATFORMS.length) return PLATFORMS[index];
  return EXTRA[index - PLATFORMS.length] ?? EXTRA[EXTRA.length - 1];
}

const STATUS_LABEL = {
  cleared: "완료",
  current: "진행중",
  waiting: "대기",
  locked: "잠김",
};

// 스테이지 지도: 3D 섬 그림 위에 스테이지 버튼과 이름표를 올림
export default function StageMap({
  stages,
  selectedId,
  onSelect,
}: StageMapProps) {
  return (
    <div className="stage-map">
      <img className="stage-map__island" src={islandImage} alt="" />

      <ul className="stage-map__nodes">
        {stages.map((stage, i) => {
          const isLast = i === stages.length - 1;
          const [x, y] = positionOf(i, stages.length);
          const classes = [
            "stage-node",
            `stage-node--${stage.status}`,
            isLast ? "stage-node--last" : "",
            stage.id === selectedId ? "stage-node--selected" : "",
          ]
            .filter(Boolean)
            .join(" ");
          const no = String(stage.chapter_no).padStart(2, "0");
          return (
            <li
              key={stage.id}
              className="stage-map__item"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <button
                type="button"
                className={classes}
                onClick={() => onSelect(stage.id)}
                aria-label={`${no} ${stage.title} ${STATUS_LABEL[stage.status]}`}
              >
                {stage.status === "locked" ? (
                  <img src={lockIcon} alt="" />
                ) : stage.status === "cleared" ? (
                  <img src={checkIcon} alt="" />
                ) : isLast ? (
                  <img src={flagIcon} alt="" />
                ) : (
                  no
                )}
              </button>
              <span
                className={[
                  "stage-map__label",
                  stage.status === "current" ? "stage-map__label--current" : "",
                  isLast ? "stage-map__label--last" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {stage.status === "current"
                  ? `${no} ${stage.title} · 진행 중`
                  : `${no} ${stage.title}`}
              </span>
            </li>
          );
        })}
      </ul>

      {/* 색만으로 구분하지 않도록 아이콘과 글자를 함께 표시 */}
      <p className="stage-map__legend">
        <span className="stage-map__dot stage-map__dot--done" />
        완료
        <span className="stage-map__dot stage-map__dot--current" />
        진행 중
        <span className="stage-map__dot stage-map__dot--locked" />
        잠김
        <span className="stage-map__dot stage-map__dot--goal" />
        목표
      </p>
    </div>
  );
}
