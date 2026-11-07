# VietQR SDK for Lua & OpenResty / NGINX

Lightweight VietQR and QuickLink SVG/PNG generation for OpenResty, Nginx Lua, and Redis Lua scripts.

## Usage
```lua
local vietqr = require("vietqr")
local svg_url = vietqr.quicklink("970422", "0352350917", "compact2", 50000, "Cafe", nil, "/image", "svg")
```
