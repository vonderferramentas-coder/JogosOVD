# Copia o app web (3 empresas) para o projeto Android. Rode antes de gerar o APK.
$raiz = $PSScriptRoot
$dest = Join-Path $raiz 'android\app\src\main\assets\public'
if (Test-Path $dest) {
  # robocopy /MIR com pasta vazia apaga mesmo com caminhos longos
  $vazio = Join-Path $env:TEMP 'vazio_totem'; New-Item -ItemType Directory -Force $vazio | Out-Null
  robocopy $vazio $dest /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
  Remove-Item $dest -Force
}
New-Item -ItemType Directory -Force $dest | Out-Null

foreach ($f in 'index.html','manifest.webmanifest','sw.js') { Copy-Item (Join-Path $raiz $f) $dest }
Copy-Item (Join-Path $raiz 'assets') (Join-Path $dest 'assets') -Recurse

# Pastas de cada empresa, sem projeto Android, builds, node_modules, copias antigas e arquivos de edicao
$excluirDir = @('android','dist','node_modules','scripts','build','VONDER','.tools','.git')   # 'VONDER' = pasta aninhada VONDER\VONDER
foreach ($emp in 'OVD','FG','VONDER') {
  $src = Join-Path $raiz $emp
  $dst = Join-Path $dest $emp
  $xd = $excluirDir | ForEach-Object { Join-Path $src $_ }
  robocopy $src $dst /E /XD $xd /XF *.psd *.apk *.zip *.db *.cmd *.ps1 *.md package.json pnpm-lock.yaml capacitor.config.json .gitignore /NFL /NDL /NJH /NJS /NP | Out-Null
}
# manifest/package dos apps nao sao necessarios, mas o manifest.webmanifest e usado pelos apps
foreach ($emp in 'OVD','FG','VONDER') { Copy-Item (Join-Path $raiz "$emp\manifest.webmanifest") (Join-Path $dest $emp) -ErrorAction SilentlyContinue }
Copy-Item (Join-Path $raiz 'capacitor.config.json') (Join-Path $raiz 'android\app\src\main\assets\capacitor.config.json') -Force
'{"packageClassList":[]}' | Out-Null
$mb = [math]::Round((Get-ChildItem $dest -Recurse -File | Measure-Object Length -Sum).Sum / 1MB, 1)
Write-Host "Web copiado para $dest ($mb MB)"


