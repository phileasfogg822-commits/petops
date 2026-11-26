/**
 * PetOps preload — minimal bridge.
 * contextIsolation is on and nodeIntegration is off (see main.js), so the
 * web app gets exactly the two calls below and nothing else.
 */
'use strict';

const { contextBridge, ipcRenderer, shell } = require('electron');

contextBridge.exposeInMainWorld('petops', {
  /** App version + build SHA baked at build time (see version.json). */
  getVersion: () => ipcRenderer.invoke('petops:get-version'),
  /** Open a URL in the system browser (WhatsApp / mailto / calendar links). */
  openExternal: (url) => {
    if (typeof url === 'string' && /^(https?:|mailto:|tel:)/.test(url)) {
      return shell.openExternal(url);
    }
    return Promise.reject(new Error('Refused to open URL: ' + String(url)));
  },
});
