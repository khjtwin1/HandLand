# 핸드랜드 (HandLand)

> 내 손으로 잠든 랜드를 깨우는 수어 학습 게이미피케이션 웹 서비스

웹캠 앞에서 지문자를 따라 하면 AI가 손 모양을 판별해 정확도를 알려줍니다.
섬을 하나씩 깨우고, 코인으로 캐릭터를 꾸미고, 친구와 카드 대결을 할 수 있습니다.

**서비스 주소:** https://hand-land.vercel.app

## 주요 기능

| 기능 | 설명 |
|---|---|
| 지문자 학습 | 시범 영상과 동작 설명을 보고 웹캠으로 따라 하기 |
| 탐험 지도 | 자음·모음 스테이지와 "내 이름 수어 퀘스트". 정확도에 따라 섬 색이 변화 |
| 게임하기 (마법 대결) | 7자리 방 코드로 입장, 먼저 맞힌 사람이 점수 획득 |
| 내 캐릭터 | 핸드코인으로 머리·표정·옷 아이템 구매 및 착용 |
| 마이페이지 | 학습 리포트, 비밀번호 변경, 회원 탈퇴 |

- 정확도 **70% 이상**이면 스테이지 클리어 (50% 이상 주황 섬, 70% 이상 초록 섬)
- 인사·학교·생활·감정 대륙은 준비 중입니다.

## 지문자 인식 방식

```
웹캠 이미지 → FastAPI 서버 → MediaPipe(손 랜드마크 21개) → 좌표 정규화 → RandomForest → 글자·정확도
```

- 지문자 31자, 직접 수집한 데이터로 학습
- 손목 기준 좌표로 바꾸고 크기를 맞춰, 손의 위치와 거리에 덜 영향받도록 처리

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router |
| Backend | FastAPI, SQLAlchemy, PostgreSQL, JWT, bcrypt |
| AI | MediaPipe, OpenCV, scikit-learn (RandomForest) |
| 배포 | Vercel(프론트), Render + Docker(서버), Neon(DB) |
| 도구 | uv, Figma |

## 폴더 구조

```
HandLand/
├── client/src/
│   ├── api/          # 서버 요청
│   ├── components/   # 공용 컴포넌트
│   ├── hooks/        # 카메라, 지문자 판별, 게임 방 로직
│   ├── pages/        # 화면
│   └── styles/       # CSS
└── server/
    ├── data/         # 학습 데이터
    ├── models/       # 학습된 모델
    └── src/server/
        ├── inference/  # 데이터 수집, 학습, 판별
        └── routers/    # API (auth, learning, inference, rooms, shop)
```

## 실행 방법

준비물: Node.js, [uv](https://docs.astral.sh/uv/), PostgreSQL

### 1. 서버

`server/.env.example`을 복사해 `server/.env`를 만들고 값을 채웁니다.

```env
DATABASE_URL=postgresql+psycopg2://사용자:비밀번호@localhost:5432/handland
SECRET_KEY=긴_랜덤_문자열
ALLOWED_ORIGINS=http://localhost:5173
```

```bash
cd server
uv sync
uv run python -m server.seed            # 기본 데이터 넣기
uv run uvicorn server.main:app --reload # http://localhost:8000/docs
```

### 2. 프론트

```bash
cd client
npm install
npm run dev   # http://localhost:5173
```

서버 주소가 다르면 `client/.env`에 `VITE_API_URL`을 설정합니다.

### 모델 다시 학습하기

```bash
cd server
uv run python -m server.inference.hand_tracking ㄱ 80   # 데이터 수집
uv run python -m server.inference.train_fingerspelling  # 학습
```

## 팀 마스터피스 (미림마이스터고)

| 이름 | 역할 |
|---|---|
| 김하진 | 풀스택 · AI 개발 |
| 박경은 | 기획 |
| 최강은 | 디자인 |

## 출처

지문자 시범 영상, 수형 설명: [국립국어원 한국수어사전](https://sldict.korean.go.kr) (CC BY-NC-ND 2.0 KR)
