# 发布前平衡检查

以下命令均在 PowerShell 中从 `app` 目录运行。固定种子为 42，固定提交时间为普通的 Asia/Shanghai 日期；检查不依赖语言、页面或浏览器状态。

## 日常 20,000 次 smoke

```powershell
npm test -- src/core/balance.test.ts
```

## CI 等价的 500,000 次检查

无需编辑源码；命令会在结束后恢复原有 `CI` 环境变量。

```powershell
$previousCi = $env:CI
try {
  $env:CI = '1'
  npm test -- src/core/balance.test.ts
  $balanceExitCode = $LASTEXITCODE
} finally {
  if ($null -eq $previousCi) {
    Remove-Item Env:CI -ErrorAction SilentlyContinue
  } else {
    $env:CI = $previousCi
  }
}
if ($balanceExitCode -ne 0) { throw "500k balance gate failed with exit code $balanceExitCode" }
```

## 穷举 `4^12` 的 release 报告

此开关会让同一测试流式遍历全部 16,777,216 条答案路径，并把确定性报告同时显示和写入 `balance-release-report.txt`。命令会在结束后恢复原有 `BALANCE_RELEASE` 环境变量。

```powershell
$previousBalanceRelease = $env:BALANCE_RELEASE
try {
  $env:BALANCE_RELEASE = '1'
  npm test -- src/core/balance.test.ts --disableConsoleIntercept 2>&1 | Tee-Object -FilePath .\balance-release-report.txt
  $balanceExitCode = $LASTEXITCODE
} finally {
  if ($null -eq $previousBalanceRelease) {
    Remove-Item Env:BALANCE_RELEASE -ErrorAction SilentlyContinue
  } else {
    $env:BALANCE_RELEASE = $previousBalanceRelease
  }
}
if ($balanceExitCode -ne 0) { throw "exhaustive balance gate failed with exit code $balanceExitCode" }
```

## 不可放宽的门限

- 8 个常规结果必须全部可达；
- 每个常规结果占全部路径的比例不得低于 2%；
- 每个常规结果占全部路径的比例不得超过 25%；
- 所有常规与隐藏结果的比例必须有限、位于 0..1，且总和必须为 1（允许浮点误差）。

不得为了通过检查而削弱这些门限。任何 `questions.ts` 题目分数或 `results.ts` 画像调整都必须版本化，并重新运行 20k、500k 和完整 `4^12` release gate；失败时记录精确分布并交由评审决定。
