import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay
from sklearn.preprocessing import LabelEncoder, StandardScaler

df = pd.read_csv('Champo Carpet Data_Decision Tree.csv')

# Check for missing values
print(df.isnull().sum())

df.info()
# Data Cleaning Steps
df = df.drop_duplicates()          # Remove duplicates

for column in df.columns:
    df[column].fillna(df[column].mode()[0], inplace=True)
    
df.head()

df = df.drop(columns=['USA', 'UK', 'Italy', 'Belgium','Romania','Australia', 'India'])

df

# One-hot encode the 'country' column and add dummy variables
df = pd.get_dummies(df, columns=['CountryName'])

df

# Define features (X) and target variable (y)
X = df.drop(columns=['CustomerCode', 'ITEM_NAME', 'ShapeName', 'Order Conversion'])
y = df['Order Conversion']
X

# Train-Test Split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Initialize and Train the Decision Tree Classifier
clf = DecisionTreeClassifier( 
    criterion='gini',          
    max_depth= 2,                  # Limit maximum depth to 5
    min_samples_split=10,         # Minimum 10 samples to split a node
    min_samples_leaf=5,           # Minimum 5 samples in a leaf
    random_state=42               # Seed for reproducibility
)

clf.fit(X_train, y_train)

# Make Predictions and Evaluate
y_pred = clf.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Accuracy: {accuracy}")


# Optional: Plot the Decision Tree
from sklearn.tree import plot_tree
import matplotlib.pyplot as plt

plt.figure(figsize=(20,10))
plot_tree(clf, feature_names=X.columns, class_names=['Not Converted', 'Converted'], filled=True)
plt.show()