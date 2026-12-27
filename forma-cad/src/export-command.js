import {createExportDialog} from './export-dialog.js';
import {createExport3mfPreview} from './export-3mf-preview.js';

export function createOutputDialog(){
 return createExportDialog({createPreview:createExport3mfPreview});
}
