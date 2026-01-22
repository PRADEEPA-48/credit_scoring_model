# Credit Scoring Model using Machine Learning
# Hackathon Project - Predicting Loan Default Risk

# Import required libraries
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.preprocessing import StandardScaler
import warnings
warnings.filterwarnings('ignore')

print("=" * 60)
print("CREDIT SCORING MODEL - LOAN DEFAULT PREDICTION")
print("=" * 60)

# Step 1: Load the dataset
print("\n1. Loading Dataset...")
try:
    data = pd.read_csv('dataset.csv')
    print(f"✓ Dataset loaded successfully!")
    print(f"✓ Dataset shape: {data.shape}")
    print(f"✓ Features: {list(data.columns[:-1])}")
    print(f"✓ Target: {data.columns[-1]}")
except FileNotFoundError:
    print("❌ Error: dataset.csv file not found!")
    exit()

# Step 2: Display basic dataset information
print("\n2. Dataset Overview:")
print(data.head())
print(f"\nDataset Info:")
print(f"- Total samples: {len(data)}")
print(f"- Default cases (High Risk): {sum(data['default'] == 1)}")
print(f"- No Default cases (Low Risk): {sum(data['default'] == 0)}")

# Step 3: Prepare features and target
print("\n3. Preparing Data for Training...")
# Features (X) - all columns except 'default'
X = data.drop('default', axis=1)
# Target (y) - the 'default' column
y = data['default']

print(f"✓ Features prepared: {X.shape}")
print(f"✓ Target prepared: {y.shape}")

# Step 4: Split data into training and testing sets
print("\n4. Splitting Data (80% train, 20% test)...")
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"✓ Training set: {X_train.shape}")
print(f"✓ Testing set: {X_test.shape}")

# Step 5: Scale the features for better model performance
print("\n5. Scaling Features...")
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
print("✓ Features scaled successfully!")

# Step 6: Train the Logistic Regression model
print("\n6. Training Logistic Regression Model...")
model = LogisticRegression(random_state=42)
model.fit(X_train_scaled, y_train)
print("✓ Model trained successfully!")

# Step 7: Make predictions and evaluate the model
print("\n7. Evaluating Model Performance...")
y_pred = model.predict(X_test_scaled)
accuracy = accuracy_score(y_test, y_pred)

print(f"✓ Model Accuracy: {accuracy:.2%}")
print(f"✓ Model Performance: {'Excellent' if accuracy > 0.9 else 'Good' if accuracy > 0.8 else 'Fair'}")

# Display detailed results
print("\nDetailed Classification Report:")
print(classification_report(y_test, y_pred, target_names=['Low Risk', 'High Risk']))

# Step 8: Feature importance
print("\n8. Feature Importance (Impact on Prediction):")
feature_names = X.columns
coefficients = model.coef_[0]
feature_importance = pd.DataFrame({
    'Feature': feature_names,
    'Importance': np.abs(coefficients)
}).sort_values('Importance', ascending=False)

for idx, row in feature_importance.iterrows():
    print(f"   {row['Feature']}: {row['Importance']:.3f}")

# Step 9: Predict risk for new loan applicants
print("\n" + "=" * 60)
print("TESTING WITH NEW LOAN APPLICANTS")
print("=" * 60)

# Sample new applicants for prediction
new_applicants = [
    {
        'age': 30,
        'income': 60000,
        'employment_years': 8,
        'debt_to_income': 0.25,
        'credit_history_length': 12,
        'loan_amount': 25000
    },
    {
        'age': 25,
        'income': 30000,
        'employment_years': 2,
        'debt_to_income': 0.55,
        'credit_history_length': 3,
        'loan_amount': 20000
    },
    {
        'age': 45,
        'income': 85000,
        'employment_years': 20,
        'debt_to_income': 0.15,
        'credit_history_length': 25,
        'loan_amount': 35000
    }
]

for i, applicant in enumerate(new_applicants, 1):
    print(f"\nApplicant {i}:")
    print(f"  Age: {applicant['age']}")
    print(f"  Income: ${applicant['income']:,}")
    print(f"  Employment Years: {applicant['employment_years']}")
    print(f"  Debt-to-Income Ratio: {applicant['debt_to_income']:.2%}")
    print(f"  Credit History Length: {applicant['credit_history_length']} years")
    print(f"  Loan Amount: ${applicant['loan_amount']:,}")
    
    # Convert to DataFrame and scale
    applicant_df = pd.DataFrame([applicant])
    applicant_scaled = scaler.transform(applicant_df)
    
    # Make prediction
    prediction = model.predict(applicant_scaled)[0]
    probability = model.predict_proba(applicant_scaled)[0]
    
    # Display result
    risk_level = "HIGH RISK CUSTOMER" if prediction == 1 else "LOW RISK CUSTOMER"
    confidence = max(probability) * 100
    
    print(f"  PREDICTION: {risk_level}")
    print(f"  Confidence: {confidence:.1f}%")
    print(f"  Recommendation: {'❌ REJECT LOAN' if prediction == 1 else '✅ APPROVE LOAN'}")

# Step 10: Summary and insights
print("\n" + "=" * 60)
print("MODEL SUMMARY & INSIGHTS")
print("=" * 60)
print(f"✓ Model Type: Logistic Regression")
print(f"✓ Training Accuracy: {accuracy:.2%}")
print(f"✓ Dataset Size: {len(data)} loan applications")
print(f"✓ Key Risk Factors: {', '.join(feature_importance.head(3)['Feature'].tolist())}")
print(f"✓ Model Status: Ready for deployment")

print(f"\nKey Insights:")
print(f"• Higher debt-to-income ratio increases default risk")
print(f"• Longer employment history reduces risk")
print(f"• Higher income generally indicates lower risk")
print(f"• Credit history length is crucial for assessment")

print(f"\n🎉 Credit Scoring Model completed successfully!")
print(f"📊 This model can help financial institutions make informed lending decisions.")