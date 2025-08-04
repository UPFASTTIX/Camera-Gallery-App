const video = document.getElementById('video');
const captureBtn = document.getElementById('capture');
const flipBtn = document.getElementById('flip');
const gallery = document.getElementById('gallery');

let currentStream;
let useFrontCamera = true;

async function startCamera() {
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
  }

  const constraints = {
    video: {
      facingMode: useFrontCamera ? 'user' : 'environment'
    }
  };

  try {
    currentStream = await navigator.mediaDevices.getUserMedia(constraints);
    video.srcObject = currentStream;
  } catch (err) {
    alert("Camera not accessible: " + err.message);
  }
}

flipBtn.addEventListener('click', () => {
  useFrontCamera = !useFrontCamera;
  startCamera();
});

captureBtn.addEventListener('click', () => {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/png');

  fetch('/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: dataUrl })
  })
  .then(res => res.json())
  .then(() => loadGallery());
});

function loadGallery() {
  fetch('/images')
    .then(res => res.json())
    .then(images => {
      gallery.innerHTML = '';
      images.reverse().forEach(img => {
        const el = document.createElement('img');
        el.src = `uploads/${img}`;
        gallery.appendChild(el);
      });
    });
}

startCamera();
loadGallery();
