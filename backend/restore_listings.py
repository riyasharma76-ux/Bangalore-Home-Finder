"""Copy a verified SQLite listing snapshot to an empty or already-migrated Postgres database."""

import argparse
from contextlib import closing
import os
from pathlib import Path
import sqlite3

from listings import ensure_schema, open_database


def restore(source):
    if not os.environ.get("LISTINGS_DATABASE_URL"):
        raise SystemExit("Set LISTINGS_DATABASE_URL privately before restoring.")

    with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as snapshot:
        if snapshot.execute("PRAGMA integrity_check").fetchone() != ("ok",):
            raise SystemExit("SQLite snapshot failed its integrity check.")
        rows = snapshot.execute(
            "SELECT listings.id, details, image, media_type, key_hash "
            "FROM listings LEFT JOIN listing_owners ON listings.id = listing_owners.listing_id "
            "ORDER BY listings.id"
        ).fetchall()

    with open_database() as database:
        ensure_schema(database)
        database.execute("LOCK TABLE listings, listing_owners IN EXCLUSIVE MODE")
        for listing_id, details, image, media_type, owner_hash in rows:
            database.execute(
                "INSERT INTO listings (id, details, image, media_type) VALUES (?, ?, ?, ?) "
                "ON CONFLICT (id) DO NOTHING",
                (listing_id, details, image, media_type),
            )
            actual = database.execute(
                "SELECT details, image, media_type FROM listings WHERE id = ?", (listing_id,)
            ).fetchone()
            if tuple(actual) != (details, image, media_type):
                raise ValueError(f"Listing ID {listing_id} already exists with different data.")
            if owner_hash:
                database.execute(
                    "INSERT INTO listing_owners (listing_id, key_hash) VALUES (?, ?) "
                    "ON CONFLICT (listing_id) DO NOTHING",
                    (listing_id, owner_hash),
                )
            owner = database.execute(
                "SELECT key_hash FROM listing_owners WHERE listing_id = ?", (listing_id,)
            ).fetchone()
            if (tuple(owner) if owner is not None else None) != ((owner_hash,) if owner_hash else None):
                raise ValueError(f"Owner entry for listing ID {listing_id} differs from the snapshot.")

        if rows:
            database.execute("""
                SELECT setval(pg_get_serial_sequence('listings', 'id')::regclass,
                    GREATEST((SELECT MAX(id) FROM listings),
                        COALESCE(pg_sequence_last_value(pg_get_serial_sequence('listings', 'id')::regclass), 1)),
                    true)
            """)

    print(f"Verified {len(rows)} restored listings, images, and ownership records.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    restore(parser.parse_args().snapshot.resolve(strict=True))
