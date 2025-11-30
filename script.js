const BACKEND_URL = "http://127.0.0.1:5000/predict"; // define backend URL

const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const previewImage = document.getElementById("previewImage");
const uploadedImage = document.getElementById("uploadedImage");
const outputCanvas = document.getElementById("outputCanvas");
const detectBtn = document.getElementById("detectBtn");
const statusMsg = document.getElementById("statusMsg");
const loader = document.getElementById("loader");
const downloadBtn = document.getElementById("downloadBtn");

let selectedFile = null;

// -------------------------
// IMAGE PREVIEW & DRAG DROP
// -------------------------
fileInput.addEventListener("change", (event) => {
  selectedFile = event.target.files[0];
  if (!selectedFile) return;

  const url = URL.createObjectURL(selectedFile);
  previewImage.src = url;
  previewImage.style.display = "block";
  uploadedImage.src = url;
});

uploadArea.addEventListener("dragover", e => { e.preventDefault(); uploadArea.classList.add("dragover"); });
uploadArea.addEventListener("dragleave", () => uploadArea.classList.remove("dragover"));
uploadArea.addEventListener("drop", e => {
  e.preventDefault();
  uploadArea.classList.remove("dragover");
  selectedFile = e.dataTransfer.files[0];
  if (!selectedFile) return;
  const url = URL.createObjectURL(selectedFile);
  previewImage.src = url;
  previewImage.style.display = "block";
  uploadedImage.src = url;
});

// -------------------------
// DETECT BUTTON
// -------------------------
detectBtn.addEventListener("click", async () => {
  if (!selectedFile) {
    statusMsg.textContent = "Please upload an image first!";
    statusMsg.style.color = "red";
    return;
  }

  statusMsg.textContent = "Detecting objects...";
  statusMsg.style.color = "#2563eb";
  loader.style.display = "block";

  const formData = new FormData();
  formData.append("file", selectedFile); // MUST match backend key

  try {
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Server error");

    const blob = await res.blob(); // receive image blob from backend
    const outputURL = URL.createObjectURL(blob);

    // Draw on canvas
    const ctx = outputCanvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      outputCanvas.width = img.width;
      outputCanvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };
    img.src = outputURL;

    loader.style.display = "none";
    statusMsg.textContent = "Detection complete!";
    statusMsg.style.color = "green";

    // Enable download
    downloadBtn.onclick = () => {
      const link = document.createElement("a");
      link.href = outputURL;
      link.download = "detection_output.jpg";
      link.click();
    };

  } catch (error) {
    loader.style.display = "none";
    statusMsg.textContent = "Error: Could not connect to backend.";
    statusMsg.style.color = "red";
    console.error(error);
  }
});
