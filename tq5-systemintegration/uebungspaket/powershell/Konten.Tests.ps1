BeforeAll {
    Import-Module "$PSScriptRoot/Konten.psm1" -Force
}

Describe 'ConvertTo-Anmeldename' {
    It 'macht aus <Vorname> <Nachname> <Erwartet>' -ForEach @(
        @{ Vorname = 'Björn'; Nachname = 'Kurz'; Erwartet = 'bkurz' }
        @{ Vorname = 'Aylin'; Nachname = 'Öztürk-Weiß'; Erwartet = 'aoeztuerk-weiss' }
        @{ Vorname = 'Renée'; Nachname = 'von Rhein'; Erwartet = 'rvonrhein' }
    ) {
        ConvertTo-Anmeldename -Vorname $Vorname -Nachname $Nachname | Should -Be $Erwartet
    }

    It 'wird höchstens 20 Zeichen lang' {
        (ConvertTo-Anmeldename -Vorname A -Nachname ('x' * 40)).Length | Should -Be 20
    }
}

Describe 'New-Mitarbeiterkonto' {
    BeforeAll {
        Import-Module "$PSScriptRoot/AdAttrappe.psm1" -Force -Global
        $script:kennwort = ConvertTo-SecureString 'Nur-zum-Ueben-1' -AsPlainText -Force
        $script:neu = @{ Vorname = 'Björn'; Nachname = 'Kurz'; Standort = 'Hamburg'; Abteilung = 'Lohn' }
    }

    It 'legt ein neues Konto genau einmal an' {
        Mock -ModuleName Konten New-ADUser { }
        New-Mitarbeiterkonto @neu -Startkennwort $kennwort
        Should -Invoke -ModuleName Konten New-ADUser -Times 1 -Exactly
    }

    It 'überspringt vorhandene Konten' {
        Mock -ModuleName Konten Get-ADUser { [pscustomobject]@{ SamAccountName = 'bkurz' } }
        Mock -ModuleName Konten New-ADUser { }
        New-Mitarbeiterkonto @neu -Startkennwort $kennwort -WarningAction SilentlyContinue
        Should -Invoke -ModuleName Konten New-ADUser -Times 0
    }

    It 'lehnt unbekannte Standorte ab' {
        { New-Mitarbeiterkonto -Vorname A -Nachname B -Standort Kiel -Abteilung Lohn -Startkennwort $kennwort } |
            Should -Throw '*Kiel*'
    }
}
