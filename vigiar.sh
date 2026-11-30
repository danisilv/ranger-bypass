#!/usr/bin/env bash
# O agy se recusa a esperar com sleep dentro da sessão. Aqui a espera fica do lado de fora:
# a cada 10 s o laço chama o agy para UMA verificação da página (passo.txt).
# Uso: ./vigiar.sh   (Ctrl+C para parar). O Chrome precisa estar aberto na porta 9222.
cd "$(dirname "$0")" || exit 1
PROMPT="$(cat passo.txt)"
while true; do
  agy --mode auto -p "$PROMPT"
  sleep 10
done
