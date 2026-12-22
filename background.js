function toggleVideoZoom() {
  const videos = document.querySelectorAll('video');
  if (videos.length === 0) return;

  // Toggle between normal (1.0) and zoomed (~1.33 for 21:9 on 16:9, or custom)
  const isZoomed = document.body.dataset.videoZoomed === 'true';
  const nextState = !isZoomed;
  document.body.dataset.videoZoomed = nextState;

  videos.forEach((video) => {
    if (nextState) {
      // Save original styles to restore later
      video.dataset.origTransform = video.style.transform || '';
      video.dataset.origObjectFit = video.style.objectFit || '';

      // Calculate scale to fill the screen edge-to-edge
      const vw = video.videoWidth || 16;
      const vh = video.videoHeight || 9;
      const videoRatio = vw / vh;
      const screenRatio = window.innerWidth / window.innerHeight;

      let scale = 1;
      if (videoRatio > screenRatio) {
        // Video is wider than screen (top/bottom black bars)
        scale = videoRatio / screenRatio;
      } else if (videoRatio < screenRatio) {
        // Video is taller than screen (left/right black bars)
        scale = screenRatio / videoRatio;
      } else {
        // If ratios match but video still has hardcoded black bars, apply slight default zoom
        scale = 1.33;
      }

      video.style.setProperty('object-fit', 'cover', 'important');
      video.style.setProperty('transform', `scale(${scale.toFixed(3)})`, 'important');
      video.style.setProperty('transition', 'transform 0.2s ease', 'important');
    } else {
      video.style.transform = video.dataset.origTransform;
      video.style.objectFit = video.dataset.origObjectFit;
    }
  });
}

// Run when clicking the extension icon
chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
    target: { tabId: tab.id, allFrames: true },
    func: toggleVideoZoom
  });
});

// Run when pressing Alt+Z
chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'toggle-zoom' && tab) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      func: toggleVideoZoom
    });
  }
});
