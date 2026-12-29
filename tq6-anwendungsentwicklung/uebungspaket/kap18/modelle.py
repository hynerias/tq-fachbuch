from datetime import date
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

class Position(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    torte_id: Annotated[str, Field(pattern=r"^[a-z0-9-]{1,60}$")]
    stueck: Annotated[int, Field(ge=1, le=20)]

class Bestellung(BaseModel):
    model_config = ConfigDict(extra="forbid")
    filiale: Literal["buxtehude", "stade", "jork"]
    abholtag: date
    positionen: Annotated[list[Position], Field(min_length=1, max_length=20)]

    @field_validator("abholtag")
    @classmethod
    def nicht_heute(cls, tag: date) -> date:
        if tag <= date.today():
            raise ValueError("frühestens morgen")
        return tag
