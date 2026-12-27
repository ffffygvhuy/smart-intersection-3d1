# Smart Intersection 3D

3D simulation of the ELE 143 traffic light controller. Serve this folder over HTTP (`python3 -m http.server`) and open it in a browser.

- `logic.js`: the controller equations from the proposal. Check with `node tools/test-logic.mjs`.
- `circuit.js`: the team's Tinkercad circuit, hole by hole, with a small solver. Check with `node tools/test-circuit.mjs`.
- `tinker.js`: that circuit in 3D.
- `street.js`, `traffic.js`: the intersection, cars and pedestrians.
- `board.js`: the breadboard for the report's design. Wiring is block level, not pin exact.
- `tools/convert.mjs`: how the models were made from [OpenROUTS3D](https://github.com/sneumeier/OpenROUTS3D).

## Model credits (CC BY; recoloured, rescaled, some simplified)

- SEAT León: Scopia Visual Interfaces Systems, s.l. (http://www.scopia.es)
- Peugeot 308, Renault Scénic: Emmanuel Puybaret / eTeks and Scopia
- Ford Focus: Ruff, simplified by Emmanuel Puybaret / eTeks
- VW New Beetle: katorlegaz collection, author not named in the source
- Ambulance: Poly by Google
