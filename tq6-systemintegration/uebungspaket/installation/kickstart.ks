# Antworten fuer Anaconda (Rocky Linux 9, AlmaLinux 9, RHEL 9)
text
lang de_DE.UTF-8
keyboard de
timezone Europe/Berlin --utc
network --bootproto=dhcp --hostname=neu.norderpriel.example
url --url=http://10.66.0.1/rocky/9/BaseOS/x86_64/os/

rootpw --lock
user --name=automatik --lock
sshkey --username=automatik "ssh-ed25519 AAAA-HIER-EIGENEN-SCHLUESSEL-EINTRAGEN automatik"
firewall --enabled --service=ssh
selinux --enforcing
services --enabled=sshd,chronyd

# Platte: nur diese eine, UEFI und LVM
ignoredisk --only-use=sda
zerombr
clearpart --all --initlabel --disklabel=gpt
part /boot/efi --fstype=efi --size=600
part /boot --fstype=xfs --size=1024
part pv.01 --size=1 --grow
volgroup vg_system pv.01
logvol / --vgname=vg_system --name=lv_root --fstype=xfs --size=15360
logvol /var --vgname=vg_system --name=lv_var --fstype=xfs --size=10240
logvol swap --vgname=vg_system --name=lv_swap --size=2048
reboot

%packages
@^minimal-environment
python3
chrony
%end

%post --log=/root/ks-post.log
echo 'automatik ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/automatik
chmod 440 /etc/sudoers.d/automatik
%end
