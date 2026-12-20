#!/bin/bash
# Build, serve on http://localhost:8000, rebuild and reload on changes.
exec cargo run --release -- serve "$@"
