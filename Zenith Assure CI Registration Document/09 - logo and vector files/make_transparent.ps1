# Wrapper: calls the Python script for reliable image processing
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
python "$scriptDir\make_transparent.py"
