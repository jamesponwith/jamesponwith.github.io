#!/bin/sh
# Checks the film, then writes film.wasm beside this file. Needs Blood (blood-lang.org) and wasm-ld, which Rust ships too.
set -eu
cd "$(dirname "$0")"
if ! command -v wasm-ld >/dev/null; then
    PATH="$PATH:$(dirname "$(find "$HOME/.rustup/toolchains" -path '*gcc-ld/wasm-ld' 2>/dev/null | sort | tail -1)")"
    export PATH
fi
blood check && blood test
# WASM_CC: a Clang with a WebAssembly backend, when the default one (Apple's) has none.
[ -z "${WASM_CC:-}" ] || export BLOOD_CC="$WASM_CC"
blood build film --target wasm32-unknown-unknown --emit cdylib --opt 3 -o film.wasm
if LC_ALL=C grep -aFq "$HOME/" film.wasm; then echo "film.wasm contains a local path" >&2; exit 1; fi
wc -c film.wasm
