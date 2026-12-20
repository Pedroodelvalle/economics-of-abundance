"""Two U.S. samples from Coleman et al., kept separate.

Only aggregate statistics leave the reconstruction. The authors' scripts are
read as text. All inputs are read directly, without importing another study.
"""
import argparse
import csv
from decimal import Decimal as D, ROUND_HALF_UP
from hashlib import sha256
from io import BytesIO, StringIO
from pathlib import Path
from statistics import mean, stdev
from urllib.request import urlopen
from xml.etree import ElementTree
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
FILES = {
    "1a.csv": ("https://osf.io/download/6cqxj/?version=1", "83e3030f044889f1852563e6b2d531488ff79993f9d92e7ca1627583007a6864"),
    "1a.docx": ("https://osf.io/download/s9v25/?version=2", "73de0efc2c2cf95cd72bd9bd1fad2d98fa36be5b763fda52a3eb63a4bae9ad3d"),
    "1.R": ("https://osf.io/download/7juv8/?version=4", "ca9df956a07aec22db08f301ad44ebd66294bf995920da87b3e60343961e28cf"),
    "2.csv": ("https://osf.io/download/pbqsj/?version=1", "eb9586ba388ae88f81707d397a59acc07dad7aa022153a690cb720cea0e322e9"),
    "2.docx": ("https://osf.io/download/8udr6/?version=1", "c62d44d8897fb16c8ad80f0461b7b8be13f8f6753ade69c0edc6a76afb279580"),
    "2.R": ("https://osf.io/download/ecjnh/?version=2", "ee00440883f05de37c3a4b9bb7f01b826e8e960e06094a884cdfa0ad0009c1c2"),
    "article": ("https://www.nature.com/articles/s41598-026-39070-w.pdf",
                "d5dc020794c8697dfdf795430d7d11df035b31de3a44b5703469b8de32901097"),
    "supplement": ("https://osf.io/download/jtcv2/?version=1",
                   "43cdb90cabd37e6a7b068aac27ab5b2e3854e24d9a356566af0530cd089ecd5f"),
}
DESIGN = {
    "1a": ("2022-07", "likely_2100", 185, D("20.1"), D("26.7")),
    "2": ("2024-03", "likelihood", 251, D("15.4"), D("20.6")),
}
SUMMARY = ["study", "country", "field_month", "event", "cause", "horizon_years",
           "n", "q1_pct", "median_pct", "q3_pct"]
RANKS = ["study","n","quantile","lower_rank","next_rank","next_weight",
         "lower_pct","next_pct","below_lower","at_lower","below_next","at_next","value_pct"]
LABELS = ["q1","median","q3"]


def check(ok, message):
    if not ok:
        raise ValueError(message)


def fetch(url):
    with urlopen(url, timeout=45) as response:
        return response.read()


def pinned(key, download):
    url, digest = FILES[key]
    data = download(url)
    check(sha256(data).hexdigest()==digest, "Unreviewed source " + key)
    return data


def wording(data, field):
    with ZipFile(BytesIO(data)) as doc:
        xml = ElementTree.fromstring(doc.read("word/document.xml"))
    items = ["".join(t.text or "" for t in p.findall(".//{*}t")).strip()
             for p in xml.findall(".//{*}p")]
    i, = [i for i,text in enumerate(items) if text == field]
    content = items[i+1]
    check(all(part in content for part in ("personally", "humanity will go extinct", "no human being",
        "ever live anymore", "next 100 years", "0 - 100", "Decimals")), "Wrong event or units")
    return " ".join(content.replace("such that ", "").replace("?", "? ").split())


def controls(download):
    pinned("article",download)
    pinned("supplement",download)
    forms = [wording(pinned(k+".docx", download), obj[1]) for k,obj in DESIGN.items()]
    check(forms[0]==forms[1], "The two prompts differ beyond the documented wording variation")
    first = pinned("1.R",download).decode("utf-8")
    second = pinned("2.R",download).decode("utf-8")
    check("Progress == 100 & age >= 18 & Duration..in.seconds. > 40 & attn_check == 5" in first
          and "estimate = likely_2100" in first, "Check Study 1a rules")
    check("progress == 100 & attn == 1" in second and "select(how_bad, likelihood)" in second,
          "Check Study 2 rules")


def include(study,r):
    if study=="1a":
        return (r["Progress"]=="100" and D(r["age"])>=18
                and D(r["Duration (in seconds)"])>40 and r["attn_check"]=="5")
    check(study=="2", "Unknown study")
    return r["progress"]=="100" and r["attn"]=="1"


def sample(study,raw):
    reader = csv.DictReader(StringIO(raw.decode("utf-8-sig"), newline=""))
    field = DESIGN[study][1]
    check(reader.fieldnames.count(field)==1, "Unknown outcome field")
    rows = list(reader)
    kept = [r for r in rows if include(study,r)]
    if study=="1a":
        complete = [r for r in rows if r["Progress"]=="100"]
        check(len(rows)==213 and len(complete)==196 and len(kept)==185, "Study 1a file flow changed")
        check(all(r["RecordedDate"].startswith("7/21/22") for r in rows), "Wrong field date")
        check(all(D(r["age"])>=18 and D(r["Duration (in seconds)"])>40 for r in complete),
              "Unexpected age or duration exclusions")
        check(all(r["attn_check"]=="" for r in rows if r["Progress"]!="100"),
              "Incomplete row with a recorded check")
        check(kept==[r for r in rows if r["attn_check"]=="5"], "Ambiguous selection")
        check(len({tuple(r.values()) for r in kept})==len(kept), "Exact duplicate record")
    else:
        check(len(rows)==len({r["id"] for r in rows})==258 and len(kept)==251, "Study 2 file flow changed")
        check(kept==[r for r in rows if r["progress"]=="100"], "Unexpected failed checks")
    values = []
    for row in kept:
        check(row[field] not in ("","NA","CONSENT_REVOKED"), "Missing outcome")
        p = D(row[field])
        check(p.is_finite() and 0<=p<=100, "Not a percentage")
        values.append(p)
    return sorted(values)


def rank_row(key, values, numerator):
    n = len(values)
    index, fraction = divmod((n-1)*numerator,4)
    low, high = values[index:index+2]
    weight = D(fraction)/4
    value = low + weight*(high-low)
    return [key,n,LABELS[numerator-1],index+1,index+2,weight,low,high,
            sum(v<low for v in values),values.count(low),sum(v<high for v in values),
            values.count(high),value.normalize() if value%1 else int(value)]


def csv_text(header,rows):
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerows([header,*rows])
    return out.getvalue()


def build(download=fetch):
    controls(download)
    summary, ranks = [], []
    for study, (date,field,n,avg,sd) in DESIGN.items():
        values = sample(study,pinned(study+".csv",download))
        moments = [x.quantize(D("0.1"),rounding=ROUND_HALF_UP) for x in (mean(values),stdev(values))]
        check(len(values)==n and moments==[avg,sd], "Published moments disagree")
        here = [rank_row(study,values,k) for k in (1,2,3)]
        check(here[1][-1]==5, "Median mismatch")
        summary.append([study,"US",date,"permanent_human_extinction","all_causes",100,n,
                        *(row[-1] for row in here)])
        ranks.extend(here)
    return csv_text(SUMMARY,summary),csv_text(RANKS,ranks)


def validate(summary,ranks):
    table = list(csv.reader(StringIO(summary)))
    order = list(csv.reader(StringIO(ranks)))
    check(table[0]==SUMMARY and order[0]==RANKS and len(table)==3 and len(order)==7, "Schema")
    for i,(study,(date,field,n,avg,sd)) in enumerate(DESIGN.items()):
        row = table[i+1]
        check(row[:7]==[study,"US",date,"permanent_human_extinction","all_causes","100",str(n)]
              and len(row)==len(SUMMARY), "Study, denominator or horizon changed")
        measures = []
        for k,label in enumerate(LABELS,1):
            r=order[3*i+k]
            check(r[:3]==[study,str(n),label] and len(r)==len(RANKS), "Expected one row per quantile")
            left, right = int(r[3]),int(r[4])
            w,x,y = map(D,r[5:8])
            u,a,v,b = map(int,r[8:12])
            rank = D(1)+D(n-1)*k/4
            check(left==int(rank) and right==left+1 and w==rank-left, "Bad rank or weight")
            check(0<=x<=y<=100 and 0<=u<left<=u+a<=n and 0<=v<right<=v+b<=n, "Rank not supported")
            check((x==y and (u,a)==(v,b)) or (x<y and u+a==v==left), "Inconsistent adjacent ranks")
            value = (1-w)*x+w*y
            check(value==D(r[-1])==D(row[6+k]), "Interpolation mismatch")
            measures.append(value)
        check(measures==sorted(measures) and measures[1]==5, "Median or quartile ordering")
    return table[1:]


def verify(online=False, download=fetch):
    saved = tuple((HERE/name).read_text(encoding="utf-8") for name in ("panels.csv","panel-ranks.csv"))
    rows = validate(*saved)
    if online:
        check(build(download)==saved, "Published results differ from pinned sources")
    return rows


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true")
    for r in verify(parser.parse_args().online):
        print("Study", r[0], r[2], "n", r[6], "Q1, median, Q3 (%)", *r[7:])
