---
title: "Apps"
subtitle: "Things I've built that anyone can use"
description: "Arc Theory, a golf swing analyzer, and Race Kiroku, an ultra race season planner, plus a few smaller tools."
image: "/images/abstract-11.jpg"
cover:
  image: "/images/abstract-11.jpg"
  alt: "Warm abstract gradient"
metadata:
  - text: "All free to use"
headerstyle: "text"
layout: "apps"
url: "/projects/"
---

Most of what I build starts as something I wanted for myself. These two grew past that and now run in public, so help yourself.

## Arc Theory

**[golf.naoko.dev](https://golf.naoko.dev/)**

Film one golf swing on your phone and upload it. Arc Theory tracks your body through every frame, finds address, takeaway, the top and impact from the path of your hands, and measures tempo, hip slide, head sway and early extension. Each reading gets compared against about a thousand tour pro swings measured the same way, and the ones sitting furthest outside the typical range come back first, each with a plain-language fix.

It won't tell you about club path or 3D rotation. A single phone camera can't see those honestly, so it doesn't try.

Python with MediaPipe for the pose estimation, a small web app on top, and a Japanese version alongside the English one. Still a prototype, so take the numbers as a nudge rather than a verdict.

## Race Kiroku

**[racekiroku.com](https://racekiroku.com/)**

A season planner for ultrarunners. Races move through a pipeline from considering to registered to completed, and a lottery you didn't get into stays in your history, so you can roll that race forward and try again next year. The calendar warns you when two races sit too close together for recovery. You can pull your history in from Strava, UltraSignup and UTMB Index, keep race-specific gear and drop bag lists, and track how far along you are toward all 50 states.

FastAPI, SQLModel and SQLite underneath, Vue straight from a CDN with no build step on top. Free account, no card.

The rest of the code lives on [GitHub](https://github.com/naoko).
