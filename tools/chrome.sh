#!/bin/bash
# TRY: soft, lava
args=(); for a in "$@"; do [[ "$a" == --use-angle=* ]] || args+=("$a"); done
common=(--disable-gpu-compositing --disable-gpu-rasterization --disable-accelerated-2d-canvas --disable-gpu-watchdog)
if [[ "$TRY" == *lava* ]]; then export VK_DRIVER_FILES=$(ls /usr/share/vulkan/icd.d/lvp_icd*.json | head -1); export VK_ICD_FILENAMES=$VK_DRIVER_FILES; common+=(--use-angle=vulkan --ignore-gpu-blocklist); fi
exec "$REAL" "${common[@]}" "${args[@]}"
