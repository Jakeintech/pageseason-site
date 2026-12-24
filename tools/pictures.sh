#!/bin/sh
# The app pictures this site shows, 603 pixels wide.  tools/pictures.sh <folder>
# The folder is the one that `FULL=<folder> scripts/capture.sh <simulator> <derived data> light dark` fills in the app's repo.
set -eu
from=${1:?"usage: tools/pictures.sh <folder with light/ and dark/>"}
to=$(dirname "$0")/../img/app
mkdir -p "$to"
for pair in book-finished:book-finished today-day1-done:today-day1-done chapter-booklet:chapter-booklet book-reader-4:book-reader styles-price:styles-price; do
  for look in light dark; do
    sips -s format jpeg -s formatOptions 80 --resampleWidth 603 "$from/$look/${pair%%:*}.png" --out "$to/${pair##*:}-$look.jpg" > /dev/null
  done
done
