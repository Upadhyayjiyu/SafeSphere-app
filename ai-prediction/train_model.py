"""
SafeSphere – AI Crime Prediction Model Trainer
Trains a Random Forest classifier on the synthetic crime dataset.
"""
import pandas as pd
import numpy as np
import pickle
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score

print("🔄  Loading dataset...")
df = pd.read_csv("crime_data.csv")

FEATURES = ["latitude", "longitude", "hour", "day_of_week", "month", "is_night", "is_weekend"]
X = df[FEATURES]
y = df["high_risk"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)

print("🧠  Training Random Forest model...")
rf_model = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    min_samples_split=5,
    random_state=42,
    n_jobs=-1
)
rf_model.fit(X_train_scaled, y_train)

y_pred = rf_model.predict(X_test_scaled)
acc = accuracy_score(y_test, y_pred)
print(f"✅  Accuracy: {acc:.4f}")
print(classification_report(y_test, y_pred, target_names=["Safe", "High Risk"]))

# Save artifacts
with open("crime_model.pkl", "wb") as f:
    pickle.dump(rf_model, f)

with open("scaler.pkl", "wb") as f:
    pickle.dump(scaler, f)

print("💾  Model saved → crime_model.pkl, scaler.pkl")

# Also save feature importance
importances = pd.Series(rf_model.feature_importances_, index=FEATURES).sort_values(ascending=False)
print("\n📊  Feature Importances:")
print(importances)
