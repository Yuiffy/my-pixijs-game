# Summit uses a private loopback listener. No shared catch-all changes.
location = /summit {
    if ($host != rank.daifish.top) { return 404; }
    return 302 /summit/$is_args$args;
}
location = /summit/ridge {
    include /etc/nginx/summit/socket.inc;
    proxy_pass http://127.0.0.1:4179/ridge;
}
location = /ridge/toy {
    include /etc/nginx/summit/socket.inc;
    proxy_pass http://127.0.0.1:4179/ridge/toy;
}
location ^~ /summit/ {
    if ($host != rank.daifish.top) { return 404; }
    if ($uri !~ "^/summit/(index[.]html|game[.]js|credits[.]txt|[a-z]+[.](mp3|ogg))?$") { return 404; }
    access_log off;
    add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self' wss://rank.daifish.top; img-src 'self' data: blob:; media-src 'self' blob: data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" always;
    proxy_http_version 1.1;
    proxy_set_header Host rank.daifish.top;
    proxy_set_header Cookie "";
    proxy_set_header Authorization "";
    proxy_set_header Connection "";
    proxy_set_header Upgrade "";
    proxy_connect_timeout 4s;
    proxy_pass http://127.0.0.1:4179/;
}
