#!/usr/bin/env bash
# Writes bench/cu_report.md from bench/cu_values.txt. The numbers are synthetic:
# edit cu_values.txt in a pull request to make the benchmark comment show a delta.
set -euo pipefail
cd "$(dirname "$0")/.."
{
  echo "| Instruction | Avg CUs |"
  echo "| ----------- | ------- |"
  while read -r name cus; do
    [ -n "$name" ] && echo "| $name | $cus |"
  done < bench/cu_values.txt
  echo
  echo "*Generated: $(date -u +%F)*"
} > bench/cu_report.md
