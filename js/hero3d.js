/* ==========================================================================
   Multan Enclave — Architectural 3D Motion Sculpture & Terrain Hero (Three.js)
   Undulating Topographic Mesh • Sweeping Bronze Elevation Ribbons
   Floating Architectural Contour Frames • Scroll-Synced Dolly & Mouse Parallax
   Zero AI Neon • Zero Toy Houses • Smooth Organic Flow
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const container = document.getElementById('hero-3d-canvas');
    if (!container || typeof THREE === 'undefined') return;

    try {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 620;

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x14221B, 0.018);

      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 220);
      camera.position.set(10, 12.5, 29);
      camera.lookAt(2, 0.6, -1);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);

      // Warm Architectural Studio Lighting
      const ambient = new THREE.AmbientLight(0xEAE4D6, 0.55);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xE8C27A, 1.55);
      keyLight.position.set(18, 26, 16);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x52916E, 0.95);
      rimLight.position.set(-18, 12, -16);
      scene.add(rimLight);

      // 1. Sculpted Architectural Terrain Wave Surface
      const geo = new THREE.PlaneGeometry(82, 56, 72, 50);
      geo.rotateX(-Math.PI / 2);
      const basePositions = new Float32Array(geo.attributes.position.array);

      const solidMat = new THREE.MeshStandardMaterial({
        color: 0x1D3529,
        roughness: 0.68,
        metalness: 0.18,
        flatShading: true
      });
      const terrainMesh = new THREE.Mesh(geo, solidMat);
      terrainMesh.position.set(6, -3.6, -2);
      scene.add(terrainMesh);

      // 2. Crisp Champagne-Bronze Topographic Contour Grid
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xD2AC67,
        wireframe: true,
        transparent: true,
        opacity: 0.34
      });
      const wireMesh = new THREE.Mesh(geo, wireMat);
      wireMesh.position.set(6, -3.52, -2);
      scene.add(wireMesh);

      // 3. Flowing Architectural Contour Ribbons Above Terrain
      const ribbonGroup = new THREE.Group();
      scene.add(ribbonGroup);
      const ribbonCurves = [];
      const ribbonSegments = 80;

      for (let r = 0; r < 5; r++) {
        const lineGeo = new THREE.BufferGeometry();
        const pts = new Float32Array(ribbonSegments * 3);
        const zBase = -10 + r * 5.2;
        for (let s = 0; s < ribbonSegments; s++) {
          const x = -22 + (s / (ribbonSegments - 1)) * 56;
          pts[s * 3] = x;
          pts[s * 3 + 1] = 1.2 + r * 0.4;
          pts[s * 3 + 2] = zBase;
        }
        lineGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
        const lineMat = new THREE.LineBasicMaterial({
          color: r % 2 === 0 ? 0xE6C580 : 0x86A98F,
          transparent: true,
          opacity: r % 2 === 0 ? 0.58 : 0.38
        });
        const lineObj = new THREE.Line(lineGeo, lineMat);
        ribbonGroup.add(lineObj);
        ribbonCurves.push({ geo: lineGeo, zBase: zBase, phase: r * 0.9 });
      }

      // 4. Floating Abstract Architectural Drafting Frames (Cantilevered CAD Planes)
      const framesGroup = new THREE.Group();
      framesGroup.position.set(9.5, 2.6, -2.5);
      scene.add(framesGroup);

      const archPlates = [];
      const plateSpecs = [
        { w: 12, h: 0.14, d: 8.5, y: -1.3, rotY: 0.25, speed: 0.28, op: 0.48 },
        { w: 9.2, h: 0.12, d: 6.4, y: 0.55, rotY: -0.35, speed: -0.22, op: 0.62 },
        { w: 6.5, h: 0.10, d: 4.8, y: 2.35, rotY: 0.52, speed: 0.34, op: 0.72 }
      ];

      plateSpecs.forEach(function (spec, idx) {
        const box = new THREE.BoxGeometry(spec.w, spec.h, spec.d);
        const edges = new THREE.EdgesGeometry(box);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0xDFBA74,
          transparent: true,
          opacity: spec.op
        });
        const wireFrame = new THREE.LineSegments(edges, lineMat);

        const fillMat = new THREE.MeshStandardMaterial({
          color: 0x223E30,
          transparent: true,
          opacity: 0.28,
          roughness: 0.5,
          metalness: 0.25
        });
        const plateFill = new THREE.Mesh(box, fillMat);

        const holder = new THREE.Group();
        holder.add(plateFill);
        holder.add(wireFrame);
        holder.position.set((idx - 1) * 1.15, spec.y, (idx - 1) * 0.8);
        holder.rotation.y = spec.rotY;
        holder.rotation.x = 0.08 * (idx % 2 === 0 ? 1 : -1);
        framesGroup.add(holder);

        archPlates.push({
          group: holder,
          baseY: spec.y,
          baseRotY: spec.rotY,
          speed: spec.speed,
          phase: idx * 1.4
        });
      });

      // 5. Gently Rising Warm Light Motes
      const count = 210;
      const pGeo = new THREE.BufferGeometry();
      const pArr = new Float32Array(count * 3);
      const pBase = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const px = (Math.random() - 0.32) * 58;
        const py = Math.random() * 16 - 2.5;
        const pz = (Math.random() - 0.5) * 42;
        pArr[i * 3] = px;
        pArr[i * 3 + 1] = py;
        pArr[i * 3 + 2] = pz;
        pBase[i * 3] = px;
        pBase[i * 3 + 1] = py;
        pBase[i * 3 + 2] = pz;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xEAD096,
        size: 0.16,
        transparent: true,
        opacity: 0.7
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      const mouse = { x: 0, y: 0 };
      let scrollRatio = 0;

      window.addEventListener('mousemove', function (e) {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
      });

      window.addEventListener('scroll', function () {
        const heroH = container.parentElement ? container.parentElement.offsetHeight : 620;
        scrollRatio = Math.min(Math.max(window.scrollY / Math.max(heroH, 1), 0), 1.4);
      }, { passive: true });

      window.addEventListener('resize', function () {
        const nw = container.clientWidth || window.innerWidth;
        const nh = container.clientHeight || 620;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      });

      const clock = new THREE.Clock();
      function animate() {
        requestAnimationFrame(animate);
        const rawT = clock.getElapsedTime();
        const t = rawT * 0.75;

        // Animate topographic surface
        const pos = geo.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) {
          const x = basePositions[i];
          const z = basePositions[i + 2];
          pos[i + 1] =
            Math.sin(x * 0.15 + t) * 1.9 +
            Math.cos(z * 0.20 + t * 0.9) * 1.45 +
            Math.sin((x + z) * 0.08 - t * 0.65) * 0.95;
        }
        geo.attributes.position.needsUpdate = true;
        geo.computeVertexNormals();

        // Animate elevated golden contour ribbons
        for (let r = 0; r < ribbonCurves.length; r++) {
          const rb = ribbonCurves[r];
          const rp = rb.geo.attributes.position.array;
          for (let s = 0; s < ribbonSegments; s++) {
            const rx = rp[s * 3];
            rp[s * 3 + 1] =
              -0.4 +
              r * 0.45 +
              Math.sin(rx * 0.14 + t * 1.15 + rb.phase) * 1.4 +
              Math.cos(rx * 0.07 - t * 0.75 + rb.phase) * 0.75;
          }
          rb.geo.attributes.position.needsUpdate = true;
        }

        // Orbit & breathe floating architectural planes
        for (let p = 0; p < archPlates.length; p++) {
          const pl = archPlates[p];
          pl.group.position.y = pl.baseY + Math.sin(rawT * 0.9 + pl.phase) * 0.52;
          pl.group.rotation.y = pl.baseRotY + rawT * pl.speed * 0.35 + mouse.x * 0.15;
          pl.group.rotation.z = Math.sin(rawT * 0.55 + pl.phase) * 0.05;
        }
        framesGroup.position.y = 2.6 - scrollRatio * 1.8;

        // Drift particles organically
        const pPos = pGeo.attributes.position.array;
        for (let i = 0; i < count; i++) {
          const offset = i * 0.37;
          pPos[i * 3 + 1] = pBase[i * 3 + 1] + Math.sin(rawT * 0.8 + offset) * 0.85;
        }
        pGeo.attributes.position.needsUpdate = true;
        particles.rotation.y = rawT * 0.045;

        // Smooth camera parallax + scroll glide
        const targetX = 10 + mouse.x * 2.8 - scrollRatio * 2.5;
        const targetY = 12.5 - mouse.y * 1.5 + scrollRatio * 3.2;
        const targetZ = 29 + scrollRatio * 5.5;
        camera.position.x += (targetX - camera.position.x) * 0.05;
        camera.position.y += (targetY - camera.position.y) * 0.05;
        camera.position.z += (targetZ - camera.position.z) * 0.05;
        camera.lookAt(2.5, 0.7 - scrollRatio * 1.1, -1);

        renderer.render(scene, camera);
      }
      animate();
    } catch (e) {
      // Graceful fallback to solid architectural forest hero if WebGL is unavailable
    }
  });
})();
