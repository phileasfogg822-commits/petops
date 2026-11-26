$headers = @{
    'Origin' = 'http://localhost:8081'
    'Access-Control-Request-Method' = 'POST'
    'Access-Control-Request-Headers' = 'content-type,cache-control'
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" -Method OPTIONS -Headers $headers
    
    $allowHeadersValue = $response.Headers['Access-Control-Allow-Headers']
    
    Write-Output "=== Access-Control-Allow-Headers ==="
    Write-Output "Value: $allowHeadersValue"
    Write-Output "Length: $($allowHeadersValue.Length)"
    Write-Output ""
    Write-Output "=== Checking if cache-control is in header ==="
    if ($allowHeadersValue -like "*cache-control*" -or $allowHeadersValue -like "*Cache-Control*") {
        Write-Output "YES - cache-control IS present"
    } else {
        Write-Output "NO - cache-control NOT present"
    }
} catch {
    Write-Output "Error: $_"
}
