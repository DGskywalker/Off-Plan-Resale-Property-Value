import os
import pickle
import numpy as np
import pandas as pd
import logging
from datetime import datetime
from backend.database.schemas import PropertyInput

logger = logging.getLogger("backend")
MODEL_PATH = os.getenv("MODEL_PATH", "backend/models/resale_predictor_model.pkl")

# Lazy loading of model
_pipeline = None
_use_fallback = False

# Fallback pricing configurations matching simulation parameters
FALLBACK_DEVELOPERS = {
    "emaar": {"avg_resale_premium": 0.278, "on_time_delivery_rate": 0.95},
    "sobha": {"avg_resale_premium": 0.243, "on_time_delivery_rate": 0.90},
    "nakheel": {"avg_resale_premium": 0.221, "on_time_delivery_rate": 0.85},
    "damac": {"avg_resale_premium": 0.150, "on_time_delivery_rate": 0.80},
    "danube": {"avg_resale_premium": 0.100, "on_time_delivery_rate": 0.88}
}

FALLBACK_COMMUNITIES = {
    "dubai hills": {"avg_psf_launch": 1050, "avg_psf_current": 1242, "resale_premium_2025": 0.183},
    "jvc": {"avg_psf_launch": 850, "avg_psf_current": 901, "resale_premium_2025": 0.060},
    "business bay": {"avg_psf_launch": 1200, "avg_psf_current": 1380, "resale_premium_2025": 0.150},
    "emaar south": {"avg_psf_launch": 950, "avg_psf_current": 1311, "resale_premium_2025": 0.350},
    "dubai marina": {"avg_psf_launch": 1500, "avg_psf_current": 1800, "resale_premium_2025": 0.200}
}

def get_pipeline():
    global _pipeline, _use_fallback
    if _pipeline is None and not _use_fallback:
        try:
            if not os.path.exists(MODEL_PATH):
                logger.warning(f"Model path {MODEL_PATH} not found. Activating deterministic fallback engine.")
                _use_fallback = True
                return None
                
            # Import xgboost here to catch loading errors (e.g. libomp missing)
            import xgboost as xgb
            with open(MODEL_PATH, "rb") as f:
                _pipeline = pickle.load(f)
            logger.info("XGBoost model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to load machine learning model: {str(e)}. Activating deterministic fallback engine.")
            _use_fallback = True
    return _pipeline

def predict_resale_value_logic(input_data: PropertyInput) -> dict:
    pipeline = get_pipeline()
    
    # Calculate holding and handover dates
    current_date = datetime(2026, 6, 15)
    purchase_date = datetime.strptime(input_data.purchase_date, "%Y-%m-%d")
    completion_date = datetime.strptime(input_data.completion_date, "%Y-%m-%d")
    
    holding_months = max(1, int((current_date - purchase_date).days / 30.4))
    months_to_handover = int((completion_date - current_date).days / 30.4)
    
    # Timing Recommendation Logic
    if months_to_handover > 12:
        optimal_resale_timing = "Wait 6 months"
        timing_reason = "Construction is not highly visible yet. Holding allows building structural equity before resale."
    elif months_to_handover >= 6 and months_to_handover <= 12:
        optimal_resale_timing = "Sell Now"
        timing_reason = "6-12 months before handover represents the peak pre-handover demand period."
    elif months_to_handover >= 0 and months_to_handover < 6:
        optimal_resale_timing = "Hold 6-12 months post-handover"
        timing_reason = "True peak occurs post-handover when ready buyers enter and supply stabilizes."
    else:
        optimal_resale_timing = "Sell within 3 months"
        timing_reason = "Already handed over. Sell quickly before secondary supply competition increases."

    # If XGBoost is working, run inference
    if not _use_fallback and pipeline is not None:
        try:
            model = pipeline["model"]
            encoders = pipeline["encoders"]
            
            project_id = 101
            developer_id = 1
            community_id = 1
            
            for p in pipeline["projects"]:
                if p["project_name"].lower() == input_data.project_name.lower():
                    project_id = p["project_id"]
                    developer_id = p["developer_id"]
                    community_id = p["community_id"]
                    break
            
            property_type_encoded = encoders["property_type"].transform([input_data.property_type])[0]
            construction_stage_encoded = encoders["construction_stage"].transform([input_data.construction_stage])[0]
            view_type_encoded = encoders["view_type"].transform([input_data.view_type])[0]
            furnishing_encoded = encoders["furnishing"].transform([input_data.furnishing])[0]
            
            special_features_score = min(5, len(input_data.special_features))
            market_condition_index = 0.45
            
            feature_dict = {
                "property_type": property_type_encoded,
                "bedrooms": input_data.bedrooms,
                "area_sqft": input_data.area_sqft,
                "floor_number": input_data.floor_number,
                "project_id": project_id,
                "developer_id": developer_id,
                "community_id": community_id,
                "original_price_aed": input_data.original_price_aed,
                "payment_stage_percent": input_data.payment_stage_percent,
                "total_paid_aed": input_data.total_paid_aed,
                "construction_stage": construction_stage_encoded,
                "view_type": view_type_encoded,
                "furnishing": furnishing_encoded,
                "special_features_score": special_features_score,
                "holding_months": holding_months,
                "months_to_handover": months_to_handover,
                "market_condition_index": market_condition_index
            }
            
            df_row = pd.DataFrame([feature_dict])
            predicted_resale_price_aed = float(model.predict(df_row)[0])
            predicted_resale_price_aed = round(predicted_resale_price_aed, -3)
            
            developer_avg_premium = pipeline["developers"].get(developer_id, {}).get("avg_resale_premium", 0.15) * 100
            community_avg_premium = pipeline["communities"].get(community_id, {}).get("resale_premium_2025", 0.10) * 100
            confidence_score = round(0.85 + (0.05 * (1.0 if holding_months > 18 else 0.5)), 2)
            
        except Exception as e:
            logger.error(f"Inference error: {str(e)}. Falling back to deterministic pricing logic.")
            predicted_resale_price_aed = None
    else:
        predicted_resale_price_aed = None

    # Deterministic Fallback calculation if ML inference failed or was skipped
    if predicted_resale_price_aed is None:
        dev_key = input_data.developer_name.lower().strip()
        comm_key = input_data.community_name.lower().strip()
        
        dev_info = FALLBACK_DEVELOPERS.get(dev_key, {"avg_resale_premium": 0.18, "on_time_delivery_rate": 0.88})
        comm_info = FALLBACK_COMMUNITIES.get(comm_key, {"avg_psf_launch": 1000, "avg_psf_current": 1150, "resale_premium_2025": 0.15})
        
        # Premium math
        baseline_appreciation = (comm_info["resale_premium_2025"] * 0.6 + dev_info["avg_resale_premium"] * 0.4)
        
        # Timeline multiplier
        timeline_multiplier = 1.0
        if holding_months < 12:
            timeline_multiplier = 0.4
        elif months_to_handover >= 6 and months_to_handover <= 12:
            timeline_multiplier = 1.25
        elif months_to_handover < 6:
            timeline_multiplier = 0.95
            
        # Feature multiplier
        view_mult = 1.12 if input_data.view_type == "Waterfront" else (1.05 if input_data.view_type in ["Pool", "Garden"] else 1.0)
        furnishing_mult = 1.06 if input_data.furnishing == "Fully furnished" else (1.02 if input_data.furnishing == "Semi-furnished" else 1.0)
        feats_mult = 1.0 + (min(5, len(input_data.special_features)) * 0.01)
        
        market_mult = 1.06 # stable growth multiplier
        
        appreciation = baseline_appreciation * timeline_multiplier * view_mult * furnishing_mult * feats_mult * market_mult
        predicted_resale_price_aed = round(input_data.original_price_aed * (1.0 + appreciation), -3)
        
        developer_avg_premium = dev_info["avg_resale_premium"] * 100
        community_avg_premium = comm_info["resale_premium_2025"] * 100
        confidence_score = 0.82

    # Bounds check
    if predicted_resale_price_aed < input_data.original_price_aed * 0.9:
        predicted_resale_price_aed = round(input_data.original_price_aed * 0.95, -3)

    predicted_resale_psf = round(predicted_resale_price_aed / input_data.area_sqft, 1)
    appreciation_percentage = round(((predicted_resale_price_aed - input_data.original_price_aed) / input_data.original_price_aed) * 100, 2)
    
    # Financial calculations
    transaction_fees_aed = round(predicted_resale_price_aed * 0.06 + 5000, 2)
    net_profit_aed = round(predicted_resale_price_aed - input_data.total_paid_aed - transaction_fees_aed, 2)
    roi_percentage = round((net_profit_aed / input_data.total_paid_aed) * 100, 2)
    
    return {
        "predicted_resale_price_aed": predicted_resale_price_aed,
        "predicted_resale_psf": predicted_resale_psf,
        "appreciation_percentage": appreciation_percentage,
        "total_paid_aed": input_data.total_paid_aed,
        "transaction_fees_aed": transaction_fees_aed,
        "net_profit_aed": net_profit_aed,
        "roi_percentage": roi_percentage,
        "confidence_score": confidence_score,
        "optimal_resale_timing": optimal_resale_timing,
        "timing_reason": timing_reason,
        "developer_avg_premium": developer_avg_premium,
        "community_avg_premium": community_avg_premium
    }
