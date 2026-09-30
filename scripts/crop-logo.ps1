Add-Type -AssemblyName System.Drawing
$inPath = 'C:\Users\Bhanu Pratap Jonwar\.gemini\antigravity-ide\brain\6fddff80-92e5-4db7-8a7e-459a7785468d\.user_uploaded\media_1790780676530.png'
$bmp = [System.Drawing.Bitmap]::FromFile($inPath)

# Sample the green color from center-top of the green box: x=20, y=5
$cGreen = $bmp.GetPixel(20, 5)
Write-Host "Green Color: R=$($cGreen.R) G=$($cGreen.G) B=$($cGreen.B) Hex=#$($cGreen.R.ToString('X2'))$($cGreen.G.ToString('X2'))$($cGreen.B.ToString('X2'))"

# The green box is roughly from x=6 to x=34 (width 29) and y=3 to y=32 (height 30)
# Let's crop x=5 to x=34, y=2 to y=32 or make a clean square
$cropRect = [System.Drawing.Rectangle]::FromLTRB(5, 2, 34, 31)
$cropped = new-object System.Drawing.Bitmap($cropRect.Width, $cropRect.Height)
$g = [System.Drawing.Graphics]::FromImage($cropped)
$g.DrawImage($bmp, 0, 0, $cropRect, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()

$outPath = 'c:\Users\Bhanu Pratap Jonwar\Desktop\MohallaMart-Website\src\imports\mohallamart_bag_logo.png'
$cropped.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved cropped to $outPath ($($cropped.Width) x $($cropped.Height))"
$cropped.Dispose()
$bmp.Dispose()
