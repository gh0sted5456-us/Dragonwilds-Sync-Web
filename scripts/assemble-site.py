"""Assemble the Pages artifact from this checkout. Use a fresh output folder."""
from pathlib import Path
from shutil import copyfile, copytree, rmtree
import json

root = Path(__file__).resolve().parents[1]
site = root / "_site"
assets = site / "assets"
if site.is_symlink() or site.resolve() != site:
    raise SystemExit("Refusing a redirected Pages output directory.")
if site.exists():
    if not (site / ".nojekyll").is_file():
        raise SystemExit("Expected a generated Pages directory at _site.")
    rmtree(site)

copytree(root / "website", site)
copytree(root / "help", site / "help")
renderer = root / "renderer" / "assets"
for folder in ("help", "navigation", "rsdw-toolkit", "flags", "platforms"):
    copytree(renderer / folder, assets / folder, dirs_exist_ok=True)
for filename in ("application-icon.png", "world-selection-background.png"):
    copyfile(renderer / filename, assets / filename)
copyfile(renderer / "singleplayer-banner.png", assets / "hero-banner.png")
for filename in ("world-builder-presets.json", "platform-registry.json"):
    copyfile(root / "resources" / filename, assets / filename)
(assets / "server-build.json").write_text(json.dumps({
    "available": False, "appid": "4019830", "branch": "public", "buildid": "",
    "source": "Website static fallback",
}), encoding="utf-8")

# Legacy guides still reference these combined bundles. Keep the V3 changelog
# and exact placards with those guides. Downloads resolve live releases separately.
for target, sources in {
    "styles.css": ["placards.css", "placard-detail-popovers.css", "placard-enhancements.css", "home-demo.css"],
    "script.js": ["placards.js", "placard-enhancements.js", "platform-assets.js", "server-build.js"],
}.items():
    with (site / target).open("ab") as bundle:
        for source in sources:
            bundle.write(("\n\n/* " + source + " */\n").encode())
            bundle.write((site / source).read_bytes())
(site / ".nojekyll").touch()
