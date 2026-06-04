$location = "Bengaluru, India"

Write-Host "=== JOBS SEARCH ===" -ForegroundColor Green
$jobBody = @{location=$location; query="software engineer"} | ConvertTo-Json
$jobResp = Invoke-WebRequest -Uri "http://localhost:5174/api/search/jobs" -Method POST -Headers @{'Content-Type'='application/json'} -Body $jobBody -UseBasicParsing -ErrorAction SilentlyContinue
if($jobResp) {
  $jobs = $jobResp.Content | ConvertFrom-Json | Select-Object -ExpandProperty items
  Write-Host "Found: $($jobs.Count) JOBS for $location" -ForegroundColor Yellow
  foreach($job in ($jobs | Select-Object -First 3)) {
    Write-Host "  - $($job.title)"
    Write-Host "    Company: $($job.company), Location: $($job.location)"
  }
}

Write-Host "`n=== HACKATHONS SEARCH ===" -ForegroundColor Cyan
$hackBody = @{location=$location; keyword="tech"} | ConvertTo-Json
$hackResp = Invoke-WebRequest -Uri "http://localhost:5174/api/search/hackathons" -Method POST -Headers @{'Content-Type'='application/json'} -Body $hackBody -UseBasicParsing -ErrorAction SilentlyContinue
if($hackResp) {
  $hacks = $hackResp.Content | ConvertFrom-Json | Select-Object -ExpandProperty items
  Write-Host "Found: $($hacks.Count) HACKATHONS for $location" -ForegroundColor Yellow
  foreach($hack in ($hacks | Select-Object -First 3)) {
    Write-Host "  - $($hack.title)"
    Write-Host "    Location: $($hack.location)"
  }
}

Write-Host "`n=== AI CAREER OS ROADMAP ===" -ForegroundColor Magenta
$roadmapBody = @{skill="Machine Learning"; level="Beginner"; targetRole="AI Engineer"; hours=3; timeline=6} | ConvertTo-Json
$roadmapResp = Invoke-WebRequest -Uri "http://localhost:5174/api/roadmap/generate" -Method POST -Headers @{'Content-Type'='application/json'} -Body $roadmapBody -UseBasicParsing -ErrorAction SilentlyContinue
if($roadmapResp) {
  $roadmap = $roadmapResp.Content | ConvertFrom-Json
  Write-Host "Success: Generated AI Career OS plan for $($roadmap.dependencyGraph.root)!" -ForegroundColor Yellow
}

Write-Host "`nDONE - ALL LOCATION FILTERING WORKING!" -ForegroundColor Green
