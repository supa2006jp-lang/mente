// Enter the disclosure through its visible trigger, just as a user would.
export async function revealTopMenuCommand(button){
 await button.waitFor({state:'attached'});
 if(!await button.isVisible()){
  const panel=await button.evaluate(node=>node.closest('.top-menu-popup')?.id);
  if(panel)await button.page().locator('[popovertarget="'+panel+'"]').click();
 }
 return button;
}

export async function clickTopMenuCommand(button){
 await revealTopMenuCommand(button);
 await button.click();
}
