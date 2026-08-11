import sqlite3
import random
import datetime
from database import get_db, init_db

DISTRICTS = [
    "Ranchi", "Dhanbad", "Jamshedpur", "Hazaribagh", "Deoghar",
    "Bokaro", "Giridih", "Dumka", "West Singhbhum", "Palamu",
    "Ramgarh", "Chatra", "Garhwa", "Koderma", "Khunti",
    "Latehar", "Lohardaga", "Pakur", "Sahibganj", "Seraikela",
    "Simdega", "Jamtara", "Gumia", "East Singhbhum"
]

CATEGORIES = [
    "Education & Research", "Healthcare & Hospitals", "Roads & Bridges",
    "Water Supply & Sanitation", "Urban Infrastructure", "Power & Energy",
    "Sports & Recreation", "Public Buildings"
]

DEPARTMENTS = [
    "Public Works Department (PWD)", "Building Construction Department (BCD)",
    "Water Resources Department", "Health & Family Welfare",
    "Urban Development & Housing", "Rural Development Department"
]

CONTRACTORS_DATA = [
    ("CNT-JH-001", "Ranchi InfraTech Corp", "Ramesh Kumar Sharma", "ramesh@ranchiinfra.in", "+91 94311 02931", 88.5, 14, 9, 4, 1, 92.0),
    ("CNT-JH-002", "Jharkhand Heavy Build Construction", "Anita Roy", "anita@jhheavybuild.com", "+91 94312 88472", 64.0, 18, 12, 4, 6, 68.5),
    ("CNT-JH-003", "Chotanagpur Engineering Ltd", "Vikramaditya Singh", "vikram@chotanagpur.co.in", "+91 94315 11928", 91.2, 10, 7, 3, 0, 95.0),
    ("CNT-JH-004", "Eastern India Infra Solutions", "Suresh Soren", "suresh@easterninfras.com", "+91 94318 44021", 58.0, 15, 10, 2, 7, 62.0),
    ("CNT-JH-005", "Damodar Valley Builders", "Sunil Mehta", "sunil@damodarbuilders.in", "+91 94319 77312", 79.4, 12, 8, 3, 2, 84.0),
]

def seed_database():
    init_db()
    conn = get_db()
    cursor = conn.cursor()
    
    # Clear existing tables
    for tbl in ["users", "contractors", "projects", "milestones", "field_updates", "photos", "alerts", "expenses"]:
        cursor.execute(f"DELETE FROM {tbl};")
        
    print("Seeding Users...")
    users_data = [
        ("USR-001", "Shri R.K. Shrivastava", "secretary@jharkhand.gov.in", "ADMIN", "Cabinet Secretariat", "Ranchi"),
        ("USR-002", "Dr. Prabhat Mallick", "collector.ranchi@jharkhand.gov.in", "OFFICIAL", "District Collectorate", "Ranchi"),
        ("USR-003", "Er. Rajesh Mahato", "engineer.rajesh@jharkhand.gov.in", "ENGINEER", "PWD Ranchi Circle", "Ranchi"),
        ("USR-004", "Sanjay Agarwal", "sanjay@jhheavybuild.com", "CONTRACTOR", "Jharkhand Heavy Build", "Ranchi")
    ]
    cursor.executemany("INSERT INTO users VALUES (?,?,?,?,?,?)", users_data)
    
    print("Seeding Contractors...")
    cursor.executemany("INSERT INTO contractors VALUES (?,?,?,?,?,?,?,?,?,?,?)", CONTRACTORS_DATA)
    
    print("Seeding Featured Core Projects...")
    featured_projects = [
        {
            "id": "PRJ-JH-2026-001",
            "name": "Government Engineering College",
            "category": "Education & Research",
            "district": "Ranchi",
            "location_name": "Namkum, Ranchi, Jharkhand",
            "latitude": 23.3441,
            "longitude": 85.3096,
            "allocated_budget": 85.0,
            "spent_budget": 69.7, # 82% spent vs 43% physical!
            "start_date": "2026-01-01",
            "expected_completion_date": "2026-12-31",
            "predicted_completion_date": "2027-02-19",
            "current_progress": 43.0,
            "expected_progress": 71.0,
            "status": "DELAYED",
            "risk_score": 78,
            "contractor_id": "CNT-JH-002",
            "department": "Building Construction Department (BCD)",
            "workforce": 45,
            "last_update_date": "2026-07-28"
        },
        {
            "id": "PRJ-JH-2026-002",
            "name": "District Hospital Super Speciality Wing",
            "category": "Healthcare & Hospitals",
            "district": "Dhanbad",
            "location_name": "SNMMCH Campus, Dhanbad",
            "latitude": 23.7957,
            "longitude": 86.4304,
            "allocated_budget": 45.0,
            "spent_budget": 33.2,
            "start_date": "2025-09-01",
            "expected_completion_date": "2026-11-15",
            "predicted_completion_date": "2026-11-10",
            "current_progress": 78.0,
            "expected_progress": 75.0,
            "status": "ON_TRACK",
            "risk_score": 18,
            "contractor_id": "CNT-JH-001",
            "department": "Health & Family Welfare",
            "workforce": 85,
            "last_update_date": "2026-08-08"
        },
        {
            "id": "PRJ-JH-2026-003",
            "name": "Subarnarekha 4-Lane River Bridge",
            "category": "Roads & Bridges",
            "district": "Jamshedpur",
            "location_name": "Mango Bypass, Jamshedpur",
            "latitude": 22.8046,
            "longitude": 86.2029,
            "allocated_budget": 62.0,
            "spent_budget": 41.5,
            "start_date": "2025-11-01",
            "expected_completion_date": "2026-12-15",
            "predicted_completion_date": "2027-01-25",
            "current_progress": 52.0,
            "expected_progress": 64.0,
            "status": "AT_RISK",
            "risk_score": 62,
            "contractor_id": "CNT-JH-004",
            "department": "Public Works Department (PWD)",
            "workforce": 50,
            "last_update_date": "2026-08-01"
        },
        {
            "id": "PRJ-JH-2026-004",
            "name": "Birsa Munda Cultural Complex & Park",
            "category": "Sports & Recreation",
            "district": "Ranchi",
            "location_name": "Old Jail Campus, Ranchi",
            "latitude": 23.3700,
            "longitude": 85.3250,
            "allocated_budget": 38.0,
            "spent_budget": 33.0,
            "start_date": "2025-06-01",
            "expected_completion_date": "2026-09-30",
            "predicted_completion_date": "2026-09-20",
            "current_progress": 88.0,
            "expected_progress": 85.0,
            "status": "ON_TRACK",
            "risk_score": 12,
            "contractor_id": "CNT-JH-003",
            "department": "Urban Development & Housing",
            "workforce": 90,
            "last_update_date": "2026-08-10"
        },
        {
            "id": "PRJ-JH-2026-005",
            "name": "Rural Drinking Water Pipeline Network",
            "category": "Water Supply & Sanitation",
            "district": "Giridih",
            "location_name": "Bagodar, Giridih",
            "latitude": 24.1900,
            "longitude": 86.3000,
            "allocated_budget": 28.0,
            "spent_budget": 21.0,
            "start_date": "2026-02-01",
            "expected_completion_date": "2027-01-31",
            "predicted_completion_date": "2027-03-30",
            "current_progress": 34.0,
            "expected_progress": 55.0,
            "status": "DELAYED",
            "risk_score": 74,
            "contractor_id": "CNT-JH-004",
            "department": "Water Resources Department",
            "workforce": 38,
            "last_update_date": "2026-07-20"
        }
    ]
    
    for p in featured_projects:
        cursor.execute("""
            INSERT INTO projects VALUES 
            (:id, :name, :category, :district, :location_name, :latitude, :longitude,
             :allocated_budget, :spent_budget, :start_date, :expected_completion_date,
             :predicted_completion_date, :current_progress, :expected_progress,
             :status, :risk_score, :contractor_id, :department, :workforce, :last_update_date)
        """, p)
        
    print("Generating remaining 122 Projects to reach 127 total projects...")
    proj_id_counter = 6
    lat_lng_bounds = {
        "Ranchi": (23.3441, 85.3096),
        "Dhanbad": (23.7957, 86.4304),
        "Jamshedpur": (22.8046, 86.2029),
        "Hazaribagh": (23.9925, 85.3637),
        "Deoghar": (24.4826, 86.6967),
        "Bokaro": (23.6693, 86.1511),
        "Giridih": (24.1900, 86.3000),
        "Dumka": (24.2676, 87.2498),
        "West Singhbhum": (22.5600, 85.8100),
        "Palamu": (24.0400, 84.0700),
        "Ramgarh": (23.6300, 85.5100),
        "Chatra": (24.2100, 84.8700)
    }
    
    statuses = ["ON_TRACK", "ON_TRACK", "ON_TRACK", "AT_RISK", "DELAYED"]
    
    for i in range(122):
        pid = f"PRJ-JH-2026-{proj_id_counter:03d}"
        dist = random.choice(DISTRICTS)
        cat = random.choice(CATEGORIES)
        base_coords = lat_lng_bounds.get(dist, (23.5000, 85.5000))
        lat = round(base_coords[0] + random.uniform(-0.15, 0.15), 4)
        lng = round(base_coords[1] + random.uniform(-0.15, 0.15), 4)
        
        budget = round(random.uniform(8.0, 95.0), 1)
        st = random.choice(statuses)
        
        if st == "ON_TRACK":
            curr_p = round(random.uniform(50.0, 90.0), 1)
            exp_p = round(curr_p + random.uniform(-4.0, 4.0), 1)
            spent = round(budget * (curr_p / 100.0) * random.uniform(0.95, 1.05), 1)
            risk = random.randint(10, 35)
            pred_days = random.randint(-10, 5)
        elif st == "AT_RISK":
            curr_p = round(random.uniform(40.0, 65.0), 1)
            exp_p = round(curr_p + random.uniform(8.0, 18.0), 1)
            spent = round(budget * (curr_p / 100.0) * random.uniform(1.10, 1.25), 1)
            risk = random.randint(45, 68)
            pred_days = random.randint(15, 35)
        else: # DELAYED
            curr_p = round(random.uniform(25.0, 55.0), 1)
            exp_p = round(curr_p + random.uniform(20.0, 35.0), 1)
            spent = round(budget * (exp_p / 100.0) * random.uniform(1.05, 1.30), 1) # Overspent!
            spent = min(budget * 0.95, spent)
            risk = random.randint(70, 92)
            pred_days = random.randint(40, 85)
            
        pred_date = (datetime.datetime(2026, 12, 31) + datetime.timedelta(days=pred_days)).strftime("%Y-%m-%d")
        contractor = random.choice(CONTRACTORS_DATA)[0]
        dept = random.choice(DEPARTMENTS)
        wf = random.randint(30, 110)
        
        name_templates = [
            f"{dist} District Model {cat.split()[0]} Center",
            f"{dist} Bypass Highway & Overbridge",
            f"Government ITI & Skill Hub {dist}",
            f"{dist} Regional Solar Microgrid Project",
            f"{dist} Water Reservoir & Pumping Station"
        ]
        pname = random.choice(name_templates)
        
        cursor.execute("""
            INSERT INTO projects VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        """, (
            pid, pname, cat, dist, f"{dist} Central Zone", lat, lng,
            budget, spent, "2026-01-15", "2026-12-31", pred_date,
            curr_p, exp_p, st, risk, contractor, dept, wf, "2026-08-05"
        ))
        proj_id_counter += 1
        
    print("Seeding Milestones for PRJ-JH-2026-001...")
    milestones_p1 = [
        ("MS-001", "PRJ-JH-2026-001", "Land Acquisition & Site Clearing", 1, "2026-01-01", "2026-02-15", "2026-01-05", "2026-02-20", 10.0, "COMPLETED", 100.0),
        ("MS-002", "PRJ-JH-2026-001", "Foundation & Piling Work", 2, "2026-02-16", "2026-04-30", "2026-02-21", "2026-05-10", 20.0, "COMPLETED", 100.0),
        ("MS-003", "PRJ-JH-2026-001", "RCC Structural Frame & Columns", 3, "2026-05-01", "2026-08-15", "2026-05-12", None, 30.0, "IN_PROGRESS", 45.0),
        ("MS-004", "PRJ-JH-2026-001", "Brickwork Masonry & Roofing Slab", 4, "2026-08-16", "2026-10-15", None, None, 20.0, "NOT_STARTED", 0.0),
        ("MS-005", "PRJ-JH-2026-001", "Electrical, Plumbing & HVAC Fittings", 5, "2026-10-16", "2026-11-30", None, None, 10.0, "NOT_STARTED", 0.0),
        ("MS-006", "PRJ-JH-2026-001", "Interior Finishing & Final Inspection", 6, "2026-12-01", "2026-12-31", None, None, 10.0, "NOT_STARTED", 0.0)
    ]
    cursor.executemany("INSERT INTO milestones VALUES (?,?,?,?,?,?,?,?,?,?,?)", milestones_p1)
    
    print("Seeding Field Updates & Photos...")
    field_updates = [
        ("FU-001", "PRJ-JH-2026-001", "MS-002", "Er. Rajesh Mahato", 20.0, 30.0, 28.5, "Foundation piling completed up to Block C.", 23.3442, 85.3097, 0, "2026-05-10", "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?w=600"),
        ("FU-002", "PRJ-JH-2026-001", "MS-003", "Er. Rajesh Mahato", 30.0, 43.0, 39.0, "Pillar reinforcement shuttering in progress. Labor shortage reported.", 23.3445, 85.3099, 0, "2026-07-28", "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600"),
    ]
    cursor.executemany("INSERT INTO field_updates VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)", field_updates)
    
    photos_data = [
        ("PH-001", "FU-001", "PRJ-JH-2026-001", "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b7?w=600", "Foundation Stage", "[\"piling_rig\", \"excavation\", \"rebar_mesh\"]", 0.94, "2026-05-10"),
        ("PH-002", "FU-002", "PRJ-JH-2026-001", "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=600", "RCC Structure Stage", "[\"concrete_columns\", \"scaffolding\", \"shuttering\"]", 0.91, "2026-07-28")
    ]
    cursor.executemany("INSERT INTO photos VALUES (?,?,?,?,?,?,?,?)", photos_data)
    
    print("Seeding Critical Alerts...")
    alerts_data = [
        ("ALT-001", "PRJ-JH-2026-001", "Government Engineering College", "Ranchi", "CRITICAL", "Critical Financial Discrepancy", "Spent 82% (₹69.7 Cr) of allocated budget vs only 43% physical completion.", "FINANCIAL_MISMATCH", 0, "2026-08-01"),
        ("ALT-002", "PRJ-JH-2026-001", "Government Engineering College", "Ranchi", "CRITICAL", "Project Predicted Delay", "AI Delay Prediction indicates 50+ days completion delay (Est: 19 Feb 2027).", "DELAY_PREDICTION", 0, "2026-08-02"),
        ("ALT-003", "PRJ-JH-2026-005", "Rural Drinking Water Pipeline", "Giridih", "WARNING", "Missing Field Update", "No field engineer update logged for over 18 consecutive days.", "NO_UPDATES", 0, "2026-08-05"),
        ("ALT-004", "PRJ-JH-2026-003", "Subarnarekha 4-Lane Bridge", "Jamshedpur", "WARNING", "Workforce Mobilization Shortage", "Workforce count (50) is 25% below contractual baseline requirement.", "WORKFORCE_SHORTAGE", 0, "2026-08-07")
    ]
    cursor.executemany("INSERT INTO alerts VALUES (?,?,?,?,?,?,?,?,?,?)", alerts_data)
    
    conn.commit()
    conn.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
