import os
import re
import pandas as pd

# ==== CONFIG ====
pdf_folder = r"C:\Users\USER\Downloads\certificates\update"   # folder with PDFs
excel_file = os.path.join(pdf_folder, "awardees.xlsx")         # spreadsheet path
output_folder = os.path.join(pdf_folder, "renamed_by_number")  # output folder
dry_run = False  # set True to preview without actually renaming/moving

# ==== Helpers ====
INVALID = '<>:"/\\|?*'
def clean_filename(name: str) -> str:
    name = "".join(ch for ch in name if ch not in INVALID)
    name = name.strip().rstrip(".")
    return name

def extract_number_from_pdf(filename: str) -> int | None:
    """
    Tries to get the trailing numeric ID from filenames like:
    '...-1.pdf', '...-23.pdf', etc.
    Falls back to the last number found in the name if needed.
    """
    m = re.search(r"-(\d+)\.pdf$", filename, flags=re.IGNORECASE)
    if not m:
        m = re.search(r"(\d+)(?=\.pdf$)", filename, flags=re.IGNORECASE)
    return int(m.group(1)) if m else None

def unique_filename(folder: str, filename: str) -> str:
    base, ext = os.path.splitext(filename)
    k = 1
    candidate = filename
    while os.path.exists(os.path.join(folder, candidate)):
        candidate = f"{base} ({k}){ext}"
        k += 1
    return candidate

# ==== Read Excel ====
df = pd.read_excel(excel_file, sheet_name=0)
# normalize headers (case-insensitive match)
cols = {c.strip().lower(): c for c in df.columns}
required = ["number", "full name"]
missing = [r for r in required if r not in cols]
if missing:
    raise ValueError(f"Spreadsheet must contain columns: {required}. Found: {list(df.columns)}")

num_col = cols["number"]
name_col = cols["full name"]

# coerce Number to int safely
def to_int(x):
    try:
        # handles 1, 1.0, '1', etc.
        return int(float(str(x).strip()))
    except Exception:
        return None

df["_num"] = df[num_col].apply(to_int)
df["_name"] = df[name_col].astype(str).str.strip()
if df["_num"].isna().any():
    bad = df[df["_num"].isna()]
    raise ValueError(f"Some 'Number' values couldn't be parsed as integers:\n{bad[[num_col, name_col]]}")

# ==== Index PDFs by their trailing number ====
pdf_files = [f for f in os.listdir(pdf_folder) if f.lower().endswith(".pdf")]
pdf_map = {}
unparsable = []

for f in pdf_files:
    n = extract_number_from_pdf(f)
    if n is None:
        unparsable.append(f)
    else:
        # if duplicates, keep the first and warn
        if n in pdf_map:
            print(f"⚠️ Duplicate PDF number {n}: '{pdf_map[n]}' and '{f}'")
        else:
            pdf_map[n] = f

if unparsable:
    print("⚠️ PDFs without detectable trailing number (skipped):")
    for f in unparsable:
        print("   -", f)

# ==== Prepare output ====
os.makedirs(output_folder, exist_ok=True)

# ==== Rename/Move ====
renamed = 0
missing_pdf_numbers = []

for _, row in df.sort_values("_num").iterrows():
    n = row["_num"]
    full_name = row["_name"]
    src_name = pdf_map.get(n)

    if not src_name:
        missing_pdf_numbers.append(n)
        continue

    src_path = os.path.join(pdf_folder, src_name)
    safe_fullname = clean_filename(full_name)
    new_filename = f"{n} - {safe_fullname}.pdf"
    new_filename = unique_filename(output_folder, new_filename)
    dst_path = os.path.join(output_folder, new_filename)

    if dry_run:
        print(f"[DRY-RUN] {src_name}  ->  {new_filename}")
    else:
        os.replace(src_path, dst_path)  # move+rename
        print(f"✅ {src_name}  ->  {new_filename}")
        renamed += 1

print(f"\n🎯 Finished. Renamed: {renamed}")

if missing_pdf_numbers:
    print("\n⚠️ No matching PDF found for these Numbers from the sheet:")
    print(", ".join(map(str, sorted(missing_pdf_numbers))))
