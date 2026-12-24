# Asteroids VR Next

Spin-off of [3D VR Asteroids](https://github.com/DoctorEvo/asteroids-vr)
with a scalable simulation core. Same cockpit, controls, and feel;
different bookkeeping underneath.

## Stage 1 — player-centred core (current)

- The ship never moves: it sits at the origin and every other object
  (rocks, bullets, saucer, particles) is stored as position/velocity
  **relative to the ship**, in inertial axes that never rotate with it.
- Thrust accelerates the world the other way: when the ship's velocity
  changes by dv, every relative velocity changes by -dv.
- Hyperspace shifts the whole field by -jump instead of moving the ship.
- Fixed-timestep simulation (90 Hz), rendering decoupled.
- Deterministic seeded RNG: the field is reproducible from a seed,
  which a second player can later share to generate the identical field.

Why: float precision is densest near the origin, exactly where the
player is; and relative state is what multiplayer peers exchange, so
formation flying and large distances stop fighting the architecture.

## Roadmap

1. **Player-centred core, single-player parity** ← here
2. Bot second ship through a network-shaped interface, with simulated latency
3. Real 2-player co-op (WebRTC peer-to-peer, room code, shared seed)
4. Persistent layer: claims, miners, idle progression between sessions
5. Strategic layer: transfers between fields, contested claims, trade

## Play

Open the GitHub Pages URL in Quest Browser and tap ENTER VR.
Right trigger shoots, left trigger is ventral thrust, left stick is
forward/reverse/strafe, grip + twist/tilt right controller steers.
In-cockpit toggles upper left (lead pip, wireframe), EXIT VR upper right.
