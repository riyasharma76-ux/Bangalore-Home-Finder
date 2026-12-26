import base64
import binascii
from contextlib import closing, contextmanager
import json
import os
from pathlib import Path
import sqlite3
from typing import Literal

from pydantic import BaseModel, Field, model_validator


MAX_IMAGE_BYTES = 2 * 1024 * 1024
# Seed listings use IDs 1–100.
LISTING_ID_OFFSET = 1000
DEFAULT_DB = Path(__file__).with_name("listings.sqlite3")


class ListingInput(BaseModel):
    listing_type: Literal["Buy", "Rent"]
    property_type: Literal["Apartment", "Flat", "Plot"]
    location: str = Field(min_length=1, max_length=120)
    total_sqft: float = Field(gt=0, le=1_000_000)
    price: float = Field(gt=0, le=100_000_000)
    bhk: int | None = Field(default=None, ge=1, le=30)
    bath: int | None = Field(default=None, ge=1, le=30)
    furnishing: Literal["Furnished", "Unfurnished"] | None = None
    road_width: float | None = Field(default=None, gt=0, le=1000)
    facing: Literal["East", "West", "North", "South"] | None = None
    image: str = Field(max_length=4 * ((MAX_IMAGE_BYTES + 2) // 3))

    @model_validator(mode="after")
    def validate_property_fields(self):
        if self.property_type == "Plot":
            if self.facing is None or self.road_width is None:
                raise ValueError("Enter the road width and facing for a plot.")
        elif self.bhk is None or self.bath is None or self.furnishing is None:
            raise ValueError("Enter the BHK, bathrooms, and furnishing.")
        return self


def decode_image(encoded):
    try:
        image = base64.b64decode(encoded, validate=True)
    except (ValueError, binascii.Error) as error:
        raise ValueError("Choose a valid JPEG, PNG, or WebP image.") from error

    if len(image) > MAX_IMAGE_BYTES:
        raise ValueError("Choose an image that is 2 MB or smaller.")
    if image.startswith(b"\xff\xd8\xff"):
        return image, "image/jpeg"
    if image.startswith(b"\x89PNG\r\n\x1a\n"):
        return image, "image/png"
    if image.startswith(b"RIFF") and image[8:12] == b"WEBP":
        return image, "image/webp"
    raise ValueError("Choose a JPEG, PNG, or WebP image.")


@contextmanager
def open_database():
    path = os.environ.get("LISTINGS_DB_PATH") or DEFAULT_DB
    with closing(sqlite3.connect(path)) as connection, connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS listings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                details TEXT NOT NULL,
                image BLOB NOT NULL,
                media_type TEXT NOT NULL
            )
        """)
        yield connection


def listing_record(row_id, details):
    property_id = row_id + LISTING_ID_OFFSET
    return {
        **details,
        "id": property_id,
        "image": f"/properties/{property_id}/image",
    }


def create_listing(data, location):
    image, media_type = decode_image(data.image)
    details = {
        "listing_type": data.listing_type,
        "property_type": data.property_type,
        "location": location,
        "total_sqft": data.total_sqft,
        "price": data.price,
    }
    if data.property_type == "Plot":
        details.update(size="", facing=data.facing, road_width=data.road_width)
    else:
        details.update(size=f"{data.bhk} BHK", bath=data.bath, furnishing=data.furnishing)

    with open_database() as connection:
        row = connection.execute(
            "INSERT INTO listings (details, image, media_type) VALUES (?, ?, ?)",
            (json.dumps(details), image, media_type),
        )
        return listing_record(row.lastrowid, details)


def get_listings():
    with open_database() as connection:
        rows = connection.execute("SELECT id, details FROM listings ORDER BY id DESC").fetchall()
    return [listing_record(row_id, json.loads(details)) for row_id, details in rows]


def get_image(property_id):
    with open_database() as connection:
        return connection.execute(
            "SELECT image, media_type FROM listings WHERE id = ?",
            (property_id - LISTING_ID_OFFSET,),
        ).fetchone()
