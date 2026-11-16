"""서울 영화관을 유형별 시트로 나눠, 가장 먼저 문을 연 곳부터 정렬한 확인용 엑셀.

정렬 기준 = 개관 연도: 참고 자료로 확인한 실제 개관 연도가 있으면 그것, 없으면 LOCALDATA 인허가일.
유형 = 현재(마지막) 유형(영업 중이면 지금, 폐업이면 문 닫을 때). 개업 때 유형과 변천은 옆 열에 둔다.
좌표가 없거나 개업일이 일괄 등록일이라 불확실한 곳은 색으로 표시하고, 직접 채울 칸(입력 열)을 비워 둔다.
산출: data/seoul_cinema_by_type.xlsx
"""
import json
from pathlib import Path

import pandas as pd
from openpyxl.styles import Alignment, Font, PatternFill

ROOT = Path(__file__).resolve().parent.parent
CLEAN = ROOT / "data" / "clean"
OUT = ROOT / "data" / "seoul_cinema_by_type.xlsx"
TYPES = ["멀티플렉스", "독립·예술영화전용관", "일반영화관"]
FILL = {"좌표": "FBD3CE", "날짜": "FFF1B8", "입력": "E8F3FF"}


def main():
    e = pd.read_csv(CLEAN / "venues_episodes.csv", dtype=str).fillna("")
    props = {f["properties"]["id"]: f["properties"] for f in json.loads((ROOT / "story" / "public" / "data" / "venues.geojson").read_text(encoding="utf-8"))["features"]}
    e = e[(e.address_jibun + e.address_road).str.contains("서울특별시")].copy()
    e["founded"] = e.operation_episode_id.map(lambda i: props.get(i, {}).get("founded"))
    e["bulk"] = e.source_conflict.str.contains("일괄 등록일")  # 실제 개관일 근거를 못 찾아 남은 일괄 등록일
    ld_year = pd.to_numeric(e.open_date.str[:4], errors="coerce")
    # 개관 연도 = 개업일(일괄 등록일은 이미 실제 개관일로 보정). 참고 자료의 실제 개관 연도가 더 이르면 그것(예: 단성사 1907)
    e["sort_year"] = [min(f, y) if f == f and f is not None and y == y else (y if y == y else f) for f, y in zip(e.founded, ld_year)]
    e["year_basis"] = [("실제 개관(참고 자료) — LOCALDATA보다 이름" if f == f and f is not None and y == y and f < y else
                        "일괄 등록일 — 실제 개관일 근거 없음(입력 필요)" if b else bs) for f, y, b, bs in zip(e.founded, ld_year, e.bulk, e.open_date_basis)]
    e = e.sort_values(["sort_year", "open_date", "standardized_name"], na_position="last")

    def table(g):
        return pd.DataFrame({
            "순번": range(1, len(g) + 1), "개관 연도": g.sort_year.map(lambda v: int(v) if v == v and v is not None else ""), "개관 연도 근거": g.year_basis.values,
            "영화관": g.standardized_name.values, "상태": g.operation_status.values, "개업일(실제 개관 보정 반영)": g.open_date.values, "LOCALDATA 인허가일": g.open_date_localdata.values, "폐업일": g.close_date.values,
            "개업 때 유형": g.type_at_open.values, "유형 변천": g.type_history.values, "직영·위탁": g.chain_operation.values, "세부 구분": g.facility_subtype.values,
            "자치구": g.gu.values, "행정동": g.dong.values, "도로명주소": g.address_road.values, "지번주소": g.address_jibun.values,
            "경도": g.lon.values, "위도": g.lat.values, "좌표": [("보정 — " + n.split("[보정] lonlat")[1].split("(", 1)[1].split(")")[0][:60] if "[보정] lonlat" in n else "있음(LOCALDATA)") if x else "없음 — 입력 필요" for x, n in zip(g.lon, g.verification_note)],
            "경도(입력)": "", "위도(입력)": "", "개관 연도(입력)": "", "확인 메모(입력)": "",
            "스크린(KOFIC 최근)": g.screens_kofic_latest.values, "좌석(KOFIC 최근)": g.seats_kofic_latest.values, "입점 형태": g.building_occupancy_type.values,
            "LOCALDATA 상호(인허가별)": g.source_name_localdata.values, "KOFIC 상호 이력": g.source_name_kofic.values,
            "유형 근거": g.type_basis.values, "운영구간 ID": g.operation_episode_id.values,
        })

    sheets = {t: table(e[e.analysis_type == t]) for t in TYPES}
    guide = pd.DataFrame([
        ("범위", f"서울특별시 주소의 영화관 운영구간 {len(e)}곳(영업 {int((e.operation_status == '영업').sum())} · 폐업·말소 {int((e.operation_status != '영업').sum())}). LOCALDATA 2026-09-04 + KOFIC 2010~2025"),
        ("시트", " · ".join(f"{t} {len(sheets[t])}곳" for t in TYPES) + ". 유형 = 현재(마지막) 유형. 인수로 바뀐 곳은 '개업 때 유형'·'유형 변천' 열 참고"),
        ("정렬", "개관 연도 오름차순(가장 먼저 연 곳이 위). 실제 개관 연도가 확인된 곳은 그 연도, 아니면 LOCALDATA 인허가일"),
        ("빨간 줄", "좌표 없음(주소로도 못 찾은 곳) → '경도(입력)'·'위도(입력)'에 WGS84 경도·위도(예: 126.9780 / 37.5665)"),
        ("좌표 보정", "LOCALDATA 좌표가 없던 곳 중 주소로 찾은 곳은 채움(Overture Maps 장소 주소·참고 홈페이지 좌표). 근거는 '좌표' 열"),
        ("개업일 보정", "일괄 등록일(1998-03-09 강남 · 2003-02-12 종로 · 2003-05-20 중구)은 실제 개관일로 바꿈(참고 홈페이지 개관 연도·KOFIC 개관일). 원래 값은 'LOCALDATA 인허가일' 열"),
        ("노란 칸", "일괄 등록일인데 실제 개관일 근거를 못 찾은 곳 → 알면 '개관 연도(입력)'에"),
        ("파란 열", "직접 채우는 입력 칸. 채운 파일을 주시면 다시 반영합니다"),
    ], columns=["항목", "설명"])
    with pd.ExcelWriter(OUT, engine="openpyxl") as w:
        guide.to_excel(w, sheet_name="안내", index=False)
        for t, d in sheets.items():
            d.to_excel(w, sheet_name=t, index=False)
        for ws in w.book.worksheets:
            ws.freeze_panes = "E2" if ws.title != "안내" else "A2"
            ws.auto_filter.ref = ws.dimensions
            for c in ws[1]:
                c.font, c.fill, c.alignment = Font(bold=True, color="FFFFFF"), PatternFill("solid", fgColor="2B2F36"), Alignment(vertical="center", wrap_text=True)
            ws.row_dimensions[1].height = 32
            for col in ws.columns:
                width = max(len(str(c.value or "")) for c in list(col)[:300])
                ws.column_dimensions[col[0].column_letter].width = min(max(7, width * 1.15), 40 if ws.title != "안내" else 110)
            if ws.title == "안내":
                for row in ws.iter_rows(min_row=2):
                    row[1].alignment = Alignment(wrap_text=True, vertical="top")
                ws.column_dimensions["A"].width = 12
                continue
            hdr = [c.value for c in ws[1]]
            ix = {h: i for i, h in enumerate(hdr)}
            for j in ("경도(입력)", "위도(입력)", "개관 연도(입력)", "확인 메모(입력)"):
                ws.column_dimensions[ws.cell(1, ix[j] + 1).column_letter].width = 16
                for row in ws.iter_rows(min_row=2, min_col=ix[j] + 1, max_col=ix[j] + 1):
                    row[0].fill = PatternFill("solid", fgColor=FILL["입력"])
            for row in ws.iter_rows(min_row=2):
                if str(row[ix["좌표"]].value).startswith("없음"):
                    for k in ("영화관", "좌표", "도로명주소", "지번주소"):
                        row[ix[k]].fill = PatternFill("solid", fgColor=FILL["좌표"])
                    row[ix["경도(입력)"]].fill = row[ix["위도(입력)"]].fill = PatternFill("solid", fgColor="F6A89E")
                if "일괄" in str(row[ix["개관 연도 근거"]].value):
                    row[ix["개관 연도"]].fill = row[ix["개관 연도 근거"]].fill = PatternFill("solid", fgColor=FILL["날짜"])
    for t, d in sheets.items():
        print(t, len(d), "· 좌표 없음", int(d["좌표"].str.startswith("없음").sum()), "· 가장 이른 곳", d.iloc[0]["영화관"], d.iloc[0]["개관 연도"])
    print("→", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
