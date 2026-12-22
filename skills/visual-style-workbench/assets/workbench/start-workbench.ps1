param([switch]$EnableImageGeneration)
$ErrorActionPreference = 'Stop'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    throw '请先安装 Node.js 22 或更高版本。也可以直接打开 index.html 浏览和导入图片。'
}
$keyWasSet = $false
if ($EnableImageGeneration -and -not $env:OPENAI_API_KEY) {
    $secret = Read-Host 'OpenAI API Key' -AsSecureString
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try {
        $env:OPENAI_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
        $keyWasSet = $true
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
}
try {
    node (Join-Path $PSScriptRoot 'style-workbench.mjs')
    if ($LASTEXITCODE) { exit $LASTEXITCODE }
} finally {
    if ($keyWasSet) { Remove-Item Env:OPENAI_API_KEY -ErrorAction SilentlyContinue }
}
