"""Abbildung der Backbuch-Tabellen für SQLAlchemy 2. Benutzt in Kapitel 27."""
import os
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import ForeignKey, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Basis(DeclarativeBase):
    pass


class Kunde(Basis):
    __tablename__ = "kunde"
    kunde_id: Mapped[int] = mapped_column(primary_key=True)
    vorname: Mapped[str]
    nachname: Mapped[str]
    email: Mapped[str | None]
    ort: Mapped[str]
    bestellungen: Mapped[list["Bestellung"]] = relationship(back_populates="kunde")


class Produkt(Basis):
    __tablename__ = "produkt"
    produkt_id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    preis: Mapped[Decimal]


class Bestellung(Basis):
    __tablename__ = "bestellung"
    bestellung_id: Mapped[int] = mapped_column(primary_key=True)
    kunde_id: Mapped[int] = mapped_column(ForeignKey("kunde.kunde_id"))
    filiale_id: Mapped[int]
    abholung: Mapped[date]
    status: Mapped[str]
    kunde: Mapped[Kunde] = relationship(back_populates="bestellungen")
    positionen: Mapped[list["Position"]] = relationship(
        cascade="all, delete-orphan", order_by="Position.position")

    @property
    def summe(self) -> Decimal:
        return sum((p.menge * p.einzelpreis for p in self.positionen), Decimal(0))


class Position(Basis):
    __tablename__ = "bestellposition"
    bestellung_id: Mapped[int] = mapped_column(
        ForeignKey("bestellung.bestellung_id"), primary_key=True)
    position: Mapped[int] = mapped_column(primary_key=True)
    produkt_id: Mapped[int] = mapped_column(ForeignKey("produkt.produkt_id"))
    menge: Mapped[int]
    einzelpreis: Mapped[Decimal]
    produkt: Mapped[Produkt] = relationship()


engine = create_engine(os.environ["BACKBUCH_URL"].replace("postgresql://", "postgresql+psycopg://", 1))
befehle: list[str] = []


@event.listens_for(engine, "before_cursor_execute")
def mitzaehlen(conn, cursor, statement, parameters, context, executemany):
    befehle.append(" ".join(statement.split()))
