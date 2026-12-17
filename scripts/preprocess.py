"""
Preprocessing script for Team Rakuzan's Data Visualization project.
Transforms raw environmental/AI CSV files in data/raw/ into clean JSON files
in data/processed/ ready for D3.js consumption.

Usage:
    python scripts/preprocess.py
"""
import csv
import json
from pathlib import Path

RAW_DIR = Path("data/raw")
PROCESSED_DIR = Path("data/processed")
PROCESSED_DIR.mkdir(parents=True, exist_ok=True)


def clean_carbon_intensity(input_csv: Path, output_json: Path) -> None:
    """
    Normalizes country grid carbon intensity (gCO2/kWh) keyed by ISO numeric ID.
    Missing or invalid values are skipped so the map explicitly shows 'No data'.
    """
    cleaned = {}
    with input_csv.open(mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            iso_id = row.get("iso_numeric", "").strip().zfill(3)
            val_str = row.get("carbon_intensity_gco2_kwh", "").strip()
            name = row.get("country", "").strip()
            if not iso_id or not val_str:
                continue
            try:
                val = round(float(val_str), 1)
            except ValueError:
                continue
            cleaned[iso_id] = {"name": name, "val": val}

    with output_json.open(mode="w", encoding="utf-8") as f:
        json.dump(cleaned, f, indent=2)
    print(f"Saved {len(cleaned)} country records to {output_json}")


if __name__ == "__main__":
    raw_carbon = RAW_DIR / "grid_carbon_intensity.csv"
    if raw_carbon.exists():
        clean_carbon_intensity(raw_carbon, PROCESSED_DIR / "carbon_by_country.json")
    else:
        print(f"No raw file found at {raw_carbon}. Place raw CSVs in data/raw/ to regenerate.")