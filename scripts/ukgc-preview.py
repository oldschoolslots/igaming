"""Validate the UKGC CSV exports and produce a local, unpublished snapshot."""
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path

HEADERS = {
    "businesses": ["Account Number", "Licence Account Name"],
    "trading-names": ["Account Number", "Trading Name", "Status"],
    "domain-names": ["Account Number", "Domain Name", "Status"],
    "licences": [
        "Account Number", "Licence Number", "Status", "Type",
        "Activity", "Start Date", "End Date",
    ],
}
SOURCE = "https://www.gamblingcommission.gov.uk/downloads/business-licence-register-"


def stage(directory):
    snapshot = {"registry": "UKGC", "jurisdiction": "GB", "publication": "draft", "files": {}}
    for name, headers in HEADERS.items():
        raw = (directory / (name + ".csv")).read_bytes()
        reader = csv.reader(io.StringIO(raw.decode("utf-8-sig"), newline=""), strict=True)
        if next(reader, None) != headers:
            raise ValueError(f"{name}: unexpected header, review required")
        records = set()
        for row in reader:
            if len(row) != len(headers) or not row[0].strip().isascii() or not row[0].strip().isdecimal():
                raise ValueError(f"{name}: invalid record at line {reader.line_num}")
            records.add(tuple(field.strip() for field in row))
        if not records:
            raise ValueError(f"{name}: empty file, review required")
        snapshot["files"][name] = {
            "source": SOURCE + name + ".csv",
            "sha256": hashlib.sha256(raw).hexdigest(),
            "records": [dict(zip(headers, row)) for row in sorted(records)],
        }
    return snapshot


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        snapshot = stage(args.directory)
        payload = json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n"
        with args.output.open("x", encoding="utf-8") as file:
            file.write(payload)
    except (OSError, ValueError, csv.Error) as error:
        parser.exit(1, f"Staging stopped: {error}\n")
    for name, entry in snapshot["files"].items():
        print(f"{name}: {len(entry['records'])} distinct rows staged")


if __name__ == "__main__":
    main()
