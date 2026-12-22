#!/bin/sh
# Fetch the official schemas that tests/interop_external.py uses, at fixed versions: sh tests/interop_schemas.sh DIR
set -e
mkdir -p "$1"; cd "$1"
get() { # repository, folder, commit, paths
  [ -d "$2/.git" ] || { git init -q "$2"; git -C "$2" remote add origin "https://github.com/$1"; }
  git -C "$2" sparse-checkout set --no-cone $4
  git -C "$2" fetch -q --depth 1 --filter=blob:none origin "$3"
  git -C "$2" checkout -q FETCH_HEAD
}
get gbif/rs.gbif.org rs.gbif.org 0d5b4559eb07adf456355bebba8bbeaf61416719 "/schema/*.xsd /schema/eml-2.2.0/"
get gbif/eml-profile eml-profile 534550cec0c2034ccd078df85c996413aae8fa1d "/*.xsd"
get tdwg/dwc dwc 76780447b293d5146f777eb83400c827a1c31dab "/docs/text/ /docs/xml/"
get oat-sa/qti-sdk qti-sdk 41325f879b8aa5a192c17667c1f127f576ffd437 "/src/qtism/data/storage/xml/schemes/"
