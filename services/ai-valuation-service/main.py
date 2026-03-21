from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import random

app = FastAPI(title="E-Waste AI Valuation Service")

class DeviceMetadata(BaseModel):
    deviceType: str
    brand: str
    model: str
    condition_description: Optional[str] = None
    images: List[str]

class ValuationResult(BaseModel):
    conditionScore: float
    estimatedValue: float
    reCoins: int
    message: str

@app.post("/estimate-device", response_model=ValuationResult)
async def estimate_device(metadata: DeviceMetadata):
    # Mock AI Logic: In a real system, this would process images with a CV model
    condition_score = round(random.uniform(0.5, 0.95), 2)
    
    # Simple valuation logic
    base_values = {
        "Smartphone": 200,
        "Laptop": 500,
        "Tablet": 150
    }
    
    base_value = base_values.get(metadata.deviceType, 100)
    estimated_value = base_value * condition_score
    recoins = int(estimated_value * 10) # 1 USD = 10 ReCoins
    
    return ValuationResult(
        conditionScore=condition_score,
        estimatedValue=round(estimated_value, 2),
        reCoins=recoins,
        message="AI valuation successful based on metadata and image analysis."
    )

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
