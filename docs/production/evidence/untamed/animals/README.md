# Wildlife inspection

WebKit High at 390 × 844. These are separate local diagnostic hunts using the existing encounter fixture, on the phase05 inspection course. Use the recorded [species, pose times and visibility fields](observations.json) to distinguish scheduled wildlife from diving hazards. The full migration and solo film are separate.

* [Mallard](mallard-animal.jpg) and [deer](deer-animal.jpg) both entered the observation window. They can be small against the water or trees.
* [Crane approach](crane-02.jpg), [mid-flight](crane-06.jpg) and [departure](crane-11.jpg) show the flight across the river, seed 48.
* The [eagle approach](eagle-02.jpg) at seed 286 and [earlier inspection](early-eagle-03.jpg) at seed 799 did not meet the leader observation bounds in these samples. The flying group in the low-goose warning is a gameplay hazard. We did not count that as an eagle sighting.
* The left-bank fixture found seed 363. The observation window includes [samples three](left-eagle-03.jpg), [four](left-eagle-04.jpg) and [five](left-eagle-05.jpg). The bird can be hard to distinguish against rock and adjoining trees. Neither the fixture selection nor the 85 m diagnostic approach changes ordinary encounters or the player's discovery logic.

Run these after setting W as in [the reproduction notes](../REPRODUCE.md).

```sh
run_portrait "$W/candidate" "$W/animals" living webkit high jpeg only=mallard only=crane only=deer only=eagle
run_portrait "$W/candidate" "$W/flight" living webkit high jpeg encounter-motion short-motion only=crane only=eagle
run_portrait "$W/candidate" "$W/early" living webkit high jpeg encounter-motion short-motion raptor-entry only=eagle
run_portrait "$W/candidate" "$W/left" living webkit high jpeg encounter-motion short-motion left-bank only=eagle
```

A combined 85 m left-bank search had no matching collision-free fixture in the scripted search range. The ordinary 43 m left-bank search succeeded. These are constrained observations. There is no inference that every incidental animal is seen, or that every real hunt uses these fallback models.
