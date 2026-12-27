#!/usr/bin/env bash
# Prepare a development runtime: the locked Protos release with the bundled
# .protos files (library, tools, examples) of one exact Protos commit.
#
# Development only. The result is not an official distribution: it is never an
# input of the images. A commit that changes the native executable is refused,
# because replacing files cannot apply that change.
set -euo pipefail
export LC_ALL=C
root=$(cd -- "$(dirname -- "$0")/.." && pwd)
output=$root/.prepared/runtime
lock=$root/protos-runtime.lock.json
archive=$root/dist-input/protos-native.zip
revision=
fail() { printf 'PROTOS_RUNTIME_OVERLAY=FAIL %s\n' "$*" >&2; exit 1; }
while (($#)); do
    case $1 in
        --revision) (($# >= 2)) || fail "missing value for $1"; revision=$2; shift 2 ;;
        *) fail "unknown option: $1" ;;
    esac
done
[[ $revision =~ ^[0-9a-f]{40}$ ]] || fail 'the revision must be a full lowercase 40-hex Protos commit'
for tool in curl diff jq sha256sum tar unzip; do
    command -v "$tool" >/dev/null || fail "missing tool: $tool"
done

version=$(jq -er .runtimeVersion "$lock")
base=$(jq -er .sourceRevision "$lock")
checksum=$(jq -er .archiveSha256 "$lock")
name=protos-$version-native-linux-x86_64

mkdir -p -- "$root/.prepared"
work=$(mktemp -d -- "$root/.prepared/.runtime.work.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
download() { curl --fail --silent --show-error --location --proto '=https' --retry 3 --output "$1" "$2"; }

# The official release: the local archive when it is the locked one.
if ! echo "$checksum  $archive" | sha256sum --check --status 2>/dev/null; then
    archive=$work/native.zip
    download "$archive" "https://github.com/protoslang/protos/releases/download/v$version/$name.zip"
    echo "$checksum  $archive" | sha256sum --check --status || fail 'release archive checksum mismatch'
fi
unzip -q "$archive" -d "$work/unpacked"
runtime=$work/unpacked/$name
[[ -d $runtime ]] || fail "the archive lacks $name"

# Everything that decides the native executable, besides the .protos files.
native=(pom.xml toolchain.json src/main scripts/build scripts/package-core-resources.xml
    scripts/native-generate-init-args.sh)
source_tree() {
    local commit=$1 tree=$work/$2 path paths=()
    for path in protos "${native[@]}"; do paths+=("protos-$commit/$path"); done
    download "$tree.tgz" "https://codeload.github.com/protoslang/protos/tar.gz/$commit"
    mkdir "$tree"
    tar -xzf "$tree.tgz" -C "$tree" --strip-components=1 "${paths[@]}"
    # The project version changes in every commit; only its first line does.
    sed -i '0,/<version>.*<\/version>/s///' "$tree/pom.xml"
}
source_tree "$base" base & base_job=$!
source_tree "$revision" target & target_job=$!
wait "$base_job" || fail "cannot read the sources of $base"
wait "$target_job" || fail "cannot read the sources of $revision"

# frontend-seed.bin only makes the Protos build faster.
changed=
for path in "${native[@]}"; do
    changed+=$(cd "$work" && diff -rq -x '*.md' -x frontend-seed.bin "base/$path" "target/$path" || true)
done
if [[ -n $changed ]]; then
    printf '%s\n' "$changed" >&2
    fail "$revision changes the native executable: build it in the Protos repository and pass PROTOS=<path>"
fi

[[ -z $(find "$work/target/protos" -type l) ]] || fail 'the sources contain a symlink'
for directory in "$runtime"/protos/*/; do
    part=$(basename -- "$directory")
    [[ -d $work/target/protos/$part ]] || fail "$revision lacks protos/$part"
    rm -rf -- "$directory"
    cp -R -- "$work/target/protos/$part" "$runtime/protos/$part"
done
chmod 0755 "$runtime/bin/protos" "$runtime/libexec/protos-native"

# SHA256SUMS lists the replaced files; OVERLAY.txt says what they are now.
rm -f -- "$runtime/SHA256SUMS"
library=$(cd "$work" && diff -rq base/protos/lib target/protos/lib || true)
printf 'development_only=true\nbase_version=%s\nbase_revision=%s\noverlay_revision=%s\n' \
    "$version" "$base" "$revision" > "$runtime/OVERLAY.txt"

rm -rf -- "$output"
mv -T -- "$runtime" "$output"
[[ -z $library ]] || printf '%s\n' "$library"
printf 'PROTOS_RUNTIME_OVERLAY=PREPARED release=%s revision=%s\nuse: PROTOS=%s\n' \
    "$version" "$revision" "$output/bin/protos"
