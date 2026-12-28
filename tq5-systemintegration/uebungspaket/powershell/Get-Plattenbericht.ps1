<#
.SYNOPSIS
    Listet Rechner mit wenig freiem Platz auf.
.PARAMETER Pfad
    Inventar als CSV mit Semikolon.
.PARAMETER Grenze
    Warnung, wenn weniger Prozent frei sind.
.EXAMPLE
    ./Get-Plattenbericht.ps1 -Pfad ../daten/inventar.csv -Grenze 15
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [ValidateScript({ Test-Path $_ })]
    [string]$Pfad,

    [ValidateRange(1, 99)]
    [int]$Grenze = 10
)

Import-Csv -Path $Pfad -Delimiter ';' |
    Select-Object Name, Standort,
        @{ Name = 'FreiProzent'; Expression = { [math]::Round($_.FreiGB / $_.GroesseGB * 100, 1) } } |
    Where-Object FreiProzent -lt $Grenze |
    Sort-Object FreiProzent
