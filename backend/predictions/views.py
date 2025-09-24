# stock_predictor/views.py
from django.shortcuts import render
from django.http import JsonResponse
from .predictor import predict
from .enhanced_predictor import enhanced_predictor
import numpy as np


def convert_numpy_to_list(obj):
    """Recursively convert numpy arrays to Python lists"""
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, dict):
        return {key: convert_numpy_to_list(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [convert_numpy_to_list(item) for item in obj]
    elif isinstance(obj, (np.integer, np.floating)):
        return obj.item()
    else:
        return obj


def stock_prediction_view(request):
    if request.method == "OPTIONS":
        # Handle preflight request
        response = JsonResponse({"message": "CORS preflight successful"})
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    if request.method == "GET":
        ticker = request.GET.get("ticker", "")
        use_advanced = request.GET.get("advanced", "false").lower() == "true"
        
        if ticker:
            try:
                if use_advanced:
                    try:
                        prediction_result = enhanced_predictor.predict_enhanced(ticker)
                        model_type = "enhanced"
                    except Exception as enhanced_error:
                        # Fallback to basic predictor if enhanced fails
                        print(f"Enhanced predictor failed: {enhanced_error}, falling back to basic")
                        prediction_result = predict(ticker)
                        model_type = "basic_fallback"
                else:
                    prediction_result = predict(ticker)
                    model_type = "basic"
                
                # Convert all numpy arrays to lists recursively
                prediction_result = convert_numpy_to_list(prediction_result)

                response = JsonResponse({
                    "prediction": prediction_result,
                    "model_type": model_type
                })
                response["Access-Control-Allow-Origin"] = "*"
                return response
            except Exception as e:
                response = JsonResponse({
                    "error": f"Prediction failed: {str(e)}"
                }, status=500)
                response["Access-Control-Allow-Origin"] = "*"
                return response
        else:
            response = JsonResponse({"error": "Please provide a ticker symbol"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

    response = JsonResponse({"error": "Method not allowed"}, status=405)
    response["Access-Control-Allow-Origin"] = "*"  # Explicitly add header
    return response


