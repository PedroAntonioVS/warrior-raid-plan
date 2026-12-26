#!/bin/bash
# Monta o simulador do WoWSims em uma pasta. Uso: log/sim/montar.sh /caminho/wowsims
# Precisa de git, Go e Python com pip. Usa só o GitHub: o proxy de módulos do Go costuma estar bloqueado.
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"; D="${1:?informe a pasta}"; mkdir -p "$D"; cd "$D"
[ -d wf ] || git clone -q --depth 1 https://github.com/wowsims/forever wf
V=$(awk '$1=="google.golang.org/protobuf"{print $2}' wf/go.mod)
[ -d protobuf-go ] || git clone -q --depth 1 -b "$V" https://github.com/protocolbuffers/protobuf-go
python3 -c 'import grpc_tools' 2>/dev/null || pip install -q --break-system-packages grpcio-tools
export GOPROXY=off
(cd protobuf-go && go build -o "$D/bin/protoc-gen-go" ./cmd/protoc-gen-go)
cd wf
PATH="$PATH:$D/bin" python3 -m grpc_tools.protoc -I=./proto --go_out=./sim/core ./proto/*.proto
go mod edit -replace "google.golang.org/protobuf=$D/protobuf-go"
mkdir -p cmd/zsim && cp "$AQUI/main.go" cmd/zsim/main.go
GOFLAGS=-mod=mod go build --tags=with_db -o "$D/zsim" ./cmd/zsim
git log -1 --format='pronto: wowsims/forever %h de %cs'
