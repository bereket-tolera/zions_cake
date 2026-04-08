# Build React frontend and copy to backend wwwroot/app
Write-Host "Building React frontend..." -ForegroundColor Cyan

Set-Location PastryFrontend
npm run build
Set-Location ..

$dest = "PastryBackend\wwwroot\app"

Write-Host "Copying build to $dest..." -ForegroundColor Cyan

if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
Copy-Item -Recurse "PastryFrontend\build" $dest

Write-Host "Done! Run 'dotnet run' in PastryBackend to serve everything on one port." -ForegroundColor Green
