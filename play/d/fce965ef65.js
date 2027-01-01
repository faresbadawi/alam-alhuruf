// Das Gerät in 3D aus den echten Druckmodellen (3d/teile.json). Maße in mm, vorne z=0, hinten z=-28.
async function Szene(flaeche, bild, TEILE, scheibenFarbe) {
  const T = THREE, M = new T.Vector3(56.4, -59.5, -12), FELD = [82, -91.9, 44.2], SCHIRM = [56.45, -32.25, 73.44, 48.96]
  const hole = async (s, A) => new A(await new Response(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const r = new T.WebGLRenderer({ canvas: flaeche, antialias: true, alpha: true }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap
  const s = new T.Scene(), k = new T.PerspectiveCamera(28, 1, 120, 900), g = new T.Group(); s.add(g)
  s.add(new T.HemisphereLight('#ffffff', '#f3d9e2', 2.1))
  const sonne = (x, y, z, i, schatten) => { const l = new T.DirectionalLight('#fff', i); l.position.set(M.x + x, M.y + y, z); l.target.position.copy(M); s.add(l, l.target); if (schatten) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -100, right: 100, top: 90, bottom: -90, near: 50, far: 700 }); l.shadow.bias = -.0006; l.shadow.normalBias = .25; l.shadow.radius = 5 } }
  sonne(-110, 170, 260, 1.7, true); sonne(120, 90, -260, 1.3)
  const mat = (f, o) => new T.MeshStandardMaterial({ color: f, roughness: .62, ...o }), huelle = []
  const dazu = (geo, m, schatten = true) => { const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = schatten; g.add(o); return o }
  const F = { front: '#fbfaf7', deko: '#f59bbb', wanne: '#f59bbb', weiss: '#fbfaf7', schwarz: '#19191c', ruecken: '#fbfaf7', knopf: '#fbfaf7', zeichen: '#f59bbb', leiste: '#ffffff', rahmen: '#19191c' }, teil = {}
  Object.assign(F, { d_wanne: '#8fd3f5', d_weiss: '#fbfaf7', d_schwarz: '#19191c', d_gelb: '#ffd84a', d_knopf: '#ffd84a', d_zeichen: '#8fd3f5', d_front: '#fbfaf7', d_deko: '#8fd3f5' })
  const lade = async n => {
    const [v, f] = await Promise.all([hole(TEILE[n].v, Int16Array), hole(TEILE[n].f, Uint16Array)]), geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(Float32Array.from(v, a => a / 100), 3)); geo.setIndex(new T.BufferAttribute(f, 1))
    teil[n] = dazu(T.toCreasedNormals(geo, .55), mat(F[n])); if (n != 'leiste') huelle.push(teil[n])
  }
  const DINO = Object.keys(TEILE).filter(n => n.startsWith('d_')), ROSA = ['front', 'deko', 'wanne', 'weiss', 'schwarz', 'ruecken', 'knopf', 'zeichen']
  for (const n in TEILE) if (!DINO.includes(n)) await lade(n)
  const kasten = (x0, x1, y0, y1, z0, z1, f) => { const o = dazu(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(f)); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return o }
  const tafel = (w, h, m, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); g.add(o); return o }
  const leinwand = (w, h, mal) => { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }
  // Innenleben: Platine, NFC-Modul, Lautsprecher, Akku
  kasten(8.3, 109.8, -59.5, -5, -7.6, -6, '#25603f'); kasten(17.55, 100.55, -59.5, -5, -5.9, -2.6, '#101013'); kasten(102.8, 110.2, -36.8, -27.7, -10.8, -7.6, '#b9bcc4')
  kasten(60.7, 103.3, -112.4, -71.4, -4.9, -3.3, '#b8292c'); kasten(8, 48, -105.7, -78.2, -12.4, -3.4, '#1b1b1f')
  const akku = kasten(18.5, 86.5, -48.7, -13.7, -26, -16, '#cfd6de'), stand = kasten(0, 1, -46, -16.4, -26.4, -26.05, '#23792f')
  const linie = (p, d, f) => dazu(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a => new T.Vector3(...a))), 60, d, 10), mat(f))
  const adern = [linie([[86, -28, -20], [93, -32, -18], [88, -46, -14], [70, -54, -10]], .7, '#c8242b'), linie([[86, -31, -20], [91, -35, -18], [86, -47, -14], [66, -54, -10]], .7, '#111')]
  // Bildschirm
  const bt = new T.CanvasTexture(bild); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8
  const schirm = tafel(SCHIRM[2], SCHIRM[3], new T.MeshBasicMaterial({ map: bt, color: 0 }), SCHIRM[0], SCHIRM[1], -1.3); tafel(80, 56, new T.MeshBasicMaterial({ color: '#050506' }), SCHIRM[0], SCHIRM[1], -1.6)
  // Lichtleiste mit Schein
  const led = tafel(80.2, 4.1, new T.MeshBasicMaterial({ color: '#efefef' }), 56.4, -65.7, .06)
  { const f = new T.Shape(); f.absarc(-38.05, 0, 2.05, Math.PI / 2, Math.PI * 1.5); f.absarc(38.05, 0, 2.05, -Math.PI / 2, Math.PI / 2); led.geometry = new T.ShapeGeometry(f, 24) }
  const schein = tafel(104, 22, new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: leinwand(256, 80, c => { const v = c.createRadialGradient(40, 40, 0, 40, 40, 40); v.addColorStop(0, '#ffff'); v.addColorStop(1, '#fff0'); c.setTransform(3.2, 0, 0, 1, 0, 0); c.fillStyle = v; c.fillRect(0, 0, 80, 80) }) }), 56.4, -65.7, .15)
  // NFC-Feld
  const feld = tafel(FELD[2], FELD[2], mat('#fff', { transparent: true, map: leinwand(512, 512, c => {
    c.fillStyle = F.deko; c.beginPath(); c.roundRect(0, 0, 512, 512, 104); c.fill(); c.strokeStyle = c.fillStyle = '#fbfaf7'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.arc(256, 256, 24, 0, 7); c.fill()
    for (const R of [66, 112, 158, 204]) for (const a of [0, Math.PI]) { c.beginPath(); c.arc(256, 256, R, a - .72, a + .72); c.stroke() } }) }), FELD[0], FELD[1], -.02); feld.receiveShadow = true
  // Scheibe
  let da = null, start = 0
  const text = i => leinwand(512, 512, c => { const [t, hg, fg] = scheibenFarbe(i); c.fillStyle = hg; c.fillRect(0, 0, 512, 512); c.fillStyle = fg; c.textAlign = 'center'; c.font = `800 ${i > 27 ? 92 : 290}px "Baloo B","Noto Sans Arabic",sans-serif`; c.textBaseline = 'alphabetic'; const m = c.measureText(t); c.fillText(t, 256 + (i > 27 ? 0 : (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2), 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2) })
  // Ladekabel
  const kabel = new T.Group(); g.add(kabel)
  { const a = dazu(new T.BoxGeometry(17, 11, 6.5), mat('#2b2b30')); a.position.set(122, -32.2, -9.2); const b = dazu(new T.BoxGeometry(6, 8.6, 2.6), mat('#c5c8ce')); b.position.set(111, -32.2, -9.2); kabel.add(a, b, linie([[130, -32.2, -9.2], [150, -32, -9.5], [172, -14, -18], [190, 22, -30], [240, 60, -40]], 1.7, '#2b2b30')) }
  kabel.visible = false
  // Dino-Variante: eigene Druckmodelle (druck/gehaeuse/quelle/dino), erst beim ersten Umschalten geladen
  let istDino = false, dinoDa = null, offen = false
  const durchsichtig = v => { for (const h of huelle) { h.material.transparent = v; h.material.opacity = v ? .13 : 1; h.material.depthWrite = !v; h.material.needsUpdate = true; h.castShadow = !v } dreck = 3 }
  const zeige = () => { const d = istDino && teil.d_deko; for (const n of ROSA) teil[n].visible = !d; for (const n of DINO) if (teil[n]) teil[n].visible = !!d; feld.material.map = malFeld(d ? F.d_wanne : F.wanne); feld.material.needsUpdate = true; durchsichtig(offen); passe(); dreck = 6 }
  const feldBild = {}, malFeld = f => feldBild[f] ??= leinwand(512, 512, c => { c.fillStyle = f; c.beginPath(); c.roundRect(0, 0, 512, 512, 104); c.fill(); c.strokeStyle = c.fillStyle = '#fbfaf7'; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.arc(256, 256, 24, 0, 7); c.fill(); for (const R of [66, 112, 158, 204]) for (const a of [0, Math.PI]) { c.beginPath(); c.arc(256, 256, R, a - .72, a + .72); c.stroke() } })
  const hoch = 194
  // Kamera
  const o = new T.OrbitControls(k, flaeche); o.target.copy(M); o.enablePan = false; o.enableDamping = true; o.minPolarAngle = .35; o.maxPolarAngle = 2.8; o.enableZoom = false
  let dreck = 6, ziel = null, weit = 400
  const RICHTUNG = { vorn: [-.2, .2, 1], hinten: [.3, .26, -1] }
  const ansicht = (n, sofort) => { const d = new T.Vector3(...RICHTUNG[n]).normalize(); ziel = new T.Spherical().setFromVector3(d); if (sofort) { k.position.copy(M).addScaledVector(d, weit); ziel = null } dreck = 6 }
  const passe = () => { const b = flaeche.clientWidth, h = flaeche.clientHeight; if (!b || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(b, h, false); k.aspect = b / h; const t = Math.tan(k.fov * Math.PI / 360); weit = Math.max(hoch / 2 / t, 180 / 2 / t / k.aspect) + 14; k.updateProjectionMatrix(); k.position.sub(M).setLength(weit).add(M); dreck = 6 }
  k.position.copy(M).add(new T.Vector3(0, 0, weit)); passe(); ansicht('vorn', true); new ResizeObserver(passe).observe(flaeche); o.addEventListener('change', () => dreck = Math.max(dreck, 2)); o.addEventListener('start', () => ziel = null)
  let letztes = 0
  const lauf = t => {
    requestAnimationFrame(lauf); if (t - letztes < 28) return; letztes = t
    if (ziel) { const a = new T.Spherical().setFromVector3(k.position.clone().sub(M)); let d = ziel.theta - a.theta; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) + Math.abs(ziel.phi - a.phi) < .004) ziel = null; else { a.theta += d * .17; a.phi += (ziel.phi - a.phi) * .17; a.radius = weit; k.position.setFromSpherical(a).add(M) } dreck = 3 }
    o.update(); if (da && start) { const p = Math.min(1, (t - start) / 230); da.position.z = 3.1 + 34 * (1 - p) * (1 - p); if (p == 1) start = 0; dreck = 2 }
    if (dreck > 0) { dreck--; r.render(s, k) } }
  requestAnimationFrame(lauf)
  const strahl = new T.Raycaster(), wo = (x, y) => { const q = flaeche.getBoundingClientRect(); strahl.setFromCamera(new T.Vector2((x - q.left) / q.width * 2 - 1, 1 - (y - q.top) / q.height * 2), k); return strahl }
  const ebene = new T.Plane(new T.Vector3(0, 0, 1), 0)
  return {
    neu() { bt.needsUpdate = true; dreck = Math.max(dreck, 1) },
    licht(v) { schirm.material.color.setScalar(v ? .25 + .75 * v / 100 : 0); dreck = 2 },
    led(f) { led.material.color.set(f || '#efefef'); schein.material.color.set(f || '#fff'); schein.material.opacity = f ? .5 : 0; dreck = 2 },
    scheibe(i) { if (da) { g.remove(da); da.material.forEach(m => { m.map?.dispose(); m.dispose() }); da.geometry.dispose(); da = null } if (i >= 0) { const geo = new T.CylinderGeometry(20, 20, 6, 72); geo.rotateX(Math.PI / 2); geo.rotateZ(Math.PI / 2); const seite = mat(scheibenFarbe(i)[1]); da = dazu(geo, [seite, mat('#fff', { map: text(i) }), seite]); da.position.set(FELD[0], FELD[1], 40); start = performance.now() } dreck = 3 },
    akku(drin, p, f) { akku.visible = stand.visible = drin; adern.forEach(a => a.visible = drin); const b = Math.max(.5, 65 * p / 100); stand.scale.x = b; stand.position.x = 20 + b / 2; stand.material.color.set(f); if (huelle[0].material.transparent) dreck = 2 },
    kabel(v) { kabel.visible = v; dreck = 2 },
    knopf(v) { for (const n of ['knopf', 'd_knopf', 'zeichen', 'd_zeichen']) if (teil[n]) teil[n].position.z = v ? 1.2 : 0; dreck = 2 },
    innen(v) { offen = v; durchsichtig(v) }, dino: () => !!teil.d_wanne?.visible,
    async variante(d) { istDino = !!d; if (d) await (dinoDa ??= (async () => { for (const n of DINO) { await lade(n); teil[n].visible = false } })()); zeige() },
    ansicht, drehen(v) { o.enabled = v },
    richtung(x, y, z) { ziel = new T.Spherical().setFromVector3(new T.Vector3(x, y, z)); dreck = 6 }, schieb(dx, dy) { ziel = null; const a = new T.Spherical().setFromVector3(k.position.clone().sub(M)); a.theta -= dx * .009; a.phi = Math.max(.35, Math.min(2.8, a.phi - dy * .006)); k.position.setFromSpherical(a).add(M); dreck = 6 },
    treffer(x, y) { const h = wo(x, y).intersectObjects(g.children.filter(c => c.visible && c != schein), true).find(h => !h.object.material.transparent || h.object == feld); if (!h) return null; if (h.object == schirm) return { was: 'bild', x: h.uv.x * 480, y: (1 - h.uv.y) * 320 }; return { was: [teil.knopf, teil.d_knopf, teil.zeichen, teil.d_zeichen].includes(h.object) || [teil.wanne, teil.d_wanne].includes(h.object) && h.point.z < -27 && Math.hypot(h.point.x - 101.8, h.point.y + 46) < 10 ? 'knopf' : h.object == feld ? 'feld' : h.object == da ? 'scheibe' : '' } },
    ueberFeld(x, y) { const p = wo(x, y).ray.intersectPlane(ebene, new T.Vector3()); return !!p && k.position.z > 0 && Math.abs(p.x - FELD[0]) < 30 && Math.abs(p.y - FELD[1]) < 30 },
    ort(was, x = 240, y = 160) { const p = was == 'bild' ? new T.Vector3(SCHIRM[0] + (x / 480 - .5) * SCHIRM[2], SCHIRM[1] + (.5 - y / 320) * SCHIRM[3], -1.3) : was == 'knopf' ? new T.Vector3(101.8, -49.5, -28) : was == 'laut' ? new T.Vector3(28, -91.9, 0) : new T.Vector3(FELD[0], FELD[1], 0); p.project(k); const q = flaeche.getBoundingClientRect(); return { x: q.left + (p.x + 1) / 2 * q.width, y: q.top + (1 - p.y) / 2 * q.height } },
  }
}
