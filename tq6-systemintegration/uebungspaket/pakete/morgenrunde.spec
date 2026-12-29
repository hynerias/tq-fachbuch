Name:           morgenrunde
Version:        1.0.0
Release:        1
Summary:        Kleine Morgenpruefung fuer Server
License:        MIT
BuildArch:      noarch
Source0:        morgenrunde
Requires:       bash, coreutils

%description
Prueft Plattenplatz und gescheiterte Dienste.

%install
install -D -m 755 %{SOURCE0} %{buildroot}%{_bindir}/morgenrunde

%files
%{_bindir}/morgenrunde

%changelog
* Mon Jul 23 2029 Nordkai IT <paket@nordkai.example> - 1.0.0-1
- Erste Fassung
