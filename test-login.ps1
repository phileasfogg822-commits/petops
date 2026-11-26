$body = @{
    username = "admin"
    password = "password"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
      -Method POST `
      -ContentType "application/json" `
      -Body $body -ErrorAction Stop
    
    Write-Output "Status: $($response.StatusCode)"
    Write-Output "Response: $($response.Content)"
} catch {
    Write-Output "Error Status: $($_.Exception.Response.StatusCode)"
    Write-Output "Error: $($_.Exception.Message)"
}
