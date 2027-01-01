// Die Buchstaben-Dose in 3D aus den echten Druckmodellen (dose.json). Maße in mm, Boden z=0.
async function DosenSzene(flaeche, DOSE, reihe, scheibe, oben) {
  const T = THREE, Q = 43.7, hole = async (s, A) => new A(await new Response(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const PLATZ = { r: [[0, 0], ...[0, 1, 2, 3, 4, 5].map(n => [Q * Math.sin(n * Math.PI / 3), Q * Math.cos(n * Math.PI / 3)])], b: [[-28.81, 14.09], [14.89, 14.09], [-50.66, -23.76], [-6.96, -23.76], [36.74, -23.76], [-28.81, -61.61], [14.89, -61.61]] }
  const FARBE = { r_dose: '#fbfaf7', r_rosa: '#f59bbb', r_weiss: '#fbfaf7', r_gelb: '#ffd84a', b_dose: '#fbfaf7', b_blau: '#8fd3f5', b_weiss: '#fbfaf7', b_schwarz: '#19191c', b_gelb: '#ffd84a' }
  const r = new T.WebGLRenderer({ canvas: flaeche, antialias: true, alpha: true }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  const s = new T.Scene(), k = new T.PerspectiveCamera(oben ? 3 : 28, 1, 50, 20000), welten = {}; s.add(new T.HemisphereLight('#ffffff', '#e9dfe6', 2.1))
  { const l = new T.DirectionalLight('#fff', 1.7); l.position.set(-130, 330, 150); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -240, right: 360, top: 300, bottom: -240, near: 50, far: 800 }); l.shadow.bias = -.0006; l.shadow.normalBias = .3; l.shadow.radius = 5; s.add(l) }
  if (!oben) { const b = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.ShadowMaterial({ opacity: .16 })); b.rotation.x = -Math.PI / 2; b.position.y = -.1; b.receiveShadow = true; s.add(b) }
  const mat = (f, o) => new T.MeshStandardMaterial({ color: f, roughness: .62, ...o }), netz = (g, geo, m) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o }
  const bild = i => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), [t, hg, fg] = scheibe(i); x.fillStyle = hg; x.fillRect(0, 0, 256, 256); x.fillStyle = fg; x.textAlign = 'center'; x.font = '800 145px B'; const m = x.measureText(t); x.fillText(t, 128 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 8; return q }
  async function baue(w) {
    const g = new T.Group(), deckel = new T.Group(), steine = []; g.rotation.x = -Math.PI / 2; g.add(deckel); g.visible = false; s.add(g)
    for (const n in DOSE) if (n.startsWith(w + '_')) { const [v, f] = await Promise.all([hole(DOSE[n].v, Int16Array), hole(DOSE[n].f, Uint16Array)]), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(Float32Array.from(v, a => a / 100), 3)); geo.setIndex(new T.BufferAttribute(f, 1)); netz(n == w + '_dose' ? g : deckel, T.toCreasedNormals(geo, .5), mat(FARBE[n])) }
    const zyl = new T.CylinderGeometry(20, 20, 6, 64); zyl.rotateX(Math.PI / 2); zyl.rotateZ(Math.PI / 2)
    PLATZ[w].forEach(([x, y], n) => { const f = new T.Group(); f.position.set(x, y, 0); g.add(f); steine.push(f); reihe(n).forEach((i, h) => { const seite = mat(scheibe(i)[1]), o = netz(f, zyl, [seite, h == 3 ? mat('#fff', { map: bild(i) }) : seite, seite]); o.position.z = 4.3 + h * 6.8 }) })
    return welten[w] = { g, deckel, steine, mass: DOSE.mass[w] }
  }
  const o = oben ? null : new T.OrbitControls(k, flaeche); if (o) Object.assign(o, { enablePan: false, enableZoom: false, enableDamping: true, minPolarAngle: .25, maxPolarAngle: 1.35 })
  let jetzt = null, weg = 0, ziel = 0, dreck = 4, sicht = true, wiegen = oben || matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1, t0 = 0, start = 0
  const kamera = neu => { if (!jetzt) return; const [b, t] = jetzt.mass, [B, H] = [flaeche.clientWidth, flaeche.clientHeight]; if (!B || !H) return; k.aspect = B / H
    const tan = Math.tan(k.fov * Math.PI / 360); if (oben) { const d = Math.max(t / 2, b / 2 / k.aspect) * 1.03 / tan; k.position.set(0, d, 0); k.up.set(0, 0, -1); k.lookAt(0, 0, 0); k.updateProjectionMatrix(); return }
    // Abstand so, dass Dose und Deckel aus jeder Richtung ganz im Bild sind
    jetzt.g.updateMatrixWorld(true); const E = []; for (const g of [jetzt.g, jetzt.deckel]) for (const x of [-b / 2, b / 2]) for (const y of [-t / 2, t / 2]) for (const z of g == jetzt.g ? [0, 29] : [22, 31]) E.push(new T.Vector3(x, y, z).applyMatrix4(g.matrixWorld))
    const M = new T.Box3().setFromPoints(E).getCenter(new T.Vector3()), r0 = neu ? new T.Vector3(-.22, 1.3, 1) : k.position.clone().sub(o.target); r0.normalize(); const rechts = new T.Vector3(0, 1, 0).cross(r0).normalize(), auf = r0.clone().cross(rechts); let d = 0
    for (const v of E) { v.sub(M); const z = v.dot(r0); d = Math.max(d, z + Math.abs(v.dot(auf)) * 1.05 / tan, z + Math.abs(v.dot(rechts)) * 1.05 / tan / k.aspect) }
    o.target.copy(M); k.position.copy(M).addScaledVector(r0, d); k.updateProjectionMatrix() }
  const passe = () => { const B = flaeche.clientWidth, H = flaeche.clientHeight; if (!B || !H) return; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(B, H, false); if (jetzt) stelle(); kamera(); dreck = 4 }
  // Offen: im breiten Bild steht der Deckel daneben, am Handy dahinter
  const stelle = () => { const [w, t] = jetzt.mass, b = Math.max(0, (weg - .2) / .8), e = b * b * (3 - 2 * b), seite = flaeche.clientWidth > flaeche.clientHeight * 1.2, q = (seite ? .5 : .95) * e; jetzt.deckel.position.set(seite ? w * 1.06 * e : 0, seite ? 0 : (t * .5 + t * .5 * Math.cos(.95) + 16) * e, 62 * Math.sin(Math.min(1, weg * 1.15) * Math.PI) * (1 - e * .5) + (t / 2 * Math.sin(q) - 21 * Math.cos(q)) * e); jetzt.deckel.rotation.x = q; jetzt.steine.forEach((f, n) => { const p = Math.max(0, Math.min(1, (weg - .45 - n * .05) / .25)); f.position.z = 9 * Math.sin(p * Math.PI) }) }
  const lauf = t => { requestAnimationFrame(lauf); if (!jetzt || !sicht || t - t0 < 28) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; start ||= t
    if (weg != ziel) { weg = ziel > weg ? Math.min(1, weg + dt / 1.1) : Math.max(0, weg - dt / .9); stelle(); kamera(); dreck = 2 }
    if (wiegen && t - start < 14000) { const a = Math.sin((t - start) / 1400) * .0055, p = k.position.clone().sub(o.target).applyAxisAngle(new T.Vector3(0, 1, 0), a); k.position.copy(o.target).add(p); dreck = 2 }
    o?.update(); if (dreck > 0) { dreck--; if (o) kamera(); r.render(s, k) } }
  o?.addEventListener('start', () => wiegen = 0); o?.addEventListener('change', () => dreck = Math.max(dreck, 2)); new ResizeObserver(passe).observe(flaeche); new IntersectionObserver(l => { sicht = l.at(-1).isIntersecting; start = 0; dreck = 3 }).observe(flaeche); requestAnimationFrame(lauf)
  let ruf = 0; return { async variante(w) { const n = ++ruf, x = await (welten[w]?.g ? welten[w] : welten[w] ??= baue(w)); if (n != ruf) return; for (const q in welten) if (welten[q].g) welten[q].g.visible = welten[q] === x; jetzt = x; stelle(); r.setSize(1, 1, false); kamera(!oben); passe() }, offen(v) { ziel = v ? 1 : 0 }, fertig: () => !!jetzt && weg == ziel, stand: () => weg }
}
