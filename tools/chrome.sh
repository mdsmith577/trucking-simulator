#!/bin/bash
# Starts the browser for the phone tests on GitHub, which has no graphics card. .github/workflows/tests.yml points CHROME at this file and REAL at the browser.
# The 3D picture is drawn by Mesa's lavapipe, and nothing else is drawn that way. With Chrome's own slow renderer (swiftshader, the switch taken out below)
# frames come so late that half the phone tests fail with nothing wrong in the game (measured December 30, 2026).
args=(); for a in "$@"; do [[ "$a" == --use-angle=* ]] || args+=("$a"); done
VK_DRIVER_FILES=$(ls /usr/share/vulkan/icd.d/lvp_icd*.json | head -1); export VK_DRIVER_FILES VK_ICD_FILENAMES=$VK_DRIVER_FILES
exec "$REAL" --use-angle=vulkan --ignore-gpu-blocklist --disable-gpu-compositing --disable-gpu-rasterization --disable-accelerated-2d-canvas --disable-gpu-watchdog "${args[@]}"
