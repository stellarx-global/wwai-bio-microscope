---
name: ngss-microscopy-lab
description: Find real calibrated optical biology microscope slides from Wwai Bio, inspect magnification layers and micron scale bars, and build observation prompts or NGSS-aligned lab worksheets grounded in real specimens.
---

# Wwai Bio Microscopy Lab Workflow

When a user asks for real microscope slides, cellular structure examples, histology imagery, or NGSS life science lab worksheets:

1. Call `search_microscope_slides` with `ngss_code` (for example `MS-LS1-2` or `HS-LS1-4`), `category`, or organism `query`.
2. Call `inspect_microscope_slide` on the best matching slide `slug` to retrieve exact magnification layers, `px_per_um` calibration, and render the interactive viewer where supported.
3. Call `get_biology_observation_guide` when the user wants guided classroom prompts or an explanation walkthrough linked to that slide.
4. Ground all structural claims and micron scale estimates strictly in the returned slide metadata and link back to the returned `slide_url` on `wwaibio.com`. Never fabricate slide records or offer medical diagnoses.
