import os
import json
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import (
    mean_squared_error, r2_score, accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
)
from generate_dataset import generate_crime_dataset
from preprocess import engineer_features, FEATURE_COLUMNS

def evaluate_risk_level_metrics(y_true_scores, y_pred_scores):
    def get_level(score):
        if score <= 25.0:
            return "LOW"
        elif score <= 50.0:
            return "MODERATE"
        elif score <= 75.0:
            return "HIGH"
        else:
            return "CRITICAL"
            
    labels = ["LOW", "MODERATE", "HIGH", "CRITICAL"]
    y_true_levels = [get_level(s) for s in y_true_scores]
    y_pred_levels = [get_level(s) for s in y_pred_scores]
    
    acc = accuracy_score(y_true_levels, y_pred_levels)
    prec = precision_score(y_true_levels, y_pred_levels, average='weighted', zero_division=0)
    rec = recall_score(y_true_levels, y_pred_levels, average='weighted', zero_division=0)
    f1 = f1_score(y_true_levels, y_pred_levels, average='weighted', zero_division=0)
    cm = confusion_matrix(y_true_levels, y_pred_levels, labels=labels).tolist()
    
    return {
        "accuracy": round(float(acc), 4),
        "precision": round(float(prec), 4),
        "recall": round(float(rec), 4),
        "f1_score": round(float(f1), 4),
        "confusion_matrix": {
            "labels": labels,
            "matrix": cm
        }
    }

def run_training_pipeline(dataset_path="ml/data/crime_records.csv", models_dir="ml/models"):
    os.makedirs(models_dir, exist_ok=True)
    
    if not os.path.exists(dataset_path):
        print("Dataset not found. Generating new crime records dataset...")
        df_raw = generate_crime_dataset(num_records=5000, output_path=dataset_path)
    else:
        df_raw = pd.read_csv(dataset_path)
        
    print(f"Loaded dataset with {len(df_raw)} records.")
    
    # Feature Engineering
    df_processed = engineer_features(df_raw)
    
    X = df_processed[FEATURE_COLUMNS].values
    y = df_processed['target_risk_score'].values
    
    # Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)
    
    # Scaler
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    print("\n--- Training Model 1: Random Forest Regressor ---")
    rf_model = RandomForestRegressor(n_estimators=100, random_state=42, max_depth=12)
    rf_model.fit(X_train_scaled, y_train)
    y_pred_rf = rf_model.predict(X_test_scaled)
    mse_rf = mean_squared_error(y_test, y_pred_rf)
    r2_rf = r2_score(y_test, y_pred_rf)
    metrics_rf = evaluate_risk_level_metrics(y_test, y_pred_rf)
    print(f"Random Forest -> R2: {r2_rf:.4f}, MSE: {mse_rf:.4f}, Accuracy: {metrics_rf['accuracy']:.4f}, F1: {metrics_rf['f1_score']:.4f}")
    
    print("\n--- Training Model 2: Gradient Boosting Regressor ---")
    gb_model = GradientBoostingRegressor(n_estimators=100, random_state=42, max_depth=6, learning_rate=0.1)
    gb_model.fit(X_train_scaled, y_train)
    y_pred_gb = gb_model.predict(X_test_scaled)
    mse_gb = mean_squared_error(y_test, y_pred_gb)
    r2_gb = r2_score(y_test, y_pred_gb)
    metrics_gb = evaluate_risk_level_metrics(y_test, y_pred_gb)
    print(f"Gradient Boosting -> R2: {r2_gb:.4f}, MSE: {mse_gb:.4f}, Accuracy: {metrics_gb['accuracy']:.4f}, F1: {metrics_gb['f1_score']:.4f}")
    
    # Compare & Select Best Model
    if r2_rf >= r2_gb:
        best_model_name = "Random Forest Regressor"
        best_model = rf_model
        best_r2 = r2_rf
        best_mse = mse_rf
        best_metrics = metrics_rf
        y_best_pred = y_pred_rf
    else:
        best_model_name = "Gradient Boosting Regressor"
        best_model = gb_model
        best_r2 = r2_gb
        best_mse = mse_gb
        best_metrics = metrics_gb
        y_best_pred = y_pred_gb
        
    print(f"\n✅ Selected Winner: {best_model_name} (R2={best_r2:.4f}, Accuracy={best_metrics['accuracy']*100:.2f}%)")
    
    # Feature Importances
    feature_importances = dict(zip(FEATURE_COLUMNS, [round(float(imp), 4) for imp in best_model.feature_importances_]))
    
    # Save Artifacts
    model_file = os.path.join(models_dir, "best_model.joblib")
    scaler_file = os.path.join(models_dir, "feature_scaler.joblib")
    metadata_file = os.path.join(models_dir, "model_metadata.json")
    report_file = os.path.join(models_dir, "evaluation_report.json")
    
    joblib.dump(best_model, model_file)
    joblib.dump(scaler, scaler_file)
    
    metadata = {
        "model_name": best_model_name,
        "version": "2.0.0",
        "feature_columns": FEATURE_COLUMNS,
        "metrics": {
            "r2_score": round(float(best_r2), 4),
            "mse": round(float(best_mse), 4),
            "accuracy": best_metrics["accuracy"],
            "precision": best_metrics["precision"],
            "recall": best_metrics["recall"],
            "f1_score": best_metrics["f1_score"]
        },
        "feature_importances": feature_importances
    }
    
    report = {
        "selected_model": best_model_name,
        "random_forest": {
            "r2_score": round(float(r2_rf), 4),
            "mse": round(float(mse_rf), 4),
            "metrics": metrics_rf
        },
        "gradient_boosting": {
            "r2_score": round(float(r2_gb), 4),
            "mse": round(float(mse_gb), 4),
            "metrics": metrics_gb
        },
        "confusion_matrix": best_metrics["confusion_matrix"]
    }
    
    with open(metadata_file, "w") as f:
        json.dump(metadata, f, indent=2)
        
    with open(report_file, "w") as f:
        json.dump(report, f, indent=2)
        
    print(f"Saved artifacts to {models_dir}")
    return metadata

if __name__ == "__main__":
    run_training_pipeline()
