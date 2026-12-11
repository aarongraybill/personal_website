(() => {
  const navbarContainer = document.querySelector("#quarto-header > .navbar > .navbar-container");
  if (!navbarContainer) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "navbar-dither";
  canvas.width = 112;
  canvas.height = 40;
  canvas.setAttribute("aria-hidden", "true");

  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  const bayer = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const broad = {
    x: 58, y: 13, z: -0.55, sx: 22, sy: 4.9, sz: 0.95,
    xTilt: 14, yTilt: -2, slope: -0.15, weight: 0.57,
  };
  const compact = {
    x: 91, y: 13, z: 0.50, sx: 12, sy: 5.3, sz: 0.82,
    xTilt: -9, yTilt: 3, slope: 0.19, weight: 0.43,
  };

  function gaussian(x, y, z, component) {
    // Tilt the ellipsoid so its center shifts as the slice moves in depth.
    const dz = z - component.z;
    const dx = x - component.x - component.xTilt * dz;
    const dy = y - component.y - component.yTilt * dz - component.slope * dx;
    const distance = (dx / component.sx) ** 2
      + (dy / component.sy) ** 2
      + (dz / component.sz) ** 2;
    const volumeScale = component.sx * component.sy * component.sz;
    return component.weight * Math.exp(-distance / 2) / volumeScale;
  }

  // Sweep through the mixture on a daily UTC cycle, once per page load.
  const day = 24 * 60 * 60 * 1000;
  const z = -Math.sin(2 * Math.PI * (Date.now() % day) / day);
  const { width, height } = canvas;
  const image = context.createImageData(width, height);

  // Stretch the original 24-row slice across the full navbar height.
  const sliceHeight = 24;
  for (let y = 0; y < height; y++) {
    const sampleY = y * sliceHeight / height;
    for (let x = 0; x < width; x++) {
      const density = 112 * (gaussian(x, sampleY, z, broad) + gaussian(x, sampleY, z, compact));
      const threshold = (bayer[y % 4][x % 4] + 0.5) / 16;
      const pixel = (y * width + x) * 4;
      image.data[pixel] = 59;
      image.data[pixel + 1] = 77;
      image.data[pixel + 2] = 125;
      image.data[pixel + 3] = density > threshold ? 255 : 0;
    }
  }

  context.putImageData(image, 0, 0);
  navbarContainer.append(canvas);
})();
