Add-Type -AssemblyName System.Drawing

$size = 512
$bmp = New-Object System.Drawing.Bitmap($size, $size)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

# Background transparent / clear
$g.Clear([System.Drawing.Color]::Transparent)

# 1. Emerald Green Squircle (#008037)
$greenColor = [System.Drawing.Color]::FromArgb(255, 0, 128, 55)
$greenBrush = New-Object System.Drawing.SolidBrush($greenColor)

# Helper function to create rounded rectangle path
function Get-RoundedRectanglePath($rect, $radius) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $diameter = $radius * 2
    $arc = New-Object System.Drawing.Rectangle($rect.X, $rect.Y, $diameter, $diameter)
    
    # Top-left
    $path.AddArc($arc, 180, 90)
    # Top-right
    $arc.X = $rect.Right - $diameter
    $path.AddArc($arc, 270, 90)
    # Bottom-right
    $arc.Y = $rect.Bottom - $diameter
    $path.AddArc($arc, 0, 90)
    # Bottom-left
    $arc.X = $rect.Left
    $path.AddArc($arc, 90, 90)
    $path.CloseFigure()
    return $path
}

$bgRect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
$bgPath = Get-RoundedRectanglePath $bgRect 110
$g.FillPath($greenBrush, $bgPath)

# 2. White Bag Handle
$whitePen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 32)
$whitePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$whitePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$handleRect = New-Object System.Drawing.Rectangle(194, 115, 124, 130)
$g.DrawArc($whitePen, $handleRect, 180, 180)

# 3. White Bag Body
$whiteBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$bagPath = New-Object System.Drawing.Drawing2D.GraphicsPath
# Trapezoidal rounded tote bag points
$p1 = New-Object System.Drawing.PointF(150, 180)
$p2 = New-Object System.Drawing.PointF(362, 180)
$p3 = New-Object System.Drawing.PointF(348, 385)
$p4 = New-Object System.Drawing.PointF(334, 400)
$p5 = New-Object System.Drawing.PointF(178, 400)
$p6 = New-Object System.Drawing.PointF(164, 385)

$bagPath.AddLines(@($p1, $p2, $p3, $p4, $p5, $p6))
$bagPath.CloseFigure()

# Add a slight rounded join by drawing with a thick white pen and filling
$whiteFillPen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 24)
$whiteFillPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$g.DrawPath($whiteFillPen, $bagPath)
$g.FillPath($whiteBrush, $bagPath)

# 4. Green 'M' Monogram inside Bag
$mPen = New-Object System.Drawing.Pen($greenColor, 26)
$mPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$mPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$mPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

# Draw 'M' with clean thick strokes
$m1 = New-Object System.Drawing.PointF(216, 350)
$m2 = New-Object System.Drawing.PointF(216, 252)
$m3 = New-Object System.Drawing.PointF(256, 298)
$m4 = New-Object System.Drawing.PointF(296, 252)
$m5 = New-Object System.Drawing.PointF(296, 350)
$g.DrawLines($mPen, @($m1, $m2, $m3, $m4, $m5))

$g.Dispose()

# Save PNG and JPG formats
$rootDir = "c:\Users\Bhanu Pratap Jonwar\Desktop\MohallaMart-Website"
$pngOut = Join-Path $rootDir "src\imports\mohallashop.png"
$jpgOut = Join-Path $rootDir "src\imports\mohallashop.jpg"
$publicJpg = Join-Path $rootDir "public\mohallashop.jpg"
$publicPng = Join-Path $rootDir "public\favicon.png"

$bmp.Save($pngOut, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Save($publicPng, [System.Drawing.Imaging.ImageFormat]::Png)

# For JPG, draw onto white background so no black border
$jpgBmp = New-Object System.Drawing.Bitmap($size, $size)
$jg = [System.Drawing.Graphics]::FromImage($jpgBmp)
$jg.Clear([System.Drawing.Color]::White)
$jg.DrawImage($bmp, 0, 0)
$jg.Dispose()

$jpgBmp.Save($jpgOut, [System.Drawing.Imaging.ImageFormat]::Jpeg)
$jpgBmp.Save($publicJpg, [System.Drawing.Imaging.ImageFormat]::Jpeg)

$jpgBmp.Dispose()
$bmp.Dispose()

Write-Host "Successfully generated 512x512 high-resolution logo files in src/imports and public/!"
