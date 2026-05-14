# start.ps1
Write-Host "🚀 Starting MedScribe Backend..." -ForegroundColor Cyan
Start-Process "powershell" -ArgumentList "-NoExit -Command `"cd backend; .\venv\Scripts\Activate.ps1; uvicorn app:app --reload --port 8001`""

Write-Host "🚀 Starting MedScribe Frontend..." -ForegroundColor Cyan
Start-Process "powershell" -ArgumentList "-NoExit -Command `"cd frontend; npm run dev`""

Write-Host "==========================================================" -ForegroundColor Magenta
Write-Host "✅ Environments booting!" -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  IMPORTANT REMINDER:" -ForegroundColor Yellow
Write-Host "1. Make sure MongoDB is running locally on port 27017." -ForegroundColor Yellow
Write-Host "2. Make sure you entered your API keys in backend/.env" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Magenta
