import datetime

def run_what_if_simulation(project, workforce_adjustment=0, budget_adjustment=0.0, heavy_rainfall_days=0):
    """
    Computes What-If simulation scenario outputs based on adjusted workforce, budget, and environmental variables.
    
    Parameters:
    - project: Project dictionary from database
    - workforce_adjustment: Delta in workforce (+/- workers)
    - budget_adjustment: Delta in budget allocation (+/- Cr INR)
    - heavy_rainfall_days: Days of severe rain disruption
    """
    curr_prog = project.get("current_progress", 0.0)
    exp_prog = project.get("expected_progress", 0.0)
    allocated = project.get("allocated_budget", 10.0)
    spent = project.get("spent_budget", 5.0)
    base_wf = project.get("workforce", 50)
    exp_end_str = project.get("expected_completion_date", "2026-12-31")
    
    try:
        exp_end_d = datetime.datetime.strptime(exp_end_str, "%Y-%m-%d")
    except Exception:
        exp_end_d = datetime.datetime(2026, 12, 31)
        
    remaining_work = max(1.0, 100.0 - curr_prog)
    
    # Base velocity (% per day)
    base_velocity = 0.22
    
    # 1. Workforce Impact (Efficiency gain factor)
    new_wf = max(10, base_wf + workforce_adjustment)
    wf_ratio = new_wf / max(10, base_wf)
    # Diminishing returns formula
    wf_efficiency = 1.0 + 0.65 * (wf_ratio - 1.0)
    
    # 2. Budget Impact (Procurement & material availability factor)
    new_budget = max(1.0, allocated + budget_adjustment)
    budget_ratio = new_budget / max(1.0, allocated)
    budget_factor = 1.0 + 0.35 * (budget_ratio - 1.0)
    
    # 3. Weather Disruption Impact
    weather_delay_days = heavy_rainfall_days * 1.4
    
    # Combined effective velocity
    simulated_velocity = base_velocity * wf_efficiency * budget_factor
    simulated_velocity = max(0.05, simulated_velocity)
    
    simulated_days_needed = (remaining_work / simulated_velocity) + weather_delay_days
    
    baseline_days_needed = (remaining_work / base_velocity)
    
    simulated_completion_d = datetime.datetime.now() + datetime.timedelta(days=simulated_days_needed)
    baseline_completion_d = datetime.datetime.now() + datetime.timedelta(days=baseline_days_needed)
    
    simulated_delay = (simulated_completion_d - exp_end_d).days
    baseline_delay = (baseline_completion_d - exp_end_d).days
    
    delay_reduction = baseline_delay - simulated_delay
    
    # Recalculate Risk Score under simulation
    new_gap = max(0, exp_prog - (curr_prog + (simulated_velocity - base_velocity) * 30))
    simulated_risk_score = math_clamp(round(70 * (remaining_work / 100.0) * (1.0 / wf_efficiency)), 12, 95)
    
    # Trajectory points generation for rendering line charts
    trajectory = []
    today = datetime.datetime.now()
    for month_offset in range(0, 7):
        m_date = today + datetime.timedelta(days=month_offset * 30)
        baseline_p = min(100.0, curr_prog + (base_velocity * month_offset * 30))
        simulated_p = min(100.0, curr_prog + (simulated_velocity * month_offset * 30) - (weather_delay_days * 0.2 if month_offset > 2 else 0))
        trajectory.append({
            "month": m_date.strftime("%b %Y"),
            "baseline_progress": round(baseline_p, 1),
            "simulated_progress": round(simulated_p, 1),
            "target_progress": min(100.0, round(exp_prog + (0.25 * month_offset * 30), 1))
        })
        
    return {
        "scenario": {
            "workforce_base": base_wf,
            "workforce_simulated": new_wf,
            "budget_base": allocated,
            "budget_simulated": round(new_budget, 2),
            "heavy_rainfall_days": heavy_rainfall_days
        },
        "results": {
            "baseline_completion_date": baseline_completion_d.strftime("%Y-%m-%d"),
            "simulated_completion_date": simulated_completion_d.strftime("%Y-%m-%d"),
            "baseline_delay_days": max(0, baseline_delay),
            "simulated_delay_days": max(0, simulated_delay),
            "delay_reduction_days": round(delay_reduction),
            "simulated_risk_score": simulated_risk_score,
            "risk_status": "HIGH" if simulated_risk_score >= 70 else ("MEDIUM" if simulated_risk_score >= 40 else "LOW"),
            "monthly_velocity_gain": round((simulated_velocity - base_velocity) * 30, 1)
        },
        "trajectory": trajectory
    }

def math_clamp(val, min_v, max_v):
    return max(min_v, min(max_v, val))
