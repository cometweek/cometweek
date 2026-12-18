from typing import Literal

from pydantic import BaseModel

AnimalKey = Literal["squirrel", "bear", "rabbit", "cat", "fox", "penguin", "owl"]
StatusKey = Literal["working", "meeting", "reviewing", "break"]
RoleIconKey = Literal["mail"]


class AgentWorkspace(BaseModel):
    label: str  # 담당 역할 밑에 보이는 단추 이름
    path: str  # 단추를 누르면 이동할 화면 주소


class AgentMember(BaseModel):
    agent_id: str
    name: str
    animal: AnimalKey
    role: str
    status: StatusKey
    status_label: str
    seat: int  # 사무실 책상 번호 (0 = 뒷줄 가운데)
    workspace: AgentWorkspace | None
    role_icon: RoleIconKey | None  # 책상 위에 놓을 역할 아이콘


class OfficeResponse(BaseModel):
    office_name: str
    agents: list[AgentMember]
