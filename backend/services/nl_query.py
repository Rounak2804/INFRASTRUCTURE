import re
import sqlite3


SUPPORTED_INTENTS = {
    "project_delay": "Delayed projects by district or progress gap",
    "risk_projects": "High-risk and critical projects",
    "budget_progress": "Financial disbursement compared with physical progress",
    "contractor_performance": "Contractor delivery and quality performance",
    "district_delay": "District-level delay comparison",
    "district_summary": "District infrastructure health summary",
}


def _threshold(query_lower, default):
    match = re.search(
        r"(?:more than|over|above|greater than|at least|exceed(?:ing)?|over)\s+(\d+(?:\.\d+)?)\s*%?",
        query_lower,
    )
    return float(match.group(1)) if match else default


def _response(query_text, intent, summary, rows, *, suggestions=None, warning=None):
    result = {
        "query": query_text,
        "intent": intent,
        "answer_summary": summary,
        "data_type": "project_list" if intent in {"project_delay", "risk_projects", "budget_progress"} else (
            "contractor_list" if intent == "contractor_performance" else "district_summary"
        ),
        "results": rows,
        "result_count": len(rows),
        "suggestions": suggestions or [
            "Which projects need the most urgent attention?",
            "Show delayed projects by district",
        ],
    }
    if warning:
        result["warning"] = warning
    return result


def execute_nl_query(query_text, conn):
    """Execute a read-only, explainable natural-language infrastructure query."""
    query = (query_text or "").strip()
    if not query:
        raise ValueError("Enter a question about projects, risk, budget, contractors, or districts.")

    query_lower = query.lower()
    cursor = conn.cursor()
    districts = [
        "ranchi", "dhanbad", "jamshedpur", "hazaribagh", "deoghar",
        "bokaro", "giridih", "dumka", "palamu", "west singhbhum",
    ]
    matched_district = next((d.title() for d in districts if d in query_lower), None)

    if "district" in query_lower and ("most" in query_lower or "highest" in query_lower) and "delay" in query_lower:
        cursor.execute("""
            SELECT district, COUNT(*) AS total,
                   SUM(CASE WHEN status = 'DELAYED' OR expected_progress - current_progress > 15 THEN 1 ELSE 0 END) AS delayed_count,
                   ROUND(AVG(risk_score), 1) AS avg_risk
            FROM projects
            GROUP BY district
            ORDER BY delayed_count DESC, avg_risk DESC
            LIMIT 1
        """)
        rows = [dict(r) for r in cursor.fetchall()]
        district = rows[0]["district"] if rows else "No district"
        summary = f"{district} currently has the most delayed projects in the statewide database." if rows else "I could not find district delay data."
        return _response(query, "district_delay", summary, rows)

    if ("delayed" in query_lower or "behind" in query_lower or "late" in query_lower) and matched_district:
        threshold = _threshold(query_lower, 15)
        cursor.execute("""
            SELECT id, name, category, district, allocated_budget, spent_budget,
                   current_progress, expected_progress, status, risk_score
            FROM projects
            WHERE LOWER(district) = LOWER(?)
              AND (status = 'DELAYED' OR expected_progress - current_progress > ?)
            ORDER BY risk_score DESC
        """, (matched_district, threshold))
        rows = [dict(r) for r in cursor.fetchall()]
        summary = f"Found {len(rows)} delayed projects in {matched_district} with a progress gap above {threshold:g}%."
        return _response(query, "project_delay", summary, rows)

    if any(term in query_lower for term in ("high risk", "at risk", "critical", "urgent")):
        cursor.execute("""
            SELECT id, name, category, district, allocated_budget, spent_budget,
                   current_progress, expected_progress, status, risk_score
            FROM projects
            WHERE risk_score >= 60 OR status IN ('DELAYED', 'AT_RISK')
            ORDER BY risk_score DESC
            LIMIT 10
        """)
        rows = [dict(r) for r in cursor.fetchall()]
        return _response(query, "risk_projects", f"Identified {len(rows)} high-risk projects requiring review.", rows)

    if any(term in query_lower for term in ("budget", "spent", "disbursement", "overspent")):
        threshold = _threshold(query_lower, 75)
        cursor.execute("""
            SELECT id, name, category, district, allocated_budget, spent_budget,
                   ROUND(spent_budget / NULLIF(allocated_budget, 0) * 100, 1) AS financial_progress,
                   current_progress, risk_score
            FROM projects
            WHERE spent_budget / NULLIF(allocated_budget, 0) * 100 >= ?
            ORDER BY (spent_budget / NULLIF(allocated_budget, 0) - current_progress / 100.0) DESC
            LIMIT 10
        """, (threshold,))
        rows = [dict(r) for r in cursor.fetchall()]
        return _response(query, "budget_progress", f"Found {len(rows)} projects with spending at or above {threshold:g}% of allocation.", rows)

    if "contractor" in query_lower or "agency" in query_lower:
        cursor.execute("""
            SELECT company_name, rating, total_projects, delayed_projects_count, quality_score
            FROM contractors
            ORDER BY delayed_projects_count DESC, rating ASC
            LIMIT 10
        """)
        rows = [dict(r) for r in cursor.fetchall()]
        return _response(query, "contractor_performance", f"Showing performance metrics for {len(rows)} contractors, ordered by delayed project count.", rows)

    cursor.execute("""
        SELECT district, COUNT(*) AS total,
               SUM(CASE WHEN status = 'DELAYED' THEN 1 ELSE 0 END) AS delayed_count,
               ROUND(AVG(risk_score), 1) AS avg_risk
        FROM projects
        GROUP BY district
        ORDER BY delayed_count DESC, avg_risk DESC
    """)
    rows = [dict(r) for r in cursor.fetchall()]
    return _response(
        query,
        "district_summary",
        "I could not identify a specific filter, so here is the district infrastructure health summary.",
        rows,
        warning="Try naming a district, risk level, budget threshold, contractor, or delay condition for a more targeted answer.",
    )
