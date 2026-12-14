"""Validate the subset of Meta webhook payloads used by the text pilot."""

from typing import Literal

from pydantic import BaseModel, Field


class Text(BaseModel):
    body: str


class Message(BaseModel):
    id: str = Field(min_length=1, max_length=512)
    sender: str = Field(alias="from", pattern=r"^[0-9]{1,20}$")
    type: str
    text: Text | None = None


class Metadata(BaseModel):
    phone_number_id: str


class Value(BaseModel):
    metadata: Metadata
    messages: list[Message] = Field(default_factory=list)


class Change(BaseModel):
    field: str
    value: Value


class Entry(BaseModel):
    changes: list[Change]


class WhatsAppEvent(BaseModel):
    object: Literal["whatsapp_business_account"]
    entry: list[Entry]
