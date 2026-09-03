from pydantic import BaseModel, Field
from typing import Optional, List, Any

class FieldUpdateCreate(BaseModel):
    project_id: str
    milestone_id: Optional[str] = None
    submitted_by_name: str = "Field Engineer"
    previous_progress: float
    reported_progress: float
    remarks: Optional[str] = ""
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    photo_url: Optional[str] = None
    synced_from_offline: Optional[bool] = False

class SimulationRequest(BaseModel):
    project_id: str
    workforce_adjustment: int = 0
    budget_adjustment: float = 0.0
    heavy_rainfall_days: int = 0

class NLQueryRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=500)

class ImageAnalysisRequest(BaseModel):
    project_id: str
    prev_image_url: Optional[str] = None
    curr_image_url: Optional[str] = None
    reported_progress: float
    previous_progress: float
