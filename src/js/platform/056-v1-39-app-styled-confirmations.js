/* ===================== v1.39: app-styled confirmations ===================== */
/* Promise<boolean>. Escape or Cancel → false. For destructive actions the Cancel button gets the focus, so Enter does not delete. */
function appConfirm(msg,o={}){if(RC_PLAY){RC_PLAY.msgs.push('The tool asked a question: '+String(msg||o.title||''));return Promise.resolve(false)}const p=appDialog({title:o.title||'Please confirm',html:o.html||esc(String(msg)),buttons:[{label:o.cancel||'Cancel',value:false,cancel:true},{label:o.ok||'OK',value:true,primary:true,danger:!!o.danger}]});if(o.danger)document.querySelector('#appMsg [data-cancel]')?.focus();return p}

