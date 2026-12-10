import { contextBridge } from 'electron'

contextBridge.exposeInMainWorld('electrontemplate', {})
