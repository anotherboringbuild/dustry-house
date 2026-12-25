# Dustry house

A website for a two-storey, four-bedroom hillside home with a guest unit: concrete on the ground floor, timber above.

- `public/index.html` is the landing page.
- `public/plans.html` shows the charcoal floor plans and the architecture drawings (`public/plans/`).
- `public/model/` is the 3D walkthrough. `house.bin` holds the house, `relief.bin` the surface detail loaded after it, and `trees.bin` the optional trees.
- `server.js` serves the site. It needs Node 18 or later and no packages.

Run it with `npm start`, then open http://localhost:3000.

This is a design concept. Sizes are estimates and need checking on site before anyone builds.
