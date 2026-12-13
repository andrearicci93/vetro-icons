# Vetro icons

Pictures for the tiles of [Vetro](https://github.com/andrearicci93/vetro)'s launcher, the one that replaces Samsung Home on a
Samsung TV. Samsung draws most devices on an HDMI input with the same generic picture (a PlayStation 5 gets the "Game" one); here
are pictures for the devices people plug in (consoles, streaming boxes, sound systems, PCs) and for the best-known video and music apps.

In the Vetro dashboard, **Launcher → Row**, pick a tile, and under **Picture** press **Choose from the icon library**: the icons whose
names match the tile's name come first, then every pack, group by group. The dashboard downloads the chosen PNG from this repository
and hands it to Vetro on the TV like a picture you upload yourself, so the TV needs no internet access and nothing changes until you
choose.

To dress the whole row at once, **Launcher → Row → Icon library → Find icons** lists the icon of the same name for every tile and input,
from the pack you pick; untick what you want to keep, then press **Use**.

## Packs

The icons come in packs, one folder each under `packs/`. A pack is a set that looks the same throughout: one style, one hand or one
source. Several packs can have an icon for the same device; you pick the one that fits your row.

| Pack | Folder | Icons |
| --- | --- | --- |
| Vetro | `packs/vetro/` | Logos of devices and apps and device pictures, white on transparent, from Simple Icons, Bootstrap Icons, Tabler Icons and Phosphor (the TV picture is the one Vetro's launcher draws), plus a few drawn for the pack |

## Format

- `packs/<pack>/pack.json`: the pack's `id` (its folder name), `name`, `description`, `author` and, if it has one, `homepage`.
- `packs/<pack>/icons.source.json` and `packs/<pack>/src/`: what the pack's icons are made from.
- `packs/<pack>/icons/<id>.png`: 256 x 256 PNG. The launcher puts it on its own glass tile, like the HDMI pictures it already has, so a
  mark on a transparent background looks best.
- `index.json`: the list Vetro reads (`format: "vetro-icon-index"`, `version: 2`). `packs` lists the packs; `icons` has, for each
  icon: `pack`, `id`, `label`, `group`, `file`, `sha256` of the file, `size`, `keywords` (lowercase words or phrases matched as whole
  words against a tile's name; the longest match ranks first), `apps` when the icon is for an app (its Tizen app ids, such as
  `org.tizen.netflix-app`: an app tile with one of them gets the icon first, whatever its name), `source` and `license`.

`index.json` and the `icons/` folders are generated: do not edit them by hand. The list is not signed. A file only ever becomes a
picture on a tile, and Vetro accepts it only as a PNG of 32 to 1024 pixels and up to 512 KB, as it does with an upload.

## Adding an icon to a pack

1. Put the drawing in the pack's `src/`, under a license that allows it (CC0, MIT or similar), and say where it comes from in the
   pack's `NOTICES.md`. No pictures taken from a TV's firmware or from Samsung.
2. Add an entry to the pack's `icons.source.json`: `id`, `label`, `group`, `from` (one of the pack's `sources`), `keywords`, `apps` for an app's icon (optional), and
   either `svg` (drawn white and fitted into the square) or `png` (used as it is, already 256 x 256).
3. `node scripts/build.cjs` (needs `rsvg-convert`, from librsvg, for SVG entries), then `node scripts/check.cjs`.
4. Open a pull request with the drawing, the entry and the generated files. CI runs the check.

## Making a new pack

A pack is the place for many icons drawn alike, for instance a full set of consoles and streaming boxes in one style of your own.

1. Make `packs/<id>/` (lowercase letters, digits and `-`) with a `pack.json`, an `icons.source.json` with a `sources` entry for
   where the drawings come from, a `src/` folder and a `NOTICES.md` with their licenses.
2. Add the icons as above, build, check, and add a row to the table in this file.
3. Open a pull request. Ids only need to be unique inside a pack.

## Trademarks

The names and logos of devices and services are trademarks of their owners, used here only to show which device is on an input of
your own TV; nothing here is affiliated with them. An owner who wants an icon removed can open an issue: it is taken out. See
`NOTICES.md`.
