"""
Enhanced ML models with additional features and algorithms
"""
import yfinance as yf
import pandas as pd
import numpy as np
import datetime
import logging

# Try to import optional dependencies
try:
    import pandas_ta as ta
    PANDAS_TA_AVAILABLE = True
except ImportError:
    PANDAS_TA_AVAILABLE = False
    print("Warning: pandas_ta not available, using basic indicators only")

try:
    from sklearn.model_selection import train_test_split, cross_val_score
    from sklearn.preprocessing import StandardScaler, RobustScaler
    from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
    from sklearn.linear_model import LinearRegression, Ridge, Lasso
    from sklearn.svm import SVR
    from sklearn.metrics import mean_squared_error, r2_score, mean_absolute_error
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    print("Warning: scikit-learn not available, using basic prediction only")

try:
    from xgboost import XGBRegressor
    XGBOOST_AVAILABLE = True
except ImportError:
    XGBOOST_AVAILABLE = False
    print("Warning: XGBoost not available, using sklearn models only")

logger = logging.getLogger(__name__)


class EnhancedStockPredictor:
    """Enhanced stock predictor with multiple ML algorithms"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.feature_importance = {}
        self.model_performance = {}
        
        # Initialize models based on available dependencies (optimized for speed)
        if SKLEARN_AVAILABLE:
            self.models['random_forest'] = RandomForestRegressor(n_estimators=50, max_depth=8, random_state=42, n_jobs=-1)
            self.models['ridge'] = Ridge(alpha=1.0)
            self.models['linear'] = LinearRegression()
            # Remove slower models for better performance
            # self.models['gradient_boosting'] = GradientBoostingRegressor(n_estimators=200, learning_rate=0.05, max_depth=6, random_state=42)
            # self.models['lasso'] = Lasso(alpha=0.1)
            # self.models['svr'] = SVR(kernel='rbf', C=100, gamma=0.1)
            
            self.scalers['standard'] = StandardScaler()
            self.scalers['robust'] = RobustScaler()
        
        if XGBOOST_AVAILABLE:
            self.models['xgboost'] = XGBRegressor(n_estimators=200, learning_rate=0.05, max_depth=6, random_state=42)
        
        if not self.models:
            print("Warning: No ML models available, will use basic prediction")
    
    def calculate_advanced_indicators(self, data, close_col, volume_col):
        """Calculate advanced technical indicators"""
        indicators = {}
        
        try:
            # Find High and Low columns first
            high_col = None
            low_col = None
            for col in data.columns:
                if 'High' in col:
                    high_col = col
                elif 'Low' in col:
                    low_col = col
            
            # Basic indicators
            if PANDAS_TA_AVAILABLE:
                indicators['sma_20'] = ta.sma(data[close_col], length=20)
                indicators['sma_50'] = ta.sma(data[close_col], length=50)
                indicators['sma_200'] = ta.sma(data[close_col], length=200)
                
                indicators['ema_12'] = ta.ema(data[close_col], length=12)
                indicators['ema_26'] = ta.ema(data[close_col], length=26)
                indicators['ema_50'] = ta.ema(data[close_col], length=50)
                
                # RSI with different periods
                indicators['rsi_14'] = ta.rsi(data[close_col], length=14)
                indicators['rsi_21'] = ta.rsi(data[close_col], length=21)
                
                # MACD
                macd = ta.macd(data[close_col])
                if macd is not None:
                    indicators['macd'] = macd['MACD_12_26_9']
                    indicators['macd_signal'] = macd['MACDs_12_26_9']
                    indicators['macd_histogram'] = macd['MACDh_12_26_9']
            else:
                # Fallback to manual calculations
                indicators['sma_20'] = data[close_col].rolling(20).mean()
                indicators['sma_50'] = data[close_col].rolling(50).mean()
                indicators['sma_200'] = data[close_col].rolling(200).mean()
                
                indicators['ema_12'] = data[close_col].ewm(span=12).mean()
                indicators['ema_26'] = data[close_col].ewm(span=26).mean()
                indicators['ema_50'] = data[close_col].ewm(span=50).mean()
                
                # RSI calculation
                indicators['rsi_14'] = self._calculate_rsi(data[close_col], 14)
                indicators['rsi_21'] = self._calculate_rsi(data[close_col], 21)
                
                # Simple MACD
                ema_12 = indicators['ema_12']
                ema_26 = indicators['ema_26']
                indicators['macd'] = ema_12 - ema_26
                indicators['macd_signal'] = indicators['macd'].ewm(span=9).mean()
                indicators['macd_histogram'] = indicators['macd'] - indicators['macd_signal']
            
            # Bollinger Bands - Use reliable manual calculation
            sma_20 = data[close_col].rolling(20).mean()
            std_20 = data[close_col].rolling(20).std()
            indicators['bb_upper'] = sma_20 + (std_20 * 2)
            indicators['bb_middle'] = sma_20
            indicators['bb_lower'] = sma_20 - (std_20 * 2)
            indicators['bb_width'] = (indicators['bb_upper'] - indicators['bb_lower']) / indicators['bb_middle']
            indicators['bb_percent'] = (data[close_col] - indicators['bb_lower']) / (indicators['bb_upper'] - indicators['bb_lower'])
            
            # Stochastic Oscillator
            if high_col and low_col and PANDAS_TA_AVAILABLE:
                stoch = ta.stoch(data[high_col], data[low_col], data[close_col])
                if stoch is not None:
                    indicators['stoch_k'] = stoch['STOCHk_14_3_3']
                    indicators['stoch_d'] = stoch['STOCHd_14_3_3']
                else:
                    indicators['stoch_k'] = None
                    indicators['stoch_d'] = None
            else:
                indicators['stoch_k'] = None
                indicators['stoch_d'] = None
            
            # Williams %R
            if high_col and low_col and PANDAS_TA_AVAILABLE:
                indicators['williams_r'] = ta.willr(data[high_col], data[low_col], data[close_col])
            else:
                indicators['williams_r'] = None
            
            # Average True Range (ATR)
            if high_col and low_col and PANDAS_TA_AVAILABLE:
                indicators['atr'] = ta.atr(data[high_col], data[low_col], data[close_col])
            else:
                indicators['atr'] = None
            
            # On Balance Volume
            if PANDAS_TA_AVAILABLE:
                indicators['obv'] = ta.obv(data[close_col], data[volume_col])
            else:
                # Simple OBV calculation
                price_change = data[close_col].diff()
                indicators['obv'] = (data[volume_col] * np.sign(price_change)).cumsum()
            
            # Volume indicators
            if PANDAS_TA_AVAILABLE:
                indicators['volume_sma'] = ta.sma(data[volume_col], length=20)
            else:
                indicators['volume_sma'] = data[volume_col].rolling(20).mean()
            indicators['volume_ratio'] = data[volume_col] / indicators['volume_sma']
            
            # Price momentum
            indicators['momentum_5'] = data[close_col] / data[close_col].shift(5) - 1
            indicators['momentum_10'] = data[close_col] / data[close_col].shift(10) - 1
            indicators['momentum_20'] = data[close_col] / data[close_col].shift(20) - 1
            
            # Volatility
            indicators['volatility_10'] = data[close_col].pct_change().rolling(10).std()
            indicators['volatility_20'] = data[close_col].pct_change().rolling(20).std()
            
            # Price position indicators
            indicators['price_vs_sma20'] = data[close_col] / indicators['sma_20'] - 1
            indicators['price_vs_sma50'] = data[close_col] / indicators['sma_50'] - 1
            indicators['price_vs_sma200'] = data[close_col] / indicators['sma_200'] - 1
            
            logger.info("Successfully calculated advanced technical indicators")
            
        except Exception as e:
            logger.error(f"Error calculating advanced indicators: {e}")
            # Fallback to basic indicators
            indicators['sma_20'] = data[close_col].rolling(20).mean()
            indicators['sma_50'] = data[close_col].rolling(50).mean()
            indicators['rsi_14'] = self._calculate_rsi(data[close_col], 14)
            indicators['bb_upper'] = data[close_col] + (data[close_col].rolling(20).std() * 2)
            indicators['bb_lower'] = data[close_col] - (data[close_col].rolling(20).std() * 2)
        
        return indicators
    
    def _calculate_rsi(self, prices, period=14):
        """Calculate RSI manually as fallback"""
        delta = prices.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        rs = gain / loss
        return 100 - (100 / (1 + rs))
    
    def create_features(self, data, indicators, close_col, volume_col):
        """Create feature matrix from data and indicators"""
        features = []
        feature_names = []
        
        # Get the base length from the main data
        base_length = len(data)
        
        # Price features
        features.append(data[close_col].values)
        feature_names.append('close_price')
        
        # Volume features
        if volume_col in data.columns:
            features.append(data[volume_col].values)
            feature_names.append('volume')
        
        # Technical indicators - ensure all have same length
        for name, indicator in indicators.items():
            if indicator is not None and not indicator.empty:
                # Align indicator with main data length
                if len(indicator) == base_length:
                    features.append(indicator.values)
                    feature_names.append(name)
                elif len(indicator) < base_length:
                    # Pad with NaN values at the beginning
                    padded_indicator = np.full(base_length, np.nan)
                    padded_indicator[-len(indicator):] = indicator.values
                    features.append(padded_indicator)
                    feature_names.append(name)
                else:
                    # Truncate to match base length
                    features.append(indicator.values[-base_length:])
                    feature_names.append(name)
        
        # Create feature matrix
        feature_matrix = np.column_stack(features)
        
        return feature_matrix, feature_names
    
    def train_ensemble_models(self, X_train, y_train, X_test, y_test):
        """Train ensemble of models and return predictions"""
        predictions = {}
        model_scores = {}
        
        if not SKLEARN_AVAILABLE:
            logger.warning("Scikit-learn not available, using basic prediction")
            return predictions, model_scores
        
        for name, model in self.models.items():
            try:
                logger.info(f"Training {name} model...")
                
                # Train model
                model.fit(X_train, y_train)
                
                # Make predictions
                y_pred = model.predict(X_test)
                
                # Calculate metrics
                mse = mean_squared_error(y_test, y_pred)
                r2 = r2_score(y_test, y_pred)
                mae = mean_absolute_error(y_test, y_pred)
                
                # Skip cross-validation for speed
                # cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='r2')
                
                predictions[name] = y_pred
                model_scores[name] = {
                    'mse': mse,
                    'r2': r2,
                    'mae': mae
                }
                
                # Store feature importance for tree-based models
                if hasattr(model, 'feature_importances_'):
                    self.feature_importance[name] = model.feature_importances_
                
                logger.info(f"{name} - R²: {r2:.4f}, MSE: {mse:.4f}")
                
            except Exception as e:
                logger.error(f"Error training {name}: {e}")
                continue
        
        self.model_performance = model_scores
        return predictions, model_scores
    
    def create_ensemble_prediction(self, predictions, model_scores):
        """Create ensemble prediction using weighted average"""
        weights = {}
        total_weight = 0
        
        # Calculate weights based on R² score
        for name, scores in model_scores.items():
            if name in predictions:
                weight = max(0, scores['r2'])  # Only positive R² scores
                weights[name] = weight
                total_weight += weight
        
        if total_weight == 0:
            # Fallback to equal weights
            weights = {name: 1.0 for name in predictions.keys()}
            total_weight = len(weights)
        
        # Normalize weights
        weights = {name: weight/total_weight for name, weight in weights.items()}
        
        # Create weighted ensemble prediction
        ensemble_pred = np.zeros_like(list(predictions.values())[0])
        for name, pred in predictions.items():
            ensemble_pred += weights[name] * pred
        
        return ensemble_pred, weights
    
    def predict_enhanced(self, ticker):
        """Enhanced prediction with multiple models and features"""
        logger.info(f"Starting enhanced prediction for ticker: {ticker}")
        
        try:
            # Download data
            end = datetime.datetime.now().date()
            tickns = ticker + ".NS"
            tickbo = ticker + ".BO"
            
            try:
                data = yf.download(tickns, start="2000-01-01", end=end, interval="1d", progress=False, auto_adjust=False)
                if data.empty:
                    raise ValueError("No data returned! Trying fallback...")
            except Exception:
                data = yf.download(tickbo, start="2000-01-01", end=end, interval="1d", progress=False, auto_adjust=False)
                if data.empty:
                    raise ValueError(f"No data available for ticker: {ticker}")
                
                # Debug: Print data structure to understand column names
                logger.info(f"Data shape: {data.shape}")
                logger.info(f"Data columns: {data.columns.tolist()}")
                logger.info(f"Data head:\n{data.head()}")
            
            # Flatten multi-level columns
            if isinstance(data.columns, pd.MultiIndex):
                data.columns = ['_'.join(col).strip() for col in data.columns]
            
            # Identify columns
            close_col = [col for col in data.columns if 'Close' in col][0]
            volume_col = [col for col in data.columns if 'Volume' in col][0]
            
            # Clean data
            data = data.dropna(subset=[close_col, volume_col])
            if len(data) < 100:
                raise ValueError("Insufficient data for prediction")
            
            # Use only recent data for faster processing (last 2 years)
            data = data.tail(500)  # Use last 500 days for faster processing
            
            # Calculate advanced indicators
            indicators = self.calculate_advanced_indicators(data, close_col, volume_col)
            
            # Create features
            X, feature_names = self.create_features(data, indicators, close_col, volume_col)
            logger.info(f"Created feature matrix with shape: {X.shape}, features: {feature_names}")
            
            # Remove rows with NaN values
            valid_mask = ~np.isnan(X).any(axis=1)
            X = X[valid_mask]
            y = data[close_col].values[valid_mask]
            logger.info(f"After removing NaN values: X shape: {X.shape}, y shape: {y.shape}")
            
            # Create target (next day's price)
            y_target = y[1:]  # Next day prices
            X_features = X[:-1]  # Features for current day
            
            if len(X_features) < 50:
                raise ValueError("Insufficient data after cleaning")
            
            # Train-test split
            X_train, X_test, y_train, y_test = train_test_split(
                X_features, y_target, test_size=0.2, random_state=42
            )
            
            # Scale features
            scaler = self.scalers['robust']
            X_train_scaled = scaler.fit_transform(X_train)
            X_test_scaled = scaler.transform(X_test)
            
            # Train ensemble models
            predictions, model_scores = self.train_ensemble_models(
                X_train_scaled, y_train, X_test_scaled, y_test
            )
            
            # Create ensemble prediction
            ensemble_pred, weights = self.create_ensemble_prediction(predictions, model_scores)
            
            # Predict next day price
            last_features = X[-1:].reshape(1, -1)
            last_features_scaled = scaler.transform(last_features)
            
            next_day_predictions = {}
            for name, model in self.models.items():
                if name in predictions:
                    next_day_predictions[name] = model.predict(last_features_scaled)[0]
            
            # Ensemble next day prediction
            next_day_price = sum(weights[name] * pred for name, pred in next_day_predictions.items())
            
            # Prepare result
            result = {
                'nextDayPrice': float(next_day_price),
                'actualPrices': data[close_col].tail(30).values.tolist(),
                'predictedPrices': ensemble_pred.tolist(),
                'futurePredictions': [float(next_day_price)] * 10,  # Simplified
                'technicalIndicators': {
                    'sma_20': indicators['sma_20'].tail(30).values.tolist(),
                    'sma_50': indicators['sma_50'].tail(30).values.tolist(),
                    'rsi_14': indicators['rsi_14'].tail(30).values.tolist(),
                    'macd': indicators.get('macd', pd.Series([0]*30)).tail(30).values.tolist(),
                    'bb_upper': indicators['bb_upper'].tail(30).values.tolist(),
                    'bb_lower': indicators['bb_lower'].tail(30).values.tolist(),
                },
                'marketData': {
                    'volume': data[volume_col].tail(30).values.tolist(),
                    'volatility': float(indicators['volatility_20'].iloc[-1]) if 'volatility_20' in indicators else 0.0,
                    'sentiment': 'Bullish' if next_day_price > data[close_col].iloc[-1] else 'Bearish',
                    'riskScore': min(10, max(0, float(indicators['volatility_20'].iloc[-1]) * 100)) if 'volatility_20' in indicators else 5.0
                },
                'modelPerformance': model_scores,
                'ensembleWeights': weights,
                'featureImportance': self.feature_importance,
                'mse': float(np.mean([scores['mse'] for scores in model_scores.values()])),
                'r2': float(np.mean([scores['r2'] for scores in model_scores.values()]))
            }
            
            logger.info(f"Enhanced prediction completed for {ticker}")
            return result
            
        except Exception as e:
            logger.error(f"Error in enhanced prediction for {ticker}: {e}")
            # Fallback to simple enhanced prediction
            try:
                logger.info("Falling back to simple enhanced prediction")
                return self.predict_enhanced_simple(data, close_col, volume_col)
            except Exception as fallback_error:
                logger.error(f"Fallback also failed: {fallback_error}")
                # Final fallback to basic prediction
                try:
                    logger.info("Using basic prediction as final fallback")
                    return self.predict_basic_fallback(data, close_col)
                except Exception as basic_error:
                    logger.error(f"Basic fallback also failed: {basic_error}")
                    raise
    
    def predict_enhanced_simple(self, data, close_col, volume_col):
        """Simplified enhanced prediction that's more robust"""
        try:
            # Calculate basic indicators only
            indicators = {}
            
            # Simple Moving Averages
            indicators['sma_20'] = data[close_col].rolling(20).mean()
            indicators['sma_50'] = data[close_col].rolling(50).mean()
            indicators['sma_200'] = data[close_col].rolling(200).mean()
            
            # RSI
            indicators['rsi_14'] = self._calculate_rsi(data[close_col], 14)
            
            # Bollinger Bands
            sma_20 = indicators['sma_20']
            std_20 = data[close_col].rolling(20).std()
            indicators['bb_upper'] = sma_20 + (std_20 * 2)
            indicators['bb_lower'] = sma_20 - (std_20 * 2)
            indicators['bb_width'] = (indicators['bb_upper'] - indicators['bb_lower']) / sma_20
            
            # Volume indicators
            indicators['volume_sma'] = data[volume_col].rolling(20).mean()
            indicators['volume_ratio'] = data[volume_col] / indicators['volume_sma']
            
            # Price momentum
            indicators['momentum_5'] = data[close_col] / data[close_col].shift(5) - 1
            indicators['momentum_10'] = data[close_col] / data[close_col].shift(10) - 1
            
            # Create features with proper alignment
            features = []
            feature_names = []
            
            # Base features
            features.append(data[close_col].values)
            feature_names.append('close_price')
            features.append(data[volume_col].values)
            feature_names.append('volume')
            
            # Add indicators
            for name, indicator in indicators.items():
                if indicator is not None and not indicator.empty:
                    # Align with data length
                    if len(indicator) == len(data):
                        features.append(indicator.values)
                        feature_names.append(name)
                    else:
                        # Pad with NaN
                        padded = np.full(len(data), np.nan)
                        padded[-len(indicator):] = indicator.values
                        features.append(padded)
                        feature_names.append(name)
            
            # Create feature matrix
            X = np.column_stack(features)
            
            # Remove rows with NaN values
            valid_mask = ~np.isnan(X).any(axis=1)
            X = X[valid_mask]
            y = data[close_col].values[valid_mask]
            
            if len(X) < 50:
                raise ValueError("Insufficient data after cleaning")
            
            # Create target (next day's price)
            y_target = y[1:]
            X_features = X[:-1]
            
            # Train-test split
            X_train, X_test, y_train, y_test = train_test_split(
                X_features, y_target, test_size=0.2, random_state=42
            )
            
            # Scale features
            scaler = StandardScaler()
            X_train_scaled = scaler.fit_transform(X_train)
            X_test_scaled = scaler.transform(X_test)
            
            # Train XGBoost model
            model = XGBRegressor(n_estimators=100, random_state=42)
            model.fit(X_train_scaled, y_train)
            
            # Make predictions
            y_pred = model.predict(X_test_scaled)
            
            # Generate future predictions (simple approach)
            last_features = X_features[-1:].reshape(1, -1)
            last_features_scaled = scaler.transform(last_features)
            
            # Predict next 5 days
            future_predictions = []
            current_features = last_features_scaled.copy()
            
            for _ in range(5):
                pred = model.predict(current_features)[0]
                future_predictions.append(pred)
                
                # Update features for next prediction (simplified)
                current_features[0, 0] = pred  # Update close price
            
            logger.info(f"Simple enhanced prediction completed with {len(feature_names)} features")
            return future_predictions
            
        except Exception as e:
            logger.error(f"Simple enhanced prediction failed: {e}")
            raise
    
    def predict_basic_fallback(self, data, close_col):
        """Basic fallback prediction using simple moving averages"""
        try:
            logger.info("Using basic fallback prediction")
            
            # Simple moving averages
            sma_5 = data[close_col].rolling(5).mean()
            sma_10 = data[close_col].rolling(10).mean()
            sma_20 = data[close_col].rolling(20).mean()
            
            # Get recent values
            recent_sma_5 = sma_5.iloc[-1]
            recent_sma_10 = sma_10.iloc[-1]
            recent_sma_20 = sma_20.iloc[-1]
            current_price = data[close_col].iloc[-1]
            
            # Simple trend-based prediction
            trend = (recent_sma_5 + recent_sma_10 + recent_sma_20) / 3
            
            # Generate 5 future predictions with slight trend
            future_predictions = []
            for i in range(1, 6):
                # Simple linear trend projection
                prediction = current_price + (trend - current_price) * (i * 0.1)
                future_predictions.append(prediction)
            
            logger.info(f"Basic fallback prediction completed: {future_predictions}")
            return future_predictions
            
        except Exception as e:
            logger.error(f"Basic fallback prediction failed: {e}")
            # Ultimate fallback - return current price
            current_price = data[close_col].iloc[-1]
            return [current_price] * 5


# Create global instance
enhanced_predictor = EnhancedStockPredictor()
