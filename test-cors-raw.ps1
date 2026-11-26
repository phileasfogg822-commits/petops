$headers = @{
    'Origin' = 'http://localhost:8081'
    'Access-Control-Request-Method' = 'POST'
    'Access-Control-Request-Headers' = 'content-type,cache-control'
}

$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" -Method OPTIONS -Headers $headers
$rawContent = $response.RawContent
$lines = $rawContent.Split("`r`n")

Write-Output "=== RAW RESPONSE HEADERS ==="
$lines | Where-Object { $_ -like "Access-Control*" } | ForEach-Object {
    Write-Output $_
}

Write-Output "`n=== PARSED HEADER VALUES ==="
$response.Headers.GetEnumerator() | Where-Object { $_.Key -like "Access-Control*" } | ForEach-Object {
    Write-Output "$($_.Key): $($_.Value)"
}
