$f = "components\pop\messagePop.vue"
$enc = New-Object System.Text.UTF8Encoding($false)
$p = (Resolve-Path $f).Path
$t = [System.IO.File]::ReadAllText($p, $enc)
$T = [string][char]9
$N = [string][char]10
$S = [string][char]32
$D1 = [string][char]36 + "1"
function Rep($text, $pat, $rep) {
  $rx = [regex]::new($pat)
  $c = $rx.Matches($text).Count
  if ($c -ne 1) { throw ("count=" + $c + " for " + $pat) }
  return $rx.Replace($text, $rep, 1)
}
$p1 = "\t{5}<u-button class=""edit-action-btn"" plain\s+text=""([^""]+)"" @click=""closeEditMessage""></u-button>"
$r1 = ($T*5) + "<view class=""edit-action-btn"" @click=""closeEditMessage"">" + $N + ($T*6) + "<u-button plain text=""" + $D1 + """></u-button>" + $N + ($T*5) + "</view>"
$t = Rep $t $p1 $r1
$p2 = "\t{5}<u-button class=""edit-action-btn"" type=""primary""\s+text=""([^""]+)""\n\t{6}:loading=""editSaving"" @click=""submitEditMessage""></u-button>"
$r2 = ($T*5) + "<view class=""edit-action-btn"" @click=""submitEditMessage"">" + $N + ($T*6) + "<u-button type=""primary"" text=""" + $D1 + """ :loading=""editSaving""></u-button>" + $N + ($T*5) + "</view>"
$t = Rep $t $p2 $r2
$p3 = "\t{5}<u-button type=""primary"" shape=""circle"" text=""([^""]+)"" @click=""closeArchivePopup""></u-button>"
$r3 = ($T*5) + "<view @click=""closeArchivePopup"">" + $N + ($T*6) + "<u-button type=""primary"" shape=""circle"" text=""" + $D1 + """></u-button>" + $N + ($T*5) + "</view>"
$t = Rep $t $p3 $r3
$p4 = " {12}<u-button type=""primary"" text=""([^""]+)"" @click=""closeEditRecordPopup""></u-button>"
$r4 = ($S*12) + "<view @click=""closeEditRecordPopup"">" + $N + ($S*16) + "<u-button type=""primary"" text=""" + $D1 + """></u-button>" + $N + ($S*12) + "</view>"
$t = Rep $t $p4 $r4
[System.IO.File]::WriteAllText($p, $t, $enc)
Write-Output "ALL DONE"
