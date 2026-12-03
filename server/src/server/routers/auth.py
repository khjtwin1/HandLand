from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from server.database import get_db
from server.models import (
    GameRoom, LearningRecord, RoomPlayer, RoomQuestion, RoomTheme,
    StageProgress, StudySession, User, UserCard, UserItem,
)
from server.routers.shop import equipped_looks
from server.security import create_token, get_current_user, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

class SignupRequest(BaseModel):
    login_id: str = Field(min_length=1, max_length=50)       # 빈칸 검사
    password: str = Field(min_length=4, max_length=72)
    password_confirm: str
    name: str = Field(min_length=1, max_length=50)


class DeleteAccountRequest(BaseModel):
    password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=4, max_length=72)
    new_password_confirm: str


class LoginRequest(BaseModel):
    login_id: str
    password: str


def user_info(user: User, db: Session) -> dict:
    """사이드바에 보여줄 사용자 정보 (look: 꾸민 캐릭터 모습)"""
    return {
        "id": user.id,
        "login_id": user.login_id,
        "name": user.name,
        "level": user.level,
        "coins": user.coins,
        "look": equipped_looks(db, [user.id])[user.id],
    }


@router.post("/signup", status_code=201)
def signup(body: SignupRequest, db: Session = Depends(get_db)):
    # 비밀번호 확인 일치
    if body.password != body.password_confirm:
        raise HTTPException(status_code=400, detail="비밀번호 확인이 일치하지 않아요")
    # 누구나 가입할 수 있어요 (기관 등록 아이디 제한 없음)
    # 아이디 중복
    if db.query(User).filter_by(login_id=body.login_id).first() is not None:
        raise HTTPException(status_code=409, detail="이미 가입된 아이디예요")

    user = User(
        login_id=body.login_id,
        password_hash=hash_password(body.password),
        name=body.name,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": "가입이 완료됐어요", "user": user_info(user, db)}


@router.post("/login")
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter_by(login_id=body.login_id).first()
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="아이디 또는 비밀번호가 틀렸어요")
    return {
        "access_token": create_token(user.id),
        "token_type": "bearer",
        "user": user_info(user, db),
    }


@router.get("/me")
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """토큰으로 현재 로그인한 사용자 정보 조회(새로고침 후 로그인 유지 확인용)"""
    return user_info(user, db)


@router.delete("/me")
def delete_me(
    body: DeleteAccountRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """회원 탈퇴: 비밀번호를 한 번 더 확인하고, 내 학습 기록과 아이템, 내가 만든 방까지 모두 지운다"""
    if not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=400, detail="비밀번호가 맞지 않아요")

    # 다른 사람 방에서 내가 먼저 맞힌 기록은 '정답자 없음'으로 남김
    db.query(RoomQuestion).filter(RoomQuestion.winner_id == user.id).update(
        {RoomQuestion.winner_id: None}
    )
    # 내가 방장인 방은 문제, 참가자, 테마까지 함께 삭제
    hosted = [r.id for r in db.query(GameRoom.id).filter(GameRoom.host_id == user.id)]
    if hosted:
        db.query(RoomQuestion).filter(RoomQuestion.room_id.in_(hosted)).delete(synchronize_session=False)
        db.query(RoomPlayer).filter(RoomPlayer.room_id.in_(hosted)).delete(synchronize_session=False)
        db.query(RoomTheme).filter(RoomTheme.room_id.in_(hosted)).delete(synchronize_session=False)
        db.query(GameRoom).filter(GameRoom.id.in_(hosted)).delete(synchronize_session=False)
    for model in (RoomPlayer, StageProgress, UserCard, LearningRecord, StudySession, UserItem):
        db.query(model).filter(model.user_id == user.id).delete(synchronize_session=False)
    db.delete(user)
    db.commit()
    return {"message": "탈퇴가 완료됐어요"}


@router.post("/password")
def change_password(
    body: ChangePasswordRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """비밀번호 변경: 현재 비밀번호를 확인하고 새 비밀번호로 바꾼다"""
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(status_code=400, detail="현재 비밀번호가 맞지 않아요")
    if body.new_password != body.new_password_confirm:
        raise HTTPException(status_code=400, detail="새 비밀번호가 서로 달라요")
    if body.new_password == body.current_password:
        raise HTTPException(status_code=400, detail="현재와 다른 비밀번호를 입력해 주세요")
    user.password_hash = hash_password(body.new_password)
    db.commit()
    return {"message": "비밀번호를 바꿨어요"}
