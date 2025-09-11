# Test inventory-level API endpoint
Write-Host "Testing inventory-level API endpoint..." -ForegroundColor Green

# Test the specific ID that was failing
$url = "http://localhost:1337/api/inventory-levels/11"
Write-Host "Testing URL: $url" -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri $url -Method GET -ContentType "application/json"
    Write-Host "✅ SUCCESS: API returned data" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ ERROR: API call failed" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    Write-Host "Error Message: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response Body: $responseBody" -ForegroundColor Red
    }
}

Write-Host "`nTesting list endpoint..." -ForegroundColor Green
$listUrl = "http://localhost:1337/api/inventory-levels"
try {
    $listResponse = Invoke-RestMethod -Uri $listUrl -Method GET -ContentType "application/json"
    Write-Host "✅ SUCCESS: List API works" -ForegroundColor Green
    Write-Host "Found $($listResponse.data.Count) inventory levels" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR: List API failed" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}
