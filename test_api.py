import requests
from PIL import Image
from io import BytesIO

# Send the image to the backend prediction API
url = 'http://127.0.0.1:5000/predict'
file_path = 'image.jpeg'
files = {'file': open(file_path, 'rb')}
response = requests.post(url, files=files)

print("Status Code:", response.status_code)
data = response.json()
print("Response JSON:", data)

# Optional: visualize results if backend sends an annotated image later
# For now, let's just open the original image
img = Image.open(file_path)
img.show()