$ErrorActionPreference = 'Continue'
$dest = "c:\Users\akinn\Zenith Assure Care Group\Zenith Assure CI Registration Document"
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$md5 = [Security.Cryptography.MD5]::Create()

# Use the correct Zenith Assure Care Group logo (PNG)
$zenithPng = [IO.File]::ReadAllBytes("c:\Users\akinn\OneDrive\Desktop\new care company\zenith_assure_care_group_logo.png")
$zenithHash = [BitConverter]::ToString($md5.ComputeHash($zenithPng)).Replace('-', '')
Write-Host "Zenith logo hash: $zenithHash (size: $($zenithPng.Length))"

# Process all docx and dotx files
$files = Get-ChildItem $dest -Recurse -Include "*.docx", "*.dotx" -File
Write-Host "Processing $($files.Count) Word files..."

$totalReplaced = 0
$filesModified = 0

foreach ($f in $files) {
    try {
        $bytes = [IO.File]::ReadAllBytes($f.FullName)
        $ms = [IO.MemoryStream]::new()
        $ms.Write($bytes, 0, $bytes.Length)
        $ms.Position = 0
        $zip = [IO.Compression.ZipArchive]::new($ms, 'Update', $true)
        $changed = $false

        $el = [Collections.ArrayList]::new()
        foreach ($e in $zip.Entries) { [void]$el.Add($e) }

        foreach ($entry in $el) {
            if ($entry.FullName -match '^word/media/image\d+\.(png|jpg|jpeg|gif|bmp)$') {
                # Read current image and hash it
                $is = $entry.Open()
                $ims = [IO.MemoryStream]::new()
                $is.CopyTo($ims)
                $is.Close()
                $hash = [BitConverter]::ToString($md5.ComputeHash($ims.ToArray())).Replace('-', '')
                $size = $ims.Length
                $ims.Dispose()

                # Skip if already the Zenith logo
                if ($hash -eq $zenithHash) { continue }

                # Replace images in the logo size range (5KB to 270KB)
                # This covers all header logos, banner images, company branding
                if ($size -ge 5000 -and $size -le 270000) {
                    $ws = $entry.Open()
                    $ws.SetLength(0)
                    $ws.Write($zenithPng, 0, $zenithPng.Length)
                    $ws.Close()
                    $changed = $true
                    $totalReplaced++
                }
            }
        }

        $zip.Dispose()
        if ($changed) {
            [IO.File]::WriteAllBytes($f.FullName, $ms.ToArray())
            $filesModified++
        }
        $ms.Dispose()
    }
    catch {
        Write-Host "ERROR: $($f.Name) => $($_.Exception.Message)"
    }
}

Write-Host "`n=== WORD DOCS COMPLETE ==="
Write-Host "Files modified: $filesModified / $($files.Count)"
Write-Host "Total images replaced: $totalReplaced"

# Process xlsx files
$xlsxFiles = Get-ChildItem $dest -Recurse -Include "*.xlsx" -File
Write-Host "`nProcessing $($xlsxFiles.Count) Excel files..."
$xlsxMod = 0

foreach ($xf in $xlsxFiles) {
    try {
        $bytes = [IO.File]::ReadAllBytes($xf.FullName)
        $ms = [IO.MemoryStream]::new()
        $ms.Write($bytes, 0, $bytes.Length)
        $ms.Position = 0
        $zip = [IO.Compression.ZipArchive]::new($ms, 'Update', $true)
        $changed = $false

        $el = [Collections.ArrayList]::new()
        foreach ($e in $zip.Entries) { [void]$el.Add($e) }

        foreach ($entry in $el) {
            if ($entry.FullName -match '\.(png|jpg|jpeg|gif|bmp)$') {
                $is = $entry.Open()
                $ims = [IO.MemoryStream]::new()
                $is.CopyTo($ims)
                $is.Close()
                $hash = [BitConverter]::ToString($md5.ComputeHash($ims.ToArray())).Replace('-', '')
                $size = $ims.Length
                $ims.Dispose()

                if ($hash -eq $zenithHash) { continue }
                if ($size -ge 5000 -and $size -le 270000) {
                    $ws = $entry.Open()
                    $ws.SetLength(0)
                    $ws.Write($zenithPng, 0, $zenithPng.Length)
                    $ws.Close()
                    $changed = $true
                }
            }
        }

        $zip.Dispose()
        if ($changed) {
            [IO.File]::WriteAllBytes($xf.FullName, $ms.ToArray())
            $xlsxMod++
            Write-Host "XLSX MODIFIED: $($xf.Name)"
        }
        $ms.Dispose()
    }
    catch {
        Write-Host "XLSX ERROR: $($xf.Name) => $($_.Exception.Message)"
    }
}

Write-Host "`n=== ALL COMPLETE ==="
Write-Host "Word files modified: $filesModified"
Write-Host "Excel files modified: $xlsxMod"
Write-Host "Total images replaced: $totalReplaced"
Write-Host "=== DONE ==="
