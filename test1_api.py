climport requests

# Test the backend prediction API
url = "http://127.0.0.1:5000/predict"
file_path = "test.jpg"  # Replace with your own test image

files = {'file': open(file_path, 'rb')}
response = requests.post(url, files=files)

print("Status Code:", response.status_code)
print("Response JSON:", response.json())