#!/usr/bin/env bash
# Builds the resume PDFs from resume/resume.tex with pdflatex.
#
#   resume/build.sh                 -> resume/out/resume.pdf (no phone number,
#                                      the copy for the website)
#   RESUME_PHONE="+91-..." resume/build.sh
#                                   -> also resume/out/resume-with-phone.pdf
#                                      (for job applications)
#
# The phone number is never committed: it only comes from RESUME_PHONE.
# Output goes to resume/out/, which is git-ignored. Both copies must stay
# one page; the script fails if either is longer.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out

build() {
  local job="$1" pre="$2"
  pdflatex -interaction=nonstopmode -halt-on-error -output-directory=out \
    -jobname="$job" "${pre}\input{resume.tex}" >/dev/null
  local pages
  pages=$(grep -c "/Type */Page[^s]" "out/$job.pdf" || true)
  if command -v pdfinfo >/dev/null; then
    pages=$(pdfinfo "out/$job.pdf" | awk '/^Pages:/ {print $2}')
  fi
  echo "$job.pdf: $pages page(s)"
  [ "$pages" = "1" ] || { echo "error: $job.pdf is not one page" >&2; exit 1; }
}

build resume ""
if [ -n "${RESUME_PHONE:-}" ]; then
  build resume-with-phone "\def\phoneline{${RESUME_PHONE} \$|\$\ }"
fi
rm -f out/*.aux out/*.log out/*.out
