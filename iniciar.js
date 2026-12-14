// Algunos editores heredan esta variable y ejecutan Electron como Node.
delete process.env.ELECTRON_RUN_AS_NODE;
require('electron/cli.js');
