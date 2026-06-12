from datetime import datetime
from backend.database.schemas import PropertyInput

def validate_input(input_data: PropertyInput) -> PropertyInput:
    # 1. Total paid must be less than or equal to original price
    if input_data.total_paid_aed > input_data.original_price_aed:
        raise ValueError("Total paid cannot be greater than the original price.")
    
    # 2. Date checks
    try:
        p_date = datetime.strptime(input_data.purchase_date, "%Y-%m-%d")
        c_date = datetime.strptime(input_data.completion_date, "%Y-%m-%d")
    except ValueError:
        raise ValueError("Invalid date format. Dates must be in YYYY-MM-DD format.")
    
    if p_date >= c_date:
        raise ValueError("Purchase date must be before the completion date.")
    
    # 3. Numeric bounds (already handled by Pydantic, but can double check)
    if input_data.area_sqft < 500 or input_data.area_sqft > 5000:
        raise ValueError("Area must be between 500 and 5000 sq.ft.")
        
    if input_data.original_price_aed < 500000 or input_data.original_price_aed > 10000000:
        raise ValueError("Original price must be between AED 500,000 and AED 10,000,000.")
        
    return input_data
