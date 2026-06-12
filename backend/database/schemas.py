from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class PropertyInput(BaseModel):
    property_type: str = Field(..., description="Apartment, Villa, Townhouse, or Penthouse")
    bedrooms: int = Field(..., ge=1, le=10, description="Number of bedrooms")
    area_sqft: int = Field(..., ge=500, le=5000, description="Built-up area in square feet")
    floor_number: int = Field(..., ge=1, le=100, description="Floor number")
    project_name: str = Field(..., description="Project name")
    developer_name: str = Field(..., description="Developer name")
    community_name: str = Field(..., description="Community name")
    original_price_aed: float = Field(..., ge=500000, le=10000000, description="Original purchase price")
    purchase_date: str = Field(..., description="Purchase date in YYYY-MM-DD")
    payment_plan_type: str = Field(..., description="e.g. 1%/month, 60/40, etc.")
    total_paid_aed: float = Field(..., description="Total amount paid to developer so far")
    payment_stage_percent: float = Field(..., ge=10, le=100, description="Percentage of original price paid")
    completion_date: str = Field(..., description="Completion/handover date in YYYY-MM-DD")
    construction_stage: str = Field(..., description="Launched, 25%, 50%, 75%, Near Handover")
    view_type: str = Field(..., description="Standard, Garden, Pool, Waterfront, City")
    furnishing: str = Field(..., description="Unfurnished, Semi-furnished, Fully furnished")
    special_features: List[str] = Field(default=[], description="List of special features")

class ComparableSale(BaseModel):
    property_type: str
    bedrooms: int
    area_sqft: int
    resale_price_aed: float
    resale_date: str

class PredictionResponse(BaseModel):
    predicted_resale_price_aed: float
    predicted_resale_psf: float
    appreciation_percentage: float
    total_paid_aed: float
    transaction_fees_aed: float
    net_profit_aed: float
    roi_percentage: float
    confidence_score: float
    optimal_resale_timing: str
    timing_reason: str
    comparable_recent_sales: List[ComparableSale]
    developer_avg_premium: float
    community_avg_premium: float
    market_sentiment: Optional[str] = None
    sentiment_score: Optional[float] = None

class DeveloperRank(BaseModel):
    developer_name: str
    avg_resale_premium: float
    projects_completed: int

class TrendPoint(BaseModel):
    year: int
    avg_psf: float
    resale_premium: float

class MarketTrendsResponse(BaseModel):
    community_name: str
    trends: List[TrendPoint]

class ProjectSearchResponse(BaseModel):
    project_id: int
    project_name: str
    developer: str
    completion_date: str

class UserPredictionSaveRequest(BaseModel):
    user_id: str
    property_type: str
    project_name: str
    original_price_aed: float
    predicted_resale_aed: float
    feedback_rating: Optional[int] = None

class UserPredictionSaveResponse(BaseModel):
    prediction_id: int
    status: str
