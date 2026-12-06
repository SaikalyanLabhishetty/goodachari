import { useEffect, useRef, useState } from 'react'
import './game.css'

const clues = [
  ['file', 210, 'CLASSIFIED FILE', 'The extraction order was changed after the mission began.'],
  ['photo', 440, 'FAMILY PHOTO', 'Your father is pictured with a person whose face was scratched out.'],
  ['terminal', 675, 'COMPUTER TERMINAL', 'A hidden audio file contains the codename RANA.'],
]

export default function App() {
  const canvasRef = useRef(null)
  const game = useRef({ mode: 'intro', x: 70, y: 315, vy: 0, face: 1, step: 0, health: 3, keys: {}, found: new Set(), ammo: 15, targets: 0, distance: 0, guards: [], bullets: [], enemyBullets: [], archive: 0, invulnerable: 0 })
  const [ui, setUi] = useState({ mode: 'intro', health: 3, found: 0, ammo: 15, targets: 0, distance: 0 })
  const [story, setStory] = useState(['MISSION BRIEFING', 'Your agent is inside a deserted intelligence office. Move around, inspect objects and find three clues.'])
  const updateUi = () => { const g = game.current; setUi({ mode: g.mode, health: g.health, found: g.found.size, ammo: g.ammo, targets: g.targets, distance: g.distance }) }
  const tell = (title, body) => setStory([title, body])
  const reset = () => { game.current = { mode: 'search', x: 70, y: 315, vy: 0, face: 1, step: 0, health: 3, keys: {}, found: new Set(), ammo: 15, targets: 0, distance: 0, guards: [], bullets: [], enemyBullets: [], archive: 0, invulnerable: 0 }; tell('LEVEL 1 — SEARCH THE OFFICE', 'Walk up to the glowing objects and press INTERACT. Find all three clues.'); updateUi() }
  const move = (n) => { const g = game.current; const limits = g.mode === 'survive' ? [50, 230] : [20, 765]; g.x = Math.max(limits[0], Math.min(limits[1], g.x + n * (g.mode === 'survive' ? 5 : 10))); g.face = n; g.step += .22 }
  const jump = () => { const g = game.current; if ((g.mode === 'search' || g.mode === 'survive') && g.y >= 315) g.vy = -12.5 }
  const interact = () => {
    const g = game.current
    if (g.mode === 'search') { const item = clues.find(([, x]) => Math.abs(g.x + 20 - (x + 24)) < 68); if (!item) tell('NOTHING HERE', 'Move closer to a highlighted object.'); else if (g.found.has(item[0])) tell('ALREADY SEARCHED', `${item[2]} has no more evidence.`); else { g.found.add(item[0]); tell(item[2], `CLUE ${g.found.size}: ${item[3]}`); if (g.found.size === 3) tell('SAFEHOUSE COMPROMISED', 'Evidence secured. Move to the exit on the right.') } }
    else if (g.mode === 'shoot') { if (!g.ammo) tell('NO AMMUNITION', 'You are out of bullets.'); else { g.ammo--; g.bullets.push({ x: g.x + (g.face > 0 ? 60 : -8), speed: g.face * 14, life: 70 }); tell('SHOT FIRED', 'Bullet fired. Keep your aim on the masked guards.') } }
    else if (g.mode === 'final') { if (Math.abs(g.x + 20 - 600) > 115) tell('SEALED ARCHIVE', 'Move close to the archive and press INTERACT.'); else if (++g.archive === 1) tell('ARCHIVE UNLOCKED', 'A personnel file and audio recording are revealed. Press INTERACT again.'); else if (g.archive === 2) tell('THE TRUTH ABOUT RANA', 'Rana is Raghuveer — your father. Shaam was the mole.'); else { g.mode = 'end'; tell('MISSION COMPLETE', 'You uncovered the truth about your father.') } }
    updateUi()
  }
  useEffect(() => {
    const onDown = (e) => { const k = e.key.toLowerCase(); if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault(); game.current.keys[k] = true; if (k === 'e') interact(); if (e.code === 'Space') game.current.mode === 'shoot' ? interact() : jump() }
    const onUp = (e) => { game.current.keys[e.key.toLowerCase()] = false }; window.addEventListener('keydown', onDown); window.addEventListener('keyup', onUp); return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp) }
  })
  useEffect(() => {
    const c = canvasRef.current, ctx = c.getContext('2d'); let animation
    const box = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h) }; const label = (t, x, y, s = 12) => { ctx.fillStyle = '#d7d9d2'; ctx.font = `${s}px system-ui`; ctx.fillText(t, x, y) }
    const person = (x, y, enemy = false, shooting = false, face = 1, step = 0) => {
      ctx.save(); ctx.translate(x + 22, y); ctx.scale(face, 1); ctx.translate(-22, 0)
      const swing = enemy || shooting ? 0 : Math.sin(step) * 5
      // shadow, separated trouser legs and shoes create an actual walking gait.
      ctx.fillStyle = 'rgba(0,0,0,.48)'; ctx.beginPath(); ctx.ellipse(22, 76, 23, 5, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#050505'; ctx.save(); ctx.rotate(swing * .025); ctx.fillRect(8, 43, 12, 29); ctx.restore(); ctx.save(); ctx.rotate(-swing * .025); ctx.fillRect(24, 43, 12, 29); ctx.restore(); box(3, 70 + swing * .18, 18, 6, '#000'); box(24, 70 - swing * .18, 18, 6, '#000')
      // tailored black suit, white shirt, lapels and tie.
      ctx.fillStyle = enemy ? '#101412' : '#050607'; ctx.beginPath(); ctx.moveTo(8, 23); ctx.lineTo(33, 23); ctx.lineTo(40, 49); ctx.lineTo(3, 49); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d8ddd8'; ctx.beginPath(); ctx.moveTo(17, 22); ctx.lineTo(25, 22); ctx.lineTo(27, 45); ctx.lineTo(21, 41); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#171a18'; ctx.beginPath(); ctx.moveTo(9, 24); ctx.lineTo(18, 31); ctx.lineTo(15, 44); ctx.lineTo(5, 32); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(32, 24); ctx.lineTo(25, 31); ctx.lineTo(29, 44); ctx.lineTo(38, 32); ctx.closePath(); ctx.fill(); box(19, 29, 5, 16, '#090909')
      // human face: neck, shaped head, swept hair, brows, eyes, nose and mouth.
      box(17, 14, 10, 12, enemy ? '#b77d5f' : '#ad7558'); ctx.fillStyle = enemy ? '#b77d5f' : '#bd8666'; ctx.beginPath(); ctx.ellipse(22, 11, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#111312'; ctx.beginPath(); ctx.moveTo(11, 12); ctx.quadraticCurveTo(10, -3, 23, -3); ctx.quadraticCurveTo(35, -1, 33, 12); ctx.lineTo(29, 7); ctx.quadraticCurveTo(20, 3, 13, 11); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3b2a22'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(14, 10); ctx.lineTo(19, 10); ctx.moveTo(25, 10); ctx.lineTo(30, 10); ctx.stroke(); box(16, 12, 2, 2, '#151515'); box(27, 12, 2, 2, '#151515'); ctx.strokeStyle = '#694838'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(22, 13); ctx.lineTo(21, 17); ctx.moveTo(17, 20); ctx.quadraticCurveTo(22, 23, 27, 20); ctx.stroke()
      if (shooting) { // raised, horizontal two-handed firing stance and visible handgun.
        ctx.strokeStyle = '#080909'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, 29); ctx.lineTo(21, 38); ctx.lineTo(39, 35); ctx.moveTo(32, 30); ctx.lineTo(39, 35); ctx.stroke(); ctx.fillStyle = '#bd8666'; ctx.beginPath(); ctx.arc(40, 35, 4, 0, Math.PI * 2); ctx.fill(); box(39, 29, 16, 6, '#111'); box(43, 27, 18, 5, '#555b58'); box(46, 32, 5, 10, '#080909'); box(57, 28, 5, 2, '#d6dfd7')
      } else { ctx.strokeStyle = '#080909'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(8, 28); ctx.lineTo(2, 46 + swing); ctx.moveTo(33, 28); ctx.lineTo(39, 44 - swing); ctx.stroke() }
      ctx.restore()
    }
    const maskedThief = (x, y, firing, frame) => {
      ctx.save()
      // Black-clad thief: tactical trousers, armored torso, hood and full face mask.
      ctx.fillStyle = 'rgba(0,0,0,.52)'; ctx.beginPath(); ctx.ellipse(x + 20, y + 76, 23, 5, 0, 0, Math.PI * 2); ctx.fill()
      box(x + 7, y + 43, 12, 28, '#080a09'); box(x + 22, y + 43, 12, 28, '#080a09'); box(x + 3, y + 69, 18, 7, '#020303'); box(x + 21, y + 69, 18, 7, '#020303')
      ctx.fillStyle = '#101412'; ctx.beginPath(); ctx.moveTo(x + 5, y + 22); ctx.lineTo(x + 35, y + 22); ctx.lineTo(x + 40, y + 49); ctx.lineTo(x, y + 49); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#313b36'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 9, y + 28); ctx.lineTo(x + 31, y + 28); ctx.moveTo(x + 20, y + 25); ctx.lineTo(x + 20, y + 46); ctx.stroke()
      ctx.fillStyle = '#b77d5f'; box(x + 16, y + 14, 9, 10, '#b77d5f'); ctx.beginPath(); ctx.ellipse(x + 20, y + 11, 10, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#111513'; ctx.beginPath(); ctx.moveTo(x + 10, y + 12); ctx.quadraticCurveTo(x + 9, y - 3, x + 21, y - 3); ctx.quadraticCurveTo(x + 33, y - 2, x + 31, y + 13); ctx.lineTo(x + 28, y + 7); ctx.lineTo(x + 13, y + 8); ctx.closePath(); ctx.fill()
      // The mask covers the lower face; narrow pale eye slits remain visible.
      box(x + 10, y + 12, 21, 10, '#050606'); box(x + 13, y + 14, 5, 2, '#b7c2ba'); box(x + 23, y + 14, 5, 2, '#b7c2ba'); box(x + 18, y + 14, 4, 2, '#050606')
      const recoil = firing ? Math.sin(frame * .9) * 2 : 0
      ctx.strokeStyle = '#080a09'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 7, y + 29); ctx.lineTo(x + 1, y + 48); ctx.moveTo(x + 33, y + 29); ctx.lineTo(x + 39, y + 43 + recoil); ctx.stroke()
      // Horizontal handgun held at chest level, with a tiny muzzle flash on firing frames.
      box(x - 10, y + 40 + recoil, 19, 5, '#9aa39d'); box(x - 10, y + 37 + recoil, 11, 4, '#c5cfca'); box(x - 3, y + 44 + recoil, 5, 8, '#303a35'); if (firing && frame % 6 < 3) { ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.moveTo(x - 12, y + 42 + recoil); ctx.lineTo(x - 22, y + 37 + recoil); ctx.lineTo(x - 22, y + 47 + recoil); ctx.closePath(); ctx.fill() }
      ctx.restore()
    }
    const backdrop = (title, subtitle) => { const grad = ctx.createLinearGradient(0, 0, 0, 440); grad.addColorStop(0, '#00110e'); grad.addColorStop(1, '#010907'); box(0, 0, 800, 440, grad); for (let i = 0; i < 10; i++) { box(i * 88, 70, 70, 270, i % 2 ? '#061a14' : '#0b241b'); box(i * 88 + 10, 94, 48, 92, '#19352a') } box(0, 365, 800, 75, '#061711'); label(title, 22, 32, 19); label(subtitle, 22, 53) }
    const loop = () => { const g = game.current, k = g.keys; if (k.arrowleft || k.a) move(-1); if (k.arrowright || k.d) move(1); g.y += g.vy; g.vy += .7; if (g.y > 315) { g.y = 315; g.vy = 0 }
      if (g.mode === 'search' && g.found.size === 3 && g.x > 750) { g.mode = 'shoot'; g.x = 60; g.guards = [250, 360, 470, 575, 690].map(x => ({ x, alive: true })); tell('LEVEL 2 — HOSTILE FACILITY', 'The alarm is active. Take down all five guards.'); updateUi() }
      if (g.mode === 'shoot') { if (g.frame === undefined) g.frame = 0; g.frame++; g.bullets.forEach(b => { b.x += b.speed; b.life--; const hit = g.guards.find(h => h.alive && Math.abs(h.x - b.x) < 20); if (hit) { hit.alive = false; b.life = 0; g.targets++; updateUi() } }); g.bullets = g.bullets.filter(b => b.life > 0); if (g.frame % 48 === 0) g.guards.filter(h => h.alive).forEach(h => g.enemyBullets.push({ x: h.x, life: 150, speed: g.x < h.x ? -5 : 5 })); g.enemyBullets.forEach(b => { b.x += b.speed; b.life--; if (g.invulnerable <= 0 && Math.abs(b.x - (g.x + 20)) < 17) { b.life = 0; g.health--; g.invulnerable = 48; tell('HERO HIT', 'A hostile bullet hit you. Health decreased by 1.'); updateUi() } }); g.enemyBullets = g.enemyBullets.filter(b => b.life > 0 && b.x > -20 && b.x < 820); if (g.invulnerable > 0) g.invulnerable--; if (g.health <= 0) { g.health = 3; g.x = 60; g.ammo = 15; g.targets = 0; g.bullets = []; g.enemyBullets = []; g.guards.forEach(h => { h.alive = true }); tell('MISSION RESTARTED', 'Your health reached zero. The firefight has restarted.'); updateUi() } if (g.targets >= 5) { g.mode = 'survive'; g.x = 90; tell('LEVEL 3 — RUN!', 'You recovered the drive. Jump over the crates.'); updateUi() } }
      if (g.mode === 'survive') { g.distance += .3; if (g.distance >= 100) { g.mode = 'final'; g.x = 80; tell('LEVEL 4 — THE FINAL TRUTH', 'Walk to the sealed archive and interact three times.'); updateUi() } }
      const titles = { search: ['LEVEL 1 // INTELLIGENCE OFFICE', 'Explore the room'], shoot: ['LEVEL 2 // ENEMY FACILITY', 'Interact / fire to shoot'], survive: ['LEVEL 3 // ESCAPE', 'Jump over crates'], final: ['LEVEL 4 // THE HIDDEN ARCHIVE', 'Inspect the file'], end: ['MISSION COMPLETE', 'The truth has been uncovered'], intro: ['GOODACHARI: THE LAST MISSION', 'Press START GAME to enter the mission'] }; backdrop(...titles[g.mode]); if (g.mode === 'search') clues.forEach(([id, x, name]) => { box(x, 325, 48, 38, g.found.has(id) ? '#72877a' : '#c5c9c2'); label(g.found.has(id) ? 'FOUND' : name, x - 5, 316, 9) }); if (g.mode === 'shoot') { g.guards.forEach((h, index) => { if (h.alive) { maskedThief(h.x, 289, g.frame % 48 < 8 && index % 2 === g.frame % 2, g.frame); label('HOSTILE', h.x - 3, 276, 9) } }); g.bullets.forEach(b => box(b.x, 348, 10, 4, '#f4e7a5')); g.enemyBullets.forEach(b => box(b.x, 350, 10, 4, '#ff654f')) } if (g.mode === 'survive') box(500, 345, 34, 33, '#c17c4d'); if (g.mode === 'final') { box(540, 285, 120, 80, '#aeb8af'); label('SEALED ARCHIVE', 535, 273); maskedThief(675, 315, false, 0) } if (g.mode !== 'end') person(g.x, g.y, false, g.mode === 'shoot', g.face, g.step); animation = requestAnimationFrame(loop) }
    animation = requestAnimationFrame(loop); return () => cancelAnimationFrame(animation)
  }, [])
  const level = { intro: 'LEVEL 1 · SEARCH', search: 'LEVEL 1 · EXPLORE', shoot: 'LEVEL 2 · SHOOTOUT', survive: 'LEVEL 3 · SURVIVAL', final: 'LEVEL 4 · THE TRUTH', end: 'MISSION COMPLETE' }[ui.mode]
  const status = ui.mode === 'search' ? `CLUES ${ui.found}/3` : ui.mode === 'shoot' ? `AMMO ${ui.ammo} · TARGETS ${ui.targets}/5` : ui.mode === 'survive' ? `DISTANCE ${Math.floor(ui.distance)}%` : 'FINAL'
  const hold = key => ({ onPointerDown: () => { game.current.keys[key] = true }, onPointerUp: () => { game.current.keys[key] = false }, onPointerLeave: () => { game.current.keys[key] = false } })
  return <main id="game"><header><div className="brand">TRINETRA // FIELD OPERATIONS</div><div className="stats"><span className="pill">{level}</span><span className="pill">♥ {ui.health}</span><span className="pill">{status}</span></div></header><canvas ref={canvasRef} id="scene" width="800" height="440" /><div id="story"><strong>{story[0]}</strong><br />{story[1]}</div><div className="controls"><button {...hold('arrowleft')}>◀ LEFT</button><button onClick={jump}>▲ JUMP</button><button {...hold('arrowright')}>RIGHT ▶</button><button {...hold('arrowdown')}>▼ CROUCH</button><button className="action" onClick={interact}>INTERACT / FIRE</button><button onClick={reset}>RESTART</button></div><div id="help">PC: ← → / A-D move · E interact · Space fire/jump. Mobile: hold LEFT/RIGHT to move.</div>{(ui.mode === 'intro' || ui.mode === 'end') && <section id="overlay"><h2>{ui.mode === 'end' ? 'MISSION COMPLETE' : 'THE LAST MISSION'}</h2><p>{ui.mode === 'end' ? 'The archive exposed Rana’s identity. You completed the mission.' : 'Four connected gameplay levels: explore, shoot through the facility, survive the chase, then uncover the truth.'}</p><button className="action" onClick={reset}>{ui.mode === 'end' ? 'PLAY AGAIN' : 'START GAME'}</button></section>}</main>
}
