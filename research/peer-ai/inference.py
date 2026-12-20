"""OLS contrasts recovered from sufficient statistics. Standard library only."""
import math
from functools import lru_cache


def require(ok, message):
    if not ok:
        raise ValueError(message)


def p_two_sided(t, df):
    """Student t probability for integer df via the integrated cos^(df - 1) recurrence."""
    require(df >= 1 and isinstance(df, int), "Invalid degrees of freedom")
    angle = math.atan(abs(t) / math.sqrt(df))
    c, s = math.cos(angle), math.sin(angle)
    # Substitute t = sqrt(df) tan(angle) in the t density. The normalizing
    # constant cancels between integrals over [0,angle] and [0,pi/2].
    if df % 2:
        part, full, start = angle, math.pi / 2, 2
    else:
        part, full, start = s, 1.0, 3
    for power in range(start, df, 2):
        part = (s * c**(power - 1) + (power - 1) * part) / power
        full *= (power - 1) / power
    return max(0.0, 1 - part / full)


@lru_cache(None)
def critical(df):
    lo, hi = 0.0, 16.0
    for _ in range(52):
        mid = (lo + hi) / 2
        if p_two_sided(mid, df) > 0.05:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def stats(row):
    n, total, squares = int(row["n"]), float(row["sum"]), float(row["sum_squares"])
    require(n > 1 and math.isfinite(total) and math.isfinite(squares), "Invalid summary")
    sse = squares - total**2 / n
    require(sse >= 0, "Impossible sum of squares")
    return n, total / n, sse


def estimate(rows):
    """Each row aggregates one observation per parent, including for repeated responses."""
    key = rows[0]["measure"]
    exp = int(rows[0]["experiment"])
    expected = ["all"] if key == "peer_slope" else ["baseline", "comparison"]
    require([r["group"] for r in rows] == expected, "Missing or reordered group")
    require(all(int(r["experiment"]) == exp and r["measure"] == key for r in rows),
            "Mixed experiments or contrasts")
    parts = [stats(r) for r in rows]
    n = sum(x[0] for x in parts)
    if key == "peer_slope":
        estimate = parts[0][1]
    else:
        estimate = parts[1][1] - parts[0][1]
    if exp in (1, 2, 5):
        require(key in ("peer_slope", "risk_message"), "Unknown repeated-measures contrast")
        # One cluster per parent, four scenarios and two regressors including intercept.
        correction = (n / (n - 1)) * ((4 * n - 1) / (4 * n - 2))
        variance = correction * sum(sse / count**2 for count, _, sse in parts)
        df = n - 1
    else:
        require(exp in (7, 8) and key in ("peer_80_vs_20", "risk_message"), "Unknown contrast")
        # Match the paper's unadjusted equal-variance OLS regressions (SI eqs. 7–9).
        df = n - 2
        variance = sum(x[2] for x in parts) / df * sum(1 / x[0] for x in parts)
    require(variance > 0, "Nonpositive variance")
    se = math.sqrt(variance)
    margin = critical(df) * se
    p = p_two_sided(estimate / se, df)
    return dict(experiment=exp, measure=key, n_parents=n, df=df,
                unit="USD_per_percentage_point" if key == "peer_slope" else "USD",
                estimate=f"{estimate:.4f}", se=f"{se:.4f}", lower_95=f"{estimate-margin:.4f}",
                upper_95=f"{estimate+margin:.4f}", p_two_sided="<0.001" if p < 0.0005 else f"{p:.3f}")
