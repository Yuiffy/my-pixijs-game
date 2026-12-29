#!/bin/bash
# Invoked with sudo from a fresh private staging directory on gz-ecs.
set -euo pipefail
umask 022
[[ "$EUID" == 0 ]]
stage="$PWD"
id=$(basename "$stage")
[[ "$stage" == "/home/summitops/$id" && "$id" =~ ^summit-[0-9]{14}-[0-9a-f]{8}$ ]]
sha256sum -c SHA256SUMS
ng=/etc/nginx/conf.d/1rank.conf
base=/opt/summit
bk="/var/backups/summit/$id"
unit=/etc/systemd/system/summit-game.service
release="$base/releases/$id"
node_src=/root/.nvm/versions/node/v22.23.1/bin/node
name=summit-game.service
pre=$(readlink -f "$base/current" 2>/dev/null || :)
if [[ -L "$base/current" ]]; then
  [[ "$pre" == "$base/releases/summit-"* && -e "$pre/server.cjs" ]]
  # Changing versions would drop live games and 60-second reconnect seats.
  curl --max-time 5 -fsS http://127.0.0.1:4179/_summit_status | python3 -c 'import json,sys; x=json.load(sys.stdin); print(x); sys.exit(42 if x["rooms"] or x["peers"] else 0)'
else
  pre=''
  [[ ! -e "$base/current" && ! -e "$unit" && ! -e /etc/nginx/summit && ! -e /var/lib/summit-game ]]
  test -z "$(ss -H -ltn 'sport = :4179')"
fi
nginx -t
test ! -e "$bk"
test ! -e "$release"
install -d -m700 "$bk"
cp -p "$ng" "$bk/1rank.conf"
for f in "$unit" /etc/nginx/summit/locations.inc /etc/nginx/summit/socket.inc; do
  if [[ -e "$f" ]]; then cp -p "$f" "$bk/"; fi
done
printf '%s\n' "$pre" > "$bk/previous-path"
install -d -m755 "$base/bin" "$base/releases" "$release/web" /etc/nginx/summit
if [[ ! -x "$base/bin/node" ]]; then install -m755 "$node_src" "$base/bin/node"; fi
"$base/bin/node" --version
# The archive contains web files only. Install by explicit name to avoid
# exposing any tooling, credentials, server source or operator notes.
python3 - "$stage/game.tgz" "$release" <<'PY'
import pathlib, sys, tarfile
archive, folder=sys.argv[1:]
allowed={"server.cjs","web/index.html","web/game.js","web/credits.txt"}
allowed.update("web/"+n+"."+s for n in ["shore","wood","wind","beacon","oink"] for s in ("mp3","ogg"))
allowed.update("web/"+n+"."+s for n in ["game.js","index.html","credits.txt"] for s in ("gz","br"))
with tarfile.open(archive,"r:gz") as src:
    for name in sorted(allowed):
        f=src.getmember(name)
        assert f.isfile() and 0<f.size<12000000
        pathlib.Path(folder,name).write_bytes(src.extractfile(f).read())
PY
"$base/bin/node" --check "$release/server.cjs"
python3 - "$ng" "$bk/candidate.conf" <<'PY'
import re,sys,pathlib
p=pathlib.Path(sys.argv[1])
s=p.read_text()
inc="        include /etc/nginx/summit/locations.inc;"
m=list(re.finditer(r'(?m)^\s*listen\s+443\s+ssl\s+http2;\s*server_name\s+rank\.yuiffy\.com\s+rank\.daifish\.top;',s))
assert len(m)==1
if inc not in s:
    cut=m[0].end()
    s=s[:cut]+'\n'+inc+s[cut:]
assert s.count(inc)==1 and s.index(inc)>m[0].start()
pathlib.Path(sys.argv[2]).write_text(s)
PY
restart_rooms(){
  systemctl stop "$name"
  # nscd may remember the released group even after systemd dropped
  # its dynamic UID. Refresh only a stale cached lookup on this host.
  if systemctl is-active --quiet nscd && getent group summit-game >/dev/null && ! getent -s files group summit-game >/dev/null && ! getent -s systemd group summit-game >/dev/null; then
    nscd -i group
  fi
  systemctl start "$name"
}
rollback(){
  trap - ERR
  set +e
  echo "Rolling back to $bk" >&2
  cp -p "$bk/1rank.conf" "$ng"
  for f in "$unit" /etc/nginx/summit/locations.inc /etc/nginx/summit/socket.inc; do
    if [[ -f "$bk/$(basename "$f")" ]]; then cp -p "$bk/$(basename "$f")" "$f"; fi
  done
  if [[ -n "$pre" ]];then
    ln -sfn "$pre" "$base/rollback"
    mv -Tf "$base/rollback" "$base/current"
    systemctl daemon-reload
    restart_rooms
  else
    systemctl disable --now "$name"
    unlink "$base/current"
    unlink "$unit"
    unlink /etc/nginx/summit/locations.inc
    unlink /etc/nginx/summit/socket.inc
    rmdir /etc/nginx/summit
    systemctl daemon-reload
  fi
  nginx -t && systemctl reload nginx
  exit 1
}
trap rollback ERR
install -m644 summit-game.service "$unit"
install -m644 locations.inc socket.inc /etc/nginx/summit
ln -s "$release" "$base/current-$id"
mv -Tf "$base/current-$id" "$base/current"
systemctl daemon-reload
restart_rooms
ok=0
for i in {1..24}; do
  if curl --max-time 1 -fsS http://127.0.0.1:4179/_summit_status 2>/dev/null; then ok=1; break; fi
  sleep .35
done
test "$ok" -eq 1
printf '\n'
if ! cmp -s "$ng" "$bk/candidate.conf"; then
  install -m644 "$bk/candidate.conf" "$ng.summit-next"
  mv -Tf "$ng.summit-next" "$ng"
fi
nginx -t
if ! cmp -s "$bk/1rank.conf" "$ng" || ! cmp -s "$bk/socket.inc" /etc/nginx/summit/socket.inc || ! cmp -s "$bk/locations.inc" /etc/nginx/summit/locations.inc; then
  systemctl reload nginx
fi
ok=0
for i in {1..15};do
  if curl -fsS --max-time 4 --resolve rank.daifish.top:443:127.0.0.1 https://rank.daifish.top/summit/ | cmp - "$release/web/index.html" 2>/dev/null; then ok=1;break;fi
  sleep .25
done
test "$ok" -eq 1
curl -fsS --max-time 10 --resolve rank.daifish.top:443:127.0.0.1 https://rank.daifish.top/ -o /dev/null -w 'root %{http_code} %{size_download}\n'
systemctl enable "$name"
systemctl is-active "$name"
trap - ERR
printf 'Release %s\nBackup %s\n' "$release" "$bk"
ss -H -ltn 'sport = :4179'
