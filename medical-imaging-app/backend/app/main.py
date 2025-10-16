from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import cv2
import numpy as np
from PIL import Image
import io
from typing import Dict, Any
import base64

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class MedicalImageAnalyzer:
    def __init__(self):
        self.analysis_history = []
    
    def preprocess_image(self, image_data: bytes) -> np.ndarray:
        nparr = np.frombuffer(image_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
        if img is None:
            raise ValueError("Invalid image data")
        return img
    
    def extract_features(self, img: np.ndarray) -> Dict[str, Any]:
        features = {}
        features['mean_intensity'] = float(np.mean(img))
        features['std_intensity'] = float(np.std(img))
        features['min_intensity'] = float(np.min(img))
        features['max_intensity'] = float(np.max(img))
        features['image_shape'] = img.shape
        
        edges = cv2.Canny(img, 50, 150)
        features['edge_density'] = float(np.sum(edges > 0) / (img.shape[0] * img.shape[1]))
        
        hist = cv2.calcHist([img], [0], None, [256], [0, 256])
        features['histogram_peak'] = int(np.argmax(hist))
        
        resized = cv2.resize(img, (256, 256))
        features['contrast'] = float(resized.std())
        
        return features
    
    def classify_scan_type(self, features: Dict[str, Any]) -> Dict[str, Any]:
        mean_intensity = features['mean_intensity']
        contrast = features['contrast']
        edge_density = features['edge_density']
        
        ct_score = 0
        mri_score = 0
        
        if mean_intensity > 80:
            ct_score += 30
        else:
            mri_score += 30
        
        if contrast > 50:
            ct_score += 25
        else:
            mri_score += 25
        
        if edge_density > 0.15:
            ct_score += 25
        else:
            mri_score += 15
        
        if features['std_intensity'] > 45:
            ct_score += 20
        else:
            mri_score += 30
        
        total = ct_score + mri_score
        ct_probability = ct_score / total if total > 0 else 0.5
        mri_probability = mri_score / total if total > 0 else 0.5
        
        scan_type = "CT Scan" if ct_score > mri_score else "MRI Scan"
        confidence = max(ct_probability, mri_probability)
        
        return {
            "scan_type": scan_type,
            "confidence": round(confidence * 100, 2),
            "ct_probability": round(ct_probability * 100, 2),
            "mri_probability": round(mri_probability * 100, 2)
        }
    
    def generate_analysis(self, features: Dict[str, Any], classification: Dict[str, Any]) -> Dict[str, Any]:
        scan_type = classification['scan_type']
        
        analysis = {
            "image_quality": self._assess_quality(features),
            "tissue_characteristics": self._analyze_tissue(features, scan_type),
            "technical_parameters": {
                "mean_intensity": round(features['mean_intensity'], 2),
                "contrast": round(features['contrast'], 2),
                "edge_definition": round(features['edge_density'] * 100, 2)
            },
            "recommendations": self._generate_recommendations(features, scan_type)
        }
        
        return analysis
    
    def _assess_quality(self, features: Dict[str, Any]) -> str:
        contrast = features['contrast']
        if contrast > 60:
            return "Excellent - High contrast and clear definition"
        elif contrast > 40:
            return "Good - Adequate contrast for diagnosis"
        elif contrast > 25:
            return "Fair - Some areas may need enhancement"
        else:
            return "Poor - Low contrast, consider rescanning"
    
    def _analyze_tissue(self, features: Dict[str, Any], scan_type: str) -> str:
        mean_intensity = features['mean_intensity']
        
        if scan_type == "CT Scan":
            if mean_intensity > 120:
                return "High density structures (bone/calcification) prominent"
            elif mean_intensity > 80:
                return "Mixed soft tissue and bone structures visible"
            else:
                return "Soft tissue predominant with good differentiation"
        else:
            if mean_intensity > 100:
                return "T1-weighted characteristics - good anatomical detail"
            elif mean_intensity > 60:
                return "Mixed weighting - balanced tissue contrast"
            else:
                return "T2-weighted characteristics - fluid-sensitive"
    
    def _generate_recommendations(self, features: Dict[str, Any], scan_type: str) -> list:
        recommendations = []
        
        if features['contrast'] < 30:
            recommendations.append("Consider contrast enhancement for better tissue differentiation")
        
        if features['edge_density'] < 0.1:
            recommendations.append("Edge definition is low - may benefit from sharper imaging protocols")
        
        if scan_type == "CT Scan":
            recommendations.append("CT scans are ideal for bone imaging and detecting acute bleeding")
            recommendations.append("Consider radiation dose optimization for follow-up scans")
        else:
            recommendations.append("MRI provides superior soft tissue contrast without radiation")
            recommendations.append("Longer scan time - patient motion artifacts should be minimized")
        
        if not recommendations:
            recommendations.append("Image quality is optimal for diagnostic evaluation")
        
        return recommendations

analyzer = MedicalImageAnalyzer()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.post("/api/analyze")
async def analyze_image(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        
        img = analyzer.preprocess_image(contents)
        
        features = analyzer.extract_features(img)
        
        classification = analyzer.classify_scan_type(features)
        
        analysis = analyzer.generate_analysis(features, classification)
        
        result = {
            "classification": classification,
            "analysis": analysis,
            "filename": file.filename,
            "image_dimensions": {
                "width": int(features['image_shape'][1]),
                "height": int(features['image_shape'][0])
            }
        }
        
        analyzer.analysis_history.append({
            "filename": file.filename,
            "scan_type": classification['scan_type'],
            "confidence": classification['confidence']
        })
        
        return JSONResponse(content=result)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.get("/api/history")
async def get_history():
    return {"history": analyzer.analysis_history}

@app.post("/api/compare")
async def compare_images(ct_file: UploadFile = File(...), mri_file: UploadFile = File(...)):
    try:
        ct_contents = await ct_file.read()
        mri_contents = await mri_file.read()
        
        ct_img = analyzer.preprocess_image(ct_contents)
        mri_img = analyzer.preprocess_image(mri_contents)
        
        ct_features = analyzer.extract_features(ct_img)
        mri_features = analyzer.extract_features(mri_img)
        
        comparison = {
            "ct_scan": {
                "features": ct_features,
                "filename": ct_file.filename
            },
            "mri_scan": {
                "features": mri_features,
                "filename": mri_file.filename
            },
            "differences": {
                "contrast_difference": abs(ct_features['contrast'] - mri_features['contrast']),
                "intensity_difference": abs(ct_features['mean_intensity'] - mri_features['mean_intensity']),
                "edge_density_difference": abs(ct_features['edge_density'] - mri_features['edge_density'])
            },
            "summary": "CT scans typically show higher contrast for bone and calcifications, while MRI provides better soft tissue differentiation."
        }
        
        return JSONResponse(content=comparison)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error comparing images: {str(e)}")
