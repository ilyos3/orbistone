#!/bin/bash
set -e
npm run build
git add -A
git commit -m "${1:-Update Orbistone}" || echo "Nothing new to commit"
git push
