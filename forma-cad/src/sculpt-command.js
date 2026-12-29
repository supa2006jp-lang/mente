let command;

export function bindSculptCommand(button,open){
 command={button,open};
 button.onclick=()=>open();
}

export function openSculptForBody(bodyId,source='フォーム'){
 if(!command?.button.isConnected||command.button.disabled){
  throw Error(source+'を確定しました。現在の操作を終了してからスカルプトを開いてください。');
 }
 return command.open(bodyId);
}
