// CHANGE THIS TO YOUR BACKEND TEAM'S URL
fetch('http://127.0.0.1:5000/predict', {
    method: 'POST',
    body: formData
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error(error));

// Elements
const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const previewImage = document.getElementById("previewImage");
const uploadedImage = document.getElementById("uploadedImage");
const outputCanvas = document.getElementById("outputCanvas");
const detectBtn = document.getElementById("detectBtn");
const statusMsg = document.getElementById("statusMsg");
const loader = document.getElementById("loader");
const resultsList = document.getElementById("resultsList");
const countText = document.getElementById("countText");
const downloadBtn = document.getElementById("downloadBtn");

let selectedFile = null;

/* -------------------------
   IMAGE PREVIEW
------------------------- */
fileInput.addEventListener("change", (event) => {
  selectedFile = event.target.files[0];

  if (!selectedFile) return;

  const reader = new FileReader();
  reader.onload = e => {
    previewImage.src = e.target.result;
    previewImage.style.display = "block";
    uploadedImage.src = e.target.result;
  };
  reader.readAsDataURL(selectedFile);
});

/* -------------------------
   DRAG & DROP
------------------------- */
uploadArea.addEventListener("dragover", e => {
  e.preventDefault();
  uploadArea.classList.add("dragover");
});
uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("dragover");
});
uploadArea.addEventListener("drop", e => {
  e.preventDefault();
  uploadArea.classList.remove("dragover");

  const file = e.dataTransfer.files[0];
  if (!file) return;
  selectedFile = file;

  const reader = new FileReader();
  reader.onload = e => {
    previewImage.src = e.target.result;
    previewImage.style.display = "block";
    uploadedImage.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

/* -------------------------
   ZOOM FEATURE
------------------------- */
let zoom = 1;
outputCanvas.addEventListener("wheel", e => {
  e.preventDefault();
  zoom += e.deltaY * -0.001;
  zoom = Math.min(Math.max(0.5, zoom), 4);
  outputCanvas.style.transform = `scale(${zoom})`;
});

/* -------------------------
   DETECT BUTTON
------------------------- */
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
  formData.append("image", selectedFile);

  try {
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    loader.style.display = "none";

    const detections = data.detections;
    const imgData = data.result_image;

    // Show count
    countText.textContent = `Total Objects Detected: ${detections.length}`;

    // Clean list
    resultsList.innerHTML = "";

    detections.forEach(det => {
      let li = document.createElement("li");
      li.innerHTML = `
        <strong>${det.label}</strong> — ${(det.score * 100).toFixed(1)}%
        <div class="bar"><div class="progress" style="width:${det.score * 100}%"></div></div>`;
      resultsList.appendChild(li);
    });

    // Draw detected image
    const ctx = outputCanvas.getContext("2d");
    const img = new Image();
    img.src = imgData;

    img.onload = () => {
      outputCanvas.width = img.width;
      outputCanvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    };

    statusMsg.textContent = "Detection complete!";
    statusMsg.style.color = "green";

  } catch (error) {
    loader.style.display = "none";
    statusMsg.textContent = "Error: Could not connect to backend.";
    statusMsg.style.color = "red";
  }
});

/* -------------------------
   DOWNLOAD OUTPUT
------------------------- */
downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "output.png";
  link.href = outputCanvas.toDataURL("image/png");
  link.click();
});

/* -------------------------
   DARK MODE TOGGLE
------------------------- */
document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});
