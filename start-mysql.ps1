# MySQL Service Startup Script
Write-Host "Starting MySQL Service..." -ForegroundColor Cyan
Write-Host ""

# Check if running as administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "Warning: Recommend running as Administrator" -ForegroundColor Yellow
    Write-Host ""
}

# Try to find and start MySQL service
$mysqlServices = @("MySQL80", "MySQL57", "MySQL56", "MySQL")

$found = $false
foreach ($serviceName in $mysqlServices) {
    $service = Get-Service -Name $serviceName -ErrorAction SilentlyContinue
    if ($service) {
        Write-Host "Found MySQL service: $serviceName (Status: $($service.Status))" -ForegroundColor Green
        
        if ($service.Status -eq "Running") {
            Write-Host "MySQL service is already running" -ForegroundColor Green
            $found = $true
            break
        } else {
            try {
                Start-Service -Name $serviceName -ErrorAction Stop
                Write-Host "MySQL service started successfully!" -ForegroundColor Green
                $found = $true
                break
            } catch {
                Write-Host "Failed to start: $_" -ForegroundColor Red
            }
        }
    }
}

if (-not $found) {
    Write-Host ""
    Write-Host "MySQL Windows service not found" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please try:" -ForegroundColor Cyan
    Write-Host "1. Open Services Manager (Win+R, type: services.msc)" -ForegroundColor White
    Write-Host "2. Find MySQL service and start it manually" -ForegroundColor White
    Write-Host "3. Or use XAMPP/WAMP control panel" -ForegroundColor White
    Write-Host ""
    
    $openServices = Read-Host "Open Services Manager? (Y/N)"
    if ($openServices -eq "Y" -or $openServices -eq "y") {
        Start-Process "services.msc"
    }
}

Write-Host ""
