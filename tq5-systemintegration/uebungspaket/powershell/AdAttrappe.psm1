# Attrappe: tut so, als gaebe es ein Active Directory. Nur zum Ueben!
$script:Konten = [ordered]@{}
foreach ($k in 'kurz', 'albers', 'lorenz', 'behrens', 'demir', 'thomsen') {
    $script:Konten[$k] = [pscustomobject]@{ SamAccountName = $k; Name = $k; Enabled = $true; Path = '' }
}

function Get-ADUser {
    [CmdletBinding()] param([string]$Filter, [string]$Identity, [string[]]$Properties)
    if ($Identity) { return $script:Konten[$Identity] }
    if ($Filter -match "SamAccountName -eq '(?<n>[^']+)'") { return $script:Konten[$Matches.n] }
    $script:Konten.Values
}

function New-ADUser {
    [CmdletBinding(SupportsShouldProcess)]
    param([string]$Name, [string]$GivenName, [string]$Surname, [string]$SamAccountName,
        [string]$UserPrincipalName, [string]$Path, [string]$Department,
        [securestring]$AccountPassword, [bool]$ChangePasswordAtLogon, [bool]$Enabled)
    if ($script:Konten.Contains($SamAccountName)) { throw "Das angegebene Konto ist bereits vorhanden: $SamAccountName" }
    if ($PSCmdlet.ShouldProcess("CN=$Name,$Path", 'New')) {
        $script:Konten[$SamAccountName] = [pscustomobject]@{ SamAccountName = $SamAccountName; Name = $Name; Enabled = $Enabled; Path = $Path }
    }
}

function Add-ADGroupMember {
    [CmdletBinding(SupportsShouldProcess)] param([string]$Identity, [string[]]$Members)
    if ($PSCmdlet.ShouldProcess($Identity, "Set $Members")) { }
}
Export-ModuleMember -Function *
