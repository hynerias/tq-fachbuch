#!/usr/bin/env bash
# Legt /git/server.git als zentrales Repository an und /git/lasse als Arbeitskopie.
# Der Haken "pre-receive" ist eine kleine Pipeline: Was nicht gruen ist, kommt nicht hinein.
set -Eeuo pipefail
export ANSIBLE_DEPRECATION_WARNINGS=False
rm -rf /git; mkdir -p /git
git init -q --bare -b main /git/server.git
git init -q -b main /git/lasse
cd /git/lasse
cp -r /arbeit/ansible.cfg /arbeit/inventories /arbeit/roles .
mkdir -p playbooks labor gitops
cp /arbeit/playbooks/standort.yml playbooks/
cp /arbeit/gitops/pruefen.sh gitops/
cp /arbeit/labor/vault-kennwort labor/
printf 'labor/vault-kennwort\n.ansible/\n' > .gitignore
git config user.name "Lasse"; git config user.email "lasse@nordkai.example"
git add -A; git commit -qm "Grundzustand der Server"
git remote add origin /git/server.git
git push -q origin main
cat > /git/server.git/hooks/pre-receive <<'H'
#!/usr/bin/env bash
# Prueft jeden neuen Stand in einem leeren Ordner
while read -r alt neu name; do
  ordner=$(mktemp -d)
  git archive "$neu" | tar -x -C "$ordner"
  mkdir -p "$ordner/labor"; cp /arbeit/labor/vault-kennwort "$ordner/labor/"
  echo "Pruefe ${name#refs/heads/} (${neu:0:7})"
  ( unset GIT_DIR; cd "$ordner" && bash gitops/pruefen.sh ) || { echo "Abgelehnt."; rm -rf "$ordner"; exit 1; }
  rm -rf "$ordner"
done
echo "Angenommen."
H
chmod +x /git/server.git/hooks/pre-receive
echo "Fertig. Arbeitskopie: /git/lasse"
