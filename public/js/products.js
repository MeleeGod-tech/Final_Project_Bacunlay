(function () {
  "use strict";

  // Keep every checkout-related amount in one place so later phases use the same values.
  window.CONFIG = Object.freeze({
    currencyCode: "PHP",
    currencySymbol: "₱",
    taxRate: 0.12,
    shippingFee: 150,
    promoCodes: {
      NEEDLE10: { type: "percent", value: 10 },
      SIDEA150: { type: "fixed", value: 150 }
    }
  });

  // All products and artists below are fictional examples made for this project.
  window.PRODUCTS = [
    {
      id: "after-the-rain-vinyl",
      name: "After the Rain",
      creator: "The Soft Signals",
      category: "vinyl",
      categoryLabel: "Vinyl record",
      description: "Warm guitar lines and patient grooves for slow afternoons.",
      price: 1250,
      artClass: "art-after-rain",
      artLabel: "Deep blue vinyl record with a warm orange center label",
      badge: "Staff pick"
    },
    {
      id: "blue-hour-vinyl",
      name: "Blue Hour Radio",
      creator: "Mira Sol",
      category: "vinyl",
      categoryLabel: "Vinyl record",
      description: "A gentle, late-night collection made for the last train home.",
      price: 1380,
      artClass: "art-blue-hour",
      artLabel: "Indigo record sleeve with a pale blue moon",
      badge: "New arrival"
    },
    {
      id: "paper-moons-vinyl",
      name: "Paper Moons",
      creator: "June Arcade",
      category: "vinyl",
      categoryLabel: "Vinyl record",
      description: "Bright indie-pop melodies pressed for a full album listen.",
      price: 1190,
      artClass: "art-paper-moons",
      artLabel: "Cream record sleeve with a terracotta paper moon"
    },
    {
      id: "night-bus-cd",
      name: "Night Bus Sessions",
      creator: "The Glass Satellites",
      category: "cds",
      categoryLabel: "CD collection",
      description: "A six-song set with a little glow for the ride home.",
      price: 550,
      artClass: "art-night-bus",
      artLabel: "Silver compact disc with a navy and copper sleeve",
      badge: "Staff pick"
    },
    {
      id: "small-hours-cd",
      name: "Songs for Small Hours",
      creator: "Eli North",
      category: "cds",
      categoryLabel: "CD collection",
      description: "Soft piano sketches and room-sized arrangements.",
      price: 620,
      artClass: "art-small-hours",
      artLabel: "Pale green compact disc and minimal sleeve"
    },
    {
      id: "quiet-hours-headphones",
      name: "Quiet Hours",
      creator: "Current Studio",
      category: "headphones",
      categoryLabel: "Headphones",
      description: "Comfortable over-ear listening for long album sides.",
      price: 2950,
      artClass: "art-quiet-hours",
      artLabel: "Charcoal over-ear headphones on a warm neutral background",
      badge: "Listening gear"
    },
    {
      id: "studio-one-headphones",
      name: "Studio One",
      creator: "Current Studio",
      category: "headphones",
      categoryLabel: "Headphones",
      description: "A light, closed-back pair for focused everyday listening.",
      price: 3450,
      artClass: "art-studio-one",
      artLabel: "Sand-colored studio headphones on a muted blue background"
    },
    {
      id: "signal-turntable",
      name: "Signal Turntable",
      creator: "Current Studio",
      category: "turntables",
      categoryLabel: "Turntable",
      description: "A simple belt-drive design for starting a vinyl ritual.",
      price: 8900,
      artClass: "art-signal-turntable",
      artLabel: "Minimal charcoal turntable with a blue vinyl record",
      badge: "Listening gear"
    },
    {
      id: "listening-club-tote",
      name: "Listening Club Tote",
      creator: "Needle & Current",
      category: "merch",
      categoryLabel: "Merchandise",
      description: "A sturdy everyday carry-all for records and small finds.",
      price: 480,
      artClass: "art-listening-tote",
      artLabel: "Canvas tote bag with a simple N and C mark"
    }
  ];
}());
