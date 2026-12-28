function ConvertTo-Anmeldename {
    <#
    .SYNOPSIS
        Bildet aus Vor- und Nachname einen Anmeldenamen, z. B. aoeztuerk-weiss.
    #>
    [CmdletBinding()]
    [OutputType([string])]
    param(
        [Parameter(Mandatory)][string]$Vorname,
        [Parameter(Mandatory)][string]$Nachname
    )
    $name = ($Vorname.Substring(0, 1) + $Nachname).ToLowerInvariant()
    $name = $name -replace 'ä', 'ae' -replace 'ö', 'oe' -replace 'ü', 'ue' -replace 'ß', 'ss'
    # uebrige Akzente entfernen: é wird e
    $name = $name.Normalize('FormD') -replace '\p{M}', '' -replace '[^a-z0-9-]', ''
    if ($name.Length -gt 20) { $name = $name.Substring(0, 20) }
    $name
}

function New-Mitarbeiterkonto {
    <#
    .SYNOPSIS
        Legt ein Konto an, falls es noch nicht vorhanden ist.
    #>
    [CmdletBinding(SupportsShouldProcess)]
    param(
        [Parameter(Mandatory, ValueFromPipelineByPropertyName)][string]$Vorname,
        [Parameter(Mandatory, ValueFromPipelineByPropertyName)][string]$Nachname,
        [Parameter(Mandatory, ValueFromPipelineByPropertyName)]
        [ValidateSet('Hamburg', 'Lüneburg')][string]$Standort,
        [Parameter(Mandatory, ValueFromPipelineByPropertyName)][string]$Abteilung,
        [Parameter(Mandatory)][securestring]$Startkennwort
    )
    process {
        $anmeldename = ConvertTo-Anmeldename -Vorname $Vorname -Nachname $Nachname
        if (Get-ADUser -Filter "SamAccountName -eq '$anmeldename'") {
            Write-Warning "$anmeldename ist schon vorhanden, übersprungen"
            return
        }
        $konto = @{
            Name                  = "$Vorname $Nachname"
            GivenName             = $Vorname
            Surname               = $Nachname
            SamAccountName        = $anmeldename
            UserPrincipalName     = "$anmeldename@albers.internal"
            Path                  = "OU=$Standort,OU=Mitarbeiter,DC=albers,DC=internal"
            Department            = $Abteilung
            AccountPassword       = $Startkennwort
            ChangePasswordAtLogon = $true
            Enabled               = $true
        }
        if ($PSCmdlet.ShouldProcess($anmeldename, 'Konto anlegen')) {
            New-ADUser @konto -ErrorAction Stop
            Add-ADGroupMember -Identity "GG_$Abteilung" -Members $anmeldename -ErrorAction Stop
            [pscustomobject]@{ Anmeldename = $anmeldename; Standort = $Standort; Ergebnis = 'angelegt' }
        }
    }
}
Export-ModuleMember -Function ConvertTo-Anmeldename, New-Mitarbeiterkonto
