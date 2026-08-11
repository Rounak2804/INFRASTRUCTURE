import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "infrasight.db")

def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL,
        department TEXT,
        district TEXT
    );
    """)
    
    # Contractors table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS contractors (
        id TEXT PRIMARY KEY,
        company_name TEXT NOT NULL,
        contact_person TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        rating REAL NOT NULL DEFAULT 75.0,
        total_projects INTEGER NOT NULL DEFAULT 0,
        active_projects INTEGER NOT NULL DEFAULT 0,
        completed_projects INTEGER NOT NULL DEFAULT 0,
        delayed_projects_count INTEGER NOT NULL DEFAULT 0,
        quality_score REAL DEFAULT 80.0
    );
    """)
    
    # Projects table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        district TEXT NOT NULL,
        location_name TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        allocated_budget REAL NOT NULL,
        spent_budget REAL NOT NULL,
        start_date TEXT NOT NULL,
        expected_completion_date TEXT NOT NULL,
        predicted_completion_date TEXT NOT NULL,
        current_progress REAL NOT NULL DEFAULT 0.0,
        expected_progress REAL NOT NULL DEFAULT 0.0,
        status TEXT NOT NULL DEFAULT 'ON_TRACK',
        risk_score INTEGER NOT NULL DEFAULT 20,
        contractor_id TEXT,
        department TEXT NOT NULL,
        workforce INTEGER NOT NULL DEFAULT 50,
        last_update_date TEXT,
        FOREIGN KEY (contractor_id) REFERENCES contractors (id)
    );
    """)
    
    # Milestones table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS milestones (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        title TEXT NOT NULL,
        sequence_order INTEGER NOT NULL,
        planned_start TEXT NOT NULL,
        planned_end TEXT NOT NULL,
        actual_start TEXT,
        actual_end TEXT,
        weightage_percentage REAL NOT NULL,
        completion_status TEXT NOT NULL DEFAULT 'NOT_STARTED',
        current_progress REAL NOT NULL DEFAULT 0.0,
        FOREIGN KEY (project_id) REFERENCES projects (id)
    );
    """)
    
    # Field Updates table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS field_updates (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        milestone_id TEXT,
        submitted_by_name TEXT NOT NULL,
        previous_progress REAL NOT NULL,
        reported_progress REAL NOT NULL,
        ai_verified_progress REAL,
        remarks TEXT,
        latitude REAL,
        longitude REAL,
        synced_from_offline INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        photo_url TEXT,
        FOREIGN KEY (project_id) REFERENCES projects (id)
    );
    """)
    
    # Photos table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS photos (
        id TEXT PRIMARY KEY,
        field_update_id TEXT,
        project_id TEXT NOT NULL,
        image_url TEXT NOT NULL,
        stage_label TEXT NOT NULL,
        ai_detected_components TEXT,
        ai_confidence_score REAL,
        uploaded_at TEXT NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects (id)
    );
    """)
    
    # Alerts table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS alerts (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        project_name TEXT NOT NULL,
        district TEXT NOT NULL,
        severity TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        trigger_type TEXT NOT NULL,
        is_resolved INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects (id)
    );
    """)
    
    # Expenses table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        amount REAL NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        disbursed_at TEXT NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects (id)
    );
    """)
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully!")
