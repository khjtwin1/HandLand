import "../styles/components/DemoPanel.css";

interface DemoPanelProps {
  videoUrl: string | null;
  description?: string | null;
  waiting?: boolean; // true면 영상과 설명을 아직 숨겨요
}

// 시범 영상 패널: 지문자 영상과 수형(동작) 설명은 국립국어원 한국수어사전 자료예요.
// 이용 조건(저작자표시-비영리-변경금지)에 따라 영상을 자르거나 바꾸지 않고 그대로 보여주고 출처를 표시해요.
export default function DemoPanel({
  videoUrl,
  description,
  waiting = false,
}: DemoPanelProps) {
  if (waiting) {
    return (
      <section className="demo-panel" aria-label="시범 영상">
        <span className="demo-panel__chip">시범 영상</span>
        <div className="demo-panel__video">
          <p>잠시 뒤에 시범 영상이 나와요</p>
        </div>
      </section>
    );
  }

  return (
    <section className="demo-panel" aria-label="시범 영상">
      <span className="demo-panel__chip">시범 영상</span>
      <div className="demo-panel__video">
        {videoUrl ? (
          // key: 글자가 바뀌면 영상도 새로 불러오기
          <video
            key={videoUrl}
            src={videoUrl}
            controls
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <p>시범 영상을 준비 중이에요</p>
        )}
      </div>
      <p className="demo-panel__desc">
        동작 설명 <span>{description ?? "준비 중이에요"}</span>
      </p>
      {videoUrl && (
        <p className="demo-panel__source">
          출처:{" "}
          <a
            href="https://sldict.korean.go.kr"
            target="_blank"
            rel="noreferrer"
          >
            국립국어원 한국수어사전
          </a>{" "}
          (CC BY-NC-ND 2.0 KR)
        </p>
      )}
    </section>
  );
}
