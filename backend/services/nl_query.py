import sqlite3

def execute_nl_query(query_text, conn):
    """
    Parses natural language queries from government officials and queries the SQLite database.
    
    Supported query patterns:
    1. "delayed projects in Ranchi" / "projects in Ranchi delayed by > 20%"
    2. "high risk projects" / "projects at risk"
    3. "budget spent > 80%" / "financial discrepancy"
    4. "contractors with delayed projects" / "top contractors"
    5. "district with most delayed projects"
    """
    query_lower = query_text.lower()
    cursor = conn.cursor()
    
    # 1. District + Delayed filter
    districts = ["ranchi", "dhanbad", "jamshedpur", "hazaribagh", "deoghar", "bokaro", "giridih", "dumka", "palamu", "west singhbhum"]
    matched_district = None
    for d in districts:
        if d in query_lower:
            matched_district = d.capitalize()
            break
            
    if "delayed" in query_lower and matched_district:
        cursor.execute("""
            SELECT id, name, category, district, allocated_budget, spent_budget, current_progress, expected_progress, status, risk_score
            FROM projects 
            WHERE LOWER(district) = LOWER(?) AND (status = 'DELAYED' OR expected_progress - current_progress > 15)
            ORDER BY risk_score DESC
        """, (matched_district,))
        rows = [dict(r) for r in cursor.fetchall()]
        return {
            "query": query_text,
            "answer_summary": f"Found {len(rows)} delayed projects in {matched_district} district with physical progress significantly lagging behind expected schedule.",
            "data_type": "project_list",
            "results": rows
        }
        
    # 2. High Risk projects
    if "high risk" in query_lower or "at risk" in query_lower or "critical" in query_lower:
        cursor.execute("""
            SELECT id, name, category, district, allocated_budget, spent_budget, current_progress, expected_progress, status, risk_score
            FROM projects
            WHERE risk_score >= 60 OR status IN ('DELAYED', 'AT_RISK')
            ORDER BY risk_score DESC
            LIMIT 10
        """)
        rows = [dict(r) for r in cursor.fetchall()]
        return {
            "query": query_text,
            "answer_summary": f"Identified {len(rows)} high-risk infrastructure projects requiring urgent administrative intervention.",
            "data_type": "project_list",
            "results": rows
        }
        
    # 3. Budget spent > threshold
    if "budget" in query_lower or "spent" in query_lower or "80%" in query_lower or "overspent" in query_lower:
        cursor.execute("""
            SELECT id, name, category, district, allocated_budget, spent_budget, 
                   ROUND(spent_budget / allocated_budget * 100, 1) as financial_progress,
                   current_progress, risk_score
            FROM projects
            WHERE (spent_budget / allocated_budget) >= 0.75
            ORDER BY (spent_budget / allocated_budget - current_progress / 100.0) DESC
            LIMIT 10
        """)
        rows = [dict(r) for r in cursor.fetchall()]
        return {
            "query": query_text,
            "answer_summary": f"Found {len(rows)} projects where financial disbursement exceeds 75% of allocated budget, highlighting financial-to-physical progress gaps.",
            "data_type": "project_list",
            "results": rows
        }
        
    # 4. Contractor queries
    if "contractor" in query_lower or "agency" in query_lower:
        cursor.execute("""
            SELECT c.company_name, c.rating, c.total_projects, c.delayed_projects_count, c.quality_score
            FROM contractors c
            ORDER BY c.delayed_projects_count DESC, c.rating ASC
        """)
        rows = [dict(r) for r in cursor.fetchall()]
        return {
            "query": query_text,
            "answer_summary": f"Contractor intelligence audit showing performance metrics and delayed project counts across active contractors.",
            "data_type": "contractor_list",
            "results": rows
        }
        
    # Default fallback: General search or district summary
    cursor.execute("""
        SELECT district, COUNT(*) as total, 
               SUM(CASE WHEN status='DELAYED' THEN 1 ELSE 0 END) as delayed_count,
               ROUND(AVG(risk_score), 1) as avg_risk
        FROM projects
        GROUP BY district
        ORDER BY delayed_count DESC
    """)
    rows = [dict(r) for r in cursor.fetchall()]
    return {
        "query": query_text,
        "answer_summary": "District-wise infrastructure health breakdown showing delayed counts and average risk scores.",
        "data_type": "district_summary",
        "results": rows
    }
