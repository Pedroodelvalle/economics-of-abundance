"""Release gate. Run offline by default, or explicitly repeat source retrieval."""
import argparse
import json
import math
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from derive import HERE, expect
from work import metr, wdi

PDFS = {
    "timeuse": ("https://arxiv.org/pdf/2504.11436v4",),
    "ebay": (
        "https://ebay.q4cdn.com/610426115/files/doc_financials/2024/q4/eBay-10-K-2024.pdf",
        "https://ebay.q4cdn.com/610426115/files/doc_financials/2025/q4/eBay-Q4-2025-Earnings-Press-Release-FINAL.pdf",
    ),
    "abxlab": (
        "https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf",
        "https://arxiv.org/pdf/2509.25609v2",
    ),
    "aces": ("https://arxiv.org/pdf/2508.02630v3",),
    "creators": ("https://www.pewresearch.org/wp-content/uploads/2022/11/online-shopping-methodology-topline.pdf",),
    "presale": ("https://arxiv.org/pdf/2510.12049v6",),
    "yahoo": (
        "https://www.davidreiley.com/papers/WhenLessIsMore.pdf",
        "https://davidreiley.com/papers/LocationLocationLocation.pdf",
    ),
}


def run(path, *args, **variables):
    print(f"\n[{path}] {args[0]}", flush=True)
    subprocess.run([sys.executable, "-B", *args], cwd=HERE / path, env={**os.environ, **variables},
                   check=True)


def verify_metr():
    expected = json.loads((HERE / "work/metr-results.json").read_bytes())
    data = metr.verify(metr.download())
    for policy, result in expected.items():
        actual = metr.estimate(metr.inputs(data, policy))
        for key in ["n", "developers", "coefficient", "change"]:
            expect(math.isclose(actual[key], result[key], rel_tol=0, abs_tol=1e-12), key)
        for method, bounds in result["ci95"].items():
            for observed, expected_value in zip(actual["ci95"][method], bounds, strict=True):
                expect(abs(observed - expected_value) <= 1e-12, f"METR {policy}/{method}")


def verify(online):
    run("work", "-m", "unittest", "-v", "test_wdi", "test_metr", "test_nvidia",
        CHECK_METR_SOURCE=str(int(online)), CHECK_NVIDIA_SOURCE=str(int(online)))
    run("cost", "-m", "unittest", "-v", "test_o3", CHECK_O3_SOURCE=str(int(online)))
    run(".", "-m", "unittest", "-v", "consumption.test_wdi", "test_surveys",
        CHECK_CONSUMPTION=str(int(online)), CHECK_SURVEYS=str(int(online)))
    run(".", "-m", "unittest", "-v", "agency.test_spread", "agency.test_edition",
        "agency.test_estimands", CHECK_SPREAD=str(int(online)))
    run(".", "-m", "unittest", "-v", "twins.test_agreement", CHECK_TWINS=str(int(online)))
    for name in ("grace", "xpt", "extinction"):
        run(name, "-m", "unittest", "-v", "test_" + name,
            **{"CHECK_" + name.upper() + "_SOURCE": str(int(online))})
    run("extinction", "-m", "unittest", "-v", "test_panels", CHECK_PANELS_SOURCE=str(int(online)))
    run("brazil", "-m", "unittest", "-v", "test_brazil", CHECK_BRAZIL_SOURCE=str(int(online)))
    for name in ("ccia", "salvi", "deal", "pass-through", "urgency"):
        run(name, "verify.py", *(["--download"] if online else []))
    for name in ("status", "peer-ai", "heard", "social-ads"):
        run(name, "test_method.py", "-v")
        if online:
            run(name, "reproduce.py")
    run("bonds", "test_bonds.py", "-v")
    if online:
        run("bonds", "check.py")
    run("spotify", "reproduce.py")
    for name in ("spotify", "netflix"):
        run(name, "test_method.py", "-v")
    if online:
        print("Checking live World Bank release and METR source", flush=True)
        wdi.verify(online=True)
        verify_metr()
        run("erdos", "check.py")
        run("spotify", "crosscheck.py")
        run("netflix", "reproduce.py")
        run("netflix", "crosscheck.py")
    with TemporaryDirectory() as folder:
        for name, urls in PDFS.items():
            paths = []
            if online:
                for index, url in enumerate(urls):
                    dest = Path(folder) / f"{name}-{index}.pdf"
                    subprocess.run(["curl", "-fsSL", "--retry", "2", "--max-time", "120",
                                    "--proto", "=https", url, "-o", dest], check=True)
                    paths.append(dest)
            run(name, "verify.py", *paths)
    run(".", "-m", "unittest", "-v", "forecasts.test_forecast")
    run(".", "test_release.py", "-v")
    print("Release verified" if online else "Local release verified. External source retrieval skipped.")


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--online", action="store_true", help="Repeat the network and PDF checks")
    verify(args.parse_args().online)
