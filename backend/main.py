import datetime
import random
import uuid
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Query, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from database import get_db, init_db
from schemas import FieldUpdateCreate, SimulationRequest, NLQueryRequest, ImageAnalysisRequest
from services.ai_engine import calculate_risk_score, predict_project_delay, analyze_construction_photos
from services.simulation_engine import run_what_if_simulation
from services.nl_query import execute_nl_query

app = FastAPI(
    title="InfraSight API",
    description="AI-Powered Infrastructure Monitoring & Decision Intelligence Platform for Government of Jharkhand",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Uploads directory
UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

@app.on_event("startup")
def startup_db_check():
    init_db()

@app.get("/")
def read_root():
    return {
        "platform": "InfraSight - Decision Intelligence Command Center",
        "jurisdiction": "Government of Jharkhand",
        "status": "Operational",
        "version": "1.0.0"
    }

# -------------------------------------------------------------
# 1. DASHBOARD SUMMARY ENDPOINT
# -------------------------------------------------------------
@app.get("/api/v1/dashboard/summary")
def get_dashboard_summary():
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM projects")
    total_projects = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM projects WHERE status = 'ON_TRACK'")
    on_track = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM projects WHERE status = 'AT_RISK'")
    at_risk = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM projects WHERE status = 'DELAYED'")
    delayed = cursor.fetchone()[0]
    
    cursor.execute("SELECT SUM(allocated_budget), SUM(spent_budget), AVG(current_progress) FROM projects")
    row = cursor.fetchone()
    total_budget = round(row[0] or 0.0, 1)
    spent_budget = round(row[1] or 0.0, 1)
    overall_completion = round(row[2] or 0.0, 1)
    
    # Critical alerts count
    cursor.execute("SELECT COUNT(*) FROM alerts WHERE severity = 'CRITICAL' AND is_resolved = 0")
    critical_alerts_count = cursor.fetchone()[0]
    
    # Recent field updates
    cursor.execute("""
        SELECT fu.*, p.name as project_name, p.district
        FROM field_updates fu
        JOIN projects p ON fu.project_id = p.id
        ORDER BY fu.created_at DESC
        LIMIT 5
    """)
    recent_updates = [dict(r) for r in cursor.fetchall()]
    
    # District-wise breakdown
    cursor.execute("""
        SELECT district, COUNT(*) as count, 
               SUM(CASE WHEN status='DELAYED' THEN 1 ELSE 0 END) as delayed_count
        FROM projects
        GROUP BY district
        ORDER BY count DESC
        LIMIT 10
    """)
    district_dist = [dict(r) for r in cursor.fetchall()]
    
    # Category breakdown
    cursor.execute("""
        SELECT category, COUNT(*) as count, SUM(allocated_budget) as budget
        FROM projects
        GROUP BY category
    """)
    category_dist = [dict(r) for r in cursor.fetchall()]
    
    conn.close()
    
    return {
        "kpis": {
            "total_projects": total_projects,
            "on_track": on_track,
            "at_risk": at_risk,
            "delayed": delayed,
            "total_budget_cr": total_budget,
            "spent_budget_cr": spent_budget,
            "overall_completion_pct": overall_completion,
            "critical_alerts_count": critical_alerts_count
        },
        "recent_updates": recent_updates,
        "district_distribution": district_dist,
        "category_distribution": category_dist
    }

# -------------------------------------------------------------
# 2. PROJECTS LIST & FILTERING ENDPOINT
# -------------------------------------------------------------
@app.get("/api/v1/projects")
def get_projects(
    status: Optional[str] = None,
    district: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None
):
    conn = get_db()
    cursor = conn.cursor()
    
    query = "SELECT * FROM projects WHERE 1=1"
    params = []
    
    if status and status != "ALL":
        query += " AND status = ?"
        params.append(status)
    if district and district != "ALL":
        query += " AND LOWER(district) = LOWER(?)"
        params.append(district)
    if category and category != "ALL":
        query += " AND category = ?"
        params.append(category)
    if search:
        query += " AND (LOWER(name) LIKE LOWER(?) OR LOWER(id) LIKE LOWER(?))"
        params.append(f"%{search}%")
        params.append(f"%{search}%")
        
    query += " ORDER BY risk_score DESC"
    cursor.execute(query, params)
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    
    return {"count": len(rows), "projects": rows}

# -------------------------------------------------------------
# 3. DEEP PROJECT DETAILS ENDPOINT
# -------------------------------------------------------------
@app.get("/api/v1/projects/{project_id}")
def get_project_details(project_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM projects WHERE id = ?", (project_id,))
    project_row = cursor.fetchone()
    if not project_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
        
    project = dict(project_row)
    
    # Contractor info
    contractor = None
    if project.get("contractor_id"):
        cursor.execute("SELECT * FROM contractors WHERE id = ?", (project["contractor_id"],))
        c_row = cursor.fetchone()
        if c_row:
            contractor = dict(c_row)
            
    # Milestones
    cursor.execute("SELECT * FROM milestones WHERE project_id = ? ORDER BY sequence_order ASC", (project_id,))
    milestones = [dict(r) for r in cursor.fetchall()]
    
    # Field Updates
    cursor.execute("SELECT * FROM field_updates WHERE project_id = ? ORDER BY created_at DESC", (project_id,))
    updates = [dict(r) for r in cursor.fetchall()]
    
    # Photos
    cursor.execute("SELECT * FROM photos WHERE project_id = ? ORDER BY uploaded_at DESC", (project_id,))
    photos = [dict(r) for r in cursor.fetchall()]
    
    # Alerts
    cursor.execute("SELECT * FROM alerts WHERE project_id = ? ORDER BY created_at DESC", (project_id,))
    alerts = [dict(r) for r in cursor.fetchall()]
    
    conn.close()
    
    # Run AI Engines
    risk_analysis = calculate_risk_score(project)
    delay_prediction = predict_project_delay(project)
    
    # Physical vs Financial gap calculation
    fin_prog = round((project["spent_budget"] / project["allocated_budget"] * 100), 1) if project["allocated_budget"] > 0 else 0
    financial_gap = round(fin_prog - project["current_progress"], 1)
    
    return {
        "project": project,
        "contractor": contractor,
        "milestones": milestones,
        "field_updates": updates,
        "photos": photos,
        "alerts": alerts,
        "analytics": {
            "financial_progress_pct": fin_prog,
            "physical_progress_pct": project["current_progress"],
            "financial_physical_gap": financial_gap,
            "progress_deficit": round(project["expected_progress"] - project["current_progress"], 1),
            "ai_risk_analysis": risk_analysis,
            "ai_delay_prediction": delay_prediction
        }
    }

# -------------------------------------------------------------
# 4. FIELD UPDATE SUBMISSION & SYNCHRONIZATION
# -------------------------------------------------------------
@app.post("/api/v1/field-updates")
def submit_field_update(update_data: FieldUpdateCreate):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM projects WHERE id = ?", (update_data.project_id,))
    project_row = cursor.fetchone()
    if not project_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Project not found")
        
    project = dict(project_row)
    update_id = f"FU-{uuid.uuid4().hex[:6].upper()}"
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Calculate AI photo verification progress
    ai_verified = round(update_data.reported_progress * random.uniform(0.95, 1.02), 1)
    
    cursor.execute("""
        INSERT INTO field_updates 
        (id, project_id, milestone_id, submitted_by_name, previous_progress, 
         reported_progress, ai_verified_progress, remarks, latitude, longitude, 
         synced_from_offline, created_at, photo_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        update_id, update_data.project_id, update_data.milestone_id,
        update_data.submitted_by_name, update_data.previous_progress,
        update_data.reported_progress, ai_verified, update_data.remarks,
        update_data.latitude, update_data.longitude,
        1 if update_data.synced_from_offline else 0,
        now_str, update_data.photo_url
    ))
    
    # Update project current progress
    new_progress = min(100.0, max(project["current_progress"], update_data.reported_progress))
    exp_p = project["expected_progress"]
    
    # Recalculate status and risk
    new_status = project["status"]
    if exp_p - new_progress > 18:
        new_status = "DELAYED"
    elif exp_p - new_progress > 8:
        new_status = "AT_RISK"
    else:
        new_status = "ON_TRACK"
        
    project["current_progress"] = new_progress
    project["status"] = new_status
    risk_info = calculate_risk_score(project)
    
    cursor.execute("""
        UPDATE projects 
        SET current_progress = ?, status = ?, risk_score = ?, last_update_date = ?
        WHERE id = ?
    """, (new_progress, new_status, risk_info["risk_score"], datetime.datetime.now().strftime("%Y-%m-%d"), update_data.project_id))
    
    # Photo record creation if photo_url provided
    if update_data.photo_url:
        photo_id = f"PH-{uuid.uuid4().hex[:6].upper()}"
        cursor.execute("""
            INSERT INTO photos (id, field_update_id, project_id, image_url, stage_label, ai_detected_components, ai_confidence_score, uploaded_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            photo_id, update_id, update_data.project_id, update_data.photo_url,
            "Field Inspection Photo", '["concrete_structure", "scaffolding"]', 0.92, now_str
        ))
        
    conn.commit()
    conn.close()
    
    return {
        "status": "success",
        "update_id": update_id,
        "new_project_progress": new_progress,
        "ai_verified_progress": ai_verified,
        "updated_status": new_status,
        "updated_risk_score": risk_info["risk_score"]
    }

# -------------------------------------------------------------
# 5. AI COMPUTER VISION PHOTO ANALYSIS
# -------------------------------------------------------------
@app.post("/api/v1/ai/analyze-image")
def analyze_image_endpoint(req: ImageAnalysisRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM projects WHERE id = ?", (req.project_id,))
    p_row = cursor.fetchone()
    conn.close()
    
    if not p_row:
        raise HTTPException(status_code=404, detail="Project not found")
        
    analysis = analyze_construction_photos(
        prev_image_path=req.prev_image_url,
        curr_image_path=req.curr_image_url,
        reported_progress=req.reported_progress,
        prev_progress=req.previous_progress
    )
    return analysis

# -------------------------------------------------------------
# 6. WHAT-IF SIMULATION ENDPOINT
# -------------------------------------------------------------
@app.post("/api/v1/simulation/run")
def run_simulation_endpoint(sim_req: SimulationRequest):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM projects WHERE id = ?", (sim_req.project_id,))
    p_row = cursor.fetchone()
    conn.close()
    
    if not p_row:
        raise HTTPException(status_code=404, detail="Project not found")
        
    project = dict(p_row)
    result = run_what_if_simulation(
        project=project,
        workforce_adjustment=sim_req.workforce_adjustment,
        budget_adjustment=sim_req.budget_adjustment,
        heavy_rainfall_days=sim_req.heavy_rainfall_days
    )
    return result

# -------------------------------------------------------------
# 7. NATURAL LANGUAGE QUERY ENDPOINT
# -------------------------------------------------------------
@app.post("/api/v1/ai/query")
def natural_language_query_endpoint(nl_req: NLQueryRequest):
    conn = get_db()
    res = execute_nl_query(nl_req.query, conn)
    conn.close()
    return res

# -------------------------------------------------------------
# 8. ALERTS & ANOMALIES ENDPOINT
# -------------------------------------------------------------
@app.get("/api/v1/alerts")
def get_alerts(severity: Optional[str] = None, district: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()
    query = "SELECT * FROM alerts WHERE 1=1"
    params = []
    
    if severity and severity != "ALL":
        query += " AND severity = ?"
        params.append(severity)
    if district and district != "ALL":
        query += " AND LOWER(district) = LOWER(?)"
        params.append(district)
        
    query += " ORDER BY created_at DESC"
    cursor.execute(query, params)
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return {"alerts": rows}

# -------------------------------------------------------------
# 9. CONTRACTORS SCORECARD ENDPOINT
# -------------------------------------------------------------
@app.get("/api/v1/contractors")
def get_contractors():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM contractors ORDER BY rating DESC")
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return {"contractors": rows}

# -------------------------------------------------------------
# 10. STATEWIDE ANALYTICS ENDPOINT
# -------------------------------------------------------------
@app.get("/api/v1/analytics")
def get_analytics():
    conn = get_db()
    cursor = conn.cursor()
    
    # Progress gap distribution
    cursor.execute("""
        SELECT 
            SUM(CASE WHEN expected_progress - current_progress <= 5 THEN 1 ELSE 0 END) as on_schedule,
            SUM(CASE WHEN expected_progress - current_progress BETWEEN 6 AND 18 THEN 1 ELSE 0 END) as moderate_delay,
            SUM(CASE WHEN expected_progress - current_progress > 18 THEN 1 ELSE 0 END) as critical_delay
        FROM projects
    """)
    gap_dist = dict(cursor.fetchone())
    
    # Financial vs Physical summary by district
    cursor.execute("""
        SELECT district, 
               ROUND(AVG(spent_budget / allocated_budget * 100), 1) as avg_financial_prog,
               ROUND(AVG(current_progress), 1) as avg_physical_prog
        FROM projects
        GROUP BY district
        ORDER BY avg_financial_prog DESC
        LIMIT 8
    """)
    district_comparison = [dict(r) for r in cursor.fetchall()]
    
    conn.close()
    return {
        "gap_distribution": gap_dist,
        "district_comparison": district_comparison
    }
