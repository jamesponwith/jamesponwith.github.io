"""Packs every public court facility in Court Finder into courts.bin: latitude and longitude, two u16 each.

Run: python3 film/pack_courts.py ../court-finder
Data: (c) OpenStreetMap contributors (ODbL), NYC Parks Open Data.
"""
import array, json, pathlib, random, sys

files = sorted((pathlib.Path(sys.argv[1]) / "public/data").glob("courts-*.json"))
spots = [(c["lat"], c["lng"]) for f in files for c in json.loads(f.read_text())["facilities"]
         if (c.get("tags") or {}).get("context") != "residential"]  # the same rule Court Finder uses to hide backyards
random.Random(1).shuffle(spots)  # so any run of lights is spread over the whole country
out = array.array("H", [v for lat, lng in spots for v in (round(lat / 90 * 65535), round(-lng / 180 * 65535))])
if sys.byteorder == "big": out.byteswap()
(pathlib.Path(__file__).parent / "courts.bin").write_bytes(out.tobytes())
print(len(spots), "courts")
