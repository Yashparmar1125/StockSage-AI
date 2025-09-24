import yfinance as yf
import pandas_ta as ta
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from xgboost import XGBRegressor
from sklearn.metrics import mean_squared_error, r2_score
import matplotlib.pyplot as plt
import datetime
import logging
from .cache_utils import cache_prediction, cache_technical_indicators, cache_market_data

# Configure logging
logger = logging.getLogger(__name__)


@cache_prediction(timeout=300)  # Cache for 5 minutes
def predict(ticker):
    end = datetime.datetime.now().date()
    tickns = ticker + ".NS"
    tickbo = ticker + ".BO"

    # Step 1: Download Data
    logger.info(f"Starting prediction for ticker: {ticker}")
    
    try:
        logger.info(f"Downloading data for {tickns}")
        data = yf.download(tickns, start="2000-01-01", end=end, interval="1d", progress=False)
        if data.empty:
            logger.warning(f"No data returned for {tickns}, trying fallback...")
            raise ValueError("No data returned! Trying fallback...")
    except Exception as e:
        logger.error(f"Error downloading data for {tickns}: {e}")
        try:
            logger.info(f"Trying fallback ticker: {tickbo}")
            data = yf.download(tickbo, start="2000-01-01", end=end, interval="1d", progress=False)
            if data.empty:
                raise ValueError(f"No data available for ticker: {ticker}")
        except Exception as fallback_error:
            logger.error(f"Fallback also failed for {tickbo}: {fallback_error}")
            raise ValueError(f"Unable to fetch data for ticker: {ticker}")

    # Flatten multi-level columns if present
    if isinstance(data.columns, pd.MultiIndex):
        data.columns = ['_'.join(col).strip() for col in data.columns]

    # Step 2: Identify 'Close' and 'Volume' columns dynamically
    close_column = [col for col in data.columns if 'Close' in col][0]
    volume_column = [col for col in data.columns if 'Volume' in col][0]

    # Step 3: Drop rows with NaN in essential columns
    data = data.dropna(subset=[close_column, volume_column])

    # Ensure there's enough data for indicators
    if data.empty or len(data) < 60:
        raise ValueError("Not enough data to calculate indicators. Try a different ticker.")

    # Step 4: Feature Engineering - Technical Indicators
    try:
        data['SMA'] = ta.sma(data[close_column], length=50)
    except Exception as e:
        print(f"Error calculating SMA: {e}")
        data['SMA'] = data[close_column].rolling(window=50).mean()

    try:
        data['EMA'] = ta.ema(data[close_column], length=50)
    except Exception as e:
        print(f"Error calculating EMA: {e}")
        data['EMA'] = data[close_column].ewm(span=50, adjust=False).mean()

    try:
        data['RSI'] = ta.rsi(data[close_column], length=14)
    except Exception as e:
        print(f"Error calculating RSI: {e}")
        # Simple RSI calculation
        delta = data[close_column].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / loss
        data['RSI'] = 100 - (100 / (1 + rs))

    try:
        data['OBV'] = ta.obv(data[close_column], data[volume_column])
    except Exception as e:
        print(f"Error calculating OBV: {e}")
        # Simple OBV calculation
        data['OBV'] = (np.sign(data[close_column].diff()) * data[volume_column]).fillna(0).cumsum()

    # Handle Bollinger Bands calculation with error checking
    try:
        bollinger_bands = ta.bbands(data[close_column], length=50)
        if bollinger_bands is not None and not bollinger_bands.empty:
            data['Bollinger_Upper'] = bollinger_bands['BBU_50_2.0']
            data['Bollinger_Middle'] = bollinger_bands['BBM_50_2.0']
            data['Bollinger_Lower'] = bollinger_bands['BBL_50_2.0']
        else:
            # If bollinger_bands is None or empty, calculate simple upper and lower bands
            data['Bollinger_Upper'] = data[close_column] + (data[close_column].rolling(window=20).std() * 2)
            data['Bollinger_Middle'] = data[close_column].rolling(window=20).mean()
            data['Bollinger_Lower'] = data[close_column] - (data[close_column].rolling(window=20).std() * 2)
    except Exception as e:
        print(f"Error calculating Bollinger Bands: {e}")
        # Set default values if calculation fails
        data['Bollinger_Upper'] = data[close_column] * 1.02
        data['Bollinger_Middle'] = data[close_column]
        data['Bollinger_Lower'] = data[close_column] * 0.98

    data = data.dropna()  # Drop any rows with missing values

    # Step 5: Target Variable - Next day's Close Price
    data['Next_Close'] = data[close_column].shift(-1)
    data = data.dropna()

    # Step 6: Prepare Features and Target
    features = ['SMA', 'EMA', 'RSI', 'OBV', 'Bollinger_Upper', 'Bollinger_Lower']
    X = data[features]
    y = data['Next_Close']

    # Step 7: Normalize Features
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # Step 8: Train-Test Split
    X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

    # Step 9: Train XGBoost Model
    model = XGBRegressor(n_estimators=100, learning_rate=0.1, max_depth=5)
    model.fit(X_train, y_train)

    # Step 10: Evaluate Model
    y_pred = model.predict(X_test)
    mse = mean_squared_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    smse = np.sqrt(mse)

    # Step 11: Predict Next Day's Stock Price
    last_data_point = data.iloc[-1][features].values.reshape(1, -1)
    last_data_point_scaled = scaler.transform(last_data_point)
    next_day_price = model.predict(last_data_point_scaled)[0]

    # Step 12: Predict Future Prices (Next 10 Days)
    future_predictions = []
    for day in range(1, 11):
        prediction = model.predict(last_data_point_scaled)[0]
        future_predictions.append(prediction)
        last_data_point_scaled = np.roll(last_data_point_scaled, shift=-1, axis=1)
        last_data_point_scaled[0, -1] = prediction

    # Step 13: Actual and Predicted Prices for Last 30 Days
    actual_prices_last_30 = data[close_column].tail(30).values.tolist()
    predicted_prices_last_30 = model.predict(X_scaled[-30:]).tolist()

    # Step 14: Technical Indicators for the Last 30 Days
    sma_values = data['SMA'][-30:].values.tolist()
    ema_values = data['EMA'][-30:].values.tolist()
    rsi_values = data['RSI'][-30:].values.tolist()
    obv_values = data['OBV'][-30:].values.tolist()
    bollinger_upper_values = data['Bollinger_Upper'][-30:].values.tolist()
    bollinger_middle_values = data['Bollinger_Middle'][-30:].values.tolist()
    bollinger_lower_values = data['Bollinger_Lower'][-30:].values.tolist()

    # Step 15: Calculate Volume Data
    volume_values = data[volume_column][-30:].values.tolist()

    # Step 16: Calculate Volatility (20-day standard deviation of returns)
    data['Returns'] = data[close_column].pct_change()
    volatility = data['Returns'].std() * np.sqrt(252) * 100  # Annualized volatility as percentage

    # Step 17: Determine Market Sentiment
    # Simple sentiment based on recent price movement and RSI
    recent_price_change = (data[close_column].iloc[-1] / data[close_column].iloc[-5] - 1) * 100
    last_rsi = data['RSI'].iloc[-1]

    if recent_price_change > 2 and last_rsi > 50:
        sentiment = "Bullish"
    elif recent_price_change < -2 and last_rsi < 50:
        sentiment = "Bearish"
    else:
        sentiment = "Neutral"

    # Step 18: Calculate Risk Score (0-10)
    # Factors: volatility, RSI extremes, price relative to Bollinger Bands
    volatility_score = min(volatility / 2, 5)  # Cap at 5 points
    rsi_score = 0
    if last_rsi > 70 or last_rsi < 30:
        rsi_score = 2.5

    bb_position = (data[close_column].iloc[-1] - data['Bollinger_Lower'].iloc[-1]) / (
                data['Bollinger_Upper'].iloc[-1] - data['Bollinger_Lower'].iloc[-1])
    bb_score = 0
    if bb_position > 0.8 or bb_position < 0.2:
        bb_score = 2.5

    risk_score = volatility_score + rsi_score + bb_score

    # Step 19: Prepare the result as a structured JSON-like dictionary
    result = {
        "nextDayPrice": float(next_day_price),
        "actualPrices": actual_prices_last_30,
        "predictedPrices": predicted_prices_last_30,
        "futurePredictions": [float(p) for p in future_predictions],
        "technicalIndicators": {
            "sma": sma_values,
            "ema": ema_values,
            "rsi": rsi_values,
            "obv": obv_values,
            "bollingerBands": {
                "upper": bollinger_upper_values,
                "middle": bollinger_middle_values,
                "lower": bollinger_lower_values
            }
        },
        "marketData": {
            "volume": volume_values,
            "volatility": float(volatility),
            "sentiment": sentiment,
            "riskScore": float(risk_score)
        },
        "mse": mse,  # Mean Squared Error
        "r2": r2  # R-squared (RF)
    }

    return result
