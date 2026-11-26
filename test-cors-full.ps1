$headers = @{
    'Origin' = 'http://localhost:8081'
    'Access-Control-Request-Method' = 'POST'
    'Access-Control-Request-Headers' = 'content-type,cache-control'
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" -Method OPTIONS -Headers $headers
    Write-Output "Status: 200"
    $response.Headers.Keys | Where-Object { $_ -like 'Access-Control*' } | ForEach-Object {
        $fullValue = $response.Headers[$_]
        Write-Output "$($_): $fullValue"
        Write-Output "  (Full length: $($fullValue.Length) chars)"
    }
} catch {
    Write-Output "Status: $($_.Exception.Response.StatusCode)"
    $_.Exception.Response.Headers.Keys | Where-Object { $_ -like 'Access-Control*' } | ForEach-Object {
        $fullValue = $_.Exception.Response.Headers[$_]
        Write-Output "$($_): $fullValue"
        Write-Output "  (Full length: $($fullValue.Length) chars)"
    }
}
