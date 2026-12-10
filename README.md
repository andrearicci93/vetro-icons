# Vetro icons

Pictures for the tiles of [Vetro](https://github.com/andrearicci93/vetro)'s launcher, the one that replaces Samsung Home on a
Samsung TV. Samsung draws most devices on an HDMI input with the same generic picture (a PlayStation 5 gets the "Game" one); here
are pictures for the devices people plug in: consoles, streaming boxes, sound systems, PCs.

In the Vetro dashboard, **Launcher → Tiles → Names and pictures**, a tile of the row gets **Choose from the library**: the icons whose
names match the tile's name come first. The dashboard downloads the chosen PNG from this repository and hands it to Vetro on the TV
like a picture you upload yourself, so the TV needs no internet access and nothing changes until you choose.

## Format

- `icons/<id>.png`: 256 x 256 PNG, a white mark on a transparent background. The launcher puts it on its own glass tile, like the
  HDMI pictures it already has.
- `index.json`: the list Vetro reads (`format: "vetro-icon-index"`, `version: 1`). For each icon: `id`, `label`, `group`, `file`,
  `sha256` of the file, `size`, `keywords` (lowercase words or phrases matched as whole words against a tile's name; the longest
  match ranks first), `source` and `license`.
- `icons.source.json` and `src/`: what the icons are made from. `index.json` and `icons/` are generated: do not edit them by hand.

The list is not signed. A file only ever becomes a picture on a tile, and Vetro accepts it only as a PNG of 32 to 1024 pixels and up
to 512 KB, as it does with an upload.

## Adding an icon

1. Put an SVG in `src/` whose license allows it (CC0, MIT or similar; say where it comes from in `NOTICES.md`). No pictures taken
   from a TV's firmware or from Samsung.
2. Add an entry to `icons.source.json` (`id`, `label`, `group`, `svg`, `from`, `keywords`).
3. `node scripts/build.cjs` (needs `rsvg-convert`, from librsvg), then `node scripts/check.cjs`.
4. Open a pull request with the SVG, the entry and the generated files. CI runs the check.

## Trademarks

The names and logos of devices and services are trademarks of their owners, used here only to show which device is on an input of
your own TV; nothing here is affiliated with them. An owner who wants an icon removed can open an issue: it is taken out. See
`NOTICES.md`.
