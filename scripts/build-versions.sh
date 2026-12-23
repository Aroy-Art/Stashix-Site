#!/usr/bin/env bash
# Build the whole site with versioned docs: the current checkout at the site
# root ("Latest"), and every `v*` tag under /<tag>/ (e.g. /v0.1.0/). Tag the
# docs repo with the same name as the app release to publish its docs.
#
# Every build gets the same generated version list, so the navbar's Version
# menu shows all releases even on old ones. Tag builds are marked archived:
# the banner links to the same page in the latest docs, and they are served
# with `X-Robots-Tag: noindex` so search engines only index the latest.
# Only the docs are versioned: see prune_to_docs.
#
# Tags may point at commits older than this script, so the versioning pieces
# come from the current checkout, not the tag: the shared config below (which
# overrides the tag's hugo.yaml) and the files in OVERLAY.
#
# Usage: SITE_URL=https://stashix.net/ scripts/build-versions.sh [public-dir]
set -euo pipefail

SITE_URL="${SITE_URL:-https://stashix.net/}"
SITE_URL="${SITE_URL%/}/"
ROOT="$(git rev-parse --show-toplevel)"
if [[ ! -d "$ROOT/node_modules" ]]; then npm ci --prefix "$ROOT" --no-audit --no-fund; fi
OUT="$(realpath -m "${1:-public}")"
WORK="$(mktemp -d)"

worktrees=()
cleanup() {
  for wt in "${worktrees[@]}"; do git -C "$ROOT" worktree remove --force "$wt" || true; done
  rm -rf "$WORK"
}
trap cleanup EXIT

mapfile -t tags < <(git -C "$ROOT" tag -l 'v*' --sort=-v:refname)

# Copied from the current checkout into every tag before it is built.
OVERLAY=(
  layouts/_partials/version-banner.html
  layouts/_partials/stashix/version-switcher.html
  assets/css/versions.css
)

# The version menu, shared by every build. With no tags there is nothing to
# switch between, so the menu is left out. Root-relative links like
# `/docs/x/` resolve to the page, so they stay inside a versioned build.
versions="$WORK/versions.yaml"
{
  echo "markup:"
  echo "  goldmark:"
  echo "    renderHooks:"
  echo "      link:"
  echo "        useEmbedded: always"
  echo "params:"
  echo "  version_menu: Version"
  echo "  version_menu_pagelinks: true"
  if ((${#tags[@]})); then
    echo "  versions:"
    echo "    - { version: latest, name: Latest, url: \"$SITE_URL\" }"
    echo "    - { name: \"---\" }"
    for t in "${tags[@]}"; do
      # The tag's date: the release date for the sidebar switcher.
      d=$(git -C "$ROOT" for-each-ref --format='%(creatordate:short)' "refs/tags/$t")
      echo "    - { version: \"$t\", name: \"$t\", date: \"$d\", url: \"$SITE_URL$t/\" }"
    done
  fi
} >"$versions"

# build <source dir> <base URL> <destination> <extra config file>
build() {
  local src="$1" base="$2" dest="$3" extra="$4"
  (
    cd "$src"
    env -u HUGO_MODULE_REPLACEMENTS GOWORK=off HUGO_MODULE_WORKSPACE=off \
      hugo --cleanDestinationDir --gc --minify --environment production \
      --printPathWarnings \
      --config "hugo.yaml,$versions,$extra" \
      --baseURL "$base" --destination "$dest"
    # Always the current purge script: older ones dropped rules still in use.
    node "$ROOT/scripts/purge-css.mjs" "$dest"
  )
}

# Only the docs are versioned. A tag build keeps its docs (and the assets
# they use) and drops the landing page, blog and taxonomy pages; their URLs
# under /<tag>/ redirect to the latest site instead.
# prune_to_docs <tag source dir> <tag output dir> <tag>
prune_to_docs() {
  local src="$1" dest="$2" t="$3" name
  local redirects="$OUT/_redirects"
  printf '\n# %s: only the docs are versioned (scripts/build-versions.sh)\n' "$t" >>"$redirects"
  printf '/%s / 302\n/%s/ / 302\n' "$t" "$t" >>"$redirects"
  # Every top-level content section but docs, and Hugo's default taxonomies.
  for name in $(find "$src/content" -mindepth 1 -maxdepth 1 -type d ! -name docs -printf '%f\n') categories tags; do
    rm -rf "${dest:?}/$name" "$dest/_print/$name"
    printf '/%s/%s/* /%s/:splat 302\n' "$t" "$name" "$name" >>"$redirects"
  done
  rm -f "$dest"/{index.html,index.md,index.xml,llms.txt,sitemap.xml,robots.txt,404.html}
}

echo "==> Latest -> $SITE_URL"
latest="$WORK/latest.yaml"
printf 'params:\n  version: latest\n' >"$latest"
build "$ROOT" "$SITE_URL" "$OUT" "$latest"

for t in "${tags[@]}"; do
  echo "==> $t -> $SITE_URL$t/"
  wt="$WORK/src-$t"
  git -C "$ROOT" worktree add --detach --quiet "$wt" "$t"
  worktrees+=("$wt")
  for f in "${OVERLAY[@]}"; do
    mkdir -p "$wt/$(dirname "$f")"
    cp -f "$ROOT/$f" "$wt/$f"
  done
  cfg="$WORK/$t.yaml"
  printf 'params:\n  version: "%s"\n  archived_version: true\n  url_latest_version: "%s"\n' "$t" "$SITE_URL" >"$cfg"
  build "$wt" "$SITE_URL$t/" "$OUT/$t" "$cfg"
  # Cloudflare Pages only reads these at the site root.
  rm -f "$OUT/$t/_headers" "$OUT/$t/_redirects"
  prune_to_docs "$wt" "$OUT/$t" "$t"
  printf '\n/%s/*\n  X-Robots-Tag: noindex\n' "$t" >>"$OUT/_headers"
done
