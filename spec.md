# Battle Royale 3D

## Current State
Partial 2D game frontend was being built. Rebuilding as full 3D.

## Requested Changes (Diff)

### Add
- Full 3D third-person battle royale game using React Three Fiber + drei
- PUBG-style visuals: third-person over-the-shoulder camera, 3D terrain, buildings, trees
- Player character: capsule body with PUBG-style military outfit colors (olive/khaki)
- AI enemies: 20 bots with similar character models in red/enemy colors
- WASD movement, mouse look, left-click to shoot
- Weapons: rifle, pistol rendered as 3D boxes in hand
- Shrinking zone (storm wall): large transparent magenta cylinder shrinking over time
- Loot crates scattered on terrain
- HUD overlay: health/armor bars, kill count, alive count, zone timer, minimap, ammo, weapon slots
- Menu screen and game-over screen
- Neon cyber dark UI theme (cyan + magenta, dark panels)

### Modify
- Replace any 2D canvas code with 3D Three.js/R3F scene

### Remove
- All previous 2D canvas game code

## Implementation Plan
1. Install @react-three/fiber, @react-three/drei via package.json
2. Build 3D scene: terrain plane, buildings (boxes), trees (cylinders+cones), lighting
3. Player component with third-person camera, WASD movement, mouse aim
4. Enemy AI bots with chase/shoot behavior
5. Bullet system with raycasting or fast-moving spheres
6. Storm zone as shrinking cylinder
7. HUD React overlay on top of canvas
8. Menu + game-over screens
