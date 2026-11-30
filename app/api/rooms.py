import json
import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Path
from pydantic import BaseModel, Field, field_validator
from app.api.security import require_api_key, require_room_access
from app.redis_client import redis_client
from app.services import room_service as RoomService
from app.services.auth import TOKEN_TTL_SECONDS, issue_player_token
from app.utils.identifiers import (
    OPTIONAL_ROOM_ID_PATTERN,
    PLAYER_ID_PATTERN,
    ROOM_ID_PATTERN,
    normalize_skin_id,
)

router = APIRouter(prefix="/api")

#: Board sizes the engine supports: a two- or four-seat board with 2-4 pieces.
PlayerCount = Literal[2, 4]
PiecesCount = Literal[2, 3, 4]


class CreateRoomRequest(BaseModel):
    """Room settings sent by Porteghal when it opens a match directly."""

    room_id: str = Field(default="", max_length=64, pattern=OPTIONAL_ROOM_ID_PATTERN)
    player1_id: str = Field(..., pattern=PLAYER_ID_PATTERN)
    player1_name: str = Field(default="", max_length=64)
    player1_avatar: str = Field(default="", max_length=512)
    player2_id: str = Field(default="", pattern=r"^$|" + PLAYER_ID_PATTERN)
    player2_name: str = Field(default="", max_length=64)
    player2_avatar: str = Field(default="", max_length=512)
    #: Cosmetic token look chosen for the player by the platform. The cap is
    #: only a body-size guard: a value that is missing or malformed is dropped
    #: by `normalize_skin_id` rather than failing a paid match.
    player1_skin: str = Field(default="", max_length=512)
    player2_skin: str = Field(default="", max_length=512)
    player_count: PlayerCount = 2
    pieces_count: PiecesCount = 4
    coin_bet: int = Field(default=0, ge=0)

    @field_validator(
        "player1_name",
        "player2_name",
        "player1_avatar",
        "player2_avatar",
        "player1_skin",
        "player2_skin",
    )
    @classmethod
    def _strip(cls, value: str) -> str:
        return value.strip()


class RoomJoinResponse(BaseModel):
    room_id: str
    player1_id: str
    player1_name: str
    player1_avatar: str
    player1_skin: str = ""
    player2_id: str
    player2_name: str
    player2_avatar: str
    player2_skin: str = ""
    status: str
    coin_bet: int = 0
    #: Signed tokens per seated player; the WebView must present one to connect.
    player_tokens: dict[str, str] = Field(default_factory=dict)


class JoinRoomRequest(BaseModel):
    player_id: str = Field(..., pattern=PLAYER_ID_PATTERN)
    player_name: str = Field(default="", max_length=64)
    player_avatar: str = Field(default="", max_length=512)
    player_skin: str = Field(default="", max_length=512)

    @field_validator("player_name", "player_avatar", "player_skin")
    @classmethod
    def _strip(cls, value: str) -> str:
        return value.strip()


def _player_meta(player_id: str, name: str, avatar: str, skin: str = "") -> dict:
    """Build a player profile blob.

    ``skin`` is omitted when empty so a client that never sent one keeps the
    three-key profile it has always had, and the board falls back to its
    default look.
    """
    player = {"id": player_id, "name": name, "avatar": avatar}
    if skin:
        player["skin"] = skin
    return player


@router.post(
    "/rooms",
    response_model=RoomJoinResponse,
    dependencies=[Depends(require_api_key)],
)
async def create_room(req: CreateRoomRequest):
    room_id = req.room_id or str(uuid.uuid4())[:8]
    room = RoomService.new_room(
        room_id,
        player_count=req.player_count,
        pieces_count=req.pieces_count,
        coin_bet=req.coin_bet,
    )

    # The room document is the single source of truth for the game settings.
    # Each player also gets a profile blob so reconnects and the queue watcher
    # can resolve a display name.
    await RoomService.save_room(room_id, room)

    player_tokens: dict[str, str] = {}
    # Normalise once: a hostile or stale id becomes "" and the client falls back
    # to its default skin instead of the room failing to open.
    player1_skin = normalize_skin_id(req.player1_skin)
    player2_skin = normalize_skin_id(req.player2_skin)
    for player_id, name, avatar, skin in (
        (req.player1_id, req.player1_name, req.player1_avatar, player1_skin),
        (req.player2_id, req.player2_name, req.player2_avatar, player2_skin),
    ):
        if not player_id:
            continue
        player = _player_meta(player_id, name, avatar, skin)
        await redis_client.set(f"player:{player_id}:meta", json.dumps(player))
        room, _seat, error = await RoomService.register_player(room_id, player)
        if error:
            raise HTTPException(status_code=409, detail=error)
        player_tokens[player_id] = issue_player_token(player_id, room_id)

    # The game only starts when every configured seat is filled.
    await RoomService.start_game(room_id, room)

    return RoomJoinResponse(
        room_id=room_id,
        player1_id=req.player1_id,
        player1_name=req.player1_name or "بازیکن ۱",
        player1_avatar=req.player1_avatar,
        player1_skin=player1_skin,
        player2_id=req.player2_id,
        player2_name=req.player2_name or "",
        player2_avatar=req.player2_avatar,
        player2_skin=player2_skin,
        status=room["status"],
        coin_bet=req.coin_bet,
        player_tokens=player_tokens,
    )


@router.get(
    "/rooms/{room_id}",
    response_model=RoomJoinResponse,
    dependencies=[Depends(require_room_access)],
)
async def get_room(
    room_id: str = Path(..., pattern=ROOM_ID_PATTERN),
):
    room = await RoomService.get_room(room_id)
    if room is None:
        raise HTTPException(status_code=404, detail="Room not found")

    meta = room.get("players_meta", {})
    p1 = meta.get("1", {})
    p2 = meta.get("2", {})

    return RoomJoinResponse(
        room_id=room_id,
        player1_id=p1.get("id", ""),
        player1_name=p1.get("name", "بازیکن ۱"),
        player1_avatar=p1.get("avatar", ""),
        player1_skin=p1.get("skin", ""),
        player2_id=p2.get("id", ""),
        player2_name=p2.get("name", ""),
        player2_avatar=p2.get("avatar", ""),
        player2_skin=p2.get("skin", ""),
        status=room.get("status", RoomService.ROOM_STATUS_WAITING),
        coin_bet=room.get("coin_bet", 0),
    )


@router.post(
    "/rooms/{room_id}/join",
    dependencies=[Depends(require_api_key)],
)
async def join_room(
    req: JoinRoomRequest,
    room_id: str = Path(..., pattern=ROOM_ID_PATTERN),
):
    room = await RoomService.get_room(room_id)
    if room is None:
        raise HTTPException(status_code=404, detail="Room not found")

    # Re-joining a seat the player already owns is a no-op (idempotent retry).
    existing_seat = RoomService.seat_of(room, req.player_id)
    if existing_seat is not None:
        return {
            "room_id": room_id,
            "player_num": existing_seat,
            "status": room.get("status"),
            "token": issue_player_token(req.player_id, room_id),
            "expires_in": TOKEN_TTL_SECONDS,
        }

    player = _player_meta(
        req.player_id,
        req.player_name,
        req.player_avatar,
        normalize_skin_id(req.player_skin),
    )
    room, seat, error = await RoomService.register_player(room_id, player)
    if error:
        status_code = 404 if error == "Room not found" else 400
        raise HTTPException(status_code=status_code, detail=error)

    await redis_client.set(f"player:{req.player_id}:meta", json.dumps(player))
    await RoomService.start_game(room_id, room)

    return {
        "room_id": room_id,
        "player_num": seat,
        "status": room["status"],
        "token": issue_player_token(req.player_id, room_id),
        "expires_in": TOKEN_TTL_SECONDS,
    }
