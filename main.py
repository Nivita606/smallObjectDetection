from fastapi import FastAPI, UploadFile
import torch
import pymysql

app = FastAPI()

# ---------- MySQL connection ----------
def get_db():
    return pymysql.connect(
        host="localhost",
        user="root",
        password="yourpassword",
        database="yourdb"
    )

# ---------- PyTorch Model (example) ----------
model = torch.load(r"C:\Users\localadmin\small-object-detection\model\best_model.pth")
model.eval()

@app.post("/predict")
async def predict(file: UploadFile):
    # 1. Receive image
    contents = await file.read()

    # 2. Convert image to tensor (example)
    # your preprocessing here...

    # 3. Run PyTorch model
    # output = model(tensor)

    # 4. Save result to MySQL
    db = get_db()
    cursor = db.cursor()
    cursor.execute("INSERT INTO predictions(result) VALUES(%s)", ("sample result",))
    db.commit()

    return {"message": "Prediction done", "result": "sample result"}