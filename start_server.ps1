param(
  [int]$Port = 8000
)

$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
  $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254*'
} | Select-Object -First 1 -ExpandProperty IPAddress)

if (-not $ip) {
  Write-Host 'Не удалось определить локальный IP. Запускаю сервер на 0.0.0.0.'
  $ip = 'localhost'
}

Write-Host "Сервер запущен: http://$ip`:$Port"
Write-Host 'Открой этот адрес на телефоне (тот же Wi-Fi). Для остановки: Ctrl+C'

python -m http.server $Port --bind 0.0.0.0
