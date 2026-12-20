"""Type-7 quartiles of stated probabilities. Never combine samples or events."""
from decimal import Decimal as D


def ranks(values):
    data = sorted(values)
    n = len(data)
    result = {}
    for k in range(1, 4):
        index, remainder = divmod((n - 1) * k, 4)
        result[f"q{k}_left"] = data[index]
        result[f"q{k}_right"] = data[index + bool(remainder)]
    return result


def quartiles(row):
    n = int(row["n"])
    if n < 2:
        raise ValueError("Need two or more judgments")
    results = []
    last = D(0)
    for k in range(1, 4):
        weight = D(((n - 1) * k) % 4) / 4
        left, right = D(row[f"q{k}_left"]), D(row[f"q{k}_right"])
        if not (left.is_finite() and right.is_finite() and last <= left <= right <= 100):
            raise ValueError("Invalid percent or rank order")
        if not weight and left != right:
            raise ValueError("Single rank must have identical endpoints")
        results.append(left + weight * (right - left))
        last = right
    return results
