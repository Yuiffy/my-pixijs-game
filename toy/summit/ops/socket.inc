if ($host != rank.daifish.top) { return 404; }
access_log off;
proxy_http_version 1.1;
proxy_set_header Host rank.daifish.top;
proxy_set_header Origin $http_origin;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
proxy_set_header Cookie "";
proxy_set_header Authorization "";
proxy_read_timeout 75s;
proxy_send_timeout 75s;
proxy_buffering off;
proxy_connect_timeout 4s;
