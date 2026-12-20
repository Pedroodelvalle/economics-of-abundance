"""Design checks for a single unweighted block. No field data or effect estimates."""
from fractions import Fraction


def rate(events, eligible):
    if not (type(events) is int and type(eligible) is int and 0 <= events <= eligible):
        raise ValueError("Use observed integer counts and their own denominator")
    return Fraction(events, eligible) if eligible else None


def bounds(retained, missing, assigned):
    if type(missing) is not int or missing < 0 or type(retained) is not int or retained < 0:
        raise ValueError("Invalid or unobserved count")
    lo, hi = rate(retained, assigned), rate(retained + missing, assigned)
    if lo is None:
        raise ValueError("No assigned observations in this arm")
    return lo, hi


def difference(first, second):
    """Bounds on the permission rate difference in one unweighted block.

    Each arm supplies granted, missing and assigned counts. No sampling
    assumptions are made about the outcomes of people we cannot observe.
    """
    lo_a, hi_a = bounds(*first)
    lo_b, hi_b = bounds(*second)
    return lo_a - hi_b, hi_a - lo_b


def interaction(cells):
    """Each (offer, advice) arm supplies retained, missing, assigned counts.

    A missing outcome may be a zero or one. Report worst-case bounds on
    the difference of differences, distinct from sampling uncertainty.
    """
    if set(cells) != {(0, 0), (1, 0), (0, 1), (1, 1)}:
        raise ValueError("Need all four randomized arms")
    lower = upper = Fraction(0)
    for (offer, advice), counts in cells.items():
        lo, hi = bounds(*counts)
        if offer == advice:
            lower, upper = lower + lo, upper + hi
        else:
            lower, upper = lower - hi, upper - lo
    return lower, upper
