#!/bin/sh
set -eu

[ $# -eq 2 ] || { echo "usage: $0 <version> <SHA256SUMS>" >&2; exit 2; }

version=$1
sums=$2
base="https://github.com/piyushdotcomm/oxidise/releases/download/v$version"

sha() {
  file="oxidise-v$version-$1.tar.gz"
  hash=$(awk -v f="$file" '$2 == f || $2 == "*" f { print $1 }' "$sums")
  [ -n "$hash" ] || { echo "no sha256 for $file in $sums" >&2; exit 1; }
  echo "$hash"
}

mac_arm=$(sha aarch64-apple-darwin)
mac_x64=$(sha x86_64-apple-darwin)
linux_arm=$(sha aarch64-unknown-linux-gnu)
linux_x64=$(sha x86_64-unknown-linux-gnu)

cat <<EOF
class Oxidise < Formula
  desc "Migrate apps to Rust one piece at a time, checked against recorded behavior"
  homepage "https://oxidise.dev"
  license "MIT"

  on_macos do
    on_arm do
      url "$base/oxidise-v$version-aarch64-apple-darwin.tar.gz"
      sha256 "$mac_arm"
    end
    on_intel do
      url "$base/oxidise-v$version-x86_64-apple-darwin.tar.gz"
      sha256 "$mac_x64"
    end
  end

  on_linux do
    on_arm do
      url "$base/oxidise-v$version-aarch64-unknown-linux-gnu.tar.gz"
      sha256 "$linux_arm"
    end
    on_intel do
      url "$base/oxidise-v$version-x86_64-unknown-linux-gnu.tar.gz"
      sha256 "$linux_x64"
    end
  end

  def install
    bin.install "oxidise"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/oxidise --version")
  end
end
EOF
