/**
 * Outlook input helper: prepares plain-text mail drafts for copying into Outlook.
 * Display text is kept as Unicode escapes so this file stays encoding-safe.
 */
(function () {
    const DEFAULT_WRAP_AT = 38;
    const TXT = {
        noCore: '\u57fa\u5e79\u793e\u54e1\u304c\u898b\u3064\u304b\u308a\u307e\u305b\u3093',
        guestWorker: '\u30b2\u30b9\u30c8',
        guestWorkerNote: '\u57fa\u5e79\u793e\u54e1\u306a\u3057\u3067\u4f7f\u7528',
        openMemberManage: '\u4eba\u540d\u7ba1\u7406\u3092\u958b\u304f',
        noDraft: '\u4e0b\u66f8\u304d\u672a\u8a2d\u5b9a',
        name: '\u540d\u524d',
        selectCoreTitle: '\u57fa\u5e79\u793e\u54e1\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044',
        selectCoreBody: '\u9023\u7d61\u5e33\u306e\u4eba\u540d\u7ba1\u7406\u3067\u57fa\u5e79\u793e\u54e1\u3092\u767b\u9332\u3059\u308b\u3068\u3001\u3053\u306e\u753b\u9762\u3067\u500b\u5225\u306e\u30e1\u30fc\u30eb\u4e0b\u66f8\u304d\u3092\u4f5c\u308c\u307e\u3059\u3002',
        composing: '\u4f5c\u6210\u4e2d',
        draftSuffix: ' \u306e\u30e1\u30fc\u30eb\u4e0b\u66f8\u304d',
        clear: '\u30af\u30ea\u30a2',
        copyAll: '\u5168\u6587\u30b3\u30d4\u30fc',
        copyTo: '\u5b9b\u5148\u30b3\u30d4\u30fc',
        copyCc: 'CC\u30b3\u30d4\u30fc',
        copyBcc: 'BCC\u30b3\u30d4\u30fc',
        to: '\u5b9b\u5148',
        recipientDelimiterHelp: '宛先・CC・BCCの見出し付きでまとめて貼り付けできます。BCCは全文コピーに含まれません。',
        unregisteredAddress: '\u672a\u767b\u9332',
        addressBook: '\u5b9b\u5148\u7ba1\u7406',
        addressSelect: '\u5b9b\u5148\u9078\u629e',
        addressSearch: '\u5b9b\u5148\u30fb\u30b0\u30eb\u30fc\u30d7\u30fb\u5099\u8003\u3092\u691c\u7d22',
        familyName: '\u82d7\u5b57',
        givenName: '\u4e0b\u306e\u540d\u524d',
        email: '\u30e1\u30eb\u30a2\u30c9',
        group: '\u30b0\u30eb\u30fc\u30d7',
        groupPlaceholder: '\u30b0\u30eb\u30fc\u30d7\uff08\u6700\u5927\u0037\u3064\u30fb\u30ab\u30f3\u30de\u533a\u5207\u308a\uff09',
        groupLimit: '\u30b0\u30eb\u30fc\u30d7\u306f\u6700\u5927\u0037\u3064\u307e\u3067\u3067\u3059',
        note: '\u5099\u8003',
        contacts: '\u9023\u7d61\u5148',
        lastUpdated: '\u6700\u7d42\u66f4\u65b0',
        addGroup: '\u30b0\u30eb\u30fc\u30d7\u4e00\u62ec\u8ffd\u52a0',
        groupManage: '\u30b0\u30eb\u30fc\u30d7\u7ba1\u7406',
        addPersonToGroup: '\u4eba\u3092\u8ffd\u52a0',
        removeFromGroup: '\u30b0\u30eb\u30fc\u30d7\u304b\u3089\u5916\u3059',
        deleteGroup: '\u30b0\u30eb\u30fc\u30d7\u3092\u524a\u9664',
        groupDeleted: '\u30b0\u30eb\u30fc\u30d7\u3092\u524a\u9664\u3057\u307e\u3057\u305f',
        groupUpdated: '\u30b0\u30eb\u30fc\u30d7\u3092\u66f4\u65b0\u3057\u307e\u3057\u305f',
        addToGroup: '\u30b0\u30eb\u30fc\u30d7\u306b\u8ffd\u52a0',
        members: '\u6240\u5c5e',
        notInGroup: '\u672a\u6240\u5c5e',
        emptyGroup: '\u3053\u306e\u30b0\u30eb\u30fc\u30d7\u306f\u9023\u7d61\u5148\u306b\u8a2d\u5b9a\u3055\u308c\u3066\u3044\u307e\u305b\u3093',
        noContact: '\u9023\u7d61\u5148\u306a\u3057',
        noGroup: '\u30b0\u30eb\u30fc\u30d7\u306a\u3057',
        contactRequired: '\u9023\u7d61\u5148\u3092\u767b\u9332\u3057\u3066\u304f\u3060\u3055\u3044',
        emailRequired: '\u30e1\u30fc\u30eb\u30a2\u30c9\u30ec\u30b9\u5fc5\u9808',
        familyRequired: '\u82d7\u5b57\u5fc5\u9808',
        update: '\u66f4\u65b0',
        duplicateEmail: '\u540c\u3058\u30e1\u30eb\u30a2\u30c9\u304c\u65e2\u306b\u3042\u308a\u307e\u3059',
        saved: '\u767b\u9332\u3057\u307e\u3057\u305f',
        removed: '\u524a\u9664\u3057\u307e\u3057\u305f',
        close: '\u9589\u3058\u308b',
        addToTarget: '\u3053\u306e\u5b9b\u5148\u3078\u8ffd\u52a0',
        addToCc: '\u0043\u0043\u3078\u8ffd\u52a0',
        addToBcc: '\u0042\u0043\u0043\u3078\u8ffd\u52a0',
        select: '\u9078\u629e',
        subject: '\u4ef6\u540d',
        machine: '\u5dee\u3057\u8fbc\u307f1',
        insert1Label: '\u5dee\u3057\u8fbc\u307f1\u306e\u8868\u793a\u540d',
        recentInsert1: '\u6700\u8fd1\u306e\u5dee\u3057\u8fbc\u307f1',
        noRecentInsert1: '\u5c65\u6b74\u306a\u3057',
        autoWrap: '\u81ea\u52d5\u6539\u884c',
        mergeWrap: '\u6539\u884c\u6642\u7d50\u5408',
        mergeWrapHelp: 'Enterで分けた行の後半を次の行につなげます。自動改行では手動の改行を保ちます。',
        chars: '\u6587\u5b57\u6570',
        wrapNow: '\u6539\u884c\u3092\u6574\u3048\u308b',
        unwrapNow: '自動改行を戻す',
        removeBlankLines: '\u7a7a\u884c\u524a\u9664',
        undoBody: '\u623b\u308b',
        redoBody: '\u9032\u3080',
        pageName: '\u30da\u30fc\u30b8\u540d',
        draftPageCount: '\u4e0b\u66f8\u304d',
        duplicateDraftPage: '\u30da\u30fc\u30b8\u8907\u88fd',
        deleteDraftPage: '\u30da\u30fc\u30b8\u524a\u9664',
        draftPageDeleteAsk: '\u3053\u306e\u4e0b\u66f8\u304d\u30da\u30fc\u30b8\u3092\u524a\u9664\u3057\u307e\u3059\u304b\uff1f',
        templateApplyChoice: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u3092\u3069\u3053\u306b\u53cd\u6620\u3057\u307e\u3059\u304b\uff1f\n1: \u4eca\u306e\u30da\u30fc\u30b8\u306b\u53cd\u6620\n2: \u65b0\u898f\u30da\u30fc\u30b8\u3092\u4f5c\u3063\u3066\u53cd\u6620\n3: \u30ad\u30e3\u30f3\u30bb\u30eb',
        pageList: '\u30da\u30fc\u30b8\u4e00\u89a7',
        pageColor: '\u5165\u529b\u80cc\u666f\u8272',
        movePageUp: '\u4e0a\u3078',
        movePageDown: '\u4e0b\u3078',
        pageTitleLock: '\u56fa\u5b9a',
        applyCurrentPage: '\u4eca\u306e\u30da\u30fc\u30b8',
        applyNewPage: '\u65b0\u898f\u30da\u30fc\u30b8',
        templatePreview: '\u53cd\u6620\u30d7\u30ec\u30d3\u30e5\u30fc',
        cancel: '\u30ad\u30e3\u30f3\u30bb\u30eb',
        copyBody: '\u672c\u6587\u30b3\u30d4\u30fc',
        copySubject: '\u4ef6\u540d\u30b3\u30d4\u30fc',
        quickPhrases: '\u5b9a\u578b\u53e5',
        phrasePlaceholder: '\u5b9a\u578b\u53e5',
        addPhrase: '\u8ffd\u52a0',
        updatePhrase: '\u66f4\u65b0',
        phraseSaved: '\u5b9a\u578b\u53e5\u3092\u4fdd\u5b58\u3057\u307e\u3057\u305f',
        phraseDeleted: '\u5b9a\u578b\u53e5\u3092\u524a\u9664\u3057\u307e\u3057\u305f',
        showPhrase: '\u8868\u793a',
        hidePhrase: '\u975e\u8868\u793a',
        restorePhrase: '\u975e\u8868\u793a\u3092\u518d\u8868\u793a',
        noHiddenPhrase: '\u975e\u8868\u793a\u306e\u5b9a\u578b\u53e5\u306f\u3042\u308a\u307e\u305b\u3093',
        subjectPresets: '\u4ef6\u540d\u30d7\u30ea\u30bb\u30c3\u30c8',
        presetPlaceholder: '\u4ef6\u540d\u30d7\u30ea\u30bb\u30c3\u30c8',
        addPreset: '\u8ffd\u52a0',
        updatePreset: '\u66f4\u65b0',
        editPreset: '\u7de8\u96c6',
        deletePreset: '\u524a\u9664',
        presetSaved: '\u4ef6\u540d\u30d7\u30ea\u30bb\u30c3\u30c8\u3092\u4fdd\u5b58\u3057\u307e\u3057\u305f',
        presetDeleted: '\u4ef6\u540d\u30d7\u30ea\u30bb\u30c3\u30c8\u3092\u524a\u9664\u3057\u307e\u3057\u305f',
        recipientCheck: '\u5b9b\u5148\u30c1\u30a7\u30c3\u30af',
        noRecipientIssues: '\u5b9b\u5148\u306b\u5927\u304d\u306a\u554f\u984c\u306f\u3042\u308a\u307e\u305b\u3093',
        nextCopy: '\u6b21\u306b\u30b3\u30d4\u30fc',
        nextCopyDone: '\u5fc5\u8981\u306a\u9805\u76ee\u306f\u30b3\u30d4\u30fc\u6e08\u3067\u3059',
        templateDiff: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u5dee\u5206',
        diffNoChange: '\u7de8\u96c6\u4e2d\u306e\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u3068\u306e\u5dee\u5206\u306f\u3042\u308a\u307e\u305b\u3093',
        diffBefore: '\u5143',
        diffAfter: '\u4eca',
        fieldChanged: '\u5909\u66f4',
        fieldAdded: '\u8ffd\u52a0',
        fieldRemoved: '\u524a\u9664',
        toMissing: '\u5b9b\u5148\u304c\u7a7a\u3067\u3059',
        duplicateAddress: '\u540c\u3058\u5b9b\u5148\u304c\u5165\u3063\u3066\u3044\u307e\u3059',
        manyTo: '\u5b9b\u5148\u304c\u8907\u6570\u3042\u308a\u307e\u3059',
        copyWithRecipientIssues: '\u5b9b\u5148\u30c1\u30a7\u30c3\u30af\u306b\u8b66\u544a\u304c\u3042\u308a\u307e\u3059\u3002\u305d\u306e\u307e\u307e\u5168\u6587\u30b3\u30d4\u30fc\u3057\u307e\u3059\u304b\uff1f',
        inserted: '\u633f\u5165\u3057\u307e\u3057\u305f',
        prefixAdded: '\u4ef6\u540d\u306b\u8ffd\u52a0\u3057\u307e\u3057\u305f',
        bodyPlaceholder: '\u3053\u3053\u306b\u672c\u6587\u3092\u5165\u529b\u3002\u8cbc\u308a\u4ed8\u3051\u305f\u6587\u5b57\u306f\u30d7\u30ec\u30fc\u30f3\u30c6\u30ad\u30b9\u30c8\u306b\u306a\u308a\u307e\u3059\u3002',
        insertVars: '\u5dee\u3057\u8fbc\u307f',
        varDate: '{\u65e5\u4ed8}',
        varMachine: '{\u5dee\u3057\u8fbc\u307f1}',
        subjectInsert: '\u4ef6\u540d\u306b\u5dee\u3057\u8fbc\u307f',
        previewTitle: '\u30b3\u30d4\u30fc\u524d\u30d7\u30ec\u30d3\u30e5\u30fc',
        missingInsert1: '{\u5dee\u3057\u8fbc\u307f1}\u304c\u542b\u307e\u308c\u3066\u3044\u307e\u3059\u304c\u3001\u5dee\u3057\u8fbc\u307f1\u304c\u672a\u5165\u529b\u3067\u3059',
        templates: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8',
        searchApply: '\u984c\u540d\u3067\u691c\u7d22\u3057\u3066\u53cd\u6620',
        register: '\u767b\u9332',
        edit: '\u7de8\u96c6',
        editingTemplate: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u7de8\u96c6\u4e2d',
        overwriteSave: '\u4e0a\u66f8\u304d\u4fdd\u5b58',
        saveAsTemplate: '\u5225\u540d\u4fdd\u5b58',
        cancelEdit: '\u7de8\u96c6\u89e3\u9664',
        editLoaded: '\u7de8\u96c6\u7528\u306b\u8aad\u307f\u8fbc\u307f\u307e\u3057\u305f',
        templateTitle: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u984c\u540d',
        sameTitleWarning: '\u540c\u540d\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u3042\u308a\u3002\u767b\u9332\u6642\u306b\u78ba\u8a8d\u5f8c\u3001\u4e0a\u66f8\u304d\u3067\u304d\u307e\u3059\u3002',
        category: '\u5206\u985e',
        categoryAll: '\u5168\u5206\u985e',
        catRequest: '\u4f9d\u983c',
        catReport: '\u5831\u544a',
        catThanks: '\u304a\u793c',
        catReminder: '\u50ac\u4fc3',
        catTrouble: '\u30c8\u30e9\u30d6\u30eb\u9023\u7d61',
        catEstimate: '\u898b\u7a4d',
        catOrder: '\u6ce8\u6587',
        catRawOrder: '\u767a\u6ce8\uff08\u539f\u6599\uff09',
        catOther: '\u305d\u306e\u4ed6',
        templateSearch: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u691c\u7d22',
        noTemplate: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u304c\u3042\u308a\u307e\u305b\u3093',
        duplicate: '\u8907\u88fd',
        duplicateSuffix: '\uff08\u8907\u88fd\uff09',
        favorite: '\u304a\u6c17\u306b\u5165\u308a',
        unfavorite: '\u304a\u6c17\u306b\u5165\u308a\u89e3\u9664',
        color: '\u8272',
        changeColor: '\u8272\u3092\u5909\u66f4',
        clearColor: '\u8272\u3092\u6d88\u3059',
        moveUp: '\u4e0a\u3078',
        moveDown: '\u4e0b\u3078',
        dragTemplate: '\u30c9\u30e9\u30c3\u30b0\u3067\u4e26\u3073\u66ff\u3048',
        sortManual: '\u624b\u52d5\u9806',
        sortRecent: '\u6700\u8fd1\u4f7f\u3063\u305f\u9806',
        sortUsed: '\u4f7f\u7528\u56de\u6570\u9806',
        sortFavorite: '\u304a\u6c17\u306b\u5165\u308a\u9806',
        collapseBodyTop: '\u672c\u6587\u3092\u5927\u304d\u304f',
        expandBodyTop: '\u5165\u529b\u6b04\u3092\u8868\u793a',
        unnamed: '\u540d\u79f0\u672a\u8a2d\u5b9a',
        noSubject: '\u4ef6\u540d\u306a\u3057',
        delete: '\u524a\u9664',
        copied: '\u3057\u307e\u3057\u305f',
        titleRequired: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u984c\u540d\u3092\u5165\u529b\u3057\u3066\u304f\u3060\u3055\u3044',
        templateSavedA: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u300c',
        templateSavedB: '\u300d\u3092\u4fdd\u5b58\u3057\u307e\u3057\u305f',
        templateOverwriteAskA: '\u540c\u3058\u984c\u540d\u306e\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u300c',
        templateOverwriteAskB: '\u300d\u3092\u4e0a\u66f8\u304d\u3057\u307e\u3059\u304b\uff1f',
        templateAppliedB: '\u300d\u3092\u53cd\u6620\u3057\u307e\u3057\u305f',
        templateDeleteAskA: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u300c',
        templateDeleteAskB: '\u300d\u3092\u524a\u9664\u3057\u307e\u3059\u304b\uff1f',
        templateDeleted: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u3092\u524a\u9664\u3057\u307e\u3057\u305f',
        templateDuplicated: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u3092\u8907\u88fd\u3057\u307e\u3057\u305f',
        undo: '\u5143\u306b\u623b\u3059',
        restored: '\u623b\u3057\u307e\u3057\u305f',
        copyChecklist: '\u8cbc\u308a\u4ed8\u3051\u30c1\u30a7\u30c3\u30af',
        copiedMark: '\u30b3\u30d4\u30fc\u6e08',
        notCopiedMark: '\u672a\u30b3\u30d4\u30fc',
        recipientSets: '\u5b9b\u5148\u30bb\u30c3\u30c8',
        recipientSetName: '\u5b9b\u5148\u30bb\u30c3\u30c8\u540d',
        saveRecipientSet: '\u5b9b\u5148\u30bb\u30c3\u30c8\u767b\u9332',
        noRecipientSet: '\u5b9b\u5148\u30bb\u30c3\u30c8\u306a\u3057',
        apply: '\u53cd\u6620',
        draftClearAsk: ' \u306e\u30e1\u30fc\u30eb\u4e0b\u66f8\u304d\u3092\u30af\u30ea\u30a2\u3057\u307e\u3059\u304b\uff1f',
        exportPersonal: '\u500b\u4eba\u51fa\u529b',
        importPersonal: '\u500b\u4eba\u5165\u529b',
        personalExported: '\u500b\u4eba\u30c7\u30fc\u30bf\u3092\u51fa\u529b\u3057\u307e\u3057\u305f',
        personalImported: '\u500b\u4eba\u30c7\u30fc\u30bf\u3092\u5165\u529b\u3057\u307e\u3057\u305f',
        personalImportInvalid: '\u500b\u4eba\u30c7\u30fc\u30bf\u30d5\u30a1\u30a4\u30eb\u3067\u306f\u3042\u308a\u307e\u305b\u3093',
        personalImportNoWorker: '\u53d6\u308a\u8fbc\u3080\u500b\u4eba\u304c\u9078\u629e\u3055\u308c\u3066\u3044\u307e\u305b\u3093',
        personalImportMismatchA: '\u30d5\u30a1\u30a4\u30eb\u306f\u300c',
        personalImportMismatchB: '\u300d\u7528\u3067\u3059\u3002\u73fe\u5728\u9078\u629e\u4e2d\u306e\u300c',
        personalImportMismatchC: '\u300d\u3078\u53d6\u308a\u8fbc\u307f\u307e\u3059\u304b\uff1f',
        personalImportMissingWorker: '\u540c\u3058\u540d\u524d\u306e\u57fa\u5e79\u793e\u54e1\u304c\u898b\u3064\u304b\u3089\u306a\u3044\u305f\u3081\u3001\u73fe\u5728\u9078\u629e\u4e2d\u306e\u793e\u54e1\u3078\u53d6\u308a\u8fbc\u307f\u307e\u3059\u304b\uff1f',
        exportDraft: '\u4e0b\u66f8\u304d',
        exportCopyStatus: '\u30b3\u30d4\u30fc\u72b6\u614b',
        exportTemplates: '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8',
        exportAddressBook: '\u5b9b\u5148\u5e33',
        draftBackedUp: '\u73fe\u5728\u306e\u4e0b\u66f8\u304d\u3092\u30d0\u30c3\u30af\u30a2\u30c3\u30d7\u3057\u307e\u3057\u305f',
        colorFilter: '\u8272\u30d5\u30a3\u30eb\u30bf\u30fc',
        colorAll: '\u5168\u8272',
        colorAny: '\u8272\u3042\u308a',
        colorNone: '\u8272\u306a\u3057',
        colorRed: '\u8d64',
        colorYellow: '\u9ec4',
        colorGreen: '\u7dd1',
        colorBlue: '\u9752',
        colorGray: '\u7070',
        colorPresets: '\u8272\u30d7\u30ea\u30bb\u30c3\u30c8',
        compactCards: '\u30b3\u30f3\u30d1\u30af\u30c8',
        groupColor: '\u30b0\u30eb\u30fc\u30d7\u8272',
        usedCount: '\u4f7f\u7528',
        times: '\u56de',
        lastUsed: '\u6700\u7d42\u4f7f\u7528',
        importPreviewTitle: '\u5165\u529b\u524d\u30d7\u30ec\u30d3\u30e5\u30fc',
        previewWorker: '\u5bfe\u8c61',
        previewIncludes: '\u5185\u5bb9',
        previewBody: '\u672c\u6587\u5192\u982d',
        previewNoBody: '\u672c\u6587\u306a\u3057',
        addressBookDiffTitle: '\u5b9b\u5148\u5e33\u5dee\u5206',
        newContacts: '\u65b0\u898f\u9023\u7d61\u5148',
        updateContacts: '\u66f4\u65b0\u9023\u7d61\u5148',
        newRecipientSets: '\u65b0\u898f\u5b9b\u5148\u30bb\u30c3\u30c8',
        updateRecipientSets: '\u66f4\u65b0\u5b9b\u5148\u30bb\u30c3\u30c8',
        groups: '\u30b0\u30eb\u30fc\u30d7',
        importProceed: '\u3053\u306e\u5185\u5bb9\u3067\u5165\u529b\u3057\u307e\u3059\u304b\uff1f',
        addressBookImported: '\u5b9b\u5148\u5e33\u30c7\u30fc\u30bf\u3092\u5165\u529b\u3057\u307e\u3057\u305f',
        mailTo: '\u5b9b\u5148: ',
        mailCc: 'CC: ',
        mailBcc: 'BCC: ',
        mailSubject: '\u4ef6\u540d: '
    };
    const TEMPLATE_CATEGORIES = [
        { id: 'estimate', label: TXT.catEstimate },
        { id: 'order', label: TXT.catOrder },
        { id: 'raw_order', label: TXT.catRawOrder },
        { id: 'request', label: TXT.catRequest },
        { id: 'report', label: TXT.catReport },
        { id: 'trouble', label: TXT.catTrouble },
        { id: 'reminder', label: TXT.catReminder },
        { id: 'thanks', label: TXT.catThanks },
        { id: 'other', label: TXT.catOther }
    ];
    const TEMPLATE_CATEGORY_IDS = new Set(TEMPLATE_CATEGORIES.map(item => item.id));
    const DEFAULT_QUICK_PHRASES = [
        '\u304a\u4e16\u8a71\u306b\u306a\u3063\u3066\u304a\u308a\u307e\u3059\u3002',
        '\u3054\u78ba\u8a8d\u304a\u9858\u3044\u3044\u305f\u3057\u307e\u3059\u3002',
        '\u3054\u5bfe\u5fdc\u304a\u9858\u3044\u3044\u305f\u3057\u307e\u3059\u3002',
        '\u4ee5\u4e0a\u3001\u3088\u308d\u3057\u304f\u304a\u9858\u3044\u3044\u305f\u3057\u307e\u3059\u3002'
    ];
    const DEFAULT_SUBJECT_PRESETS = [
        '[\u898b\u7a4d\u4f9d\u983c]',
        '[\u6ce8\u6587]',
        '[\u767a\u6ce8]',
        '[\u78ba\u8a8d\u4f9d\u983c]',
        '[\u5831\u544a]'
    ];
    const TEMPLATE_COLOR_PRESETS = [
        { id: 'red', label: TXT.colorRed, color: '#fecaca' },
        { id: 'yellow', label: TXT.colorYellow, color: '#fef08a' },
        { id: 'green', label: TXT.colorGreen, color: '#bbf7d0' },
        { id: 'blue', label: TXT.colorBlue, color: '#bfdbfe' },
        { id: 'gray', label: TXT.colorGray, color: '#e2e8f0' }
    ];
    const DRAFT_PAGE_COLOR_PRESETS = [
        { id: 'none', label: TXT.colorNone, color: '' },
        { id: 'red', label: TXT.colorRed, color: '#fecaca' },
        { id: 'pink', label: '\u30d4\u30f3\u30af', color: '#fce7f3' },
        { id: 'orange', label: '\u30aa\u30ec\u30f3\u30b8', color: '#ffedd5' },
        { id: 'yellow', label: TXT.colorYellow, color: '#fef08a' },
        { id: 'green', label: TXT.colorGreen, color: '#bbf7d0' },
        { id: 'mint', label: '\u30df\u30f3\u30c8', color: '#ccfbf1' },
        { id: 'blue', label: TXT.colorBlue, color: '#bfdbfe' },
        { id: 'purple', label: '\u7d2b', color: '#ede9fe' },
        { id: 'gray', label: TXT.colorGray, color: '#e2e8f0' }
    ];

    // Shared records are identified by local IDs. Imported objects must not claim IDs of existing rows.
    const preparedOutlookLists = new WeakMap();
    function newOutlookRecordId(prefix) {
        return prefix + '_' + newOutlookPageId().slice(5);
    }

    // CC is not included in a generated reminder. Keep its source revision stable across
    // CC-only edits while rotating mailRevision for clipboard, export and editor checks.
    function advanceMailRevision(record, previous, ccOnly) {
        if (ccOnly && !record.reminderFor)
            record.reminderBaseRevision = previous.reminderBaseRevision || previous.mailRevision;
        else delete record.reminderBaseRevision;
        record.mailRevision = newOutlookRecordId('rev');
    }

    function prepareOutlookList(rows, prefix, normalize) {
        if (preparedOutlookLists.get(rows) === rows.length) return rows;
        const ids = new Set();
        const valid = row => row && typeof row === 'object' && !Array.isArray(row);
        const list = rows.every(valid) ? rows : rows.filter(valid);
        list.forEach((row, index) => {
            if (typeof row.id !== 'string' || !/^[\p{L}\p{N}_.:@-]+$/u.test(row.id) || ids.has(row.id)) {
                do { row.id = newOutlookRecordId(prefix); } while (ids.has(row.id));
            }
            ids.add(row.id);
            normalize?.(row, index);
        });
        preparedOutlookLists.set(list, list.length);
        return list;
    }

    function outlookKey(value) {
        return MaintenanceApp.toHalfWidthLower(String(value || '').trim().replace(/＠/g, '@'));
    }
    function outlookPersonKey(value) {
        return outlookKey(String(value || '').normalize('NFKC'))
            .replace(/[\s"「」]/g, '').replace(/(?:様|さん|殿)$/, '');
    }
    function getState() {
        const data = store.activeData;
        if (!data.outlookAssist || typeof data.outlookAssist !== 'object') {
            data.outlookAssist = { selectedWorker: '', draftsByWorker: {}, templates: [] };
        }
        if (!data.outlookAssist.draftsByWorker || typeof data.outlookAssist.draftsByWorker !== 'object') data.outlookAssist.draftsByWorker = {};
        if (!data.outlookAssist.draftPagesByWorker || typeof data.outlookAssist.draftPagesByWorker !== 'object') data.outlookAssist.draftPagesByWorker = {};
        if (!data.outlookAssist.draftPageIndexByWorker || typeof data.outlookAssist.draftPageIndexByWorker !== 'object') data.outlookAssist.draftPageIndexByWorker = {};
        if (!Array.isArray(data.outlookAssist.templates)) data.outlookAssist.templates = [];
        if (!Array.isArray(data.outlookAssist.recipientSets)) data.outlookAssist.recipientSets = [];
        if (!Array.isArray(data.outlookAssist.recipientContacts)) data.outlookAssist.recipientContacts = [];
        if (!data.outlookAssist.recipientGroupUpdatedAt || typeof data.outlookAssist.recipientGroupUpdatedAt !== 'object') data.outlookAssist.recipientGroupUpdatedAt = {};
        if (!data.outlookAssist.recipientGroupColors || typeof data.outlookAssist.recipientGroupColors !== 'object') data.outlookAssist.recipientGroupColors = {};
        if (!data.outlookAssist.insertHistoryByWorker || typeof data.outlookAssist.insertHistoryByWorker !== 'object' ||
            Array.isArray(data.outlookAssist.insertHistoryByWorker)) data.outlookAssist.insertHistoryByWorker = {};
        if (!data.outlookAssist.dateFormatByWorker || typeof data.outlookAssist.dateFormatByWorker !== 'object' ||
            Array.isArray(data.outlookAssist.dateFormatByWorker)) data.outlookAssist.dateFormatByWorker = {};
        // Legacy history has no reliable author. Leave it intact but never suggest it to another person.
        if (!Array.isArray(data.outlookAssist.subjectPresets)) data.outlookAssist.subjectPresets = [...DEFAULT_SUBJECT_PRESETS];
        if (!Array.isArray(data.outlookAssist.quickPhrases)) {
            data.outlookAssist.quickPhrases = DEFAULT_QUICK_PHRASES.map(text => ({ text, visible: true }));
        } else {
            data.outlookAssist.quickPhrases = data.outlookAssist.quickPhrases
                .map(item => typeof item === 'string' ? { text: item, visible: true } : { text: String(item?.text || '').trim(), visible: item?.visible !== false })
                .filter(item => item.text);
        }
        if (!data.outlookAssist.copyStatus || typeof data.outlookAssist.copyStatus !== 'object') data.outlookAssist.copyStatus = {};
        if (!data.outlookAssist.personalExportOptions || typeof data.outlookAssist.personalExportOptions !== 'object') {
            data.outlookAssist.personalExportOptions = { draft: true, copyStatus: true, templates: false, addressBook: false };
        }
        data.outlookAssist.personalExportOptions = {
            scope: data.outlookAssist.personalExportOptions.scope === 'all' ? 'all' : 'current',
            draft: data.outlookAssist.personalExportOptions.draft !== false,
            copyStatus: data.outlookAssist.personalExportOptions.copyStatus !== false,
            templates: !!data.outlookAssist.personalExportOptions.templates,
            addressBook: !!data.outlookAssist.personalExportOptions.addressBook
        };
        if (typeof data.outlookAssist.templateFilterCategory !== 'string') data.outlookAssist.templateFilterCategory = 'all';
        if (data.outlookAssist.templateFilterCategory !== 'all' && !TEMPLATE_CATEGORY_IDS.has(data.outlookAssist.templateFilterCategory)) data.outlookAssist.templateFilterCategory = 'all';
        if (typeof data.outlookAssist.templateFilterColor !== 'string') data.outlookAssist.templateFilterColor = 'all';
        if (!['manual', 'recent', 'used', 'favorite'].includes(data.outlookAssist.templateSortMode)) data.outlookAssist.templateSortMode = 'manual';
        if (typeof data.outlookAssist.showTemplateColorPresets !== 'boolean') data.outlookAssist.showTemplateColorPresets = false;
        if (typeof data.outlookAssist.compactTemplateCards !== 'boolean') data.outlookAssist.compactTemplateCards = false;
        if (typeof data.outlookAssist.bodyTopCollapsed !== 'boolean') data.outlookAssist.bodyTopCollapsed = false;
        data.outlookAssist.templates = prepareOutlookList(data.outlookAssist.templates, 'tmpl', (template, index) => {
            if (!Number.isFinite(Number(template.order))) template.order = index;
            template.favorite = !!template.favorite;
            template.cardColor = normalizeOutlookAssistTemplateColor(template.cardColor);
            template.useCount = Math.max(0, Number(template.useCount) || 0);
            template.lastUsedAt = String(template.lastUsedAt || '');
        });
        data.outlookAssist.recipientSets = prepareOutlookList(data.outlookAssist.recipientSets, 'rcpt');
        data.outlookAssist.recipientContacts = prepareOutlookList(data.outlookAssist.recipientContacts, 'addr', contact => {
            contact.familyName = String(contact.familyName || '').trim();
            contact.givenName = String(contact.givenName || '').trim();
            contact.email = String(contact.email || '').trim();
            contact.groups = normalizeOutlookAssistGroups(contact.groups || contact.group);
            contact.group = contact.groups[0] || '';
            contact.note = String(contact.note || '').trim();
            contact.updatedAt ||= new Date().toISOString();
        });
        return data.outlookAssist;
    }

    // Slot 1 uses the original property names and element IDs so old drafts still work.
    const INSERTS = [1, 2, 3, 4, 5].map(n => ({
        n, token: '{差し込み' + n + '}', fallback: '差し込み' + n,
        value: n === 1 ? 'machineName' : 'insert' + n,
        label: n === 1 ? 'insertLabel' : 'insertLabel' + n,
        input: 'outlook-assist-machine' + (n === 1 ? '' : '-' + n),
        labelInput: 'outlook-template-insert-label' + (n === 1 ? '' : '-' + n),
        example: ['会社名','担当者名','部品名','数量','納期'][n - 1]
    }));
    const EXTRA_INSERTS = INSERTS.slice(1);
    const INSERT_KEYS = INSERTS.flatMap(slot => [slot.value, slot.label]);
    const insertName = (draft, slot) => String(draft[slot.label] || '').trim() || slot.fallback;
    // Read only mail placeholders. Leave unrelated braces, wording and part codes intact.
    const insertPattern = /[{｛][ \t　]*(?:差し?込み?|日付|[dｄ][aａ][tｔ][eｅ](?![a-zａ-ｚ]))[^{}｛｝\r\n]{0,64}[}｝]?|(?:差し?込み?[ \t　]*[0-9０-９]+|日付)[ \t　]*[}｝]/giu;
    function normalizeInsertToken(token) {
        const key = token.normalize('NFKC').toLowerCase();
        if (/^\{[ \t]*(?:日付|date)[ \t]*\}$/.test(key)) return '{日付}';
        const match = key.match(/^\{[ \t]*差し?込み?[ \t]*([1-5])[ \t]*\}$/);
        return match ? '{差し込み' + match[1] + '}' : token;
    }
    function normalizedInserts(value) {
        return String(value || '').replace(insertPattern, normalizeInsertToken);
    }
    const insertUsed = (draft, slot, fields = MAIL_FIELDS) =>
        fields.some(k => normalizedInserts(draft[k]).includes(slot.token));
    const changedInsert = (a, b, field) => INSERTS.some(slot =>
        a[slot.value] !== b[slot.value] && (!field || normalizedInserts(b[field]).includes(slot.token)));
    function unknownOutlookInsert(draft, fields) {
        for (const field of fields) {
            const text = field === 'body' ? originalLines(draft) : String(draft[field] || '');
            for (const [token] of text.matchAll(insertPattern)) {
                const canonical = normalizeInsertToken(token);
                if (canonical === '{日付}') continue;
                const slot = INSERTS.find(slot => slot.token === canonical);
                if (slot) {
                    const nested = String(draft[slot.value] || '').match(insertPattern);
                    if (!nested) continue;
                    return { field, slot, message: '「' + insertName(draft, slot) + '」に「' + nested[0].slice(0, 40) +
                        '」が残っています。差し込み欄には実際の文字を入力してください。' };
                }
                const label = field === 'body' ? '本文' : field === 'subject' ? TXT.subject : recipientFieldName(field);
                return { field, message: label + 'の「' + token.slice(0, 40) + '」を確認してください。{日付} または {差し込み1}〜{差し込み5} が使えます。' };
            }
        }
        return null;
    }
    // Only the new text describes today's attachments and requested dates. Do
    // not apply this filter to BCC checks or to the content placed on the clipboard.
    function currentMessageText(text) {
        const lines = String(text || '').split(/\r\n?|\n|\u2028|\u2029/);
        const current = [];
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (/^[>＞]/u.test(line)) continue;
            if (/^[-─―_]{2,}\s*(?:original message|forwarded message|元のメッセージ|転送(?:された)?メッセージ)\s*[-─―_]{2,}$/iu.test(line) ||
                /^On .+ wrote\s*[:：]$/iu.test(line)) break;
            // A lone "From" in the user's text is not enough to discard the rest.
            if (/^(?:From|差出人|送信者)\s*[:：]/iu.test(line) &&
                lines.slice(i + 1,i + 4).some(next => /^\s*(?:Sent|Date|送信日時|送信日|日時)\s*[:：]/iu.test(next))) break;
            current.push(lines[i]);
        }
        return current.join('\n');
    }

    // Remove just the received/requested document. Another clause in the same
    // sentence may describe a separate attachment which needs checking.
    const attachmentRequest = /(?:を|して|し)?(?:ください|下さい|願います|(?:のほど)?(?:よろしく)?お願い(?:いた)?します|お願いでき|(?:いただ|頂)(?:け|きた|きます)|もらえ|ほしい|欲しい|(?:くださり|下さり|いただき|頂き|いただいて|頂いて)?[、,]?(?:ありがとう|有難う))/u;
    const incomingAttachment = new RegExp(
        '(?:(?:写真[のをもは、]?)?ご?添付|写真[のをもは、]?(?:ご?(?:送付|提供|共有|送信)|お送り|送って)|' +
        '(?:添付|別添|別紙)(?:の?(?:ファイル|資料|書類|写真|図面|見積書))?[のをもは、]?(?:ご?(?:送付|提供|共有|送信)|お送り|送って)?)' +
        attachmentRequest.source, 'gu');
    function attachmentNotice(text) {
        const rest = String(text || '').replace(/[ \t　]+/g, '').replace(
            /(?:(?:写真|別紙)を)?(?:(?:添付|別添)(?:の?(?:ファイル|資料|書類|図面|見積書|写真|物))?|別紙|写真)(?:の添付)?[はがも：:]?(?:なし|無し|不要|無い|ないです|ありません|ございません|しません|していません|しない(?:で|予定)?|(?:する|の)?必要(?:は|も|が)?(?:ありません|ございません|ない))/gu, '');
        const outgoing = rest
            .replace(/(?:ご?添付(?:して)?|ご?送付|お送り|ご?共有|送って)(?:いただいた|頂いた|くださった|下さった)(?:添付)?(?:ファイル|資料|書類|図面|見積書|写真)?/gu,'')
            .replace(/(?:添付|別添|別紙|写真)(?:の?(?:ファイル|資料|書類|図面|見積書|写真))?[をは、]?(?:拝受|受領|確認|拝見)(?:し|いたし|致し)ました/gu,'')
            .replace(/写真[をもは、]?(?:ありがとう|有難う|お願い(?:いた)?します)/gu,'')
            .replace(incomingAttachment,'');
        // A later delivery applies only to its own clause. Do not silence
        // another enclosure in this message or include a filename in prompts.
        const words = new Set();
        const clauses = outgoing.normalize('NFKC')
            .replace(/(後日|後ほど|明日|別途|来週|別メールで)[、,]|[、,](?=(?:明日|別途|後日|後ほど|来週|別メールで))/gu,'$1')
            .split(/[。！？!?、,;\r\n]|(?:ます|ました|です)が|ただし|一方で/u);
        for (const clause of clauses) {
            if (/(?:別送|別(?:の)?メール(?:で|にて|に分け|を)|後日|後ほど|改めて|明日|来週|次回|別途)(?!の)/u.test(clause) &&
                /(?:添付|送付|送信|送ります|送りし|送りいたし|お送りします|別送|お届け)/u.test(clause) &&
                !/(?:本|この)メールに(?:て|添付)|今回添付/u.test(clause)) continue;
            for (const word of clause.match(/添付|別紙|別添|写真/gu) || []) words.add(word);
            const sending = /(?:お?送り|送付|送信|添え)(?:し|いたし|致し)?(?:ます|ました|いたします)/u.test(clause);
            const filename = /[.](?:pdf|xlsx?|xlsm|docx?|pptx?|csv|zip|png|jpe?g)(?![a-z0-9])/iu.test(clause);
            if (filename && /(?:ファイル名|添付名)[:=]?/u.test(clause)) words.add('ファイル名');
            if (!sending) continue;
            if (filename) words.add('ファイル');
            if (/(?:PDF|Excel|エクセル|Word|ワード|CSV|ZIP)(?:ファイル|形式|版|データ)?(?:[)】」]|にて|で|を|も|と|にし)/iu.test(clause))
                words.add('資料の送付');
            if (/(?:メール|本状)?に?添え(?:て|ま|しま)/u.test(clause)) words.add('同封資料');
        }
        return [...words];
    }
    function extraInsertFields(draft, includeValues = true) {
        const extra = {};
        for (const slot of EXTRA_INSERTS) {
            if (includeValues && draft[slot.value]) extra[slot.value] = String(draft[slot.value]);
            if (draft[slot.label] && insertName(draft, slot) !== slot.fallback) extra[slot.label] = insertName(draft, slot);
        }
        return extra;
    }
    const MAIL_FIELDS = ['to', 'cc', 'bcc', 'subject', 'body'];
    const RECIPIENT_FIELDS = ['to', 'cc', 'bcc'];
    // Check the resolved, unwrapped text. The BCC header itself is never in a whole-letter copy.
    function bccInMailText(groups, subject, body) {
        const key = value => String(value || '').normalize('NFKC').toLowerCase();
        const addresses = groups.bcc.filter(looksLikeOutlookEmail).map(key);
        const links = [privateMailLink(subject) && '件名',privateMailLink(body) && '本文'].filter(Boolean);
        if (links.length) return links.join('・') + 'にBCCを含むメールリンクがあります。ほかの受信者にアドレスが見えるため、リンクからBCCを削除してください。';
        const pasted = value => {
            const text = key(value);
            if (!text.includes('@')) return false;
            const rows = text.split(/\r\n?|\n|\u2028|\u2029/);
            const header = bccHeading;
            const nextHeader = /^[【\[(]?[ \t]*(?:to|cc|from|sent|date|reply-to|subject|宛先|送信先|送信者|差出人|送信日時|日時|件名|本文)(?:[ \t]*[】\]):]|\t)/iu;
            // Outlook can wrap a display name and its <address> onto separate lines.
            // Follow that continuation through blank/quoted lines, never the next header.
            let remaining = 0;
            for (const row of rows) {
                const line = row.replace(/^(?:[ \t]*>)+[ \t]*/u, '').trim();
                if (!line) continue;
                const match = header.exec(line);
                if (match) remaining = 3; // Optional company and name, then the address.
                if (!remaining) continue;
                const value = match ? line.slice(match.index + match[0].length).trim() : line;
                if (!value) continue;
                if (nextHeader.test(value) || /^(?:なし|無し|未設定|非公開|省略|none|[-―—]+)[。.]?$/iu.test(value)) {
                    remaining = 0;
                    continue;
                }
                if (/[^\s<>@]@[^\s<>@]+/u.test(value)) return true;
                remaining = /[。!?！？]/u.test(value) ? 0 : remaining - 1;
            }
            return false;
        };
        const headers = [pasted(subject) && '件名', pasted(body) && '本文'].filter(Boolean);
        if (headers.length) return headers.join('・') + 'にBCCの宛先行があります。貼り付けた行はほかの受信者にも見えます。削除するか確認してください。';
        if (!addresses.length) return '';
        function containsAddress(value) {
            const text = key(value);
            if (!text.includes('@')) return false;
            return addresses.some(address => {
                let start = -1;
                while ((start = text.indexOf(address, start + 1)) !== -1) {
                    const end = start + address.length;
                    if (start && /[a-z0-9.!#$%&'*+^_`{|}~@-]/.test(text[start - 1])) continue;
                    if (/[a-z0-9@-]/.test(text[end] || '') || (text[end] === '.' && /[a-z0-9]/.test(text[end + 1] || ''))) continue;
                    return true;
                }
                return false;
            });
        }
        const locations = [containsAddress(subject) && '件名', containsAddress(body) && '本文'].filter(Boolean);
        return locations.length ? locations.join('・') + 'にBCCと同じメールアドレスが含まれています。ほかの受信者にも見えます。' : '';
    }
    // A mailto header may contain an encoded mailbox, even with no BCC field
    // on the draft. Split the headers before decoding to keep ?subject=... intact.
    function privateMailLink(value) {
        const text = String(value || '').normalize('NFKC');
        if (!/mailto:/i.test(text)) return false;
        for (const match of text.matchAll(/mailto:([^\s<>"「」『』、。]*)/giu)) {
            const query = match[1].indexOf('?');
            if (query < 0) continue;
            for (const field of match[1].slice(query + 1).split(/&(?:amp;|#0*38;|#x0*26;)?/iu)) {
                const cut = field.indexOf('=');
                if (cut < 1) continue;
                let name = field.slice(0,cut), address = field.slice(cut+1);
                try { name = decodeURIComponent(name); } catch { continue; }
                if (name.trim().toLowerCase() !== 'bcc') continue;
                try { address = decodeURIComponent(address); } catch { /* Keep malformed values private too. */ }
                if (address.trim()) return true;
            }
        }
        return false;
    }

    const bccHeading = /(?:^|[\s>,;、|])(?:bcc|非表示の宛先)(?:[ \t]*:|(?=\s|$))|[【\[(][ \t]*(?:bcc|非表示の宛先)[ \t]*:?[ \t]*[】\])][ \t]*:?/iu;
    // An old suggestion with an address has no provenance: it may have come from a BCC copy.
    // Only retain address suggestions we saw used in a visible field without a BCC overlap.
    const addressInSuggestion = row => /[@＠]|%40/iu.test(row.value + ' ' + row.label);
    const privateSuggestion = row => bccHeading.test((row.label + '\n' + row.value).normalize('NFKC'));

    // Older drafts, bulk paste and inserts can contain the remains of a link
    // (the mailto: prefix may already have been stripped). Never copy that query.
    function hasRecipientQuery(value) {
        const text = String(value || '').normalize('NFKC').replace(/"(?:\\.|[^"\\\r\n])*"/gu,' ');
        return /mailto:[^\s<>]*\?|(?:^|[\s?&,;、])(?:bcc|cc|to)\s*=|\?(?:subject|body)=/iu.test(text) ||
            /[?&][^\s<>]*%[a-f0-9]{2}[^\s<>]*=/iu.test(text);
    }
    // An expanded value is never a paste action. Do not silently move it or strip
    // a private header as a display name. Keep the editable source intact.
    function privateRecipientHeader(draft, field, applied) {
        if (hasRecipientQuery(applied)) {
            const slot = INSERTS.find(s => insertUsed(draft,s,[field]) && hasRecipientQuery(draft[s.value]));
            return {field,slot,link:true,message:recipientFieldName(field) + 'にメールリンクの情報が残っています。リンクを宛先欄に貼り直すか、アドレスだけを入力してください。'};
        }
        if (field === 'bcc') return null;
        const hidden = value => bccHeading.test(String(value || '').normalize('NFKC')
            .replace(/"(?:\\.|[^"\\\r\n])*"/gu, ' '));
        if (!hidden(applied)) return null;
        const slot = INSERTS.find(s => insertUsed(draft,s,[field]) && hidden(draft[s.value]));
        const where = recipientFieldName(field) + (slot ? 'の' + slot.fallback : '');
        return {field,slot,message:where + 'にBCCの見出しがあります。非公開の宛先はBCC欄に分けてください。'};
    }
    // Compare with the source BCC list before any operation that drops its header.
    function disclosureOnReuse(app, source, draft = source, title = '') {
        const {groups,blocked} = app.getOutlookAssistRecipientPlan(source);
        if (blocked.length) return blocked[0].message;
        const headings = [title, ...INSERTS.map(slot => draft[slot.label])].filter(Boolean).join('\n');
        const resolve = text => app.applyOutlookAssistVariables(text, draft);
        if (headings && (bccInMailText(groups, headings, '') || bccInMailText(groups, resolve(headings), ''))) {
            return '題名または差し込み名にBCCの情報があります。';
        }
        return bccInMailText(groups, resolve(draft.subject), app.outlookResolvedBody(draft)) ||
            bccInMailText(groups, draft.subject, originalLines(draft));
    }

    // Company names in the supplier directory take precedence over domain hints.
    // Never use a BCC address for a visible-recipient warning.
    function visibleSharingNotice(app, groups, draft) {
        if (!groups.cc.length && groups.to.length < 2) return '';
        const visible = new Set([...groups.to,...groups.cc].filter(looksLikeOutlookEmail).map(outlookKey));
        if (visible.size < 2) return '';
        const directory = app.getPartSupplierIndex();
        const known = new Set(), matched = new Set();
        for (const entry of store.activeData.partSuppliers || []) {
            const email = outlookKey(entry?.email);
            if (!visible.has(email) || !directory.valid(entry)) continue;
            known.add(directory.resolve(entry.name));
            matched.add(email);
        }
        // Part mail already asks for approval with the exact supplier name and address.
        if (groups.cc.length && draft.partMail?.company && [...known].some(company => company !== directory.resolve(draft.partMail.company))) return '';
        if (known.size > 1) return 'company';
        const domains = new Set([...visible].map(address => address.split('@')[1]));
        return matched.size !== visible.size && domains.size > 1 ? 'domain' : '';
    }

    // Store only which checks passed for this page. Never put addresses, message
    // text or supplier names in the copy flags. Personal transfers omit approvals.
    const reviewKeys = ['multiple','company','domain','subject','body'];
    function reviewedNotices(flags) {
        return reviewKeys.filter(k => Array.isArray(flags?.reviewed) && flags.reviewed.includes(k));
    }
    function updateNotices(flags, keys, accepted) {
        if (!keys.length) return;
        const previous = reviewedNotices(flags);
        const next = reviewKeys.filter(k => keys.includes(k) ? accepted : previous.includes(k));
        if (next.length) flags.reviewed = next;
        else delete flags.reviewed;
    }
    function forgetNotices(flags, field) {
        if (!flags.reviewed || field === 'bcc') return;
        updateNotices(flags,field === 'to' ? ['multiple','company','domain'] :
            field === 'cc' ? ['company','domain'] : [field],false);
    }
    function visibleNotices(app, draft, groups, field = 'all') {
        const result = {};
        if (field !== 'cc' && groups.to.length > 1) result.multiple = '宛先は' + groups.to.length + '件です。';
        const issue = field === 'cc' && !groups.cc.length ? '' : visibleSharingNotice(app,groups,draft);
        if (issue) result[issue] = (groups.cc.length ? '宛先・CC' : '宛先') +
            (issue === 'company' ? 'に異なる仕入先のアドレスがあります。' : 'に異なるドメインのアドレスがあります。');
        return result;
    }
    function attachmentNotices(subject, body) {
        const result = {};
        // The original request is quoted for reference, not attached again. Only cut
        // our exact separator here: other checks still need the full text.
        body = String(body || '').split(/^[ \t　]*――[ \t　]*前回のご依頼[ \t　]*――[ \t　]*$/mu,1)[0];
        for (const [key,text] of [['subject',subject],['body',body]]) {
            const words = attachmentNotice(key === 'body' ? currentMessageText(text) : text);
            if (words.length) result[key] = (key === 'subject' ? '件名' : '本文') + '　「' + words.join('」「') + '」';
        }
        return result;
    }

    function pendingMailChecks(app, draft, groups, subject, body, flags) {
        const reviewed = reviewedNotices(flags);
        const pending = notices => Object.keys(notices).filter(k => !reviewed.includes(k));
        const sharing = visibleNotices(app,draft,groups);
        return {sharing, addresses:pending(sharing), attachments:pending(attachmentNotices(subject,body))};
    }

    function recipientFieldName(field) {
        return field === 'to' ? TXT.to : field.toUpperCase();
    }

    // Join a wrapped display name to its explicit address before name resolution.
    // Never join separate headers, completed addresses or explicitly separated items.
    function joinRecipientLines(text) {
        const lines = [];
        for (const row of text.split('\n')) {
            const line = row.trim();
            if (!line) continue;
            const prior = lines.at(-1) || '';
            const tail = prior.split(/[,;，；、]/u).at(-1).trim();
            const quotedName = /(?:^|[,;，；、])\s*"(?:\\.|[^"\\])*"$/u.test(prior) && /^[<＜〈]/u.test(line);
            if ((quotedName || (tail && !/[@＠<>＜＞]/u.test(tail))) &&
                /^(?:[<＜]\s*[^<>＜＞\s@＠]+[@＠][^<>＜＞\s@＠]+\s*[>＞]|[^\s<>＜＞,;，；、@＠]+[@＠][^\s<>＜＞,;，；、@＠]+(?:$|[\s,;，；、]))/u.test(line)) {
                lines[lines.length - 1] += ' ' + line;
            } else lines.push(line);
        }
        return lines.join('\n');
    }

    // Only handle a single, complete mail link. Decode each part once, after
    // splitting the query (a literal + in a mailbox is not a form-encoded space).
    function mailLinkSections(raw, target) {
        const link = raw.trim().replace(/^<(mailto:[^<>]+)>$/iu,'$1');
        if (!/^mailto:/iu.test(link)) {
            return hasRecipientQuery(link) ? {invalid:true,link:true} : null;
        }
        const bad = {invalid:true,link:true};
        const sections = {to:[],cc:[],bcc:[]};
        const add = (field, value) => {
            const decoded = decodeURIComponent(value);
            if (/[\u0000-\u001f\u007f\u2028\u2029]/u.test(decoded)) return false;
            for (const piece of decoded.split(/[,;，；、]/u)) {
                const address = piece.trim().replace(/＠/gu,'@');
                if (!address) continue;
                if (hasRecipientQuery(address) || !looksLikeOutlookEmail(address)) return false;
                sections[field].push(address);
            }
            return true;
        };
        if (/[\r\n\u2028\u2029#]/u.test(link)) return bad;
        const cut = link.indexOf('?');
        const path = link.slice(7,cut < 0 ? undefined : cut);
        let ignored = false, routed = false;
        try {
            if (cut >= 0) for (const pair of link.slice(cut + 1).split('&')) {
                if (!pair) continue;
                const index = pair.indexOf('=');
                if (index < 1) return bad;
                const name = decodeURIComponent(pair.slice(0,index)).toLowerCase();
                if (!RECIPIENT_FIELDS.includes(name)) {
                    // Never import arbitrary headers or overwrite this draft's text.
                    if (name !== 'subject' && name !== 'body') return bad;
                    ignored = true;
                    continue;
                }
                routed = true;
                if (!add(name,pair.slice(index + 1))) return bad;
            }
            // A bare address belongs to the focused field. A link with separate
            // recipient headers describes a message with its own To / CC / BCC.
            const field = routed ? 'to' : target;
            const others = sections[field].splice(0);
            if (!add(field,path)) return bad;
            sections[field].push(...others);
        } catch { return bad; }
        return RECIPIENT_FIELDS.some(k => sections[k].length) ? {sections,link:true,ignored} : bad;
    }

    // Parse labeled recipients before flattening line breaks. A continuation line
    // belongs to the previous header, including when that header is Bcc.
    function splitRecipientHeaders(text, target) {
        const sections = { to: [], cc: [], bcc: [] };
        let field = target, last = 0, found = false;
        // Ignore words that look like headers inside an Outlook display name.
        // Preserve code-unit offsets so the addresses come from the untouched paste.
        const labelsOnly = text.replace(/"(?:\\.|[^"\\\r\n])*"|<[^<>\r\n]*>|＜[^＜＞\r\n]*＞/g, part => '_'.repeat(part.length))
            .replace(/[Ａ-Ｚａ-ｚ：［］（）]/gu, ch => ch.normalize('NFKC'));
        // Bracketed headings can even touch the previous address. Match on the
        // masked string so "[BCC]" inside a quoted display name is left intact.
        const names = 'to|bcc|cc|宛先|送信先|非表示の宛先|送信者|差出人|件名|送信日時|日時|本文|from|subject|sent|date|reply-to';
        const label = new RegExp([
            '[【\\[(][ \\t　]*(' + names + ')[ \\t　]*:?[ \\t　]*[】\\])][ \\t　]*:?',
            '(?:^|[\\s;,，；、])(' + names + ')(?:[ \\t　]*:|[ 　]*\\t+)',
            '(?:^|[\\s;,，；、])(bcc|非表示の宛先)(?=\\s|$)',
            '(?:^|[\\r\\n;,，；、])[ \\t　]*(to|cc|宛先|送信先)(?=\\s)'
        ].join('|'),'giu');
        const add = part => {
            if (part.trim()) sections[field].push(joinRecipientLines(part));
        };
        for (const match of labelsOnly.matchAll(label)) {
            const name = (match[1] || match[2] || match[3] || match[4]).toLowerCase();
            const key = name === '宛先' || name === '送信先' ? 'to' : name === '非表示の宛先' ? 'bcc' : name;
            if (!RECIPIENT_FIELDS.includes(key)) return { invalid: true };
            add(text.slice(last, match.index));
            field = key;
            found = true;
            last = match.index + match[0].length;
        }
        if (!found) return null;
        add(text.slice(last));
        return { sections };
    }

    function newOutlookPageId() {
        return 'page_' + (globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`);
    }

    function pageStatusKey(worker, page) {
        return `${worker}::${page.pageId}`;
    }

    function pageHistoryKey(worker, page) {
        return JSON.stringify([store.data.currentDepartmentId, worker, page.pageId]);
    }

    // Only field names belong in persistent copy state. Deleted addresses stay in this tab's undo history.
    function markedRecipients(status, key) {
        return Array.isArray(status?.[key]) ? RECIPIENT_FIELDS.filter(k => status[key].includes(k)) : [];
    }
    function markRecipientField(status, key, field, on) {
        const items = new Set(markedRecipients(status, key));
        if (on) items.add(field); else items.delete(field);
        if (items.size) status[key] = [...items]; else delete status[key];
    }
    const copyRecipientKeys = ['editedRecipients','removedRecipients','addedRecipients','copiedEmpty'];
    const recipientsToRecopy = flags => markedRecipients(flags,'addedRecipients')
        .filter(field => field !== 'bcc' && !flags[field]);
    function trackCopiedRecipientChange(flags, field, before, after) {
        forgetNotices(flags,field);
        const remaining = new Set(after.map(outlookKey));
        // An address added after a blank full copy never reached Outlook. Leave any
        // earlier, real removal warning alone until the user acknowledges it.
        const copiedBlank = field !== 'bcc' && !flags[field] && markedRecipients(flags,'copiedEmpty').includes(field);
        const removed = !copiedBlank && before.some(address => !remaining.has(outlookKey(address)));
        if (field !== 'bcc') {
            const prior = new Set(before.map(outlookKey));
            if (!remaining.size || after.some(address => !prior.has(outlookKey(address))))
                markRecipientField(flags,'addedRecipients',field,!!remaining.size);
        }
        markRecipientField(flags,'editedRecipients',field,true);
        if (removed) markRecipientField(flags,'removedRecipients',field,true);
        flags[field] = false;
        return removed;
    }
    // Remember which fields require a fresh copy, never the text on the clipboard.
    const textFields = ['subject','body'];
    function textMarkers(flags,key) {
        return textFields.filter(k => Array.isArray(flags?.[key]) && flags[key].includes(k));
    }
    function setTextMarker(flags,key,field,on) {
        const selected = textMarkers(flags,key);
        const next = textFields.filter(k => k === field ? on : selected.includes(k));
        if (next.length) flags[key] = next; else delete flags[key];
    }
    function changedCopyText(flags) {
        return textMarkers(flags,'changedText').filter(k => !flags[k]);
    }
    function invalidateCopy(flags, field, copiedDuringEdit = false, hasContent = true) {
        forgetNotices(flags,field);
        if (textFields.includes(field)) {
            if (textMarkers(flags,'emptyText').includes(field)) {
                setTextMarker(flags,'changedText',field,hasContent);
            } else if (flags[field] || copiedDuringEdit) {
                setTextMarker(flags,'changedText',field,true);
            }
        }
        flags[field] = false;
    }
    function normalizeCopyStatus(value) {
        const status = Object.fromEntries(MAIL_FIELDS.map(field => [field, value?.[field] === true]));
        if (value?.dates && typeof value.dates === 'object') {
            status.dates = Object.fromEntries(MAIL_FIELDS.filter(field => typeof value.dates[field] === 'string')
                .map(field => [field, value.dates[field]]));
        }
        const empty = textMarkers(value,'emptyText').filter(k => !status[k]);
        if (empty.length) status.emptyText = empty;
        const changed = changedCopyText(value);
        if (changed.length) status.changedText = changed;
        for (const key of copyRecipientKeys) {
            const items = markedRecipients(value, key);
            if (items.length) status[key] = items;
        }
        return status;
    }

    function hasOutlookInsert(value) {
        return /\{差し込み[1-5]\}/u.test(normalizedInserts(value));
    }
    const dateVariable = /[{｛][ \t　]*(?:日付|[dｄ][aａ][tｔ][eｅ])[ \t　]*[}｝]/iu;
    function copyDateKey() {
        const now = new Date();
        return [now.getFullYear(), now.getMonth() + 1, now.getDate(), getOutlookAssistDateFormatSafe()].join('/');
    }

    function checkCopiedDates(draft, flags) {
        if (!draft || !flags || draft.sentDateText) return;
        for (const field of MAIL_FIELDS) {
            if (flags[field] && dateVariable.test(draft[field]) && flags.dates?.[field] !== copyDateKey()) {
                invalidateCopy(flags,field);
            }
        }
    }

    const MAIL_STATES = Object.freeze({unsent:'未送信', sent:'送信済み', waiting:'返信待ち', complete:'完了'});
    const mailState = draft => typeof draft.mailStatus === 'string' &&
        Object.prototype.hasOwnProperty.call(MAIL_STATES, draft.mailStatus) ? draft.mailStatus : 'unsent';
    const protectedLetter = draft => mailState(draft) === 'waiting' || mailState(draft) === 'sent' || !!draft.sentDateText;
    const threadId = page => page.reminderFor || page.pageId;
    function statusTime(page) {
        const time = Date.parse(page.mailStatusAt || page.updatedAt);
        return Number.isFinite(time) ? time : -Infinity;
    }

    // Old reminders pointed at the previous reminder. Resolve links within one employee only.
    // Never discard letters or identify a thread by its subject, supplier or part number.
    function reconcileReminders(pages, changed, incoming) {
        if (!pages.some(p => p.reminderFor)) return;
        const byId = new Map(pages.map(p => [p.pageId,p]));
        // Layout edits (for example changing a page color) must never re-complete a reopened thread.
        const finish = p => { p.mailStatus = 'sent'; p.replyDue = ''; delete p.mailStatusAt; };
        for (const page of pages) {
            if (!page.reminderFor) continue;
            const seen = new Set([page.pageId]);
            let id = page.reminderFor;
            while (!seen.has(id) && byId.get(id)?.reminderFor) {
                seen.add(id);
                id = byId.get(id).reminderFor;
            }
            if (seen.has(id)) { delete page.reminderFor; continue; }
            page.reminderFor = id;
        }
        const tracked = new Map(), completed = new Map();
        for (const page of pages) {
            if (page.mailStatus === 'complete') {
                const id = threadId(page), time = statusTime(page);
                const last = completed.get(id);
                if (!last || time > statusTime(last) || (time === statusTime(last) && incoming?.has(last)))
                    completed.set(id,page);
            }
        }
        if (changed && ['waiting','complete'].includes(changed.mailStatus)) tracked.set(threadId(changed),changed);
        // Explicit actions win. Otherwise use the last status/deadline change, never page order or
        // the due date itself. Keep the local decision on a tie with an imported copy.
        for (const page of pages) {
            if (page.mailStatus !== 'waiting') continue;
            const id = threadId(page), previous = tracked.get(id);
            const closed = completed.get(id);
            if (page !== changed && closed && (statusTime(closed) > statusTime(page) ||
                (incoming?.has(page) && !incoming.has(closed) && statusTime(closed) === statusTime(page)))) {
                finish(page);
                continue;
            }
            if (!previous) tracked.set(id,page);
            else if (previous !== page) {
                const preferOnTie = incoming?.has(page) !== incoming?.has(previous)
                    ? incoming.has(previous) : page.reminderFor && !previous.reminderFor;
                if (previous !== changed && (statusTime(page) > statusTime(previous) ||
                    (statusTime(page) === statusTime(previous) && preferOnTie))) {
                    finish(previous);
                    tracked.set(id,page);
                } else finish(page);
            }
        }
    }

    const replyLate = draft => mailState(draft) === 'waiting' && MaintenanceStore.validOrderDay(draft.replyDue) &&
        draft.replyDue < MaintenanceStore.toLocalDateString();
    function pendingReplyInput(dialog) {
        return [...dialog.querySelectorAll('.outlook-inline-deadline input')].find(input =>
            input.value || input.validity.badInput);
    }
    const REPLY_BUCKETS = {overdue:'返信期限超過', today:'本日期限', week:'7日以内', unset:'返信期限未設定'};
    function replyBucket(draft) {
        if (mailState(draft) !== 'waiting') return '';
        if (!MaintenanceStore.validOrderDay(draft.replyDue)) return 'unset';
        const today = MaintenanceStore.toLocalDateString();
        if (draft.replyDue < today) return 'overdue';
        if (draft.replyDue === today) return 'today';
        // ISO days at UTC midnight avoid local daylight-saving jumps.
        return Date.parse(draft.replyDue) - Date.parse(today) <= 7 * 86400000 ? 'week' : '';
    }

    // A four-digit number alone can be reused. Compare the supplier and stable order/stock identities.
    function inquiryKeys(page, answered) {
        const ref = page.partMail;
        if (!ref || ref.departmentId !== store.data.currentDepartmentId) return [];
        const company = MaintenanceStore.partCompanyKey(ref.company);
        if (!company) return [];
        const items = ref.quote ? (Array.isArray(ref.quotes) && ref.quotes.length ? ref.quotes : [ref.quote]) : ref.orders;
        if (!Array.isArray(items)) return [];
        const unique = new Set();
        for (const item of items) {
            const id = ref.quote ? item?.stockCardId : item?.id;
            if (ref.quote && answered?.has(id)) continue;
            if (id) unique.add(JSON.stringify([company,ref.quote ? 'quote':'order',String(id)]));
            if (!ref.quote && item?.number && item.description) {
                unique.add(JSON.stringify([company,'number',item.number,outlookKey(item.description)]));
            }
        }
        return [...unique];
    }
    function waitingInquiries(app) {
        const state = app.getOutlookAssistState();
        const byKey = new Map();
        // Inspect only this department. Never include another employee's message or recipients in a notice.
        for (const worker of new Set([...Object.keys(state.draftPagesByWorker),...Object.keys(state.draftsByWorker)])) {
            const pages = state.draftPagesByWorker[worker];
            let letters = Array.isArray(pages) && pages.length ? pages : [state.draftsByWorker[worker]];
            if (letters.some(p => p?.reminderFor)) {
                letters = letters.filter(Boolean).map(p => ({...p}));
                reconcileReminders(letters);
            }
            const answered = app.outlookAnsweredQuoteCards(letters);
            for (const page of letters) {
                if (page?.mailStatus !== 'waiting') continue;
                for (const key of inquiryKeys(page,answered(page))) {
                    if (!byKey.has(key)) byKey.set(key,[]);
                    byKey.get(key).push(page);
                }
            }
        }
        return byKey;
    }
    function waitingDuplicates(page, index) {
        if (!page.partMail || mailState(page) !== 'unsent') return 0;
        const waiting = new Set();
        for (const key of inquiryKeys(page)) for (const match of index.get(key) || []) {
            if (!page.reminderFor || page.reminderFor !== threadId(match)) waiting.add(match);
        }
        return waiting.size;
    }
    function duplicateNotice(count) {
        return '同じ仕入先への同じ部品の見積依頼または同じ注文の納期確認が、部署内に返信待ちで' + count +
            '件あります。重複した問い合わせにならないか確認してください。';
    }
    function createEmptyDraft() {
        return { pageTitle: '', pageTitleLocked: false, pageColor: '', to: '', cc: '', bcc: '', subject: '', body: '', wrapAt: DEFAULT_WRAP_AT, autoWrap: true, insertLabel: TXT.machine };
    }

    function quoteRecords(page) {
        return [page.quoteAnswers?.length && '見積回答' + page.quoteAnswers.length + '件',
            page.quoteCancellations?.length && '発注取消履歴'].filter(Boolean).join('と');
    }

    // Ordinary reminders also have a stable source. Delivery inquiries additionally need the
    // same department, supplier and order IDs. A subject or a four-digit number is not an ID.
    function ordinaryReminderMatches(child, parent) {
        if (!parent || parent.reminderFor || parent.reminderSourceId || parent.partMail?.quote || child.partMail?.quote) return false;
        const a = child.partMail, b = parent.partMail;
        if (!a || !b) return !a && !b;
        if (!a.departmentId || a.departmentId !== b.departmentId || !a.company ||
            MaintenanceStore.partCompanyKey(a.company) !== MaintenanceStore.partCompanyKey(b.company) ||
            !Array.isArray(a.orders) || !Array.isArray(b.orders)) return false;
        // A refreshed reminder may omit entire orders that have since closed.
        // The original set of order IDs must still match exactly.
        const omitted = child.reminderFor && Array.isArray(a.omittedOrderIds) ? a.omittedOrderIds : [];
        if (a.orders.length + omitted.length !== b.orders.length) return false;
        const ids = new Set(b.orders.map(order => order?.id));
        return ids.size === b.orders.length && omitted.every(id => id && ids.delete(id)) &&
            a.orders.every(order => order?.id && ids.delete(order.id));
    }

    // Inspect the raw backup before draft normalization can discard malformed replies.
    // Reject whole pages, including their copy flags. Never detach an existing order.
    function reviewQuoteImport(app, payload, target, current, index, undo = false) {
        const incoming = payload.draftPages || (payload.draft ? [payload.draft] : []);
        const append = [], replace = [], parents = [];
        const relinks = [], repeated = [];
        const preserve = [];
        const result = {append,replace,parents,relinks,repeated,preserve};
        if (!incoming.length) return result;
        const state = app.getOutlookAssistState();
        const orders = new Map((store.activeData.partOrders || []).filter(o => o.quoteReplyId &&
            (!o.cancelledOn || o.received > 0)).map(o => [o.quoteReplyId,o]));
        const removing = new Set(payload.draftPages ? current : [current[index]]);
        const retained = new Set(), occupied = new Set(), locked = new Map();
        const replies = page => [...(Array.isArray(page?.quoteAnswers) ? page.quoteAnswers : []),
            ...(Array.isArray(page?.quoteCancellations) ? page.quoteCancellations : [])];
        for (const worker of new Set([...Object.keys(state.draftsByWorker),...Object.keys(state.draftPagesByWorker)])) {
            const list = state.draftPagesByWorker[worker];
            const pages = worker === target ? current : list?.length && Array.isArray(list) ? list : [state.draftsByWorker[worker]];
            for (const page of pages) for (const reply of replies(page)) {
                if (!reply?.id) continue;
                occupied.add(reply.id);
                if (!removing.has(page)) retained.add(reply.id);
                else if (orders.has(reply.id)) locked.set(reply.id,reply);
            }
        }
        const sources = new Map(), counts = new Map();
        for (const [i,page] of incoming.entries()) {
            if (page.pageId) sources.set(page.pageId,sources.has(page.pageId) ? -1 : i);
            for (const answer of replies(page)) if (answer?.id) counts.set(answer.id,(counts.get(answer.id) || 0) + 1);
        }
        const sameOrigin = (a,b) => !!a.pageId && (a.pageId === b.pageId ||
            (a.quoteSourceId || a.pageId) === (b.quoteSourceId || b.pageId));
        const fail = (i,why) => { append[i] = replace[i] = why; };
        const root = current[index];
        if (!payload.draftPages && root?.partMail?.quote && current.some(p => p.reminderFor === root.pageId) &&
            (incoming[0].reminderFor || !sameOrigin(incoming[0],root) || !app.outlookQuoteReminderMatches(incoming[0],root))) {
            replace[0] = '元の見積依頼に催促メールがあるため、このページは上書きできません。';
        }
        for (const [i,page] of incoming.entries()) {
            const ref = page.partMail;
            const answers = page.quoteAnswers, history = page.quoteCancellations;
            if ((answers != null && !Array.isArray(answers)) || (history != null && !Array.isArray(history))) {
                fail(i,'見積回答の形式が正しくありません。');
                continue;
            }
            if (!ref?.quote && !replies(page).length) continue;
            const parts = Array.isArray(ref?.quotes) && ref.quotes.length ? ref.quotes : [ref?.quote];
            const ids = new Set(parts.map(p => p?.stockCardId));
            if (!ref?.quote || parts.some(p => !p?.name || typeof p.stockCardId !== 'string' || !p.stockCardId) ||
                ids.size !== parts.length || (page.pageId && sources.get(page.pageId) === -1)) {
                fail(i,'見積依頼の部品またはページを特定できません。');
                continue;
            }
            const seen = new Set();
            for (const [j,raw] of replies(page).entries()) {
                try {
                    const past = j >= (answers?.length || 0);
                    const answer = past ? raw : MaintenanceStore.checkedQuoteAnswer(raw);
                    if (!ids.has(answer?.stockCardId) || typeof answer.id !== 'string' || !/^qr-[a-zA-Z0-9_-]{1,80}$/.test(answer.id))
                        throw Error('見積依頼の部品と一致しません。');
                    if (counts.get(answer.id) !== 1 || (!past && seen.has(answer.stockCardId)))
                        throw Error('ファイル内で回答が重複しています。');
                    if (!past) seen.add(answer.stockCardId);
                    const order = orders.get(answer.id);
                    if (past && order) throw Error('発注済みの回答が取消履歴に含まれています。');
                    const prefix = (order ? '発注済みの' : '') + '見積回答' +
                        (answer.quotationNumber ? '「' + answer.quotationNumber + '」' : '');
                    if (occupied.has(answer.id)) append[i] ||= prefix + 'はすでに登録されています。';
                    if (retained.has(answer.id)) replace[i] ||= prefix + 'は別のページに登録されています。';
                    if (locked.has(answer.id)) {
                        if (JSON.stringify(answer) !== JSON.stringify(locked.get(answer.id)))
                            replace[i] ||= '発注済みの見積回答と内容が異なります。';
                        locked.delete(answer.id);
                    }
                } catch (error) {
                    fail(i,'見積回答 ' + (j + 1) + '件目　' + error.message);
                }
            }
            if (!page.reminderFor && current.some(p => !p.reminderFor && sameOrigin(page,p) &&
                app.outlookQuoteReminderMatches(page,p))) append[i] ||= '同じ見積依頼がすでにあります。';
        }
        if (locked.size) replace[0] ||= '発注済みの見積回答が失われるため、上書きできません。';
        const sameWorker = undo || String(payload.worker || '').trim() === target;
        const ordinaryParent = (p,id) => p.pageId === id || p.mailSourceId === id;
        // Pair only by original page identity, employee, department, company and stock IDs.
        // An earlier single-page import already has its own local ID.
        for (const [i,page] of incoming.entries()) {
            if (!page.reminderFor) continue;
            let id = page.reminderFor;
            const seen = new Set([page.pageId]);
            while (!seen.has(id) && incoming[sources.get(id)]?.reminderFor) {
                seen.add(id);
                id = incoming[sources.get(id)].reminderFor;
            }
            const pos = sources.get(id), original = incoming[pos];
            if (!page.partMail?.quote) {
                if (seen.has(id) || pos === -1 || !/^page_[a-zA-Z0-9_-]{1,80}$/.test(id)) continue;
                if (original) {
                    if (ordinaryReminderMatches(page,original)) parents[i] = {position:pos};
                } else if (sameWorker) {
                    const matches = current.filter(p => ordinaryParent(p,id) && ordinaryReminderMatches(page,p));
                    if (matches.length === 1) parents[i] = {pageId:matches[0].pageId};
                    else if (!matches.length && !current.some(p => ordinaryParent(p,id))) parents[i] = {pageId:id};
                }
                continue;
            }
            if (seen.has(id) || pos === -1 || (original && !app.outlookQuoteReminderMatches(page,original))) {
                fail(i,'催促元の見積依頼を特定できません。');
                continue;
            }
            const matches = current.filter(p => (p.pageId === id || p.quoteSourceId === id ||
                (original && sameOrigin(original,p))) && app.outlookQuoteReminderMatches(page,p));
            // A user can delete the original and then its reminder. Undo is LIFO:
            // retain the orphan's exact parent ID until the next undo restores the original.
            if (undo && !matches.length && !current.some(p => p.pageId === id)) continue;
            if (original && !append[pos]) parents[i] = {position:pos};
            else if (matches.length === 1) parents[i] = {pageId:matches[0].pageId};
            else append[i] ||= '先に元の見積依頼を取り込むか、全ページのファイルを指定してください。';
            if (!original && (matches.length !== 1 || removing.has(matches[0])))
                replace[i] ||= '上書き後に催促元の見積依頼が見つかりません。';
        }
        // Orphans are local to this employee. Never link by supplier or subject alone.
        const local = new Set(current.map(p => p.pageId));
        for (const child of current) {
            if (!child.reminderFor || local.has(child.reminderFor)) continue;
            if (!child.partMail?.quote) {
                if (!sameWorker) continue;
                const possible = incoming.flatMap((p,i) => ordinaryParent(p,child.reminderFor) &&
                    ordinaryReminderMatches(child,p) ? [i] : []);
                if (possible.length === 1 && !current.some(p => ordinaryParent(p,child.reminderFor)))
                    (relinks[possible[0]] ||= []).push(child.pageId);
                continue;
            }
            const possible = incoming.flatMap((p,i) => !p.reminderFor && p.partMail?.quote &&
                (p.pageId === child.reminderFor || p.quoteSourceId === child.reminderFor) &&
                app.outlookQuoteReminderMatches(child,p) ? [i] : []);
            if (possible.length === 1) (relinks[possible[0]] ||= []).push(child.pageId);
        }
        const reminderId = p => p.reminderFor || p.reminderSourceId
            ? (p.reminderSourceId || p.quoteSourceId || p.pageId) : '';
        // Replacement removes the local page before reconciliation. Remember a later reply
        // decision only for the same employee, message and thread. Never merge mail text.
        const originOf = p => p.reminderSourceId || p.quoteSourceId || p.mailSourceId || p.pageId;
        const groupByOrigin = list => {
            const byOrigin = new Map();
            for (const p of list) {
                const id = originOf(p);
                if (!id) continue;
                if (!byOrigin.has(id)) byOrigin.set(id,[]);
                byOrigin.get(id).push(p);
            }
            return byOrigin;
        };
        const localByOrigin = groupByOrigin(current);
        const incomingByOrigin = groupByOrigin(incoming);
        const localOrigins = new Map(current.map(p => [p.pageId,originOf(p)]));
        const waiting = new Map();
        if (sameWorker && !undo) {
            for (const page of incoming) if (page.mailStatus === 'waiting') {
                const id = page.reminderFor || page.pageId;
                const at = [page.mailStatusAt,page.updatedAt].map(v => typeof v === 'string' ? Date.parse(v) : NaN).find(Number.isFinite);
                if (id) waiting.set(id,Math.max(waiting.get(id) || 0,at || 0));
            }
        }
        const existing = new Set(current.map(reminderId));
        const kept = new Set(current.filter(p => !removing.has(p)).map(reminderId));
        const appended = new Set(), replaced = new Set();
        for (const [i,page] of incoming.entries()) {
            const id = reminderId(page);
            const oldTime = waiting.get(page.reminderFor || page.pageId);
            const origin = originOf(page);
            const localCopies = localByOrigin.get(origin) || [];
            if (!replace[i] && oldTime !== undefined && ['waiting','sent'].includes(page.mailStatus) &&
                localCopies.length === 1 && incomingByOrigin.get(origin)?.length === 1) {
                const saved = localCopies[0], parent = incoming[sources.get(page.reminderFor)];
                const parentId = parent ? originOf(parent) : page.reminderFor;
                const currentParent = localOrigins.get(saved.reminderFor) || saved.reminderFor;
                const ref = {...saved,reminderFor:undefined,reminderSourceId:undefined};
                if (removing.has(saved) && currentParent === parentId && ['waiting','complete'].includes(saved.mailStatus) &&
                    Date.parse(saved.mailStatusAt || saved.updatedAt) >= oldTime &&
                    (page.partMail?.quote ? app.outlookQuoteReminderMatches(page,ref) : ordinaryReminderMatches(page,ref)) &&
                    (page.mailStatus !== saved.mailStatus || page.replyDue !== saved.replyDue ||
                        page.mailStatusAt !== saved.mailStatusAt)) {
                    preserve[i] = {mailStatus:saved.mailStatus,replyDue:saved.replyDue,mailStatusAt:saved.mailStatusAt || saved.updatedAt};
                }
            }
            if (!id) {
                // A second copy of the same request creates a second independent reply counter.
                // Never use recipients, subjects or an order number to identify a request.
                if (!sameWorker || page.partMail?.quote || !/^page_[a-zA-Z0-9_-]{1,80}$/.test(origin)) continue;
                const matches = other => ordinaryReminderMatches(page,other);
                const group = incomingByOrigin.get(origin);
                const earlier = group.length > 1 && group.slice(0,group.indexOf(page)).some(matches);
                const onAdd = !append[i] && (localCopies.some(matches) || earlier);
                const onReplace = !replace[i] && (localCopies.some(p => !removing.has(p) && matches(p)) || earlier);
                if (onAdd || onReplace) repeated[i] = {append:onAdd,replace:onReplace,request:true};
                continue;
            }
            const onAdd = !append[i] && (existing.has(id) || appended.has(id));
            const onReplace = !replace[i] && (kept.has(id) || replaced.has(id));
            if (onAdd || onReplace) repeated[i] = {append:onAdd,replace:onReplace};
            if (!append[i]) appended.add(id);
            if (!replace[i]) replaced.add(id);
        }
        return result;
    }

    function normalizeOutlookAssistDraftRecord(value = {}) {
        const source = value && typeof value === 'object' ? value : {};
        const statusAt = typeof source.mailStatusAt === 'string' && Number.isFinite(Date.parse(source.mailStatusAt))
            ? source.mailStatusAt : source.updatedAt;
        return {
            ...createEmptyDraft(),
            pageId: /^page_[a-zA-Z0-9_-]{1,80}$/.test(source.pageId) ? source.pageId : '',
            mailRevision: /^rev_[\w-]{1,80}$/.test(source.mailRevision) ? source.mailRevision : newOutlookRecordId('rev'),
            ...(!source.reminderFor && /^rev_[\w-]{1,80}$/.test(source.reminderBaseRevision)
                ? {reminderBaseRevision:source.reminderBaseRevision} : {}),
            mailStatus: mailState(source),
            ...(['waiting','complete'].includes(mailState(source)) && Number.isFinite(Date.parse(statusAt))
                ? {mailStatusAt:new Date(statusAt).toISOString()} : {}),
            ...(mailState(source) !== 'unsent' && /^\d{1,2}(?:\/\d{1,2}(?:\([日月火水木金土]\))?|月\d{1,2}日)$/.test(source.sentDateText)
                ? {sentDateText:source.sentDateText} : {}),
            ...(/^page_[a-zA-Z0-9_-]{1,80}$/.test(source.reminderFor) ? {reminderFor:source.reminderFor,
                ...(/^rev_[\w-]{1,80}$/.test(source.reminderRevision) ? {reminderRevision:source.reminderRevision} : {})} : {}),
            replyDue: mailState(source) === 'waiting' && MaintenanceStore.validOrderDay(source.replyDue) ? source.replyDue : '',
            pageTitle: String(source.pageTitle || ''),
            pageTitleLocked: !!source.pageTitleLocked,
            pageColor: normalizeOutlookAssistTemplateColor(source.pageColor || ''),
            to: String(source.to || ''),
            cc: String(source.cc || ''),
            bcc: String(source.bcc || ''),
            subject: String(source.subject || ''),
            body: String(source.body || ''),
            softBreaks: validSoftBreaks(source),
            ...(source.manualLayout === true ? {manualLayout:true} : {}),
            machineName: String(source.machineName || ''),
            insertLabel: String(source.insertLabel || TXT.machine),
            ...extraInsertFields(source),
            wrapAt: Math.max(10, Math.min(120, Number(source.wrapAt) || DEFAULT_WRAP_AT)),
            autoWrap: source.autoWrap !== false,
            mergeWrap: !!source.mergeWrap,
            ...(source.partMail && typeof source.partMail === 'object' ? { partMail: source.partMail } : {}),
            ...(!source.partMail?.quote && /^page_[a-zA-Z0-9_-]{1,80}$/.test(source.reminderSourceId)
                ? {reminderSourceId:source.reminderSourceId} : {}),
            ...(!source.partMail?.quote && !source.reminderFor && !source.reminderSourceId && /^page_[a-zA-Z0-9_-]{1,80}$/.test(source.mailSourceId)
                ? {mailSourceId:source.mailSourceId} : {}),
            ...(source.partMail?.quote && /^page_[a-zA-Z0-9_-]{1,80}$/.test(source.quoteSourceId)
                ? {quoteSourceId:source.quoteSourceId} : {}),
            ...(source.partMail?.quote && Array.isArray(source.quoteCancellations) && source.quoteCancellations.length
                ? {quoteCancellations:source.quoteCancellations.filter(c => typeof c?.stockCardId === 'string' &&
                    /^qr-[a-zA-Z0-9_-]{1,80}$/.test(c.id)).map(({stockCardId,id}) => ({stockCardId,id}))} : {}),
            ...(source.partMail?.quote && Array.isArray(source.quoteAnswers) ? {quoteAnswers:source.quoteAnswers.flatMap(answer => {
                try { return [MaintenanceStore.checkedQuoteAnswer(answer)]; } catch { return []; }
            })} : {}),
            updatedAt: source.updatedAt || new Date().toISOString()
        };
    }

    function sanitizeOutlookAssistFileName(value) {
        return String(value || 'outlook').trim().replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_').slice(0, 60) || 'outlook';
    }

    function normalizePlainText(text) {
        return String(text ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n');
    }

    function normalizeOutlookAssistTemplateColor(value) {
        const color = String(value || '').trim();
        return /^#[0-9a-fA-F]{6}$/.test(color) ? color.toLowerCase() : '';
    }

    function getReadableTextColor(backgroundColor) {
        const color = normalizeOutlookAssistTemplateColor(backgroundColor);
        if (!color) return '';
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return ((r * 299 + g * 587 + b * 114) / 1000) < 150 ? '#ffffff' : '#0f172a';
    }

    function wrapParagraph(paragraph, limit) {
        if (paragraph.length <= limit) return paragraph;
        // A URL, mail address, model number or variable stays intact even when it exceeds the line width.
        // Keep a measured value (including a space before the unit) together.
        const atoms = paragraph.match(/(?:https?|ftp):\/\/[^\s<>"「」、。]+|www\.[^\s<>"「」、。]+|[{｛][ \t　]*(?:差し?込み?|日付|[dｄ][aａ][tｔ][eｅ])[^{}｛｝\r\n]*[}｝]|[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[^\s<>"「」、。]+|[0-9０-９]+(?:[,，.．][0-9０-９]+)*[ \t　]*(?:セット|ケース|パック|ロット|時間|個|本|台|箱|枚|袋|組|点|件|式|缶|巻|束|箇所|ヶ所|人|日|分|円|％|%|℃|㎏|㎜|㎝|㎡|㎥|(?:pcs?|kg|mg|mm|cm|km|ml|[glmt])\b|ｋｇ|ｍｍ|ｇ)(?![-_.:/+#%~][a-z0-9])|[a-z0-9]+(?:[-_.:/+#%~][a-z0-9]+)*|[０-９]+|./giu) || [];
        const chunks = [];
        let opening = '';
        for (const part of atoms) {
            if (/^[（「『【〔〈《“‘(［｛]$/u.test(part)) {
                opening += part;
                continue;
            }
            if (chunks.length && /^[。、，．！？：；）」』】〕〉》”’.!?,:;)\]］｝…\p{M}]$/u.test(part)) {
                chunks[chunks.length - 1] += opening + part;
            } else chunks.push(opening + part);
            opening = '';
        }
        if (opening) chunks.push(opening);
        const lines = [];
        let line = '', used = 0;
        for (const chunk of chunks) {
            const size = Array.from(chunk).length;
            if (used && used + size > limit && !/^\s+$/u.test(chunk)) {
                lines.push(line);
                line = '';
                used = 0;
            }
            line += chunk;
            used += size;
        }
        if (line) lines.push(line);
        return lines.join('\n');
    }

    // Keep the displayed text compatible with older backups. Only line feeds we inserted can be removed.
    function validSoftBreaks({body, softBreaks} = {}) {
        if (typeof body !== 'string' || !Array.isArray(softBreaks)) return [];
        let last = -1;
        const valid = [];
        for (const pos of softBreaks) {
            if (!Number.isInteger(pos) || pos <= last || body[pos] !== '\n') return [];
            valid.push(pos);
            last = pos;
        }
        return valid;
    }

    function originalLines(layout) {
        const { body = '' } = layout;
        const rows = [];
        let from = 0;
        for (const pos of validSoftBreaks(layout)) {
            rows.push(body.slice(from, pos));
            from = pos + 1;
        }
        rows.push(body.slice(from));
        return rows.join('');
    }

    // Look only at the opening address block, never a name mentioned in the request itself.
    function outlookSalutation(draft) {
        const rows = originalLines(draft).replace(/\r\n?/g, '\n').split('\n');
        const first = rows.findIndex(s => s.trim());
        if (first < 0) return null;
        const company = outlookKey(draft.partMail?.company || '');
        const head = rows[first].trim();
        const corporate = (company && outlookKey(head) === company) ||
            /^(?:株式会社|有限会社|合同会社|[（(][株有][）)]|㈱)|(?:株式会社|有限会社|合同会社|[（(][株有][）)]|㈱)$/u.test(head);
        let end = corporate ? first + 1 : first;
        for (let i = first; i < Math.min(first + 4, rows.length); i++) {
            const line = rows[i].trim();
            if (!line && !corporate) break;
            if (line.length > 120 || /[。！？!?]|お世話にな|お疲れさま|^[-・◆■]/u.test(line)) break;
            if (/(?:御中|各位|様|さま|殿|さん)[、,：:]?$/u.test(line)) end = i + 1;
        }
        if (end === first) return null;
        const text = rows.slice(first, end).join('\n');
        if (!text.replace(/\{[^{}\n]+\}|様|各位|御中|さま|殿|ご担当者|[\s、,:：]/gu, '')) return null;
        return {text, rest:rows.slice(end).join('\n').replace(/^(?:[ \t　]*\n)+/, '')};
    }

    // Only interpret the address block at the top, not the sender's signature or quoted replies.
    function openingNames(draft, hint = '') {
        const greeting = outlookSalutation(draft);
        if (!greeting) return {};
        const lines = greeting.text.split('\n').map(s => s.trim()).filter(Boolean);
        const top = lines[0], last = lines.at(-1);
        const person = last.match(/^(.+?)(?:様|さま|殿|さん)[、,：:]?$/u);
        let name = person?.[1].trim() || '';
        let company = lines.length > 1 || !person && !/各位$/.test(top) ? top.replace(/御中[、,：:]?$/u, '').trim() : '';
        if (name && lines.length === 1) {
            const joined = name.match(/^(.+?(?:株式会社|有限会社|合同会社|商事|工業|産業|製作所)|(?:株式会社|有限会社|合同会社|㈱|[（(]株[）)])\S+?)\s+(.+)$/u);
            if (hint && name.startsWith(hint) && name !== hint) {
                company = hint;
                name = name.slice(hint.length).trim();
            } else if (joined) {
                company = joined[1];
                name = joined[2];
            }
        }
        return {company, person:/^(?:ご|御)?担当(?:者)?$/.test(name) ? '' : name};
    }
    function compareOpening(app, draft) {
        const body = app.outlookResolvedBody(draft);
        if (!/(?:様|さま|殿|御中|さん|株式会社|有限会社|合同会社)/.test(body.slice(0,550)) && !draft.partMail) return [];
        const to = app.getOutlookAssistRecipientPlan(draft).groups.to;
        const key = to.length === 1 ? outlookKey(to[0]) : '';
        const ref = draft.partMail;
        if (!key && !ref) return [];
        const vendors = key ? (store.activeData.partSuppliers || []).filter(c => c?.email && outlookKey(c.email) === key) : [];
        const vendor = vendors.length === 1 ? vendors[0] : null;
        const contacts = !vendor && key ? app.getOutlookAssistState().recipientContacts.filter(c => outlookKey(c.email) === key) : [];
        const dear = contacts.length === 1 ? contacts[0] : null;
        const company = vendor?.name || ref?.company;
        const actual = openingNames({body, partMail:ref}, company);
        const issues = [];
        if (company && actual.company && !/[{}｛｝]/u.test(actual.company) &&
            MaintenanceStore.partCompanyKey(actual.company) !== MaintenanceStore.partCompanyKey(company) &&
            app.getPartSupplierIndex().resolve(company) !== app.getPartSupplierIndex().resolve(actual.company)) {
            issues.push('本文の会社名と宛先が一致しません。宛先　' + company + ' ／ 本文　' + actual.company);
        }
        const accepted = dear ? [dear.familyName, app.getOutlookAssistContactName(dear)] : [vendor?.contact || ref?.contact?.person];
        const names = accepted.map(outlookPersonKey).filter(Boolean);
        if (actual.person && names.length && !/[{}｛｝]/u.test(actual.person) && !names.includes(outlookPersonKey(actual.person))) {
            issues.push('本文の担当者名と宛先が一致しません。宛先　' + accepted.at(-1) + ' ／ 本文　' + actual.person);
        }
        return issues;
    }
    function templatePrivateFields(draft, title) {
        const fields = {title, subject:draft.subject, body:originalLines(draft)};
        const values = new Map();
        const add = (label, value) => {
            value = String(value || '').trim();
            if (value && value.length <= 120 && !/[{}｛｝\r\n]/u.test(value) && !values.has(value)) values.set(value, label);
        };
        const names = openingNames(draft, draft.partMail?.company);
        add('会社名', names.company);
        add('担当者名', names.person);
        const text = Object.values(fields).join('\n');
        if (draft.partMail?.company && text.includes(draft.partMail.company)) add('会社名', draft.partMail.company);
        for (const line of text.split(/\r?\n/)) {
            for (const m of line.matchAll(/(?:システム)?(?:発注|注文|当方管理)(?:番号|[NＮ][oＯｏ][.．]?)[ \t　:：#＃]*([0-9０-９a-zＡ-Ｚａ-ｚ][0-9０-９a-zＡ-Ｚａ-ｚ_./／\-－]*)/giu)) {
                add('発注番号', m[1]);
            }
        }
        // Only replace complete literals, never a digit embedded in a part number or slot.
        const matches = [];
        for (const [field, value] of Object.entries(fields)) {
            const protectedRanges = [...value.matchAll(/[{｛][^{}｛｝\n]*[}｝]/gu)].map(m => [m.index,m.index+m[0].length]);
            for (const [literal, label] of values) {
                let start = -1;
                while ((start = value.indexOf(literal, start + 1)) !== -1) {
                    const end = start + literal.length;
                    if (protectedRanges.some(([a,b]) => start < b && end > a)) continue;
                    if (label === '発注番号' && !/(?:番号|[NＮ][oＯｏ][.．]?)[ \t　:：#＃]*$/iu.test(value.slice(Math.max(0,start-24),start))) continue;
                    if (/^[\da-z]+$/i.test(literal) && /[\da-z]/i.test((value[start-1] || '') + (value[end] || ''))) continue;
                    if (matches.some(r => field === r.field && start < r.end && end > r.start)) continue;
                    matches.push({literal,field,start,end});
                }
            }
        }
        const entries = [...values].filter(([v]) => matches.some(m => m.literal === v));
        if (!entries.length) return null;
        const free = INSERTS.filter(slot => !insertUsed(draft, slot) && !normalizedInserts(title).includes(slot.token));
        function replace(selected) {
            const map = new Map(), result = {...fields}, next = {...draft};
            for (const [i,[v,label]] of selected.entries()) {
                const slot = free[i];
                next[slot.label] = label;
                map.set(v,slot.token);
            }
            for (const {literal,field,start,end} of matches.sort((a,b) => b.start-a.start)) {
                if (map.has(literal)) result[field] = result[field].slice(0,start) + map.get(literal) + result[field].slice(end);
            }
            if (result.body !== fields.body) Object.assign(next, draft.autoWrap && !draft.manualLayout
                ? layoutOutlookText(result.body,draft.wrapAt) : {body:result.body,softBreaks:[]});
            next.subject = result.subject;
            return {draft:next, title:result.title};
        }
        return {entries,free,replace};
    }
    function reviewTemplatePrivacy(fields) {
        return new Promise(resolve => {
            const dialog = document.createElement('dialog');
            dialog.className = 'outlook-address-review';
            dialog.id = 'outlook-template-privacy';
            dialog.setAttribute('aria-labelledby','outlook-privacy-heading');
            dialog.innerHTML = '<h3 id="outlook-privacy-heading">共有する文面の確認</h3>' +
                '<p>チェックした項目を差し込み欄に置き換えます。元の下書きは変わりません。</p>' +
                '<div class="outlook-private-items"></div><p role="status"></p>' +
                '<label>保存する題名・件名・本文<textarea rows="7" readonly></textarea></label>' +
                '<footer><button type="button" class="secondary-btn">戻る</button>' +
                '<button type="button" class="primary-btn">置き換えて保存</button></footer>';
            const {entries,free,replace} = fields;
            let result = null;
            const [back,save] = dialog.querySelectorAll('button');
            const checks = entries.map(([value,label],i) => {
                const row = document.createElement('label'), input = document.createElement('input');
                input.type = 'checkbox';
                input.checked = i < free.length;
                input.disabled = !free.length;
                row.append(input, document.createTextNode(label + '　' + value), document.createElement('strong'));
                dialog.querySelector('.outlook-private-items').append(row);
                return input;
            });
            const update = () => {
                const selected = entries.filter((_,i) => checks[i].checked);
                const rest = entries.length - selected.length;
                save.disabled = selected.length > free.length;
                let n = 0;
                for (const input of checks) input.nextElementSibling.textContent = input.checked
                    ? (free[n++]?.token || '空きなし') : 'そのまま共有';
                dialog.querySelector('[role=status]').textContent = save.disabled
                    ? '使用できる差し込み欄は' + free.length + '個です。選択を減らしてください。'
                    : (rest ? rest + '件は実際の値が共有されます。' : '選んだ値は共有されません。') +
                      '宛先・CC・BCCは元の保存設定に従います。';
                save.textContent = selected.length ? '置き換えて保存' : 'そのまま保存';
                const value = save.disabled ? null : replace(selected);
                dialog.querySelector('textarea').value = value
                    ? [value.title, value.draft.subject, originalLines(value.draft)].join('\n\n') : '';
                return value;
            };
            dialog.onchange = update;
            back.onclick = () => dialog.close();
            save.onclick = () => {
                if (checks.some(c => !c.checked) && !confirm('チェックしていない固有情報を文面に残したまま共有しますか？')) return;
                result = update();
                if (result) dialog.close();
            };
            dialog.onclose = () => { dialog.remove(); resolve(result); };
            document.body.append(dialog);
            update();
            dialog.showModal();
        });
    }
    function chooseOutlookSalutation(app, greeting, proceed) {
        if (document.getElementById('outlook-salutation-choice')) return;
        const dialog = document.createElement('dialog');
        dialog.id = 'outlook-salutation-choice';
        dialog.className = 'outlook-address-review';
        dialog.setAttribute('aria-labelledby', 'outlook-salutation-heading');
        dialog.innerHTML = `<h3 id="outlook-salutation-heading">文面のみ複製　宛名の確認</h3>
            <p>本文の先頭に宛名が残っています。元の下書きは変わりません。</p>
            <pre>${app.escapeHtml(greeting.text)}</pre>
            <label>新しい宛名<textarea rows="2" placeholder="会社名や担当者名を敬称付きで入力"></textarea></label>
            <footer><button type="button" class="secondary-btn" data-cancel>戻る</button>
            <button type="button" class="secondary-btn" data-remove>宛名を削除して複製</button>
            <button type="button" class="primary-btn" data-replace disabled>差し替えて複製</button></footer>`;
        const input = dialog.querySelector('textarea');
        const replace = dialog.querySelector('[data-replace]');
        input.oninput = () => { replace.disabled = !input.value.trim(); };
        const finish = value => {
            dialog.close();
            proceed(value);
        };
        dialog.querySelector('[data-cancel]').onclick = () => dialog.close();
        dialog.querySelector('[data-remove]').onclick = () => finish('');
        replace.onclick = () => { if (input.value.trim()) finish(input.value.trim()); };
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        dialog.showModal();
    }
    function layoutOutlookText(text, limit) {
        const width = Math.max(10, Math.min(120, Number(limit) || DEFAULT_WRAP_AT));
        const softBreaks = [];
        let start = 0;
        const body = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(line => {
            const wrapped = wrapParagraph(line, width);
            for (let i = wrapped.indexOf('\n'); i !== -1; i = wrapped.indexOf('\n', i + 1)) softBreaks.push(start + i);
            start += wrapped.length + 1;
            return wrapped;
        }).join('\n');
        return { body, softBreaks };
    }

    // Preserve markers outside the user's edit. Treat every inserted line break, including pasted ones, as manual.
    function bodySelection(el) {
        return { start:el.selectionStart, end:el.selectionEnd, direction:el.selectionDirection,
            scroll:el.scrollTop, left:el.scrollLeft };
    }

    function rememberBodySelection(el) {
        if (el && !el.outlookBeforeEdit) el.outlookBeforeEdit = bodySelection(el);
    }

    function bodyHistoryEntry(el) {
        return { ...readBodyLayout(el), selection:bodySelection(el) };
    }
    function readBodyLayout(el) {
        const body = el.value;
        const old = el.outlookLayout || { body: '', softBreaks: [] };
        const range = el.outlookEditRange;
        el.outlookEditRange = null;
        if (old.body === body && !range) return old;
        const before = old.body;
        const change = body.length - before.length;
        let first = 0, end = before.length;
        const max = Math.min(body.length, before.length, range?.start ?? Infinity);
        while (first < max && before[first] === body[first]) first++;
        const floor = Math.max(first, first - change, range?.end ?? 0);
        while (end > floor && before[end - 1] === body[end + change - 1]) end--;
        const softBreaks = [];
        for (const i of old.softBreaks) {
            if (i < first) softBreaks.push(i);
            else if (i >= end && body[i + change] === '\n') softBreaks.push(i + change);
        }
        return el.outlookLayout = {body, softBreaks};
    }

    function setBodyLayout(el, layout, preserveSelection = true) {
        const old = readBodyLayout(el);
        const move = pos => {
            const source = pos - old.softBreaks.filter(i => i < pos).length;
            let offset = source;
            for (const i of layout.softBreaks) {
                if (i >= offset) break;
                offset++;
            }
            return offset;
        };
        const start = el.selectionStart, end = el.selectionEnd;
        if (old.body !== layout.body) {
            el.value = layout.body;
            if (preserveSelection) el.setSelectionRange(move(start), move(end));
        }
        el.outlookLayout = layout;
    }

    function reflowBody(el, limit) {
        const text = originalLines(readBodyLayout(el));
        setBodyLayout(el, limit ? layoutOutlookText(text, limit) : { body: text, softBreaks: [], manualLayout:true });
    }

    function getFieldValue(id) {
        return document.getElementById(id)?.value || '';
    }

    function looksLikeOutlookEmail(value) {
        const parts = String(value || '').trim().split('@');
        if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
        const [local, domain] = parts;
        if (/[\s<>;:,，；、"()]/u.test(value) || /^\.|\.$|\.\./.test(local)) return false;
        return domain.split('.').every(label => /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u.test(label));
    }

    function normalizeOutlookAssistGroups(value) {
        const source = Array.isArray(value) ? value.join(',') : String(value || '');
        return [...new Set(source.split(/[,\u3001;\n]+/).map(item => item.trim()).filter(Boolean))].slice(0, 7);
    }

    function formatUpdatedAt(iso) {
        if (!iso) return '';
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return '';
        const today = new Date();
        const sameDay = date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        const hh = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        return sameDay ? `\u4eca\u65e5 ${hh}:${min}` : `${mm}/${dd} ${hh}:${min}`;
    }


    Object.assign(MaintenanceApp.prototype, {
        getOutlookAssistState: getState,

        getOutlookAssistCopyStatusKey(worker = this.getOutlookAssistState().selectedWorker || '') {
            const key = String(worker || '').trim();
            if (!key) return '';
            const pages = this.getOutlookAssistDraftPages(key);
            return pageStatusKey(key, pages[this.getOutlookAssistState().draftPageIndexByWorker[key]]);
        },

        getOutlookAssistCopyStatus(worker = this.getOutlookAssistState().selectedWorker || '') {
            const state = this.getOutlookAssistState();
            const key = this.getOutlookAssistCopyStatusKey(worker);
            const editor = this._outlookAssistTemplateSession;
            if (editor?.state === state && editor.worker === worker) {
                checkCopiedDates(editor.draft, editor.flags);
                return editor.flags;
            }
            if (!key) return {};
            return state.copyStatus[key] ||= {};
        },

        getNextOutlookAssistTemplateOrder() {
            const orders = (this.getOutlookAssistState().templates || []).map(t => Number(t.order)).filter(Number.isFinite);
            return orders.length ? Math.max(...orders) + 1 : 1;
        },

        sortOutlookAssistTemplates(templates = this.getOutlookAssistState().templates, mode = this.getOutlookAssistState().templateSortMode || 'manual') {
            const rank = row => Number.isFinite(Number(row.order)) ? Number(row.order) : Number.MAX_SAFE_INTEGER;
            return [...(templates || [])].sort((a, b) => {
                if (mode === 'favorite') {
                    const favDiff = (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
                    if (favDiff) return favDiff;
                }
                if (mode === 'used') {
                    const useDiff = (Number(b.useCount) || 0) - (Number(a.useCount) || 0);
                    if (useDiff) return useDiff;
                }
                if (mode === 'recent') {
                    const recentDiff = String(b.lastUsedAt || '').localeCompare(String(a.lastUsedAt || ''));
                    if (recentDiff) return recentDiff;
                }
                const orderDiff = rank(a) - rank(b);
                if (orderDiff) return orderDiff;
                return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
            });
        },

        getOutlookAssistTemplateSortOptions(selected = 'manual') {
            const options = [
                { id: 'manual', label: TXT.sortManual },
                { id: 'recent', label: TXT.sortRecent },
                { id: 'used', label: TXT.sortUsed },
                { id: 'favorite', label: TXT.sortFavorite }
            ];
            return options.map(item => `<option value="${this.escapeHtml(item.id)}" ${item.id === selected ? 'selected' : ''}>${this.escapeHtml(item.label)}</option>`).join('');
        },

        // A mailbox may already be in visible history when the employee starts
        // using it privately. Check the same worker's drafts, even before BCC is copied.
        outlookSuggestionCheck(worker, extra) {
            const state = this.getOutlookAssistState();
            const pages = state.draftPagesByWorker[worker];
            const hidden = new Set(), values = new Set();
            for (const page of [...(Array.isArray(pages) ? pages : []),state.draftsByWorker[worker],extra]) {
                if (!page?.bcc) continue;
                const bcc = normalizedInserts(page.bcc);
                for (const slot of INSERTS) {
                    if (bcc.includes(slot.token) && page[slot.value]) values.add(outlookKey(page[slot.value]));
                }
                for (const email of this.splitOutlookAssistRecipients(this.applyOutlookAssistVariables(bcc,page))) {
                    if (looksLikeOutlookEmail(email)) hidden.add(outlookKey(email));
                }
            }
            const groups = {bcc:[...hidden]};
            return row => !values.has(outlookKey(row.value)) &&
                (!groups.bcc.length || !addressInSuggestion(row) || !bccInMailText(groups,row.label,row.value));
        },

        outlookHistoryEntries(worker = this.getOutlookAssistState().selectedWorker, allowed) {
            const history = this.getOutlookAssistState().insertHistoryByWorker[worker];
            if (!Array.isArray(history) || !history.length) return [];
            allowed ||= this.outlookSuggestionCheck(worker);
            // The old list had no field name. Offer it under the default label of field 1 only.
            return history.map(row => typeof row === 'string' ? { n:1, label:TXT.machine, value:row } : row)
                .filter(row => Number.isInteger(row?.n) && INSERTS[row.n - 1] && typeof row.label === 'string' &&
                    typeof row.value === 'string' && row.value.trim() && !privateSuggestion(row) &&
                    (!addressInSuggestion(row) || row.visibleAddress === true) && allowed(row));
        },

        recordOutlookAssistInsertHistory(draft, worker = this.getOutlookAssistState().selectedWorker, fields = MAIL_FIELDS) {
            if (!worker) return;
            const allowed = this.outlookSuggestionCheck(worker,draft);
            const fresh = INSERTS.filter(slot => !insertUsed(draft,slot,['bcc']) && insertUsed(draft,slot,fields)).map(slot => ({
                n:slot.n, label:insertName(draft, slot), value:String(draft[slot.value] || '').trim()
            })).filter(row => row.value && !privateSuggestion(row));
            if (!fresh.length && !draft.bcc) return;
            const recent = [], buckets = new Map();
            for (const row of [...fresh, ...this.outlookHistoryEntries(worker,allowed)]) {
                if (!allowed(row)) continue;
                if (addressInSuggestion(row)) row.visibleAddress = true;
                const key = row.n + '/' + row.label;
                if (!buckets.has(key)) buckets.set(key, new Set());
                const seen = buckets.get(key);
                if (seen.size >= 12 || seen.has(row.value)) continue;
                seen.add(row.value);
                recent.push(row);
                if (recent.length >= 120) break;
            }
            this.getOutlookAssistState().insertHistoryByWorker[worker] = recent;
        },

        getOutlookAssistTemplateCategoryLabel(category) {
            return TEMPLATE_CATEGORIES.find(item => item.id === category)?.label || TXT.catOther;
        },

        getOutlookAssistTemplateCategoryId(category) {
            return TEMPLATE_CATEGORY_IDS.has(category) ? category : 'other';
        },

        getOutlookAssistTemplateTitleWarningHtml(title = document.getElementById('outlook-template-title')?.value || '') {
            const normalized = String(title || '').trim();
            if (!normalized) return '';
            const editingId = this._outlookAssistEditingTemplateId || '';
            return this.getOutlookAssistState().templates.some(t => outlookKey(t.title) === outlookKey(normalized) && t.id !== editingId)
                ? `<div class="outlook-template-title-warning" role="alert"><i class="fa-solid fa-triangle-exclamation"></i>${editingId
                    ? '同じ題名があります。題名を変えるか「' + TXT.saveAsTemplate + '」で別に保存してください。' : TXT.sameTitleWarning}</div>`
                : '';
        },

        getOutlookAssistEditingTemplate() {
            const id = this._outlookAssistEditingTemplateId || '';
            return id ? this.getOutlookAssistState().templates.find(t => t.id === id) || null : null;
        },

        outlookResolvedBody(draft) {
            return this.applyOutlookAssistVariables(originalLines(draft), draft);
        },
        outlookCurrentBody(draft) {
            return currentMessageText(this.outlookResolvedBody(draft));
        },
        getOutlookAssistVariableMap(draft = this.getCurrentOutlookAssistDraft()) {
            const now = new Date();
            const date = draft.sentDateText || formatOutlookAssistDateSafe(now.getMonth() + 1, now.getDate());
            const map = { [TXT.varDate]: date, '{date}': date };
            for (const slot of INSERTS) {
                const value = String(draft[slot.value] ?? '');
                map[slot.token] = value.trim() ? value : slot.token;
            }
            return map;
        },

        getOutlookAssistInsertLabel() {
            const draft = this.getCurrentOutlookAssistDraft();
            return String(draft.insertLabel || TXT.machine).trim() || TXT.machine;
        },

        getOutlookAssistMissingInsertWarning(draft = this.getCurrentOutlookAssistDraft(), fields = MAIL_FIELDS) {
            const unknown = unknownOutlookInsert(draft, fields);
            if (unknown) return unknown.message;
            const missing = INSERTS.filter(slot => insertUsed(draft, slot, fields) && !String(draft[slot.value] || '').trim());
            return missing.length ? missing.map(slot => '「' + insertName(draft, slot) + '」').join('、') + 'を入力してください。' : '';
        },

        outlookInsertButtons(field, draft) {
            return INSERTS.map(slot => `<button type="button" class="outlook-slot-button" data-insert-slot="${slot.n}"
                onclick="app.insertOutlookAssistVariableToField('${field}', '${slot.token}')">${this.escapeHtml(insertName(draft, slot))}</button>`).join('');
        },

        outlookInsertFields(draft, expanded) {
            const input = slot => `<div class="outlook-insert-pair">
                <label class="outlook-insert-field">
                    <span data-insert-name="${slot.n}">${this.escapeHtml(insertName(draft, slot))}</span>
                    <input id="${slot.input}" aria-describedby="outlook-assist-warning" placeholder="例　${slot.example}"
                        value="${this.escapeHtml(draft[slot.value] || '')}" oninput="app.saveOutlookAssistDraftFromForm()">
                </label>
                <button class="outlook-history-open" type="button" hidden aria-expanded="false"
                    data-outlook-history="${slot.n}" aria-controls="outlook-history-${slot.n}"
                    onclick="app.toggleOutlookInsertHistory(${slot.n})"><i class="fa-solid fa-clock-rotate-left"></i> 履歴</button>
            </div>
            <div class="outlook-history-options" id="outlook-history-${slot.n}" hidden></div>`;
            const show = expanded || EXTRA_INSERTS.some(slot => insertUsed(draft, slot) || draft[slot.value]);
            return input(INSERTS[0]) + `<details id="outlook-more-inserts" class="outlook-more-inserts" ${show ? 'open' : ''}>
                <summary>差し込み2〜5</summary><div>${EXTRA_INSERTS.map(input).join('')}</div></details>`;
        },

        outlookExtraTemplateLabels(draft, form) {
            const open = form?.querySelector('.outlook-extra-labels')?.open || EXTRA_INSERTS.some(slot => insertUsed(draft, slot));
            return `<details class="outlook-extra-labels" ${open ? 'open' : ''}>
                <summary>差し込み2〜5の表示名</summary>
                ${EXTRA_INSERTS.map(slot => {
                    const value = draft[slot.label] || '';
                    return `<label>${slot.fallback}<input id="${slot.labelInput}" class="outlook-template-title-input"
                        placeholder="例　${slot.example}" value="${this.escapeHtml(value)}" oninput="app.updateOutlookInsertNames(true)"></label>`;
                }).join('')}</details>`;
        },

        outlookTemplateInsertNames(draft) {
            const names = {};
            for (const slot of INSERTS) {
                const control = document.getElementById(slot.labelInput);
                names[slot.label] = control ? control.value.trim() || slot.fallback : insertName(draft, slot);
            }
            return names;
        },

        updateOutlookInsertNames(save = false) {
            if (save) this.saveOutlookAssistDraftFromForm();
            const draft = this.getCurrentOutlookAssistDraft();
            const names = this.outlookTemplateInsertNames(draft);
            for (const slot of INSERTS) {
                document.querySelectorAll('[data-insert-name="' + slot.n + '"],.outlook-slot-button[data-insert-slot="' + slot.n + '"]')
                    .forEach(node => { node.textContent = names[slot.label]; });
            }
            this.renderOutlookInsertHistory(names);
            this.renderOutlookAssistPreview();
            this.renderOutlookAssistTemplateDiff();
        },

        parseOutlookAssistNameEmailEntries(value) {
            // Split outside quoted display names. Scan every segment, including text between <addresses>.
            const parts = [];
            let quoted = false, token = '';
            const source = String(value || '').replace(/[＜〈]/gu, '<').replace(/[＞〉]/gu, '>');
            for (const char of source) {
                if (char === '"' && !token.endsWith('\\')) quoted = !quoted;
                if (/[\n\r]/.test(char) || (!quoted && /[,;，；、]/.test(char))) {
                    parts.push(token.trim());
                    token = '';
                    quoted = false;
                } else token += char;
            }
            parts.push(token.trim());
            const entries = [];
            const push = (name, address = '') => {
                const displayName = name.trim().replace(/^"(.*)"$/, '$1');
                const email = address.trim().replace(/^mailto:/i, '').replace(/＠/g, '@');
                if (displayName || email) entries.push({ displayName, email });
            };
            for (const part of parts) {
                let last = 0;
                // An Outlook display name can itself be an old mailbox. The address
                // in angle brackets wins. Never consume the previous comma/line, an
                // earlier <address>, or unrelated space-separated mailboxes.
                const tokens = [...part.matchAll(/<([^<>]*)>|"(?:\\.|[^"\\])*"|[^\s<>"]+/gu)];
                for (let i = 0; i < tokens.length; i++) {
                    const match = tokens[i], next = tokens[i + 1];
                    const end = match.index + match[0].length;
                    if (match[1] === undefined) {
                        if (!/[@＠]/u.test(match[0])) continue;
                        if (next?.[1]?.trim() && /^\s*$/u.test(part.slice(end,next.index))) continue;
                    }
                    const name = part.slice(last, match.index).trim();
                    const comment = !name && part.slice(end).match(/^\s*[（(]([^()（）@＠]+)[）)]$/u);
                    push(comment ? comment[1] : name, match[1] ?? match[0]);
                    last = comment ? part.length : end;
                    if (comment) break;
                }
                push(part.slice(last));
            }
            return entries;
        },

        splitOutlookAssistRecipients(value) {
            return this.parseOutlookAssistNameEmailEntries(value).map(entry => entry.email || entry.displayName);
        },

        outlookContactLabels(contacts = this.getOutlookAssistState().recipientContacts) {
            const byAddress = new Map(), families = new Map();
            for (const contact of contacts) {
                const family = outlookKey(contact.familyName);
                const key = outlookKey(contact.email);
                if (!key) continue;
                if (!families.has(family)) families.set(family, new Set());
                families.get(family).add(key);
                if (!byAddress.has(key)) byAddress.set(key, contact);
            }
            return (address, full = false) => {
                const contact = byAddress.get(outlookKey(address));
                if (!contact) return String(address);
                const name = this.getOutlookAssistContactName(contact);
                const ambiguous = families.get(outlookKey(contact.familyName))?.size > 1;
                if (name === contact.email) return name;
                return full || ambiguous ? `${name} 〈${contact.email}〉` : (contact.familyName || name);
            };
        },

        getOutlookAssistRecipientDisplay(value) {
            const label = this.outlookContactLabels();
            return this.splitOutlookAssistRecipients(value).map(item => label(item)).join('; ');
        },

        outlookNameMatches(value) {
            if (!value || /[@＠{}]/.test(value)) return [];
            const key = outlookPersonKey(value);
            if (!key) return [];
            const contacts = this.getOutlookAssistState().recipientContacts;
            const matches = new Map();
            for (const c of contacts) {
                if (!looksLikeOutlookEmail(c.email)) continue;
                if (outlookPersonKey(c.familyName) === key || outlookPersonKey(this.getOutlookAssistContactName(c)) === key) {
                    matches.set(outlookKey(c.email), c);
                }
            }
            return [...matches.values()];
        },

        resolveOutlookAssistRecipientItem(value) {
            const text = String(value || '').trim();
            const matches = this.outlookNameMatches(text);
            return matches.length === 1 ? matches[0].email : text;
        },
        normalizeOutlookAssistRecipientItems(items) {
            const unique = [];
            const seen = new Set();
            (items || []).forEach(item => {
                // Only newly typed text may resolve by name. Never reinterpret a stored name on copy.
                const resolved = String(item || '').trim();
                const key = outlookKey(resolved);
                if (!key || seen.has(key)) return;
                seen.add(key);
                unique.push(resolved);
            });
            return unique;
        },

        getOutlookAssistRecipientDatalistHtml() {
            const contacts = this.getOutlookAssistState().recipientContacts || [];
            return `<datalist id="outlook-recipient-candidates">${contacts.map(contact => `<option value="${this.escapeHtml(contact.email || '')}" label="${this.escapeHtml(this.getOutlookAssistContactName(contact))}"></option>`).join('')}</datalist>`;
        },

        getOutlookAssistRecipientChipsHtml(field, value) {
            const contacts = this.getOutlookAssistState().recipientContacts || [];
            const contactByEmail = new Set(contacts.map(contact => outlookKey(contact.email)));
            const name = this.outlookContactLabels(contacts);
            const items = this.splitOutlookAssistRecipients(value);
            if (!items.length) return '';
            return `<div class="outlook-recipient-chip-row">${items.map((item, index) => {
                const contact = contactByEmail.has(outlookKey(item));
                const label = name(item);
                const needsCheck = !looksLikeOutlookEmail(item) && !hasOutlookInsert(item);
                const moves = needsCheck ? '' : RECIPIENT_FIELDS.filter(k => k !== field).map(k => {
                    const action = recipientFieldName(k) + 'へ';
                    return `<button type="button" class="outlook-chip-move" data-mail-from="${field}" data-mail-to="${k}"
                        data-email="${this.escapeHtml(item)}" aria-label="${this.escapeHtml(label)}を${action}移動"
                        title="${action}移動" onmousedown="event.preventDefault()" onclick="app.moveOutlookRecipient(this)">${action}</button>`;
                }).join('');
                return `<span title="${this.escapeHtml(item)}" class="outlook-recipient-chip ${contact ? '' : 'unregistered'} ${needsCheck ? 'invalid' : ''}"><b>${needsCheck ? '要確認　' : ''}${this.escapeHtml(label)}</b><button type="button" aria-label="${this.escapeHtml(label)}を外す" onmousedown="event.preventDefault()" onclick="app.removeOutlookAssistRecipientChip('${field}', ${index})"><i class="fa-solid fa-xmark"></i></button>${moves}</span>`;
            }).join('')}</div>`;
        },

        removeOutlookAssistRecipientChip(field, index) {
            if (!RECIPIENT_FIELDS.includes(field) || !this.saveOutlookAssistDraftFromForm()) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const items = this.splitOutlookAssistRecipients(draft[field]);
            if (!items[index]) return;
            const [email] = items.splice(index, 1);
            const next = { ...draft, [field]: items.join('; '), updatedAt: new Date().toISOString() };
            this.beginOutlookMailChange(recipientFieldName(field) + 'の削除', next, {field, index, email});
            this.setCurrentOutlookAssistDraft(next);
            store.save();
            this.renderOutlookAssist();
        },

        moveOutlookRecipient(button) {
            if (!button?.isConnected || !this.saveOutlookAssistDraftFromForm()) return;
            const {mailFrom: from, mailTo: to, email} = button.dataset;
            if (!RECIPIENT_FIELDS.includes(from) || !RECIPIENT_FIELDS.includes(to) || from === to) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const source = this.splitOutlookAssistRecipients(draft[from]);
            if (!source.includes(email)) return;
            const key = outlookKey(email);
            const next = { ...draft,
                [from]: source.filter(item => outlookKey(item) !== key).join('; '),
                [to]: this.normalizeOutlookAssistRecipientItems([...this.splitOutlookAssistRecipients(draft[to]), email]).join('; '),
                updatedAt: new Date().toISOString()
            };
            if (from === 'bcc' && !confirm('BCCから' + recipientFieldName(to) + 'へ移すと、ほかの受信者にもこのアドレスが表示されます。\n\n' +
                email + '\n\n移動しますか？')) return;
            this.beginOutlookMailChange('宛先の移動', next, null, {recipientsOnly:true});
            this.setCurrentOutlookAssistDraft(next);
            store.save();
            this.renderOutlookAssist();
            document.getElementById('outlook-assist-' + to)?.focus({preventScroll:true});
        },
        focusOutlookAssistRecipientField(field) {
            const input = document.getElementById(`outlook-assist-${field}`);
            if (!input) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const current = draft[field] || '';
            input.dataset.baseRecipients = current;
            input.value = this.splitOutlookAssistRecipients(current).length ? '' : current;
        },

        readOutlookAssistRecipientField(field, previous) {
            const input = document.getElementById(`outlook-assist-${field}`);
            if (!input) return previous[field] || '';
            const base = input.dataset.baseRecipients ?? previous[field] ?? '';
            if (!input.value.trim()) return base;
            return this.normalizeOutlookAssistRecipientItems([
                ...this.splitOutlookAssistRecipients(base),
                ...this.splitOutlookAssistRecipients(input.value).map(item => this.resolveOutlookAssistRecipientItem(item))
            ]).join('; ');
        },

        onOutlookAssistRecipientInput(field) {
            if (RECIPIENT_FIELDS.includes(field)) this.saveOutlookAssistDraftFromForm();
        },

        blurOutlookAssistRecipientField(field) {
            if (!this._renderingOutlookComposer) this.commitOutlookAssistRecipientField(field, true);
        },

        // Only a recorded change of the same contact is evidence of a replacement.
        // Never infer the new address from a matching name or another employee's draft.
        outlookPreviousAddressIndex() {
            const contacts = this.getOutlookAssistState().recipientContacts;
            const prior = new Map(), active = new Set();
            for (const contact of contacts) {
                active.add(outlookKey(contact.email));
                if (!Array.isArray(contact.previousEmails)) continue;
                for (const old of contact.previousEmails) {
                    const key = outlookKey(old);
                    if (!key || key === outlookKey(contact.email)) continue;
                    if (!prior.has(key)) prior.set(key, new Set());
                    prior.get(key).add(contact.email);
                }
            }
            return {prior,active};
        },
        outlookOldRecipients(groups, fields = RECIPIENT_FIELDS, index = this.outlookPreviousAddressIndex()) {
            const {prior,active} = index;
            if (!prior.size) return [];
            const rows = [];
            for (const field of fields) {
                for (const before of groups[field] || []) {
                    const key = outlookKey(before);
                    const matches = prior.get(key);
                    if (!matches) continue;
                    const [value] = matches;
                    const ambiguous = active.has(key) || matches.size !== 1 || !looksLikeOutlookEmail(value);
                    rows.push({ field, before, after: ambiguous ? '宛先帳を確認してください' : value, ambiguous });
                }
            }
            return rows;
        },

        reviewOutlookOldAddresses(draft, plan, fields) {
            const rows = this.outlookOldRecipients(plan.groups, fields);
            if (!rows.length) return draft;
            const updated = { ...draft };
            const summary = rows.map(row => recipientFieldName(row.field) + '　' + row.before + ' → ' + row.after);
            for (const row of rows) {
                const items = this.splitOutlookAssistRecipients(updated[row.field]);
                const at = items.findIndex(address => outlookKey(address) === outlookKey(row.before));
                if (row.ambiguous || at < 0) {
                    this.showToast('旧アドレスを自動で置き換えられません。宛先帳と差し込み内容を確認してください。', 'warning');
                    return null;
                }
                items[at] = row.after;
                updated[row.field] = this.normalizeOutlookAssistRecipientItems(items).join('; ');
            }
            if (this.getOutlookAssistRecipientPlan(updated).duplicate) {
                this.showToast('変更後のアドレスが別の欄と重複します。宛先・CC・BCCを確認してください。', 'warning');
                return null;
            }
            if (!confirm('旧アドレスが残っています。\n\n' + summary.join('\n') +
                '\n\nこの下書きの該当欄を新アドレスに更新して、コピーを続けますか？\nキャンセルすると変更もコピーもしません。')) return null;
            const saved = this.setCurrentOutlookAssistDraft({ ...updated, updatedAt: new Date().toISOString() });
            store.save();
            this.renderOutlookAssist();
            return saved;
        },
        getOutlookAssistRecipientPlan(draft = this.getCurrentOutlookAssistDraft()) {
            const groups = {};
            const invalid = [], repeated = [], blocked = [];
            const counts = new Map();
            for (const field of RECIPIENT_FIELDS) {
                const applied = this.applyOutlookAssistVariables(draft[field], draft);
                const risk = privateRecipientHeader(draft,field,applied);
                if (risk) {
                    blocked.push(risk);
                    groups[field] = [];
                    continue;
                }
                const items = this.splitOutlookAssistRecipients(applied);
                groups[field] = this.normalizeOutlookAssistRecipientItems(items);
                if (items.length > groups[field].length) repeated.push(field);
                for (const item of groups[field]) {
                    const key = outlookKey(item);
                    if (!looksLikeOutlookEmail(item)) invalid.push(item);
                    counts.set(key, (counts.get(key) || 0) + 1);
                }
            }
            const conflicts = groups.bcc.filter(item => counts.get(outlookKey(item)) > 1);
            const copies = groups.cc.filter(item => counts.get(outlookKey(item)) > 1 && !conflicts.some(x => outlookKey(x) === outlookKey(item)));
            return { groups, invalid, conflicts, copies, repeated, blocked, duplicate: conflicts.length > 0 || copies.length > 0 };
        },

        getOutlookAssistRecipientIssues(draft = this.getCurrentOutlookAssistDraft()) {
            const { groups, invalid, conflicts, copies, blocked } = this.getOutlookAssistRecipientPlan(draft);
            const issues = blocked.map(row => row.message);
            if (!groups.to.length && !blocked.some(row => row.field === 'to')) issues.push(TXT.toMissing);
            if (groups.to.length > 1) issues.push(TXT.manyTo);
            if (copies.length) issues.push('宛先とCCが重複しています。移動先のボタンで1つにまとめてください。' + copies.join('、'));
            for (const row of this.outlookOldRecipients(groups)) {
                issues.push(recipientFieldName(row.field) + 'に旧アドレスがあります。' + row.before + ' → ' + row.after);
            }
            if (conflicts.length) issues.push('宛先・CCとBCCに同じアドレスがあります。どちらか一方から外してください。');
            if (invalid.length) issues.push(`形式または名前を確認してください（${invalid.length}件） ${invalid.join('、')}`);
            return issues;
        },

        outlookRecipientChoices(draft) {
            const choices = [];
            for (const field of RECIPIENT_FIELDS) {
                const caption = field === 'to' ? '宛先' : field.toUpperCase();
                for (const item of new Set(this.splitOutlookAssistRecipients(draft[field]))) {
                    if (/[@＠{}]/.test(item)) continue;
                    const matches = this.outlookNameMatches(item);
                    if (!matches.length) continue;
                    choices.push(`<div class="outlook-name-choices">
                        <strong>${caption}の「${this.escapeHtml(item)}」を選択してください</strong>
                        ${matches.map(c => `<button type="button" data-outlook-name-choice class="secondary-btn"
                            data-field="${field}" data-item="${this.escapeHtml(item)}" data-contact="${this.escapeHtml(c.id)}"
                            data-email="${this.escapeHtml(c.email)}" onmousedown="event.preventDefault()"
                            onclick="app.chooseOutlookName(this.dataset.field, this.dataset.item, this.dataset.contact, this.dataset.email)">
                            ${this.escapeHtml(this.getOutlookAssistContactName(c))} 〈${this.escapeHtml(c.email)}〉</button>`).join('')}
                    </div>`);
                }
            }
            return choices.join('');
        },

        canAddOutlookAddress(draft, field, email) {
            if (!RECIPIENT_FIELDS.includes(field) || !looksLikeOutlookEmail(email)) {
                this.showToast('メールアドレスを確認してください。', 'warning');
                return false;
            }
            const { groups } = this.getOutlookAssistRecipientPlan(draft);
            const other = RECIPIENT_FIELDS.find(k => groups[k].some(x => outlookKey(x) === outlookKey(email)));
            if (!other) return true;
            const label = other === 'to' ? '宛先' : other.toUpperCase();
            this.showToast(label + 'に追加済みです。欄を変更するには、宛先の横の移動ボタンを使ってください。', 'warning');
            return false;
        },

        chooseOutlookName(field, item, id, email) {
            if (!RECIPIENT_FIELDS.includes(field)) return;
            // Commit the typed name before replacing it. A late blur could otherwise write the old value back.
            const input = document.getElementById('outlook-assist-' + field);
            if (input === document.activeElement) input.blur();
            if (!this.saveOutlookAssistDraftFromForm()) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const names = this.splitOutlookAssistRecipients(draft[field]);
            const index = names.indexOf(item);
            const chosen = this.outlookNameMatches(item).find(c => c.id === id && c.email === email);
            if (index < 0 || !chosen) {
                this.showToast('候補が変わりました。宛先を確認してください。', 'warning');
                return;
            }
            if (!this.canAddOutlookAddress(draft, field, email)) return;
            names[index] = email;
            if (input) {
                input.value = '';
                input.dataset.baseRecipients = names.join('; ');
            }
            this.setCurrentOutlookAssistDraft({ ...draft, [field]: names.join('; '), updatedAt: new Date().toISOString() });
            store.save();
            this.renderOutlookAssist();
        },
        getOutlookAssistRecipientCheckHtml(draft = this.getCurrentOutlookAssistDraft()) {
            const issues = this.getOutlookAssistRecipientIssues(draft);
            return `
                <div id="outlook-recipient-check" role="status" class="outlook-recipient-check ${issues.length ? 'warn' : 'ok'}" ${issues.length ? '' : 'hidden'}>
                    <b><i class="fa-solid fa-triangle-exclamation"></i>${TXT.recipientCheck}</b>
                    ${issues.map(item => `<span>${this.escapeHtml(item)}</span>`).join('')}
                    ${issues.length ? this.outlookRecipientChoices(draft) : ''}
                </div>
            `;
        },

        getOutlookAssistNextCopyHtml() {
            const draft = this.getCurrentOutlookAssistDraft();
            if (this.outlookReminderIssue(draft))
                return '<div id="outlook-next-copy-guide" class="outlook-next-copy-guide">催促メールの更新が必要です。</div>';
            const status = this.getOutlookAssistCopyStatus();
            const order = [
                ['to', TXT.to, draft.to],
                ['cc', 'CC', draft.cc],
                ['bcc', 'BCC', draft.bcc],
                ['subject', TXT.subject, draft.subject],
                ['body', TXT.copyBody, draft.body]
            ];
            const required = new Set(['to', 'subject', 'body']);
            const target = order.find(([field, , value]) => (required.has(field) || String(value || '').trim()) && !status[field]);
            return `
                <div id="outlook-next-copy-guide" class="outlook-next-copy-guide ${target ? '' : 'done'}">
                    <b><i class="fa-regular fa-hand-point-right"></i>${TXT.nextCopy}</b>
                    <span>${target ? this.escapeHtml(target[1]) : TXT.nextCopyDone}</span>
                </div>
            `;
        },

        // Pending fields and undo buffers stay in this tab, scoped to a department and an employee.
        outlookEditorTools(state = this.getOutlookAssistState(), worker = state.selectedWorker) {
            this._outlookEditorTools ||= new WeakMap();
            if (!this._outlookEditorTools.has(state)) this._outlookEditorTools.set(state, new Map());
            const workers = this._outlookEditorTools.get(state);
            const library = () => ({ history: [], target: '', drafts: new Map() });
            if (!workers.has(worker)) workers.set(worker, {
                contacts: new Map(), search: '', templates: library(), subjectPresets: library(), quickPhrases: library()
            });
            return workers.get(worker);
        },

        captureOutlookEditorForms(container = document.getElementById('outlook-assist-main')) {
            if (!container?.outlookState || !container.dataset.draftWorker) return;
            const tools = this.outlookEditorTools(container.outlookState, container.dataset.draftWorker);
            const bulk = container.querySelector('#outlook-inline-bulk-name-email-panel');
            if (bulk) {
                const text = bulk.querySelector('textarea');
                tools.bulk = {
                    group: bulk.querySelector('#outlook-inline-bulk-group').value,
                    text: text.value, open: !bulk.hidden, preview: !!bulk.dataset.preview,
                    names: [...(bulk.outlookBulkNames || [])],
                    scroll: text.scrollTop, start: text.selectionStart, end: text.selectionEnd
                };
            }
            for (const el of container.querySelectorAll('input[data-library-editor]')) {
                const section = tools[el.dataset.libraryEditor];
                const target = el.dataset.target;
                if (el.value !== target) section.drafts.set(target, el.value);
                else section.drafts.delete(target);
            }
            const form = container.querySelector('.outlook-address-form');
            if (form) {
                const fields = [...form.querySelectorAll('input, textarea')]
                    .filter(el => el.value !== el.defaultValue)
                    .map(el => [el.id, el.value, el.dataset.original ?? el.defaultValue]);
                if (fields.length) tools.contacts.set(form.dataset.contact, fields);
                else tools.contacts.delete(form.dataset.contact);
            }
        },

        restoreOutlookContactFields(form) {
            if (!form) return;
            const fields = this.outlookEditorTools().contacts.get(form.dataset.contact);
            if (!fields?.length) return;
            for (const [id, value, original] of fields) {
                const el = form.elements.namedItem(id);
                if (!el) continue;
                el.dataset.original = original;
                el.value = value;
            }
            const notice = document.getElementById('outlook-contact-unsaved');
            if (notice) notice.hidden = false;
        },

        discardOutlookContactFields() {
            const form = document.querySelector('.outlook-address-form');
            if (!form) return;
            if ([...form.querySelectorAll('input, textarea')].some(el => el.value !== el.defaultValue)
                && !confirm('この連絡先の入力を破棄しますか？')) return;
            form.reset();
            this.outlookEditorTools().contacts.delete(form.dataset.contact);
            this._outlookAssistEditingRecipientContactId = '';
            this.renderOutlookAssist();
        },

        outlookLibraryLabel(kind, entry) {
            if (kind === 'templates') return entry.title;
            return kind === 'quickPhrases' ? entry.text : entry;
        },

        outlookShortcutEditor(kind, list) {
            const section = this.outlookEditorTools()[kind];
            const { target, drafts } = section;
            const editingIndex = target ? list.findIndex(x => this.outlookLibraryLabel(kind, x) === target) : -1;
            const editingValue = drafts.get(target) ?? target;
            return { editingValue, editingIndex, target };
        },

        outlookLibraryUndoHtml(kind) {
            const stack = this.outlookEditorTools()[kind].history;
            const last = stack.at(-1);
            if (!last) return '';
            const title = this.escapeHtml(this.outlookLibraryLabel(kind, last.record) || TXT.unnamed);
            return `<div class="outlook-library-undo" role="status">
                <span>「${title}」を削除しました</span>
                <button type="button" class="secondary-btn" data-outlook-undo-library="${kind}"
                    onclick="app.undoOutlookLibraryDeletion('${kind}')">削除を取り消す${stack.length > 1 ? '（残り' + stack.length + '件）' : ''}</button>
                <button type="button" class="icon-btn" aria-label="この削除履歴を閉じる"
                    onclick="app.dismissOutlookLibraryDeletion('${kind}')">×</button>
            </div>`;
        },
        getOutlookAssistQuickPhrasesHtml() {
            const phrases = this.getOutlookAssistState().quickPhrases || [];
            const { editingIndex, editingValue, target } = this.outlookShortcutEditor('quickPhrases', phrases);
            const visiblePhrases = phrases.map((phrase, index) => ({ phrase, index })).filter(item => item.phrase.visible !== false);
            const hiddenPhrases = phrases.map((phrase, index) => ({ phrase, index })).filter(item => item.phrase.visible === false);
            const showHidden = !!this._outlookAssistShowHiddenQuickPhrases;
            return `
                <div class="outlook-quick-phrases">
                    <span>${TXT.quickPhrases}</span>
                    <div class="outlook-quick-phrase-list">
                        ${visiblePhrases.map(({ phrase, index }) => {
                            const text = phrase.text || '';
                            return `
                                <div class="outlook-quick-phrase-chip ${index === editingIndex ? 'editing' : ''}">
                                    <button type="button" class="phrase-insert" onclick="app.insertOutlookAssistQuickPhrase('${this.escapeJs(text)}')">${this.escapeHtml(text)}</button>
                                    <button type="button" class="phrase-toggle" title="${TXT.hidePhrase}" onclick="app.toggleOutlookAssistQuickPhraseVisible(${index})"><i class="fa-solid fa-eye"></i></button>
                                    <button type="button" class="phrase-edit" title="${TXT.editPreset}" onclick="app.editOutlookAssistQuickPhrase(${index})"><i class="fa-solid fa-pen"></i></button>
                                    <button type="button" class="phrase-delete" title="${TXT.deletePreset}" onclick="app.deleteOutlookAssistQuickPhrase(${index})"><i class="fa-solid fa-xmark"></i></button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <div class="outlook-quick-phrase-restore">
                        <button type="button" onclick="app.toggleOutlookAssistHiddenQuickPhrasesPanel()"><i class="fa-solid fa-eye-slash"></i> ${TXT.restorePhrase}</button>
                        ${showHidden ? `
                            <div class="outlook-quick-phrase-hidden-list">
                                ${hiddenPhrases.length ? hiddenPhrases.map(({ phrase, index }) => `<button type="button" onclick="app.restoreOutlookAssistQuickPhrase(${index})">${this.escapeHtml(phrase.text || '')}</button>`).join('') : `<small>${TXT.noHiddenPhrase}</small>`}
                            </div>
                        ` : ''}
                    </div>
                    <div class="outlook-quick-phrase-editor">
                        <input id="outlook-quick-phrase-input" data-library-editor="quickPhrases" data-target="${this.escapeHtml(target)}" value="${this.escapeHtml(editingValue)}" placeholder="${TXT.phrasePlaceholder}">
                        <button type="button" onclick="app.saveOutlookAssistQuickPhrase()"><i class="fa-solid fa-plus"></i> ${target ? TXT.updatePhrase : TXT.addPhrase}</button>
                        ${target ? '<button type="button" onclick="app.cancelOutlookShortcutEdit(this)">編集解除</button>' : ''}
                    </div>
                    ${this.outlookLibraryUndoHtml('quickPhrases')}
                </div>
            `;
        },

        getOutlookAssistSubjectPresetsHtml() {
            const presets = this.getOutlookAssistState().subjectPresets || [];
            const { editingIndex, editingValue, target } = this.outlookShortcutEditor('subjectPresets', presets);
            return `
                <div class="outlook-subject-preset-bar">
                    <span>${TXT.subjectPresets}</span>
                    <div class="outlook-subject-preset-list">
                        ${presets.map((prefix, index) => `
                            <div class="outlook-subject-preset-chip ${index === editingIndex ? 'editing' : ''}">
                                <button type="button" class="preset-insert" onclick="app.addOutlookAssistSubjectPreset('${this.escapeJs(prefix)}')">${this.escapeHtml(prefix)}</button>
                                <button type="button" class="preset-edit" title="${TXT.editPreset}" onclick="app.editOutlookAssistSubjectPreset(${index})"><i class="fa-solid fa-pen"></i></button>
                                <button type="button" class="preset-delete" title="${TXT.deletePreset}" onclick="app.deleteOutlookAssistSubjectPreset(${index})"><i class="fa-solid fa-xmark"></i></button>
                            </div>
                        `).join('')}
                    </div>
                    <div class="outlook-subject-preset-editor">
                        <input id="outlook-subject-preset-input" data-library-editor="subjectPresets" data-target="${this.escapeHtml(target)}" value="${this.escapeHtml(editingValue)}" placeholder="${TXT.presetPlaceholder}">
                        <button type="button" onclick="app.saveOutlookAssistSubjectPreset()"><i class="fa-solid fa-plus"></i> ${target ? TXT.updatePreset : TXT.addPreset}</button>
                        ${target ? '<button type="button" onclick="app.cancelOutlookShortcutEdit(this)">編集解除</button>' : ''}
                    </div>
                    ${this.outlookLibraryUndoHtml('subjectPresets')}
                </div>
            `;
        },

        outlookGreetingWarnings(draft) {
            return compareOpening(this, draft);
        },
        outlookTemplateForSave(draft) {
            const scope = document.getElementById('outlook-template-recipients')?.value;
            return scope === 'full' ? draft : { ...draft, to:'', cc:'', bcc:'' };
        },
        getOutlookAssistTemplateDiffHtml() {
            const template = this.getOutlookAssistEditingTemplate();
            if (!template) return '';
            const draft = this.outlookTemplateForSave(this.getCurrentOutlookAssistDraft());
            const value = (id, fallback) => document.getElementById('outlook-template-' + id)?.value.trim() ?? fallback;
            const category = code => this.getOutlookAssistTemplateCategoryLabel(this.getOutlookAssistTemplateCategoryId(code));
            const fields = [
                ['題名', template.title, value('title', template.title)],
                ['分類', category(template.category), category(value('category', template.category))],
                ['差し込み名', template.insertLabel || TXT.machine, value('insert-label', template.insertLabel) || TXT.machine],
                ...EXTRA_INSERTS.map(slot => [slot.fallback + 'の表示名', insertName(template, slot),
                    this.outlookTemplateInsertNames(draft)[slot.label]]),
                ['改行文字数', template.wrapAt || DEFAULT_WRAP_AT, draft.wrapAt],
                ...[['to', TXT.to], ['cc', 'CC'], ['bcc', 'BCC'], ['subject', TXT.subject], ['body', TXT.copyBody]]
                    .map(([key, label]) => [label, template[key], draft[key]])
            ];
            const rows = fields.map(([label, previous, current]) => {
                const before = String(previous || '');
                const after = String(current || '');
                if (before === after) return '';
                const change = before && after ? TXT.fieldChanged : (after ? TXT.fieldAdded : TXT.fieldRemoved);
                return `
                    <div class="outlook-template-diff-row">
                        <b>${this.escapeHtml(label)} <em>${change}</em></b>
                        <small>${TXT.diffBefore}: ${this.escapeHtml(before || '-')}</small>
                        <small>${TXT.diffAfter}: ${this.escapeHtml(after || '-')}</small>
                    </div>
                `;
            }).filter(Boolean).join('');
            return `
                <div id="outlook-template-diff" class="outlook-template-diff">
                    <div><i class="fa-solid fa-code-compare"></i>${TXT.templateDiff}</div>
                    ${rows || `<p>${TXT.diffNoChange}</p>`}
                </div>
            `;
        },

        hasOutlookAssistTemplateEditChanges(template = this.getOutlookAssistEditingTemplate()) {
            if (!template) return false;
            this.saveOutlookAssistDraftFromForm();
            const draft = this.outlookTemplateForSave(this.getCurrentOutlookAssistDraft());
            const title = (document.getElementById('outlook-template-title')?.value || '').trim();
            const category = document.getElementById('outlook-template-category')?.value || 'other';
            const insertLabel = (document.getElementById('outlook-template-insert-label')?.value || TXT.machine).trim();
            const checks = [
                [template.title || '', title],
                [this.getOutlookAssistTemplateCategoryId(template.category || 'other'), category],
                [template.insertLabel || TXT.machine, insertLabel || TXT.machine],
                ...EXTRA_INSERTS.map(slot => [insertName(template, slot), insertName(draft, slot)]),
                [!!template.manualLayout, !!draft.manualLayout],
                [template.to || '', draft.to || ''],
                [template.cc || '', draft.cc || ''],
                [template.bcc || '', draft.bcc || ''],
                [template.subject || '', draft.subject || ''],
                [template.machineName || '', draft.machineName || ''],
                [template.body || '', draft.body || ''],
                [String(template.wrapAt || DEFAULT_WRAP_AT), String(draft.wrapAt || DEFAULT_WRAP_AT)]
            ];
            return checks.some(([before, after]) => String(before) !== String(after));
        },

        getOutlookAssistCopyChecklistHtml() {
            if (this.outlookReminderIssue(this.getCurrentOutlookAssistDraft()))
                return '<div class="outlook-copy-checklist">催促メールの更新が必要です。</div>';
            const status = this.getOutlookAssistCopyStatus();
            const items = [
                ['to', TXT.to],
                ['cc', 'CC'],
                ['bcc', 'BCC'],
                ['subject', TXT.subject],
                ['body', TXT.copyBody]
            ];
            return `
                <div class="outlook-copy-checklist">
                    <b>${TXT.copyChecklist}</b>
                    ${items.map(([field, label]) => `<span class="${status[field] ? 'done' : ''}"><i class="fa-solid ${status[field] ? 'fa-check' : 'fa-minus'}"></i>${this.escapeHtml(label)} ${status[field] ? TXT.copiedMark : TXT.notCopiedMark}</span>`).join('')}
                </div>
            `;
        },

        getOutlookAssistInsertHistoryHtml(slot = INSERTS[0], draft = this.getCurrentOutlookAssistDraft(), entries = this.outlookHistoryEntries()) {
            const label = insertName(draft, slot);
            const items = entries.filter(row => row.n === slot.n && row.label === label);
            if (!items.length) return '';
            return `<div class="outlook-history-head"><strong>${this.escapeHtml(label)}の履歴</strong>
                    <button type="button" onclick="app.clearOutlookInsertHistory(${slot.n})">履歴を消す</button></div>
                <div class="outlook-history-choices">${items.map(row => `<span class="outlook-history-item">
                    <button type="button" data-outlook-history-value="${slot.n}" onclick="app.applyOutlookAssistInsertHistory(this.textContent, ${slot.n})">${this.escapeHtml(row.value)}</button>
                    <button type="button" class="outlook-history-remove" title="この候補を削除" aria-label="${this.escapeHtml(row.value)}を履歴から削除"
                        onclick="app.clearOutlookInsertHistory(${slot.n}, this.previousElementSibling.textContent)"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
                </span>`).join('')}</div>`;
        },

        renderOutlookInsertHistory(names = this.getCurrentOutlookAssistDraft()) {
            const entries = this.outlookHistoryEntries();
            for (const slot of INSERTS) {
                const panel = document.getElementById('outlook-history-' + slot.n);
                if (!panel) continue;
                const button = panel.previousElementSibling.querySelector('.outlook-history-open');
                panel.innerHTML = this.getOutlookAssistInsertHistoryHtml(slot, names, entries);
                panel.hidden = true;
                button.hidden = !panel.firstElementChild;
                button.setAttribute('aria-expanded','false');
                button.setAttribute('aria-label', insertName(names, slot) + 'の履歴');
            }
        },

        toggleOutlookInsertHistory(number) {
            for (const slot of INSERTS) {
                const panel = document.getElementById('outlook-history-' + slot.n);
                if (!panel) continue;
                panel.hidden = slot.n !== number || !panel.hidden || !panel.firstElementChild;
                panel.previousElementSibling.querySelector('.outlook-history-open').setAttribute('aria-expanded', String(!panel.hidden));
            }
        },

        clearOutlookInsertHistory(number, item) {
            const slot = INSERTS[number - 1];
            if (!slot) return;
            const state = this.getOutlookAssistState();
            const label = insertName(this.getCurrentOutlookAssistDraft(), slot);
            const target = item === undefined ? 'すべての履歴' : '履歴から「' + item + '」';
            if (!confirm('「' + state.selectedWorker + '」の「' + label + '」の' + target + 'を削除しますか？ 下書きの入力内容は残ります。')) return;
            const worker = state.selectedWorker;
            const before = state.insertHistoryByWorker[worker];
            const remaining = this.outlookHistoryEntries(worker).filter(row =>
                row.n !== number || row.label !== label || (item !== undefined && row.value !== item));
            state.insertHistoryByWorker[worker] = remaining;
            this.renderOutlookInsertHistory();
            if (item !== undefined) this.toggleOutlookInsertHistory(number);
            const panel = document.getElementById('outlook-history-' + number);
            const focus = !panel?.hidden && panel?.querySelector('[data-outlook-history-value]');
            (focus || document.getElementById(slot.input))?.focus({ preventScroll:true });
            store.save().catch(() => {
                if (state.insertHistoryByWorker[worker] === remaining) {
                    state.insertHistoryByWorker[worker] = before;
                    if (state === this.getOutlookAssistState() && state.selectedWorker === worker) this.renderOutlookInsertHistory();
                }
                this.showToast('履歴の削除を保存できませんでした。', 'error');
            });
        },
        getOutlookAssistRecipientSetsHtml() {
            const sets = this.getOutlookAssistState().recipientSets || [];
            return `
                <div class="outlook-recipient-sets">
                ${this._outlookAssistAddressBookOpen ? '' : this.outlookSharedUndoHtml()}
                    <div class="outlook-recipient-set-form">
                        <input id="outlook-recipient-set-name" placeholder="${TXT.recipientSetName}">
                        <button type="button" class="secondary-btn" onclick="app.saveOutlookAssistRecipientSet()"><i class="fa-solid fa-floppy-disk"></i> ${TXT.saveRecipientSet}</button>
                    </div>
                    <div id="outlook-recipient-set-list" class="outlook-recipient-set-list">
                        ${sets.length ? sets.map(set => `
                            <div class="outlook-recipient-set-item">
                                <button type="button" onclick="app.applyOutlookAssistRecipientSet('${this.escapeJs(set.id)}')">
                                    <b>${this.escapeHtml(set.name || TXT.unnamed)}</b>
                        <span>${this.escapeHtml(set.to || TXT.noDraft)}</span>
                        ${['cc','bcc'].filter(k => set[k]).map(k => `<small>${k.toUpperCase()} ${this.splitOutlookAssistRecipients(set[k]).length}件</small>`).join('')}
                                </button>
                                <button type="button" class="icon-btn danger" title="${TXT.delete}" onclick="app.deleteOutlookAssistRecipientSet('${this.escapeJs(set.id)}')"><i class="fa-solid fa-trash-can"></i></button>
                            </div>
                        `).join('') : `<div class="outlook-template-empty">${TXT.noRecipientSet}</div>`}
                    </div>
                </div>
            `;
        },

        getOutlookAssistContactName(contact) {
            return `${contact.familyName || ''}${contact.givenName ? ` ${contact.givenName}` : ''}`.trim() || contact.email || TXT.unnamed;
        },

        getOutlookAssistGroupColor(group) {
            const state = this.getOutlookAssistState();
            return normalizeOutlookAssistTemplateColor(state.recipientGroupColors?.[group]) || '';
        },

        setOutlookAssistGroupColor(group, color) {
            const groupName = String(group || '').trim();
            if (!groupName || groupName === TXT.noGroup) return;
            const state = this.getOutlookAssistState();
            state.recipientGroupColors[groupName] = normalizeOutlookAssistTemplateColor(color) || '';
            this.touchOutlookAssistRecipientGroup(groupName);
            store.save();
            this.renderOutlookAssist();
        },

        getOutlookAssistRecipientGroups() {
            const state = this.getOutlookAssistState();
            const groups = new Map();
            (state.recipientContacts || []).forEach(contact => {
                const contactGroups = normalizeOutlookAssistGroups(contact.groups || contact.group);
                (contactGroups.length ? contactGroups : [TXT.noGroup]).forEach(group => {
                    if (!groups.has(group)) groups.set(group, []);
                    groups.get(group).push(contact);
                });
            });
            return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
        },

        outlookAddressMatches(contact, query) {
            const terms = outlookKey(query).split(/\s+/).filter(Boolean);
            if (!terms.length) return true;
            const name = this.getOutlookAssistContactName(contact);
            const groups = normalizeOutlookAssistGroups(contact.groups || contact.group);
            const haystack = outlookKey([name, name.replace(/\s+/g, ''), contact.email, ...groups, contact.note].join(' '));
            return terms.every(term => haystack.includes(term));
        },

        outlookAddressRows() {
            const contacts = this.getOutlookAssistState().recipientContacts;
            const target = this._outlookAssistAddressBookTarget || 'to';
            const targetLabel = target === 'to' ? TXT.to : target.toUpperCase();
            const used = new Map();
            const assigned = this.getOutlookAssistRecipientPlan().groups;
            for (const k of RECIPIENT_FIELDS) for (const email of assigned[k]) {
                used.set(outlookKey(email), k === 'to' ? '宛先' : k.toUpperCase());
            }
            const query = this._outlookAssistAddressBookQuery;
            const pending = this.outlookEditorTools().contacts;
            const visibleContacts = contacts.filter(c => this.outlookAddressMatches(c, query));
            return visibleContacts.length ? visibleContacts.map(contact => {
                const note = String(contact.note || '').trim();
                const noteClass = note.length > 28 ? ' x-small' : (note.length > 16 ? ' small' : '');
                const current = used.get(outlookKey(contact.email));
                return `
                    <div class="outlook-address-item">
                        <div>
                            <b>${this.escapeHtml(this.getOutlookAssistContactName(contact))}${pending.has(contact.id) ? '<small class="outlook-unsaved-tag">入力途中</small>' : ''}</b>
                            <span class="outlook-address-email-row">
                                <em>${this.escapeHtml(contact.email || TXT.emailRequired)}</em>
                                ${note ? `<strong class="outlook-address-note${noteClass}">${this.escapeHtml(note)}</strong>` : ''}
                            </span>
                            <small>${this.escapeHtml((normalizeOutlookAssistGroups(contact.groups || contact.group).join(', ') || TXT.noGroup))}</small>
                        </div>
                        <div class="outlook-address-item-actions">
                            <button type="button" class="secondary-btn" ${current ? 'aria-disabled="true"' : ''}
                                onclick="app.addOutlookAssistRecipientContactToField('${this.escapeJs(contact.id)}', '${this.escapeJs(target)}')">
                                ${current ? this.escapeHtml(current) + 'に追加済み' : '<i class="fa-solid fa-plus"></i> ' + this.escapeHtml(targetLabel)}
                            </button>
                            <button type="button" class="icon-btn" title="${TXT.edit}" onclick="app.editOutlookAssistRecipientContact('${this.escapeJs(contact.id)}')"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" class="icon-btn danger" title="${TXT.delete}" onclick="app.deleteOutlookAssistRecipientContact('${this.escapeJs(contact.id)}')"><i class="fa-solid fa-trash-can"></i></button>
                        </div>
                    </div>
                `;
            }).join('') : `<div class="outlook-template-empty">${contacts.length ? '検索に一致する連絡先はありません。' : TXT.contactRequired}</div>`;
        },
        getOutlookAssistAddressBookModalHtml() {
            if (!this._outlookAssistAddressBookOpen) return '';
            const state = this.getOutlookAssistState();
            const contacts = state.recipientContacts || [];
            const target = this._outlookAssistAddressBookTarget || 'to';
            const targetLabel = target === 'cc' ? 'CC' : (target === 'bcc' ? 'BCC' : TXT.to);
            const groups = this.getOutlookAssistRecipientGroups();
            const groupNames = groups.map(([group]) => group);
            const managingGroup = groupNames.includes(this._outlookAssistManagingGroup) ? this._outlookAssistManagingGroup : '';
            if (!managingGroup) this._outlookAssistManagingGroup = '';
            const addressQuery = String(this._outlookAssistAddressBookQuery || '');
            const groupMembers = managingGroup ? contacts.filter(contact => normalizeOutlookAssistGroups(contact.groups || contact.group).includes(managingGroup)) : [];
            const groupCandidates = managingGroup && managingGroup !== TXT.noGroup
                ? contacts.filter(contact => !normalizeOutlookAssistGroups(contact.groups || contact.group).includes(managingGroup))
                : [];
            const managingGroupColor = managingGroup ? this.getOutlookAssistGroupColor(managingGroup) : '';
            const groupManagerHtml = managingGroup ? `
                <section class="outlook-address-group-manager">
                    <div class="outlook-address-group-manager-head">
                        <div><b>${TXT.groupManage}: ${this.escapeHtml(managingGroup)}</b><small>${TXT.members}: ${groupMembers.length}</small></div>
                        ${managingGroup !== TXT.noGroup ? `<label class="outlook-address-group-color" title="${TXT.groupColor}"><i class="fa-solid fa-palette"></i><input type="color" value="${this.escapeHtml(managingGroupColor || '#e0f2fe')}" onchange="app.setOutlookAssistGroupColor('${this.escapeJs(managingGroup)}', this.value)"></label>` : ''}
                        ${managingGroup !== TXT.noGroup ? `<button type="button" class="secondary-btn" onclick="app.prepareOutlookAssistNewContactForGroup('${this.escapeJs(managingGroup)}')"><i class="fa-solid fa-user-plus"></i> このグループへ新規追加</button>` : ''}
                        ${managingGroup !== TXT.noGroup ? `<button type="button" class="secondary-btn danger" onclick="app.deleteOutlookAssistRecipientGroup('${this.escapeJs(managingGroup)}')"><i class="fa-solid fa-trash-can"></i> ${TXT.deleteGroup}</button>` : ''}
                    </div>
                    <div class="outlook-address-group-member-list">
                        <div class="outlook-address-group-member-column">
                            <h4>${TXT.members}</h4>
                            ${groupMembers.length ? groupMembers.map(contact => {
                                const note = String(contact.note || '').trim();
                                const noteClass = note.length > 28 ? ' x-small' : (note.length > 16 ? ' small' : '');
                                return `
                                    <div class="outlook-address-group-member">
                                        <span><b>${this.escapeHtml(this.getOutlookAssistContactName(contact))}</b><small class="outlook-address-member-email-row"><em>${this.escapeHtml(contact.email || TXT.emailRequired)}</em>${note ? `<strong class="outlook-address-note${noteClass}">${this.escapeHtml(note)}</strong>` : ''}</small></span>
                                        ${managingGroup !== TXT.noGroup ? `<button type="button" class="icon-btn danger" title="${TXT.removeFromGroup}" onclick="app.removeOutlookAssistContactFromGroup('${this.escapeJs(contact.id)}', '${this.escapeJs(managingGroup)}')"><i class="fa-solid fa-minus"></i></button>` : ''}
                                    </div>
                                `;
                            }).join('') : `<div class="outlook-template-empty">${TXT.emptyGroup}</div>`}
                        </div>
                        ${managingGroup !== TXT.noGroup ? `
                            <div class="outlook-address-group-member-column">
                                <h4>${TXT.notInGroup}</h4>
                                ${groupCandidates.length ? groupCandidates.map(contact => {
                                    const note = String(contact.note || '').trim();
                                    const noteClass = note.length > 28 ? ' x-small' : (note.length > 16 ? ' small' : '');
                                    return `
                                        <div class="outlook-address-group-member">
                                            <span><b>${this.escapeHtml(this.getOutlookAssistContactName(contact))}</b><small class="outlook-address-member-email-row"><em>${this.escapeHtml(contact.email || TXT.emailRequired)}</em>${note ? `<strong class="outlook-address-note${noteClass}">${this.escapeHtml(note)}</strong>` : ''}</small></span>
                                            <button type="button" class="icon-btn" title="${TXT.addToGroup}" onclick="app.addOutlookAssistContactToGroup('${this.escapeJs(contact.id)}', '${this.escapeJs(managingGroup)}')"><i class="fa-solid fa-plus"></i></button>
                                        </div>
                                    `;
                                }).join('') : `<div class="outlook-template-empty">${TXT.noContact}</div>`}
                            </div>
                        ` : ''}
                    </div>
                </section>
            ` : '';
            const editingContact = contacts.find(contact => contact.id === this._outlookAssistEditingRecipientContactId) || null;
            const newContactGroupValue = managingGroup && managingGroup !== TXT.noGroup ? managingGroup : '';
            return `
                <div class="outlook-address-modal-backdrop" onclick="app.closeOutlookAssistAddressBook()">
                    <section class="outlook-address-modal" onclick="event.stopPropagation()">
                        <div class="outlook-address-modal-head">
                            <div><h3><i class="fa-solid fa-address-book"></i> ${this._outlookAssistAddressBookMode === 'pick' ? TXT.addressSelect : TXT.addressBook}</h3><p>${TXT.addToTarget}: ${this.escapeHtml(targetLabel)}</p></div>
                            <button type="button" class="icon-btn outlook-address-close-btn" onclick="app.closeOutlookAssistAddressBook()"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                        <div class="outlook-address-modal-body">
                            ${this.outlookSharedUndoHtml()}
                        <div id="outlook-contact-unsaved" class="outlook-contact-unsaved" hidden role="status">
                            入力途中の内容を表示しています。まだ登録されていません。
                            <button type="button" class="secondary-btn" onclick="app.discardOutlookContactFields()">入力を破棄</button>
                        </div>
                            <form class="outlook-address-form" data-contact="${this.escapeHtml(editingContact?.id || '')}" onsubmit="event.preventDefault(); app.saveOutlookAssistRecipientContact();">
                                <label class="outlook-address-field"><span>${TXT.familyName}</span><input id="outlook-address-family" placeholder="${TXT.familyName}" value="${this.escapeHtml(editingContact?.familyName || '')}"></label>
                                <label class="outlook-address-field"><span>${TXT.givenName}</span><input id="outlook-address-given" placeholder="${TXT.givenName}" value="${this.escapeHtml(editingContact?.givenName || '')}"></label>
                                <label class="outlook-address-field"><span>${TXT.email}</span><input id="outlook-address-email" placeholder="${TXT.email}" value="${this.escapeHtml(editingContact?.email || '')}"></label>
                                <label class="outlook-address-field"><span>${TXT.group}</span><input id="outlook-address-group" placeholder="${TXT.groupPlaceholder}" value="${this.escapeHtml(editingContact ? normalizeOutlookAssistGroups(editingContact.groups || editingContact.group).join(', ') : newContactGroupValue)}"></label>
                                <label class="outlook-address-field outlook-address-note-field"><span>${TXT.note}</span><textarea id="outlook-address-note" placeholder="${TXT.note}">${this.escapeHtml(editingContact?.note || '')}</textarea></label>
                                <button type="submit" class="primary-btn"><i class="fa-solid ${editingContact ? 'fa-floppy-disk' : 'fa-plus'}"></i> ${editingContact ? TXT.update : TXT.register}</button>
                                ${editingContact ? `<button type="button" class="secondary-btn" onclick="app.clearOutlookAssistRecipientContactEdit()"><i class="fa-solid fa-xmark"></i> ${TXT.cancelEdit}</button>` : ''}
                            </form>
                            <div class="outlook-address-search"><i class="fa-solid fa-magnifying-glass"></i><input type="search" placeholder="${TXT.addressSearch}" value="${this.escapeHtml(addressQuery)}" oninput="app.filterOutlookAssistAddressBook(this.value)"></div>
                            <div class="outlook-address-groups">
                                ${groups.length ? groups.map(([group, items]) => {
                                    const updated = state.recipientGroupUpdatedAt?.[group] || items.map(item => item.updatedAt).sort().at(-1) || '';
                                const memberNames = items.map(contact => this.getOutlookAssistContactName(contact));
                                    const visibleMemberNames = memberNames.slice(0, 8);
                                    const hiddenMemberCount = Math.max(0, memberNames.length - visibleMemberNames.length);
                                    const groupColor = this.getOutlookAssistGroupColor(group);
                                    const groupStyle = groupColor ? ` style="background:${this.escapeHtml(groupColor)}; border-color:${this.escapeHtml(groupColor)};"` : '';
                                    return `
                                        <div class="outlook-address-group ${group === managingGroup ? 'active' : ''} ${groupColor ? 'has-group-color' : ''}"${groupStyle}>
                                            <button type="button" class="outlook-address-group-main" onclick="app.openOutlookAssistGroupManager('${this.escapeJs(group)}')">
                                                <b>${this.escapeHtml(group)}</b><small>${TXT.lastUpdated}: ${this.escapeHtml(formatUpdatedAt(updated) || '-')}</small>
                                                <span class="outlook-address-group-members">
                                                    ${visibleMemberNames.map(name => `<em>${this.escapeHtml(name)}</em>`).join('')}
                                                    ${hiddenMemberCount ? `<em>+${hiddenMemberCount}</em>` : ''}
                                                </span>
                                            </button>
                                            <button type="button" class="secondary-btn" onclick="app.addOutlookAssistRecipientGroupToField('${this.escapeJs(group)}', '${this.escapeJs(target)}')"><i class="fa-solid fa-users"></i> ${TXT.addGroup}</button>
                                        </div>
                                    `;
                                }).join('') : `<div class="outlook-template-empty">${TXT.noContact}</div>`}
                            </div>
                            ${groupManagerHtml}
                            <div class="outlook-address-list">
                                ${this.outlookAddressRows()}
                            </div>
                        </div>
                    </section>
                </div>
            `;
        },

        getOutlookAssistTemplateUndoHtml() {
            return this.outlookLibraryUndoHtml('templates');
        },

        applyOutlookAssistVariables(text, draft) {
            const map = this.getOutlookAssistVariableMap(draft);
            return normalizedInserts(text).replace(/\{(?:差し込み[1-5]|日付|date)\}/gi, token => map[token.toLowerCase()] ?? token);
        },

        getOutlookAssistCategoryOptions(selected = 'request', includeAll = false) {
            const options = includeAll ? [{ id: 'all', label: TXT.categoryAll }, ...TEMPLATE_CATEGORIES] : TEMPLATE_CATEGORIES;
            return options.map(item => `<option value="${this.escapeHtml(item.id)}" ${item.id === selected ? 'selected' : ''}>${this.escapeHtml(item.label)}</option>`).join('');
        },

        getOutlookAssistColorFilterOptions(selected = 'all') {
            const options = [
                { id: 'all', label: TXT.colorAll },
                { id: 'any', label: TXT.colorAny },
                { id: 'none', label: TXT.colorNone },
                ...TEMPLATE_COLOR_PRESETS.map(item => ({ id: item.id, label: item.label }))
            ];
            return options.map(item => `<option value="${this.escapeHtml(item.id)}" ${item.id === selected ? 'selected' : ''}>${this.escapeHtml(item.label)}</option>`).join('');
        },

        getOutlookAssistTemplateColorPresetId(color) {
            const normalized = normalizeOutlookAssistTemplateColor(color);
            return TEMPLATE_COLOR_PRESETS.find(item => item.color === normalized)?.id || '';
        },

        getOutlookAssistCoreWorkers() {
            const names = typeof this.getShiftNotebookPresetMemberNames === 'function' ? this.getShiftNotebookPresetMemberNames() : [];
            const types = this.ensureShiftNotebookMemberTypes?.() || {};
            return names.filter(name => types[name] !== 'support');
        },

        getOutlookAssistSelectableWorkers() {
            const workers = this.getOutlookAssistCoreWorkers();
            return workers.length ? workers : [TXT.guestWorker];
        },

        renderOutlookAssist() {
            const state = this.getOutlookAssistState();
            const workers = this.getOutlookAssistSelectableWorkers();
            const editor = this._outlookAssistTemplateSession;
            if (editor && (editor.state !== state || editor.worker !== state.selectedWorker ||
                !workers.includes(editor.worker) || !this.getOutlookAssistEditingTemplate())) {
                this.restoreOutlookAssistDraftAfterTemplateEdit();
            }
            if (!state.selectedWorker || !workers.includes(state.selectedWorker)) state.selectedWorker = workers[0] || '';
            this.renderOutlookAssistWorkers();
            this.renderOutlookAssistComposer();
        },

        renderOutlookAssistWorkers(query = document.getElementById('outlook-assist-worker-search')?.value || '') {
            const list = document.getElementById('outlook-assist-worker-list');
            if (!list) return;
            const state = this.getOutlookAssistState();
            const q = MaintenanceApp.toHalfWidthLower(query).trim();
            const coreWorkers = this.getOutlookAssistCoreWorkers();
            const workers = this.getOutlookAssistSelectableWorkers().filter(name => !q || MaintenanceApp.toHalfWidthLower(name).includes(q));
            if (!workers.length) {
                list.innerHTML = `<div class="outlook-assist-empty"><i class="fa-regular fa-address-card"></i><span>${TXT.noCore}</span><button type="button" class="secondary-btn" onclick="app.openShiftMemberTypeManageModal?.()">${TXT.openMemberManage}</button></div>`;
                return;
            }
            list.innerHTML = workers.map(name => {
                const pages = this.getOutlookAssistDraftPages(name);
                const pageIndex = this.getOutlookAssistDraftPageIndex(name);
                const draft = pages[pageIndex] || {};
                const active = state.selectedWorker === name;
                const updated = formatUpdatedAt(draft.updatedAt);
                const {title} = this.outlookDraftHeading(draft);
                const pageCount = pages.length > 1 ? `${TXT.draftPageCount}${pages.length}\u4ef6 ${pageIndex + 1}/${pages.length}` : '';
                const guestNote = !coreWorkers.length ? `<small>${TXT.guestWorkerNote}</small>` : '';
                const pageColor = normalizeOutlookAssistTemplateColor(draft.pageColor || '');
                return `<button type="button" class="outlook-assist-worker ${active ? 'active' : ''}" style="${pageColor ? `--page-color:${this.escapeHtml(pageColor)}` : ''}" onclick="app.selectOutlookAssistWorker('${this.escapeJs(name)}')"><span>${pageColor ? '<i class="outlook-page-color-dot"></i>' : ''}${this.escapeHtml(name)}</span>${guestNote}<small>${this.escapeHtml(title)}</small>${pageCount ? `<small>${this.escapeHtml(pageCount)}</small>` : ''}${updated ? `<em>${this.escapeHtml(updated)}</em>` : ''}</button>`;
            }).join('');
        },

        filterOutlookAssistWorkers(query) {
            this.renderOutlookAssistWorkers(query);
        },

        selectOutlookAssistWorker(name) {
            const state = this.getOutlookAssistState();
            if (this._outlookAssistImporting || this._outlookAssistEditingTemplateId) {
                this.showToast('取り込みやテンプレートの編集を終了してから社員を切り替えてください。', 'warning');
                return;
            }
            if (!this.getOutlookAssistSelectableWorkers().includes(name)) return;
            state.selectedWorker = String(name || '').trim();
            this._outlookAssistShowDraftPageList = false;
            this.getOutlookAssistDraftPages(state.selectedWorker);
            store.save();
            this.renderOutlookAssist();
        },

        getOutlookAssistDraftPages(worker = this.getOutlookAssistState().selectedWorker || '') {
            const state = this.getOutlookAssistState();
            const key = String(worker || '').trim();
            if (!key) return [createEmptyDraft()];
            const existing = state.draftPagesByWorker[key];
            const source = Array.isArray(existing) && existing.length ? existing : [state.draftsByWorker[key]];
            const ids = new Set();
            const pages = source.map((value, index) => {
                const page = normalizeOutlookAssistDraftRecord(value);
                if (!page.pageId || ids.has(page.pageId)) {
                    // Move the legacy, position-based flags before the first reorder.
                    const oldKey = `${key}::${index}`;
                    const flags = state.copyStatus[oldKey] ?? (index === 0 ? state.copyStatus[key] : null);
                    page.pageId = newOutlookPageId();
                    if (flags) state.copyStatus[pageStatusKey(key, page)] = normalizeCopyStatus(flags);
                    delete state.copyStatus[oldKey];
                    if (index === 0) delete state.copyStatus[key];
                }
                ids.add(page.pageId);
                if (key === state.selectedWorker) checkCopiedDates(page, state.copyStatus[pageStatusKey(key, page)]);
                return page;
            });
            reconcileReminders(pages);
            state.draftPagesByWorker[key] = pages;
            let index = Number(state.draftPageIndexByWorker[key]);
            if (!Number.isFinite(index)) index = 0;
            index = Math.max(0, Math.min(pages.length - 1, Math.floor(index)));
            state.draftPageIndexByWorker[key] = index;
            state.draftsByWorker[key] = pages[index];
            return pages;
        },

        getOutlookAssistDraftPageIndex(worker = this.getOutlookAssistState().selectedWorker || '') {
            const state = this.getOutlookAssistState();
            this.getOutlookAssistDraftPages(worker);
            return Math.max(0, Number(state.draftPageIndexByWorker[String(worker || '').trim()]) || 0);
        },

        setCurrentOutlookAssistDraft(nextDraft, { progressOnly = false } = {}) {
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return null;
            const pages = this.getOutlookAssistDraftPages(worker);
            const index = state.draftPageIndexByWorker[worker];
            const session = this._outlookAssistTemplateSession;
            const editing = session?.state === state && session.worker === worker;
            const previous = editing ? session.draft : pages[index];
            const record = normalizeOutlookAssistDraftRecord({
                ...nextDraft,
                pageId: previous.pageId,
                updatedAt: nextDraft?.updatedAt || new Date().toISOString()
            });
            // Protect the sent copy centrally, including chip edits, clear, apply, undo and IME input.
            if (!editing && protectedLetter(previous) &&
                ((!progressOnly && mailState(record) === 'unsent') || [...MAIL_FIELDS, ...INSERTS.map(s => s.value), 'wrapAt','autoWrap','mergeWrap']
                    .some(k => (previous[k] ?? '') !== (record[k] ?? '')) ||
                    !!previous.manualLayout !== !!record.manualLayout || originalLines(previous) !== originalLines(record))) {
                const copy = normalizeOutlookAssistDraftRecord({
                    ...record, pageId:newOutlookPageId(), mailRevision:newOutlookRecordId('rev'), reminderBaseRevision:undefined, mailStatus:'unsent',
                    replyDue:'', quoteAnswers:undefined, quoteCancellations:undefined, quoteSourceId:undefined, reminderSourceId:undefined, mailSourceId:undefined, updatedAt:new Date().toISOString(),
                    pageTitle:this.getUniqueOutlookAssistDraftPageTitleExact(record.pageTitle || record.subject, pages)
                });
                pages.splice(index + 1, 0, copy);
                state.draftPagesByWorker[worker] = pages;
                state.draftPageIndexByWorker[worker] = index + 1;
                state.draftsByWorker[worker] = copy;
                // Preserve the focused input and its composition/caret. Do not recreate the editor mid-keystroke.
                const main = document.getElementById('outlook-assist-main');
                if (main?.dataset.draftPageId === previous.pageId && main.dataset.draftWorker === worker) {
                    main.dataset.draftPageId = copy.pageId;
                    const count = main.querySelector('.outlook-draft-page-count');
                    if (count) {
                        count.lastChild.textContent = ' ' + (index+2) + '/' + pages.length;
                        count.previousElementSibling.disabled = false;
                    }
                    const title = main.querySelector('#outlook-assist-page-title');
                    if (title) title.value = copy.pageTitle;
                    const remove = main.querySelector('.outlook-draft-page-delete');
                    if (remove) remove.disabled = false;
                    this.refreshOutlookMailProgress(copy);
                }
                this.showToast('送信済みの控えを残し、新しい未送信の下書きで編集しています。','success');
                return copy;
            }
            const flags = editing ? session.flags : state.copyStatus[pageStatusKey(worker, previous)];
            // A sent letter keeps the date actually copied. Correcting it to unsent
            // may make a date variable dynamic again even when the text is unchanged.
            const dateChanged = previous.sentDateText !== record.sentDateText &&
                this.getOutlookAssistVariableMap(previous)[TXT.varDate] !== this.getOutlookAssistVariableMap(record)[TXT.varDate];
            let changed = false, ccOnly = true;
            if (flags) {
                for (const field of RECIPIENT_FIELDS) {
                    if (!flags[field] && !copyRecipientKeys.some(key => markedRecipients(flags,key).includes(field))) continue;
                    if (previous[field] === record[field] && !changedInsert(previous, record, field)) continue;
                    const addresses = d => this.splitOutlookAssistRecipients(this.applyOutlookAssistVariables(d[field], d));
                    trackCopiedRecipientChange(flags,field,addresses(previous),addresses(record));
                }
            }
            for (const field of MAIL_FIELDS) {
                if (previous[field] !== record[field] ||
                    changedInsert(previous, record, field) || (dateChanged && dateVariable.test(record[field])) ||
                    (field === 'body' && (previous.autoWrap !== record.autoWrap || previous.wrapAt !== record.wrapAt ||
                        !!previous.manualLayout !== !!record.manualLayout))) {
                    if (flags) invalidateCopy(flags,field,false,!!record[field].trim());
                    changed = true;
                    if (field !== 'cc') ccOnly = false;
                }
            }
            if (['waiting','complete'].includes(record.mailStatus)) {
                record.mailStatusAt = record.mailStatus === previous.mailStatus && record.replyDue === previous.replyDue
                    ? previous.mailStatusAt || previous.updatedAt : new Date().toISOString();
            }
            if (changed) advanceMailRevision(record,previous,ccOnly);
            else {
                record.mailRevision = previous.mailRevision;
                if (previous.reminderBaseRevision) record.reminderBaseRevision = previous.reminderBaseRevision;
                else delete record.reminderBaseRevision;
            }
            if (editing) {
                session.draft = record;
                return record;
            }
            pages[index] = record;
            if (record.mailStatus !== previous.mailStatus) reconcileReminders(pages,record);
            state.draftsByWorker[worker] = record;
            return record;
        },

        isOutlookAssistDraftBlank(draft = {}) {
            if (mailState(draft) !== 'unsent' || quoteRecords(draft)) return false;
            return [...MAIL_FIELDS, ...INSERTS.map(slot => slot.value), 'pageTitle']
                .every(field => !String(draft[field] || '').trim());
        },

        getUniqueOutlookAssistDraftPageTitle(baseTitle, pages = []) {
            const base = String(baseTitle || '').replace(/\s+\u30b3\u30d4\u30fc\d*$/u, '').trim();
            if (!base) return '';
            const used = new Set((pages || []).map(page => String(page?.pageTitle || '').trim()).filter(Boolean));
            let candidate = `${base} \u30b3\u30d4\u30fc`;
            let index = 2;
            while (used.has(candidate)) {
                candidate = `${base} \u30b3\u30d4\u30fc${index}`;
                index += 1;
            }
            return candidate;
        },

        getUniqueOutlookAssistDraftPageTitleExact(baseTitle, pages = []) {
            const base = String(baseTitle || '').trim();
            if (!base) return '';
            const used = new Set((pages || []).map(page => String(page?.pageTitle || '').trim()).filter(Boolean));
            if (!used.has(base)) return base;
            let index = 2;
            let candidate = `${base}${index}`;
            while (used.has(candidate)) {
                index += 1;
                candidate = `${base}${index}`;
            }
            return candidate;
        },

        toggleOutlookAssistDraftPageList() {
            if (this._outlookAssistTemplateSession || this._outlookAssistImporting) return;
            if (this._outlookAssistShowDraftPageList) return this.closeOutlookAssistDraftPageList();
            this._outlookAssistShowDraftPageList = true;
            this.renderOutlookAssistComposer();
        },

        canLeaveOutlookDeadlines(dialog = document.getElementById('outlook-draft-browser')) {
            if (!dialog?.open) return true;
            if (dialog.deadlineSaving) {
                this.showToast('返信期限を保存中です。保存が終わるまでお待ちください。','info');
                return false;
            }
            const pending = pendingReplyInput(dialog);
            if (!pending && !dialog.pendingReplyDays?.size) return true;
            if (!confirm('入力途中の返信期限があります。登録せずに一覧を閉じますか？\nキャンセルすると入力に戻れます。')) {
                if (!pending?.getClientRects().length) dialog.revealReplyInput?.();
                pendingReplyInput(dialog)?.focus();
                return false;
            }
            dialog.pendingReplyDays?.clear();
            return true;
        },

        closeOutlookAssistDraftPageList() {
            if (!this._outlookAssistShowDraftPageList || !this.canLeaveOutlookDeadlines()) return;
            this._outlookAssistShowDraftPageList = false;
            this.renderOutlookAssistComposer();
            document.querySelector('.outlook-draft-page-count')?.focus();
        },

        jumpOutlookAssistDraftPage(index) {
            if (!this.canLeaveOutlookDeadlines()) return false;
            this.saveOutlookAssistDraftFromForm();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            const nextIndex = Math.max(0, Math.min(pages.length - 1, Number(index) || 0));
            const changed = nextIndex !== this.getOutlookAssistDraftPageIndex(worker);
            state.draftPageIndexByWorker[worker] = nextIndex;
            state.draftsByWorker[worker] = pages[nextIndex] || createEmptyDraft();
            this._outlookAssistShowDraftPageList = false;
            store.save();
            this.renderOutlookAssist();
            if (changed) this.showOutlookAssistDraftPageSwitchNotice();
        },

        showOutlookAssistDraftPageSwitchNotice() {
            document.getElementById('outlook-draft-page-switch-notice')?.remove();
            if (this._outlookDraftPageSwitchNoticeTimer) clearTimeout(this._outlookDraftPageSwitchNoticeTimer);
            const notice = document.createElement('div');
            notice.id = 'outlook-draft-page-switch-notice';
            notice.className = 'outlook-draft-page-switch-notice';
            notice.innerHTML = '<i class="fa-solid fa-layer-group"></i><span>下書きページを切り替えました</span>';
            document.body.appendChild(notice);
            requestAnimationFrame(() => notice.classList.add('show'));
            this._outlookDraftPageSwitchNoticeTimer = setTimeout(() => {
                notice.classList.remove('show');
                setTimeout(() => notice.remove(), 260);
            }, 3000);
        },

        getOutlookAssistDraftPageCopySummary(page = {}, index = 0, worker = this.getOutlookAssistState().selectedWorker || '') {
            const state = this.getOutlookAssistState();
            const pages = state.draftPagesByWorker[worker] || [];
            if (this.outlookReminderHistoryChanged(page,pages)) return {text:'送信時の内容を確認',state:'pending'};
            if (page.reminderFor && this.outlookReminderIssue(page,pages))
                return {text:'更新が必要', state:'stale'};
            const status = state.copyStatus[pageStatusKey(worker, page)] || {};
            const removed = markedRecipients(status, 'removedRecipients');
            if (removed.length) return {text:'Outlookで要確認　' + removed.map(recipientFieldName).join('・'), state:'pending'};
            if (this.isOutlookAssistDraftBlank(page)) return { text: '空白ページ', state: 'empty' };
            const targets = [
                ['to', TXT.to, true],
                ['cc', 'CC', !!String(page.cc || '').trim()],
                ['bcc', 'BCC', !!String(page.bcc || '').trim()],
                ['subject', TXT.subject, true],
                ['body', '\u672c\u6587', true]
            ].filter(([, , required]) => required);
            if (!targets.length) return { text: '\u30b3\u30d4\u30fc\u5bfe\u8c61\u306a\u3057', state: 'empty' };
            const pending = targets.filter(([field]) => !status?.[field]).map(([, label]) => label);
            if (!pending.length) return { text: '\u5168\u30b3\u30d4\u30fc\u6e08\u307f', state: 'done' };
            return { text: `\u672a\u30b3\u30d4\u30fc: ${pending.join('\u30fb')}`, state: 'pending' };
        },

        openOutlookReplyList(filter) {
            if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
            Object.assign(this.outlookEditorTools(),{draftQuery:'',draftFilter:filter});
            this.toggleOutlookAssistDraftPageList();
        },
        outlookReminderSourceChanged(draft,original) {
            if (!draft.reminderFor || !original) return false;
            if (draft.reminderRevision) return draft.reminderRevision !== (original.reminderBaseRevision || original.mailRevision);
            // Pre-206 reminders have no revision. Compare the visible destination and the generated
            // quotation when present. Never try to reconstruct a BCC list or a missing source.
            if (outlookKey(draft.to) !== outlookKey(original.to)) return true;
            if (draft.partMail?.requestCardIds) return false;
            const sent = original.sentDateText;
            const frozen = value => sent ? value.replace(insertPattern,token =>
                normalizeInsertToken(token) === TXT.varDate ? sent : token) : value;
            const prefix = '―― 前回のご依頼 ――\n';
            const text = originalLines(draft);
            const rest = outlookSalutation(original)?.rest ?? originalLines(original);
            return (draft.subject.startsWith('【再確認】') && original.subject &&
                !draft.subject.includes(frozen(original.subject.replace(/^(?:【再確認】\s*)+/,'')))) ||
                (text.includes(prefix) && rest && !text.includes(prefix + frozen(rest)));
        },
        outlookReminderHistoryChanged(draft,pages) {
            if (!draft.reminderFor || mailState(draft) === 'unsent') return false;
            const original = pages.find(p => p.pageId === draft.reminderFor);
            return this.outlookReminderSourceChanged(draft,original);
        },
        outlookReminderIssue(draft,pages) {
            if (!draft.reminderFor || mailState(draft) !== 'unsent') return '';
            pages ||= this.getOutlookAssistDraftPages();
            const quote = this.outlookQuoteReminderIssue(draft,pages);
            if (quote) return quote;
            const original = pages.find(p => p.pageId === draft.reminderFor);
            return this.outlookReminderSourceChanged(draft,original)
                ? '元の依頼の宛先や文面が変わっています。返信待ちの下書きから「催促メールを作成」で更新してください。' : '';
        },
        outlookReminderContextNotice(draft,pages) {
            if (!draft.reminderFor && !draft.reminderSourceId) return '';
            const related = (pages || this.getOutlookAssistDraftPages()).filter(p => threadId(p) === draft.reminderFor);
            if (!related.some(p => p.pageId === draft.reminderFor))
                return '元の依頼が見つかりません。完了状況や最新の宛先・文面を確認してから催促してください。';
            return related.some(p => mailState(p) === 'complete') && !related.some(p => mailState(p) === 'waiting')
                ? 'この依頼はすでに完了しています。催促メールが必要か確認してください。' : '';
        },
        async makeOutlookReminder(byField = false, selected = null) {
            if (this._outlookReminderBusy || this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
            const state = this.getOutlookAssistState(), worker = state.selectedWorker;
            const waiting = this.getCurrentOutlookAssistDraft();
            if (!byField && mailState(waiting) !== 'waiting') return;
            const pages = this.getOutlookAssistDraftPages(worker);
            const back = byField && this.outlookQuoteReturn(waiting);
            if (byField && !this.outlookQuoteFieldReminder(waiting,pages,!!back?.filteredRequest))
                return this.showToast('確認が必要な単価・納期がありません。最新の見積状況を確認してください。','info');
            const expectedStatus = mailState(waiting);
            const rememberSource = target => {
                if (back) Object.assign(back,{pageId:target.pageId,focusPageId:back.focusPageId || waiting.pageId});
            };
            const root = threadId(waiting);
            const original = pages.find(p => p.pageId === root);
            const source = this.outlookReminderSourceChanged(waiting,original) ? original : waiting;
            if (!source.body.trim() && !source.subject.trim()) return this.showToast('元の件名または本文を入力してください。','warning');
            // A filtered draft has its own identity. A request for the whole
            // quotation must never open an earlier subset (or the reverse).
            const subset = byField && Array.isArray(selected) ? selected.slice() : null;
            const sameScope = ids => subset ? Array.isArray(ids) && ids.length === subset.length &&
                subset.every(id => ids.includes(id)) : ids == null;
            let quote = this.outlookQuoteReminder(source,pages,byField,subset);
            if (quote?.warning) return this.showToast(quote.warning,'info');
            // An older draft can own the only stored reply. Never overwrite it to regenerate a reminder.
            const reminderIndex = items => items.findIndex(p => p.reminderFor === root && mailState(p) === 'unsent' &&
                !!p.partMail?.requestFields === byField && sameScope(p.partMail?.requestSubset) &&
                !(quoteRecords(p) && this.outlookReminderIssue(p,items)));
            const existing = reminderIndex(pages);
            const old = pages[existing];
            const issue = old && this.outlookReminderIssue(old,pages);
            const refresh = page => page?.partMail?.orders?.length
                ? this.outlookInquiryReminder(page,originalLines(page)) : null;
            const usePending = !!(old && !issue && old.partMail?.orders?.length);
            const basis = usePending ? old : source;
            const inquiry = refresh(basis);
            if (inquiry?.warning) return this.showToast(inquiry.warning,'warning');
            if (inquiry?.question && !confirm(inquiry.question + (usePending && inquiry.ref
                ? '\n作成済みの催促メールの明細を更新し、コピー済みの印とCC・BCCをクリアします。' : ''))) return;
            if (old && !issue && !inquiry?.ref) {
                rememberSource(old);
                this.jumpOutlookAssistDraftPage(existing);
                return this.showToast('作成済みの催促メールを開きました。','info');
            }
            let decisions = null;
            const expectedInquiry = JSON.stringify(inquiry);
            const expectedReminder = JSON.stringify(old);
            if (old && issue && !confirm(issue + '\n\n未送信の催促メールを最新の依頼内容で作り直しますか？' +
                '\n手入力した変更は置き換わります。')) return;
            if (quote?.conflicts) {
                const snapshot = items => JSON.stringify(items.filter(p => threadId(p) === root));
                const before = snapshot(pages);
                this._outlookReminderBusy = true;
                try { decisions = await this.chooseReminderQuantities(quote.conflicts); }
                finally { this._outlookReminderBusy = false; }
                if (state !== this.getOutlookAssistState() || worker !== state.selectedWorker ||
                    this.currentView !== 'outlookAssist' || this._outlookAssistTemplateSession ||
                    this.getCurrentOutlookAssistDraft().pageId !== waiting.pageId) return;
                if (!decisions) {
                    if (back) this.openOutlookQuoteStatus();
                    return;
                }
                const latest = this.getOutlookAssistDraftPages(worker);
                const active = latest.find(p => p.pageId === source.pageId);
                if (!active || before !== snapshot(latest) || JSON.stringify(this.outlookQuoteReminder(active,latest,byField,subset)) !== JSON.stringify(quote))
                    return this.showToast('見積が変わりました。催促する品目と数量を確認し直してください。','warning');
                quote = this.outlookQuoteReminder(active,latest,byField,subset,decisions);
                if (!quote?.ref || quote.warning)
                    return this.showToast(quote?.warning || '催促する数量を確認し直してください。','warning');
            }
            const expectedQuote = JSON.stringify(quote);
            const letter = inquiry?.ref ? {...basis,subject:inquiry.subject,body:inquiry.body,softBreaks:[],partMail:inquiry.ref} : source;
            const bccRisk = disclosureOnReuse(this, letter);
            if (bccRisk) return this.showToast(bccRisk + ' 元の文面から削除して再度お試しください。','warning');
            const greeting = outlookSalutation(letter);
            // Freeze only the date of the quoted letter. Other inserts remain editable.
            const sent = source.sentDateText || original?.sentDateText;
            const atSendTime = value => !sent || !value ? value :
                value.replace(insertPattern,token => normalizeInsertToken(token) === TXT.varDate ? sent : token);
            let text = atSendTime(greeting?.rest ?? originalLines(letter));
            const message = byField ? '先日お願いしましたお見積りについて、追加で確認させてください。' :
                '先日お願いしました下記の件につきまして、現在のご状況をお知らせいただけますでしょうか。\n' +
                'お忙しいところ恐れ入りますが、ご確認のほどよろしくお願いいたします。';
            const previous = '―― 前回のご依頼 ――\n', currentDetails = '―― 未入荷分の確認 ――\n';
            let divider = inquiry?.ref ? currentDetails : previous;
            if (letter.reminderFor) {
                // Strip only our generated passage, including nested legacy copies. Preserve handwritten notes.
                const prefix = message + '\n\n';
                while (text.startsWith(prefix + previous) || text.startsWith(prefix + currentDetails)) {
                    const next = text.startsWith(prefix + previous) ? previous : currentDetails;
                    if (next === currentDetails) divider = currentDetails;
                    text = text.slice(prefix.length + next.length);
                }
                if (text === message) text = '';
            }
            const body = [atSendTime(greeting?.text), message, quote?.text || (text && divider + text)].filter(Boolean).join('\n\n');
            const subject = quote?.subject || '【再確認】' + atSendTime(letter.subject.replace(/^(?:【再確認】\s*)+/, '') || source.pageTitle || 'ご回答のお願い');
            const copy = normalizeOutlookAssistDraftRecord({
                ...letter, partMail:quote?.ref || letter.partMail,
                pageId:newOutlookPageId(),mailRevision:newOutlookRecordId('rev'), reminderFor:root,
                reminderRevision:original?.reminderBaseRevision || original?.mailRevision || source.reminderRevision,
                mailStatus:'unsent',replyDue:'',pageTitleLocked:false,cc:'',bcc:'',quoteAnswers:undefined, quoteCancellations:undefined, quoteSourceId:undefined, reminderSourceId:undefined, mailSourceId:undefined,
                pageTitle:this.getUniqueOutlookAssistDraftPageTitleExact(subject, pages), subject, body,
                autoWrap:false,manualLayout:false,softBreaks:[],updatedAt:new Date().toISOString()
            });
            // Never leave a BCC-only insert in the new message after removing BCC.
            for (const slot of INSERTS) {
                if (insertUsed(letter,slot,['bcc']) && !insertUsed(copy,slot)) copy[slot.value] = '';
            }
            this._outlookReminderBusy = true;
            clearTimeout(this._outlookAssistSaveTimer);
            try {
                await store.runAtomicSaveBatch(() => {
                    const active = this.getCurrentOutlookAssistDraft();
                    if (state !== this.getOutlookAssistState() || state.selectedWorker !== worker || this.currentView !== 'outlookAssist' ||
                        active.pageId !== waiting.pageId || active.mailRevision !== waiting.mailRevision || mailState(active) !== expectedStatus) {
                        throw Error('元の下書きが変わりました。');
                    }
                    const current = this.getOutlookAssistDraftPages(worker);
                    const pending = current[reminderIndex(current)];
                    const parent = current.find(p => p.pageId === root);
                    if (parent?.mailRevision !== original?.mailRevision || parent?.sentDateText !== original?.sentDateText ||
                        JSON.stringify(this.outlookQuoteReminder(source === waiting ? active : parent,current,byField,subset,decisions)) !== expectedQuote ||
                        JSON.stringify(pending) !== expectedReminder || (pending && quoteRecords(pending)) ||
                        JSON.stringify(refresh(usePending ? pending : source === waiting ? active : parent)) !== expectedInquiry)
                        throw Error('回答状況が変わりました。');
                    const index = old ? current.indexOf(pending) : state.draftPageIndexByWorker[worker] + 1;
                    if (old) delete state.copyStatus[pageStatusKey(worker,old)];
                    current.splice(index,old ? 1 : 0,copy);
                    state.draftPageIndexByWorker[worker] = index;
                    state.draftsByWorker[worker] = copy;
                });
                if (state !== this.getOutlookAssistState() || worker !== state.selectedWorker || this.currentView !== 'outlookAssist') return;
                rememberSource(copy);
                this.renderOutlookAssist();
                this.showToast(byField ? quote.ref.quotes.length + '品目の不足項目だけで催促文を作りました。CC・BCCは入っていません。送信前に確認してください。' :
                    quote?.text ? '未回答の' + quote.ref.quotes.length + '品目だけで催促文を作りました。元の追記とCC・BCCは含みません。送信前に確認してください。' :
                    '催促用の下書きを作りました。CC・BCCは引き継いでいません。送信前に宛先と前回の内容を確認してください。','success');
            } catch {
                this.showToast('催促用の下書きを保存できません。元のページを確認してください。','error');
            } finally {
                this._outlookReminderBusy = false;
            }
        },
        outlookMailProgressHtml(draft) {
            const status = mailState(draft);
            const waiting = status === 'waiting';
            return `<div class="outlook-mail-progress" data-status="${status}">
                <label>送信状況
                    <select id="outlook-mail-status" onchange="app.changeOutlookMailProgress()">
                        ${Object.entries(MAIL_STATES).map(([key, label]) =>
                            `<option value="${key}" ${status === key ? 'selected' : ''}>${label}</option>`).join('')}
                    </select>
                </label>
                <label ${waiting ? '' : 'hidden'}>返信期限
                    <input type="date" id="outlook-reply-due" value="${draft.replyDue || ''}" onchange="app.changeOutlookMailProgress()">
                </label>
                <label class="outlook-carry-deadline" hidden>
                    <input id="outlook-inherit-reply-due" type="checkbox">
                    <span>返信待ちにするとき、<span></span>の返信期限<time></time>を引き継ぐ</span>
                </label>
                <strong role="status" class="outlook-reply-overdue" ${replyLate(draft) ? '' : 'hidden'}>返信期限超過</strong>
                <span class="outlook-days-late" hidden></span>
                <span class="outlook-reply-soon" hidden></span>
                <button id="outlook-make-reminder" type="button" class="secondary-btn" ${waiting ? '' : 'hidden'} onclick="app.makeOutlookReminder()">催促メールを作成</button>
                <button id="outlook-make-field-reminder" type="button" class="secondary-btn" hidden onclick="app.makeOutlookReminder(true)">不足項目だけ催促</button>
                <small class="outlook-sent-note" ${protectedLetter(draft) ? '' : 'hidden'}>送信済みの控えです。文面や宛先を編集すると、新しい未送信の下書きができます。</small>
                <small>コピーしても送信状況は変わりません。「返信待ち」から別の状態に変えると、確認後に返信期限を解除します。</small>
                <div class="outlook-reply-links" role="group" aria-label="返信期限で絞り込む"></div>
            </div>`;
        },

        refreshOutlookMailProgress(draft) {
            const panel = document.querySelector('#outlook-assist-main .outlook-mail-progress');
            if (!panel) return;
            const status = mailState(draft);
            const date = panel.querySelector('#outlook-reply-due');
            panel.dataset.status = status;
            panel.querySelector('#outlook-mail-status').value = status;
            date.closest('label').hidden = status !== 'waiting';
            if (date.value !== draft.replyDue) date.value = draft.replyDue || '';
            const overdue = panel.querySelector('.outlook-days-late');
            panel.querySelector('strong').hidden = overdue.hidden = !replyLate(draft);
            overdue.textContent = overdue.hidden ? '' : this.outlookReplyOverdueLabel(draft.replyDue);
            panel.querySelector('.outlook-sent-note').hidden = !protectedLetter(draft);
            const soon = panel.querySelector('.outlook-reply-soon'), bucket = replyBucket(draft);
            soon.hidden = !['today','week'].includes(bucket);
            soon.textContent = bucket === 'today' ? '本日が返信期限です' : '返信期限まで7日以内';
            const pages = this.getOutlookAssistDraftPages();
            const followUp = this.outlookQuoteFieldReminder(draft,pages);
            const reminder = panel.querySelector('#outlook-make-reminder');
            reminder.hidden = status !== 'waiting' || !!(followUp && !followUp.hasBlank);
            reminder.textContent = followUp ? '未回答の品目を催促' : '催促メールを作成';
            panel.querySelector('#outlook-make-field-reminder').hidden = !followUp;
            const pending = draft.reminderFor && status !== 'waiting' && pages.find(p =>
                threadId(p) === draft.reminderFor && p.mailStatus === 'waiting' && p.replyDue);
            const carry = panel.querySelector('#outlook-inherit-reply-due');
            const choice = carry.closest('label');
            choice.hidden = !pending;
            const key = pending ? JSON.stringify([draft.pageId,pending.pageId,pending.replyDue]) : '';
            if (carry.dataset.source !== key) carry.checked = false;
            carry.dataset.source = key;
            choice.querySelector('span span').textContent = pending?.reminderFor ? '前の催促メール' : '元の依頼';
            const due = choice.querySelector('time');
            due.dateTime = pending?.replyDue || '';
            due.textContent = pending ? '（' + pending.replyDue + '）' : '';
            const group = panel.querySelector('.outlook-reply-links');
            const counts = {waiting:0,overdue:0,today:0,week:0,unset:0};
            for (const page of pages) {
                if (page.mailStatus !== 'waiting') continue;
                counts.waiting++;
                const key = replyBucket(page);
                if (key) counts[key]++;
            }
            group.replaceChildren();
            for (const [key,count] of Object.entries(counts)) if (count) {
                const link = document.createElement('button');
                link.type = 'button';
                link.dataset.bucket = key;
                link.textContent = (REPLY_BUCKETS[key] || '返信待ち') + ' ' + count + '件';
                link.onclick = () => this.openOutlookReplyList(key);
                group.append(link);
            }
        },

        outlookDeliveryIssues(draft, plan) {
            const issues = [];
            for (const {field,slot,link} of plan.blocked) {
                issues.push([recipientFieldName(field) + (link ? 'にメールリンクの情報' : 'にBCCの見出し'),slot ? slot.input.replace('outlook-assist-','') : field]);
            }
            if (!plan.groups.to.length && !plan.blocked.some(row => row.field === 'to')) issues.push(['宛先が未入力','to']);
            if (!String(draft.subject || '').trim()) issues.push(['件名が未入力','subject']);
            if (!String(draft.body || '').trim()) issues.push(['本文が未入力','body']);
            for (const key of plan.repeated || []) issues.push([recipientFieldName(key) + '欄内で重複',key]);
            if (plan.conflicts.length) issues.push(['BCCと宛先が重複','bcc']);
            if (plan.copies.length) issues.push(['宛先とCCが重複','cc']);
            if (plan.invalid.length) issues.push(['宛先の形式', RECIPIENT_FIELDS.find(k =>
                plan.groups[k].some(email => !looksLikeOutlookEmail(email))) || 'to']);
            return issues;
        },

        outlookProgressWarnings(draft, status, review = []) {
            const warnings = [];
            if (status === 'sent' || status === 'waiting') {
                warnings.push(...this.outlookInquiryProgressWarnings(draft), ...this.outlookDetailProgressWarnings(draft));
                if (draft.partMail && mailState(draft) === 'unsent') {
                    const count = waitingDuplicates(draft,waitingInquiries(this));
                    if (count) warnings.push(duplicateNotice(count));
                }
                // Include the same comparison as copy, without reproducing names or pasted addresses.
                for (const issue of this.outlookGreetingWarnings(draft)) {
                    warnings.push(issue.startsWith('本文の会社名') ? '本文の会社名と宛先が一致しません。' :
                        '本文の担当者名と宛先が一致しません。');
                }
            }
            // Do not put recipient addresses (especially BCC) into a status confirmation.
            const blank = !draft.subject.trim() && !draft.body.trim();
            if (blank) warnings.push('件名と本文が空白です。');
            const plan = this.getOutlookAssistRecipientPlan(draft);
            for (const [reason,field] of this.outlookDeliveryIssues(draft,plan)) {
                if (blank && (field === 'subject' || field === 'body')) continue;
                warnings.push(reason.endsWith('にBCCの見出し') ? reason + 'があります。非公開の宛先はBCC欄に分けてください。' :
                    reason === '宛先の形式' ? recipientFieldName(field) + 'の形式を確認してください。' :
                    reason + (reason.endsWith('重複') ? 'しています。' : 'です。'));
            }
            const oldFields = new Set(this.outlookOldRecipients(plan.groups).map(row => recipientFieldName(row.field)));
            if (oldFields.size) warnings.push([...oldFields].join('・') + 'に旧アドレスがあります。最新の連絡先を確認してください。');
            if (draft.partMail && this.outlookSupplierMismatch(draft)) {
                warnings.push('仕入先と宛先の情報が一致しないか、担当者の登録が変わっています。業者一覧と照合してください。');
            }
            const subject = this.applyOutlookAssistVariables(draft.subject,draft);
            const body = this.outlookResolvedBody(draft);
            const exposure = bccInMailText(plan.groups,subject,body);
            if (exposure) warnings.push(exposure);
            const copied = this.getOutlookAssistCopyStatus();
            const {sharing,addresses,attachments} = pendingMailChecks(this,draft,plan.groups,subject,body,copied);
            review.push(...addresses,...attachments);
            const added = recipientsToRecopy(copied);
            if (addresses.length || added.length) warnings.push([
                added.length && 'コピー後に' + added.map(recipientFieldName).join('・') +
                    'にアドレスを追加しました。再コピーしてOutlookの宛先に反映したか確認してください。',
                addresses.length && addresses.map(k => sharing[k]).join('') +
                    '受信者同士にアドレスが表示されます。宛先を確認してください。'
            ].filter(Boolean).join('\n'));
            if (attachments.length) warnings.push(attachments.map(k => k === 'subject' ? '件名' : '本文').join('・') +
                'に添付の記載があります。Outlookで必要なファイルを添付したか確認してください。');
            const changed = changedCopyText(copied);
            if (changed.length) warnings.push('コピー後に' + changed.map(k => k === 'subject' ? '件名' : '本文').join('・') +
                'が変わっています。差し込み日付を含め、最新の内容を再コピーしたか確認してください。');
            const removed = markedRecipients(copied,'removedRecipients');
            if (removed.length) warnings.push('コピー後に' + removed.map(recipientFieldName).join('・') +
                'からアドレスを外しました。Outlookの貼り付け先からも削除したか確認してください。');
            const inserts = this.getOutlookAssistMissingInsertWarning(draft);
            if (inserts) warnings.push('差し込みを確認してください。' + (/[@＠]/.test(inserts) ? '' : inserts));
            if (draft.reminderFor || draft.reminderSourceId) {
                const pages = this.getOutlookAssistDraftPages();
                const issue = this.outlookReminderIssue({...draft,mailStatus:'unsent'},pages);
                const notice = this.outlookReminderContextNotice(draft,pages);
                if (issue) warnings.push(issue);
                if (notice) warnings.push(notice);
            }
            if (draft.bcc.trim() && !this.getOutlookAssistCopyStatus().bcc)
                warnings.push('BCCは未コピーです。全文コピーにBCCは含まれません。OutlookのBCC欄を確認してください。');
            return warnings;
        },

        async changeOutlookMailProgress() {
            if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const date = document.getElementById('outlook-reply-due');
            const status = document.getElementById('outlook-mail-status').value;
            if (status === 'waiting' && (!date.validity.valid || (date.value && !MaintenanceStore.validOrderDay(date.value)))) {
                this.refreshOutlookMailProgress(draft);
                return this.showToast('返信期限の日付を確認してください。', 'warning');
            }
            const review = [];
            let replyDue = date.value;
            if (status === 'waiting' && mailState(draft) === 'waiting' && draft.replyDue && !replyDue &&
                !confirm('このメールの返信期限（' + draft.replyDue + '）を解除しますか？\n「返信待ち」のまま、期限を未設定にします。')) {
                this.refreshOutlookMailProgress(draft);
                return;
            }
            if (status !== mailState(draft)) {
                const confirmingSend = status === 'sent' || status === 'waiting';
                const warnings = confirmingSend ? this.outlookProgressWarnings(draft,status,review) : [];
                if (status === 'complete') {
                    const notice = this.outlookQuoteCompletionNotice(draft);
                    if (notice) warnings.push(notice);
                }
                if (mailState(draft) === 'waiting' && draft.replyDue) {
                    warnings.push('このメールの返信期限（' + draft.replyDue + '）が解除されます。キャンセルすると、返信待ちと期限をそのまま残します。');
                }
                const pending = ['waiting','complete'].includes(status) && this.getOutlookAssistDraftPages().find(other =>
                    other.pageId !== draft.pageId && threadId(other) === threadId(draft) &&
                    other.mailStatus === 'waiting' && other.replyDue);
                const carry = document.getElementById('outlook-inherit-reply-due');
                if (status === 'waiting' && draft.reminderFor && carry.checked) {
                    if (!pending || carry.dataset.source !== JSON.stringify([draft.pageId,pending.pageId,pending.replyDue])) {
                        this.refreshOutlookMailProgress(draft);
                        return this.showToast('元の返信期限が変わりました。期限を確認してもう一度選んでください。','warning');
                    }
                    replyDue = pending.replyDue;
                } else if (pending) {
                    warnings.push((pending.reminderFor ? '関連する催促メール' : '元の依頼') + 'の返信期限（' + pending.replyDue +
                        '）も解除されます。' + (status === 'waiting' && draft.reminderFor
                            ? '引き継ぐ場合はキャンセルし、「返信期限を引き継ぐ」にチェックしてください。'
                            : 'キャンセルすると、返信待ちと期限をそのまま残します。'));
                }
                if (warnings.length && !confirm(warnings.join('\n\n') +
                    '\n\n' + (confirmingSend ? 'Outlookでの送信内容を確認し、' : '') +
                    '「' + MAIL_STATES[status] + '」に変更しますか？')) {
                    this.refreshOutlookMailProgress(draft);
                    return;
                }
            }
            clearTimeout(this._outlookAssistSaveTimer);
            const record = this.setCurrentOutlookAssistDraft({
                ...draft, mailStatus:status, replyDue, updatedAt:new Date().toISOString(),
                sentDateText:['sent','waiting'].includes(status) ? this.getOutlookAssistVariableMap(draft)[TXT.varDate] : draft.sentDateText
            }, {progressOnly:true});
            if (review.length) updateNotices(this.getOutlookAssistCopyStatus(),review,true);
            this.refreshOutlookMailProgress(record);
            this.renderOutlookOrderWarning(record);
            if (status === 'unsent' && draft.mailStatus !== status) {
                this.renderOutlookAssistPreview();
                this.renderOutlookAssistCopyChecklist();
            }
            this.refreshOutlookPageSummaries();
            try {
                await store.save();
            } catch {
                this.showToast('送信状況を保存できません。入力を残しました。保存を再試行してください。', 'error');
            }
        },

        outlookReviewReasons(page, waiting, previousAddresses) {
            const state = this.getOutlookAssistState();
            const flags = state.copyStatus[pageStatusKey(state.selectedWorker,page)];
            const reasons = new Map();
            for (const key of recipientsToRecopy(flags))
                reasons.set('コピー後に' + recipientFieldName(key) + 'を追加',key);
            for (const key of changedCopyText(flags))
                reasons.set('コピー後に' + (key === 'subject' ? '件名' : '本文') + 'を変更',key);
            const removed = markedRecipients(flags,'removedRecipients');
            if (removed.length) reasons.set('コピー後の削除を確認（' + removed.map(recipientFieldName).join('・') + '）','recipient-removal');
            if (this.isOutlookAssistDraftBlank(page)) return [...reasons];
            const add = (reason, id) => reasons.set(reason, id);
            try {
                const plan = this.getOutlookAssistRecipientPlan(page);
                for (const [reason,field] of this.outlookDeliveryIssues(page,plan)) add(reason,field);
                for (const {field} of this.outlookOldRecipients(plan.groups, RECIPIENT_FIELDS, previousAddresses))
                    add(recipientFieldName(field) + 'に旧アドレス',field);
                const bad = unknownOutlookInsert(page,MAIL_FIELDS);
                if (bad) add('差し込み表記', bad.slot ? bad.slot.input.replace('outlook-assist-','') : bad.field);
                for (const slot of INSERTS) {
                    if (insertUsed(page,slot) && !String(page[slot.value] || '').trim()) {
                        add(slot.fallback + 'が未入力', slot.input.replace('outlook-assist-',''));
                    }
                }
                const subject = this.applyOutlookAssistVariables(page.subject,page), body = this.outlookResolvedBody(page);
                const {addresses,attachments} = pendingMailChecks(this,page,plan.groups,subject,body,flags);
                // Address corrections take priority at the same destination, while
                // attachment reminders remain distinct from text edits.
                const addressLink = (label,field) => {
                    if (![...reasons.values()].includes(field)) add(label,field);
                };
                const mixed = addresses.includes('company') ? '仕入先の混在' : addresses.includes('domain') ? '異なるドメイン' : '';
                const combined = mixed && !plan.groups.cc.length;
                // A newly added address may also introduce a second supplier.
                // Keep the sharing check visible alongside the reminder to re-copy.
                if (combined) add('複数宛先・' + mixed + 'が未確認','to');
                else {
                    if (addresses.includes('multiple')) addressLink('複数宛先が未確認','to');
                    if (mixed) addressLink(mixed + 'が未確認','cc');
                }
                if (attachments.includes('subject')) add('件名の添付案内が未確認','subject');
                if (attachments.includes('body')) add('本文の添付案内が未確認','body');
                const exposure = bccInMailText(plan.groups, subject, body);
                if (exposure) add('BCC情報の記載',exposure.startsWith('件名') ? 'subject':'body');
                for (const warning of this.outlookPartMailWarnings(page)) {
                    if (/^この依頼はすでに完了/.test(warning)) add('完了した依頼の催促','order-warning');
                    else if (warning.startsWith('元の依頼が見つかりません')) add('催促元の確認','order-warning');
                    else if (/^元の依頼/.test(warning)) add(mailState(page) === 'unsent' ? '催促メールを更新' : '送信時の宛先・文面を確認','order-warning');
                    else if (/^件名/.test(warning)) add('件名の明細','subject');
                    else if (/^本文の(会社名|担当者名)/.test(warning)) add('本文の宛名','body');
                    else if (/^希望納期/.test(warning)) add('希望納期','body');
                    else if (/^本文/.test(warning)) add('本文の明細','body');
                    else if (/^(?:CC|BCC)に/.test(warning)) add('仕入先の相違',warning.startsWith('CC') ? 'cc':'bcc');
                    else if (/宛先|担当者|メールアドレス/.test(warning)) add('宛先を照合','to');
                    else add('部品・発注情報','order-warning');
                }
                if (page.partMail && waitingDuplicates(page, waiting || waitingInquiries(this))) add('問い合わせ重複','order-warning');
            } catch {
                add('内容を照合','body');
            }
            return [...reasons];
        },
        outlookReviewLinks(reasons, index) {
            return reasons.map(([label,field]) => '<button type="button" class="outlook-issue-link" onclick="app.openOutlookIssue(' +
                index + ',\'' + field + '\')">' + this.escapeHtml(label) + ' ›</button>').join('');
        },
        openOutlookIssue(index, field) {
            if (this.jumpOutlookAssistDraftPage(index) === false) return;
            if (this.getOutlookAssistState().bodyTopCollapsed) this.toggleOutlookAssistBodyTop();
            const el = field === 'recipient-removal' ? document.querySelector('#outlook-recipient-removal button') :
                document.getElementById(field === 'order-warning' ? 'outlook-order-warning' : 'outlook-assist-' + field);
            if (!el) return;
            const extra = el.closest('details');
            if (extra) extra.open = true;
            if (field === 'order-warning') el.tabIndex = -1;
            el.focus({preventScroll:true});
            el.scrollIntoView({block:'center'});
        },
        outlookReplyOverdueLabel(day) {
            if (!MaintenanceStore.validOrderDay(day)) return '';
            // Compare calendar dates as UTC midnights, independent of the local daylight saving shift.
            const days = (Date.parse(MaintenanceStore.toLocalDateString()) - Date.parse(day)) / 86400000;
            return days > 0 ? '超過' + days + '日' : '';
        },

        outlookMailBadges(page, reasons = this.outlookReviewReasons(page)) {
            if (!reasons.length && this.isOutlookAssistDraftBlank(page)) return '';
            const status = mailState(page);
            const late = replyLate(page);
            const review = reasons.length > 0;
            const quotes = [...new Set((page.quoteAnswers || []).map(a => a.quotationNumber).filter(Boolean))];
            const bucket = replyBucket(page);
            return `<span class="outlook-mail-badges" data-status="${status}" data-reply="${bucket}">
                <span>${MAIL_STATES[status]}</span>
                ${quotes.length ? '<span>見積番号 ' + this.escapeHtml(quotes.join('、')) + '</span>' : ''}
                ${bucket === 'unset' ? '<span class="outlook-reply-unset">返信期限未設定</span>' : ''}
                ${page.replyDue ? `<span class="outlook-reply-date${late ? ' outlook-reply-overdue' : ''}">${REPLY_BUCKETS[bucket] || '返信期限'} ${this.escapeHtml(page.replyDue)}</span>` : ''}
                ${late ? '<span class="outlook-days-late">' + this.outlookReplyOverdueLabel(page.replyDue) + '</span>' : ''}
                ${review ? '<span class="outlook-needs-review"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> 要確認</span>' : ''}
            </span>`;
        },
        mountOutlookReplyDeadline(row, page, refresh) {
            const dialog = row.closest('dialog');
            const main = document.getElementById('outlook-assist-main');
            const data = store.data, department = data.currentDepartmentId;
            const worker = this.getOutlookAssistState().selectedWorker;
            const editor = document.createElement('div');
            editor.className = 'outlook-inline-deadline';
            editor.innerHTML = '<label>返信期限<input type="date" required></label>' +
                '<button type="button">期限を登録</button><span role="alert"></span>';
            row.insertBefore(editor,row.querySelector('.outlook-draft-page-list-actions'));
            const date = editor.querySelector('input'), submit = editor.querySelector('button');
            const message = editor.querySelector('[role=alert]');
            date.setAttribute('aria-label','返信期限　' + this.outlookDraftPreview(page).title);
            const current = () => data === store.data && department === data.currentDepartmentId &&
                this.currentView === 'outlookAssist' && !this._outlookAssistTemplateSession &&
                main?.isConnected && main.outlookState === this.getOutlookAssistState() &&
                main.outlookState.selectedWorker === worker && main.dataset.draftWorker === worker &&
                main.dataset.draftPageId === this.getCurrentOutlookAssistDraft().pageId;
            const target = () => this.getOutlookAssistDraftPages(worker).find(p => p.pageId === page.pageId &&
                p.mailRevision === page.mailRevision && p.reminderFor === page.reminderFor &&
                p.mailStatus === 'waiting' && !p.replyDue);
            const canSave = () => dialog.open && editor.isConnected && !row.hidden && !editor.hidden && current() && !!target();
            const stale = '下書きや期限が変更されています。一覧を開き直してください。';
            const pending = dialog.pendingReplyDays;
            date.value = pending.get(page.pageId) || '';
            date.oninput = () => {
                message.textContent = '';
                if (date.value) pending.set(page.pageId,date.value);
                else pending.delete(page.pageId);
            };
            date.onkeydown = event => {
                if (event.key === 'Enter') { event.preventDefault(); submit.click(); }
            };
            submit.onclick = async () => {
                if (submit.disabled) return;
                const day = date.value;
                if (!date.validity.valid || !MaintenanceStore.validOrderDay(day)) {
                    message.textContent = '返信期限の日付を入力してください。';
                    date.focus();
                    return;
                }
                if (!canSave()) { message.textContent = stale; return; }
                const context = this.outlookSharedContext();
                const ready = context.stillCurrent;
                context.stillCurrent = () => ready() && canSave();
                message.textContent = '';
                if (dialog.deadlineSaving) return;
                dialog.deadlineSaving = submit.disabled = date.disabled = true;
                const saved = await this.saveOutlookSharedChange(context, () => {
                    const waiting = target();
                    waiting.replyDue = day;
                    waiting.mailStatusAt = waiting.updatedAt = new Date().toISOString();
                });
                dialog.deadlineSaving = submit.disabled = date.disabled = false;
                if (!current()) { message.textContent = stale; return; }
                if (saved) this.refreshOutlookMailProgress(this.getCurrentOutlookAssistDraft());
                if (!dialog.open || !editor.isConnected) return;
                if (!saved) {
                    message.textContent = canSave() ? '保存できませんでした。もう一度登録してください。' : stale;
                    refresh(false);
                    return;
                }
                pending.delete(page.pageId);
                date.value = '';
                refresh(true);
                this.showToast('返信期限を ' + day + ' に登録しました。','success');
            };
            return editor;
        },

        outlookDraftHeading(page, plan = this.getOutlookAssistRecipientPlan(page)) {
            if (plan.blocked.length) return {title:plan.blocked[0].link ? 'メールリンクの指定を確認' : 'BCCの指定を確認',subject:''};
            // Use the same resolved, privacy-checked text in both draft and quote lists.
            const safe = value => {
                const text = this.applyOutlookAssistVariables(value,page);
                return bccInMailText(plan.groups,text,'') ? '件名のBCC情報を確認' : text;
            };
            const subject = page.subject ? safe(page.subject) : '';
            return {title:page.pageTitle ? safe(page.pageTitle) : subject || TXT.noDraft,subject};
        },
        outlookDraftPreview(page) {
            const plan = this.getOutlookAssistRecipientPlan(page);
            const {title} = this.outlookDraftHeading(page,plan);
            if (plan.blocked.length) return {title,body:''};
            const body = normalizePlainText(this.outlookResolvedBody(page)).trim();
            return {
                title,
                body: bccInMailText(plan.groups,'',body) ? '本文のBCC情報を確認' :
                    [...body.slice(0,68)].slice(0,34).join('')
            };
        },
        mountOutlookPageSearch() {
            const dialog = document.getElementById('outlook-draft-browser');
            if (!dialog || dialog.open) return;
            const worker = this.getOutlookAssistState().selectedWorker;
            const search = dialog.querySelector('input[type=search]');
            const select = dialog.querySelector('select');
            const name = this.outlookContactLabels();
            const pages = this.getOutlookAssistDraftPages(worker);
            const quoteNumbers = this.outlookQuoteOrderIndex(pages);
            const inquiryNumbers = this.outlookInquiryNumberIndex(pages);
            // Only share structured search keys inside a verified thread in this worker's list.
            // Never copy a parent's recipients or body into the reminder's search index.
            const byId = new Map(pages.map(p => [p.pageId,p]));
            const roots = pages.map(p => {
                const parent = byId.get(p.reminderFor);
                if (parent && (p.partMail?.quote ? this.outlookQuoteReminderMatches(p,parent) : ordinaryReminderMatches(p,parent)))
                    return parent.pageId;
                return p.pageId;
            });
            const responses = new Map(), deadlines = new Map();
            pages.forEach((page,i) => {
                if (page.replyDue) deadlines.set(roots[i],page.replyDue);
                if (!page.quoteAnswers?.length) return;
                if (!responses.has(roots[i])) responses.set(roots[i],[]);
                for (const reply of page.quoteAnswers) responses.get(roots[i]).push(reply.quotationNumber,reply.validUntil,reply.dueDate);
            });
            const rows = [...dialog.querySelectorAll('.outlook-draft-page-list-row')];
            const searchKey = text => outlookKey(text.normalize('NFKC'));
            const delivery = pages.map(page => this.outlookRequestedDelivery(page));
            const keys = pages.map((page,i) => {
                const addresses = RECIPIENT_FIELDS.flatMap(key => {
                    const value = this.applyOutlookAssistVariables(page[key],page);
                    return [page[key], ...this.splitOutlookAssistRecipients(value).flatMap(mail => {
                        const label = name(mail,true);
                        return [label, label.replace(/\s+/g,'')];
                    })];
                });
                const numbers = Array.isArray(page.partMail?.orders) ? page.partMail.orders.map(order => order?.number) : [];
                numbers.push(...(responses.get(roots[i]) || []),...(quoteNumbers.get(roots[i]) || []),
                    ...(inquiryNumbers.get(page.pageId) || []));
                return searchKey([page.pageTitle, this.applyOutlookAssistVariables(page.pageTitle,page),
                    page.subject, page.body, originalLines(page),
                    this.applyOutlookAssistVariables(page.subject,page), this.outlookResolvedBody(page),
                    page.machineName, page.insert2, page.insert3, page.insert4, page.insert5, ...addresses, ...numbers].join(' '));
            });
            const tools = this.outlookEditorTools();
            dialog.pendingReplyDays = tools.replyDates ||= new Map();
            search.value = tools.draftQuery || '';
            select.value = tools.draftFilter || 'all';
            const registered = saved => {
                if (!saved) return;
                const live = new Map(this.getOutlookAssistDraftPages(worker).map(p => [p.pageId,p.replyDue]));
                deadlines.clear();
                pages.forEach((page,i) => {
                    page.replyDue = live.get(page.pageId) || '';
                    if (page.replyDue) deadlines.set(roots[i],page.replyDue);
                });
                this.refreshOutlookPageSummaries();
                (dialog.querySelector('.outlook-draft-page-list-row:not([hidden]) .outlook-inline-deadline:not([hidden]) input') ||
                    select).focus();
            };
            const filter = () => {
                tools.draftQuery = search.value;
                tools.draftFilter = select.value;
                // Blank pages have no searchable text. Restore the query when leaving that filter.
                search.disabled = select.value === 'empty';
                const terms = search.disabled ? [] : this.outlookSearchTerms(searchKey(search.value));
                let count = 0;
                rows.forEach((row, i) => {
                    const summary = row.querySelector('.outlook-draft-page-copy-summary');
                    const status = summary.classList.contains('empty') ? 'empty' :
                        summary.classList.contains('done') ? 'done' : 'pending';
                    const badges = row.querySelector('.outlook-mail-badges');
                    const matches = select.value === 'all' || status === select.value || select.value === badges?.dataset.status ||
                        (select.value === 'review' && badges?.querySelector('.outlook-needs-review')) ||
                        (badges?.dataset.reply && select.value === badges.dataset.reply);
                    row.style.order = ['waiting','today','week','overdue'].includes(select.value)
                        ? Number(pages[i].replyDue?.replaceAll('-','')) || 99999999 : '';
                    const text = keys[i] + ' ' + (deadlines.get(roots[i]) || '');
                    row.hidden = !matches || !terms.every(test => test(text,delivery[i]));
                    const inline = !row.hidden && select.value === 'unset';
                    let editor = row.querySelector('.outlook-inline-deadline');
                    if (inline && !editor) editor = this.mountOutlookReplyDeadline(row,pages[i],registered);
                    if (editor) editor.hidden = !inline;
                    if (!row.hidden) count++;
                });
                dialog.querySelector('output').textContent = `${count} / ${rows.length}件`;
                dialog.querySelector('.outlook-no-result').hidden = !!count;
            };
            dialog.revealReplyInput = () => {
                search.value = ''; select.value = 'unset'; filter();
            };
            search.oninput = select.onchange = filter;
            dialog.querySelector('[data-clear-search]').onclick = () => {
                search.value = ''; select.value = 'all'; filter(); search.focus();
            };
            dialog.addEventListener('cancel', event => {
                event.preventDefault();
                this.closeOutlookAssistDraftPageList();
            });
            filter();
            dialog.showModal();
        },

        refreshOutlookPageSummaries() {
            const dialog = document.getElementById('outlook-draft-browser');
            if (!dialog) return;
            const pages = this.getOutlookAssistDraftPages();
            const waiting = waitingInquiries(this), previous = this.outlookPreviousAddressIndex();
            dialog.querySelectorAll('.outlook-draft-page-copy-summary').forEach((el, index) => {
                if (!pages[index]) return;
                const summary = this.getOutlookAssistDraftPageCopySummary(pages[index], index);
                el.textContent = summary.text;
                el.className = 'outlook-draft-page-copy-summary ' + summary.state;
                el.parentElement.querySelector('.outlook-mail-badges')?.remove();
                const reasons = this.outlookReviewReasons(pages[index], waiting, previous);
                el.insertAdjacentHTML('beforebegin', this.outlookMailBadges(pages[index], reasons));
                el.closest('.outlook-draft-page-list-row').querySelector('.outlook-issue-links').innerHTML = this.outlookReviewLinks(reasons, index);
            });
            dialog.querySelector('select')?.onchange?.();
        },

        newOutlookDraftPage() {
            if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            const pages = this.getOutlookAssistDraftPages(worker);
            const index = pages.findIndex(page => !page.reminderFor && !page.partMail && this.isOutlookAssistDraftBlank(page) &&
                !markedRecipients(state.copyStatus[pageStatusKey(worker, page)], 'removedRecipients').length);
            if (index >= 0) {
                if (this.jumpOutlookAssistDraftPage(index) === false) return;
                this.showToast('空白のページを開きました。', 'info');
            } else {
                if (!this.canLeaveOutlookDeadlines()) return;
                pages.push(normalizeOutlookAssistDraftRecord({ pageId: newOutlookPageId() }));
                state.draftPageIndexByWorker[worker] = pages.length - 1;
                state.draftsByWorker[worker] = pages.at(-1);
                this._outlookAssistShowDraftPageList = false;
                store.save();
                this.renderOutlookAssist();
            }
            document.getElementById('outlook-assist-to')?.focus();
        },

        outlookRemovedPages() {
            const state = this.getOutlookAssistState();
            // Keep this short-lived undo stack separate from every other employee and ledger.
            this._outlookRemovedPages ||= new WeakMap();
            if (!this._outlookRemovedPages.has(state)) this._outlookRemovedPages.set(state, new Map());
            const perWorker = this._outlookRemovedPages.get(state);
            if (!perWorker.has(state.selectedWorker)) perWorker.set(state.selectedWorker, []);
            return perWorker.get(state.selectedWorker);
        },

        outlookRemovedTitle(page) {
            return page.pageTitle || page.subject ? this.outlookDraftHeading(page).title : '空白ページ';
        },

        outlookPageUndoHtml() {
            const stack = this.outlookRemovedPages();
            if (!stack.length || this._outlookAssistTemplateSession) return '';
            const { page } = stack.at(-1);
            return `<div class="outlook-page-undo" role="status">
                <span>「${this.escapeHtml(this.outlookRemovedTitle(page))}」を削除しました。</span>
                <button type="button" onclick="app.undoOutlookPageDeletion()">削除を取り消す</button>
                <button type="button" class="outlook-undo-close" aria-label="削除履歴を閉じる" onclick="app.dismissOutlookPageUndo()">×</button>
            </div>`;
        },

        dismissOutlookPageUndo() {
            this.outlookRemovedPages().length = 0;
            document.querySelectorAll('.outlook-page-undo').forEach(el => el.remove());
        },

        undoOutlookPageDeletion() {
            if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            const stack = this.outlookRemovedPages();
            if (!stack.length) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            // Import assigns new page IDs. Look through confirmed duplicates only,
            // leaving every entry intact until an older restoration is accepted.
            let entry = stack.length - 1, item, check;
            for (; entry >= 0; entry--) {
                item = stack[entry];
                check = reviewQuoteImport(this,{draft:item.page},worker,pages,state.draftPageIndexByWorker[worker],true);
                if (check.append[0]) {
                    return this.showToast(check.append[0] + ' この下書きは復元していません。見積状況を確認してください。','warning');
                }
                const repeated = check.repeated[0];
                if (!repeated?.append && !pages.some(page => page.pageId === item.page.pageId)) break;
                if (!entry || quoteRecords(item.page)) {
                    const message = repeated ? (repeated.request ? '依頼メール' : '催促メール') : 'ページ';
                    return this.showToast('同じ' + message + 'がすでにあります。重複を防ぐため復元していません。下書き一覧を確認してください。','warning');
                }
            }
            const skipped = stack.length - entry - 1;
            if (skipped && !confirm('復元済みのメール' + skipped + '件を飛ばして、それ以前に削除した「' +
                this.outlookRemovedTitle(item.page) + '」を復元しますか？\n現在の下書きは上書きしません。')) return;
            const parentId = check.parents[0]?.pageId, relink = check.relinks[0];
            const after = pages.findIndex(page => page.pageId === item.nextId);
            const before = pages.findIndex(page => page.pageId === item.previousId);
            const index = after >= 0 ? after : before >= 0 ? before + 1 : Math.min(item.index, pages.length);
            if (!this.canLeaveOutlookDeadlines()) return;
            const checked = mailState(item.page) === 'unsent'
                ? this.reviewRestoredRecipients(item.page, item.recipients, item.flags) : item.page;
            if (!checked) return;
            if (parentId) checked.reminderFor = parentId;
            for (const child of pages) if (relink?.includes(child.pageId)) child.reminderFor = checked.pageId;
            // Restoring a page must not replace a deadline set after it was deleted.
            const related = pages.filter(p => threadId(p) === threadId(checked));
            // At equal (or missing) timestamps, distinguish a completion already present
            // when the waiting page was deleted from a new decision made in its absence.
            const active = related.find(p => p.mailStatus === 'waiting') ||
                related.find(p => p.mailStatus === 'complete' && (statusTime(p) > statusTime(checked) ||
                    (statusTime(p) === statusTime(checked) && !item.priorTies?.includes(p.pageId))));
            const keptDeadline = active && checked.mailStatus === 'waiting';
            pages.splice(index, 0, checked);
            reconcileReminders(pages,active);
            if (item.flags) state.copyStatus[pageStatusKey(worker, item.page)] = item.flags;
            if (item.history) (this._outlookAssistBodyHistoryByWorker ||= {})[pageHistoryKey(worker, item.page)] = item.history;
            state.draftPageIndexByWorker[worker] = index;
            state.draftsByWorker[worker] = checked;
            stack.splice(entry);
            this._outlookAssistShowDraftPageList = false;
            store.save();
            this.renderOutlookAssist();
            this.showToast(keptDeadline && active.mailStatus === 'complete' ? '依頼は完了のまま、削除したメールを送信済みとして戻しました。' :
                keptDeadline ? '現在の返信待ちと期限を残し、削除したメールは送信済みとして戻しました。' :
                '削除した下書きを元の位置に戻しました。', 'success');
        },

        getOutlookAssistDraftPageListHtml(pages, currentIndex) {
            if (!this._outlookAssistShowDraftPageList) return '';
            const waiting = waitingInquiries(this), previous = this.outlookPreviousAddressIndex();
            return `<dialog id="outlook-draft-browser" class="outlook-draft-page-list" aria-labelledby="outlook-draft-heading">
                <header>
                    <h3 id="outlook-draft-heading">${this.escapeHtml(this.getOutlookAssistState().selectedWorker)} の下書き</h3>
                    <button type="button" class="primary-btn" onclick="app.newOutlookDraftPage()">＋ 新規</button>
                    <button type="button" class="secondary-btn" onclick="app.closeOutlookAssistDraftPageList()">閉じる</button>
                </header>
                <div class="outlook-page-search">
                    <input type="search" placeholder="件名・本文・宛先・発注番号・見積番号・期限・希望納期・回答納期" aria-label="下書きを検索" aria-description="差し込み後の宛先の氏名、作成時と現在のシステム発注番号、返信期限・見積有効期限・希望納期・回答納期でも検索できます。例 2027/3/15" autofocus>
                        <select aria-label="下書きの状態">
                            <option value="all">すべて</option><option value="review">要確認</option><optgroup label="返信期限"><option value="overdue">返信期限超過</option><option value="today">本日期限</option><option value="week">7日以内（明日から）</option><option value="unset">返信期限未設定</option></optgroup>
                            <optgroup label="送信状況">${Object.entries(MAIL_STATES).map(([key, text]) =>
                                `<option value="${key}">${text}</option>`).join('')}</optgroup>
                            <optgroup label="コピー状況"><option value="pending">未コピーあり</option><option value="done">全コピー済み</option><option value="empty">空白ページ</option></optgroup>
                        </select>
                    <button type="button" class="secondary-btn" data-clear-search>クリア</button>
                    <output></output>
                </div>
                ${this.outlookPageUndoHtml()}
                <div class="outlook-page-results">
                <p class="outlook-no-result" hidden>一致する下書きがありません。</p>
                ${pages.map((page, index) => {
                const {title,body} = this.outlookDraftPreview(page);
                const pageColor = normalizeOutlookAssistTemplateColor(page.pageColor || '');
                const copySummary = this.getOutlookAssistDraftPageCopySummary(page, index);
                const reasons = this.outlookReviewReasons(page, waiting, previous);
                return `<div class="outlook-draft-page-list-row ${index === currentIndex ? 'active' : ''}" style="${pageColor ? `--page-color:${this.escapeHtml(pageColor)}` : ''}">
                    <button type="button" class="outlook-draft-page-list-main" onclick="app.jumpOutlookAssistDraftPage(${index})"><i class="outlook-draft-page-list-dot"></i><span><b>${index + 1}. ${this.escapeHtml(title)}</b>${body ? `<small>${this.escapeHtml(body)}</small>` : ''}${this.outlookMailBadges(page, reasons)}<em class="outlook-draft-page-copy-summary ${this.escapeHtml(copySummary.state)}">${this.escapeHtml(copySummary.text)}</em></span></button>
                    <div class="outlook-draft-page-list-actions">
                        <label title="${TXT.pageColor}" class="outlook-draft-page-list-color" style="${pageColor ? `--page-color:${this.escapeHtml(pageColor)}` : ''}"><i class="fa-solid fa-palette"></i><input type="color" value="${this.escapeHtml(pageColor || '#ffffff')}" oninput="app.setOutlookAssistDraftPageColor(${index}, this.value)"></label>
                        ${this.getOutlookAssistDraftPageColorPresetHtml(index, pageColor)}
                        <button type="button" title="${TXT.movePageUp}" onclick="app.moveOutlookAssistDraftPage(${index}, -1)" ${index <= 0 ? 'disabled' : ''}><i class="fa-solid fa-arrow-up"></i></button>
                        <button type="button" title="${TXT.movePageDown}" onclick="app.moveOutlookAssistDraftPage(${index}, 1)" ${index >= pages.length - 1 ? 'disabled' : ''}><i class="fa-solid fa-arrow-down"></i></button>
                        <button type="button" title="${TXT.duplicateDraftPage}" onclick="app.duplicateOutlookAssistDraftPage(${index})"><i class="fa-regular fa-copy"></i></button>
                            <button type="button" class="outlook-text-duplicate" title="宛先・CC・BCC・差し込み値を含めずに複製" onclick="app.duplicateOutlookAssistDraftPage(${index}, true)">文面のみ複製</button>
                        <button type="button" title="${TXT.deleteDraftPage}" onclick="app.deleteOutlookAssistDraftPage(${index})" ${pages.length <= 1 ? 'disabled' : ''}><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                    <div class="outlook-issue-links">${this.outlookReviewLinks(reasons, index)}</div>
                </div>`;
            }).join('')}</div></dialog>`;
        },

        getOutlookAssistDraftPageColorPresetHtml(index = null, selectedColor = '') {
            const normalizedSelectedColor = normalizeOutlookAssistTemplateColor(selectedColor || '');
            return `<div class="outlook-page-color-presets">${DRAFT_PAGE_COLOR_PRESETS.map(item => {
                const isSelected = item.color ? item.color === normalizedSelectedColor : !normalizedSelectedColor;
                const style = item.color ? `--preset-color:${this.escapeHtml(item.color)}` : '';
                const onclick = index === null
                    ? `app.setOutlookAssistCurrentDraftPageColor('${this.escapeJs(item.color || '')}')`
                    : `app.setOutlookAssistDraftPageColor(${index}, '${this.escapeJs(item.color || '')}')`;
                return `<button type="button" class="${isSelected ? 'selected' : ''}" title="${this.escapeHtml(item.label)}" style="${style}" onclick="${onclick}">${isSelected ? '<i class="fa-solid fa-check"></i>' : ''}</button>`;
            }).join('')}</div>`;
        },

        setOutlookAssistCurrentDraftPageColor(color) {
            this.saveOutlookAssistDraftFromForm();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            this.setOutlookAssistDraftPageColor(this.getOutlookAssistDraftPageIndex(worker), color);
        },

        setOutlookAssistDraftPageColor(index, color) {
            this.saveOutlookAssistDraftFromForm();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            const targetIndex = Math.max(0, Math.min(pages.length - 1, Number(index) || 0));
            const pageColor = normalizeOutlookAssistTemplateColor(color || '');
            pages[targetIndex] = {
                ...normalizeOutlookAssistDraftRecord(pages[targetIndex] || createEmptyDraft()),
                pageColor: pageColor === '#ffffff' ? '' : pageColor,
                updatedAt: new Date().toISOString()
            };
            state.draftPagesByWorker[worker] = pages;
            state.draftsByWorker[worker] = pages[this.getOutlookAssistDraftPageIndex(worker)] || pages[0] || createEmptyDraft();
            store.save();
            this.renderOutlookAssistComposer();
            this.renderOutlookAssistWorkers();
        },

        moveOutlookAssistDraftPage(index, direction) {
            this.saveOutlookAssistDraftFromForm();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            const from = Math.max(0, Math.min(pages.length - 1, Number(index) || 0));
            const to = from + (direction < 0 ? -1 : 1);
            if (to < 0 || to >= pages.length) return;
            const [page] = pages.splice(from, 1);
            pages.splice(to, 0, page);
            const current = this.getOutlookAssistDraftPageIndex(worker);
            let nextCurrent = current;
            if (current === from) nextCurrent = to;
            else if (from < current && to >= current) nextCurrent = current - 1;
            else if (from > current && to <= current) nextCurrent = current + 1;
            state.draftPagesByWorker[worker] = pages;
            state.draftPageIndexByWorker[worker] = nextCurrent;
            state.draftsByWorker[worker] = pages[nextCurrent] || createEmptyDraft();
            store.save();
            this.renderOutlookAssist();
        },

        switchOutlookAssistDraftPage(direction) {
            this.saveOutlookAssistDraftFromForm();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            let index = Math.max(0, Math.min(pages.length - 1, Number(state.draftPageIndexByWorker[worker]) || 0));
            const previousIndex = index;
            if (direction > 0) {
                if (index >= pages.length - 1) return this.newOutlookDraftPage();
                index += 1;
            } else {
                index = Math.max(0, index - 1);
            }
            state.draftPagesByWorker[worker] = pages;
            state.draftPageIndexByWorker[worker] = Math.max(0, Math.min(pages.length - 1, index));
            state.draftsByWorker[worker] = pages[state.draftPageIndexByWorker[worker]];
            store.save();
            this.renderOutlookAssist();
            if (state.draftPageIndexByWorker[worker] !== previousIndex) this.showOutlookAssistDraftPageSwitchNotice();
        },

        deleteOutlookAssistDraftPage(targetIndex = null) {
            this.saveOutlookAssistDraftFromForm();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            if (pages.length <= 1) return;
            const currentIndex = Math.max(0, Math.min(pages.length - 1, Number(state.draftPageIndexByWorker[worker]) || 0));
            const index = targetIndex === null ? currentIndex : Math.max(0, Math.min(pages.length - 1, Number(targetIndex) || 0));
            const page = pages[index];
            if (!page) return;
            const records = quoteRecords(page);
            const reminders = pages.filter(p => p.reminderFor === page.pageId);
            const pending = document.getElementById('outlook-draft-browser')?.pendingReplyDays;
            const warning = [
                pending?.has(page.pageId) && 'この下書きの入力途中の返信期限も削除されます。',
                records && 'このページの' + records + 'も見積状況から削除されます。部品管理の注文履歴は残ります。' +
                    '見積状況に残すにはキャンセルして「クリア」を使ってください。',
                reminders.length && 'この依頼には催促メールが' + reminders.length + '件あります。' +
                    '催促メールは残りますが、元の依頼との関連が切れ、元の明細や回答を参照できなくなります。'
            ].filter(Boolean).map(text => text + '\n\n').join('');
            if (!confirm(warning + `${worker} の「${this.outlookRemovedTitle(page)}」を削除しますか？`)) return;
            const stack = this.outlookRemovedPages();
            const priorTies = page.mailStatus === 'waiting' ? pages.filter(p => p.mailStatus === 'complete' &&
                threadId(p) === threadId(page) && statusTime(p) === statusTime(page)).map(p => p.pageId) : [];
            stack.push({ page, index, priorTies, previousId: pages[index-1]?.pageId, nextId: pages[index+1]?.pageId,
                recipients: this.rememberOutlookRecipients(page), flags: state.copyStatus[pageStatusKey(worker, page)],
                history: this._outlookAssistBodyHistoryByWorker?.[pageHistoryKey(worker, page)] });
            if (stack.length > 10) stack.shift();
            pending?.delete(page.pageId);
            const [removed] = pages.splice(index, 1);
            // Preserve the source key across deletion of a reimported original.
            const sourceId = removed.quoteSourceId || removed.mailSourceId;
            if (sourceId && !pages.some(p => p.pageId === sourceId || p.mailSourceId === sourceId)) {
                for (const child of reminders) if (removed.partMail?.quote
                    ? this.outlookQuoteReminderMatches(child,removed) : ordinaryReminderMatches(child,removed))
                    child.reminderFor = sourceId;
            }
            delete state.copyStatus[pageStatusKey(worker, removed)];
            delete this._outlookAssistBodyHistoryByWorker?.[pageHistoryKey(worker, removed)];
            let nextIndex = currentIndex;
            if (index === currentIndex) nextIndex = Math.max(0, Math.min(pages.length - 1, index - 1));
            else if (index < currentIndex) nextIndex = Math.max(0, currentIndex - 1);
            nextIndex = Math.max(0, Math.min(pages.length - 1, nextIndex));
            state.draftPagesByWorker[worker] = pages;
            state.draftPageIndexByWorker[worker] = nextIndex;
            state.draftsByWorker[worker] = pages[nextIndex] || createEmptyDraft();
            store.save();
            this.renderOutlookAssist();
        },

        duplicateOutlookAssistDraftPage(targetIndex = null, textOnly = false, choice = null) {
            if (this._outlookAssistTemplateSession || !this.saveOutlookAssistDraftFromForm()) return;
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return;
            const pages = this.getOutlookAssistDraftPages(worker);
            const index = targetIndex === null
                ? Math.max(0, Math.min(pages.length - 1, Number(state.draftPageIndexByWorker[worker]) || 0))
                : Math.max(0, Math.min(pages.length - 1, Number(targetIndex) || 0));
            const current = normalizeOutlookAssistDraftRecord(pages[index] || this.getCurrentOutlookAssistDraft());
            if (this.isOutlookAssistDraftBlank(current)) return this.jumpOutlookAssistDraftPage(index);
            if (textOnly && !current.subject.trim() && !current.body.trim()) {
                return this.showToast('複製する件名・本文がありません。', 'warning');
            }
            if (textOnly) {
                const greeting = outlookSalutation(current);
                if (choice && (choice.state !== state || choice.worker !== worker || choice.id !== current.pageId ||
                    choice.revision !== current.mailRevision || !greeting)) {
                    return this.showToast('元の下書きが変わりました。もう一度複製してください。', 'warning');
                }
                if (greeting && !choice) {
                    return chooseOutlookSalutation(this, greeting, value => {
                        this.duplicateOutlookAssistDraftPage(index, true, {
                            state, worker, id:current.pageId, revision:current.mailRevision, value
                        });
                    });
                }
                if (greeting) {
                    const body = [choice.value, greeting.rest].filter(Boolean).join('\n\n');
                    Object.assign(current, current.autoWrap && !current.manualLayout
                        ? layoutOutlookText(body, current.wrapAt) : {body, softBreaks:[]});
                }
            }
            if (textOnly) {
                const risk = disclosureOnReuse(this, current);
                if (risk) return this.showToast(risk + ' 該当箇所を削除してから文面を複製してください。', 'warning');
            }
            if (textOnly && !this.canLeaveOutlookDeadlines()) return;
            const baseTitle = (textOnly ? '' : current.pageTitle) || current.subject || '';
            // Explicit allow-list: no recipients, order metadata, locked title, flags or filled-in values.
            const source = textOnly ? {
                subject: current.subject, body: current.body, softBreaks: current.softBreaks,
                manualLayout: current.manualLayout, wrapAt: current.wrapAt, autoWrap: current.autoWrap,
                mergeWrap: current.mergeWrap, insertLabel: current.insertLabel, ...extraInsertFields(current, false)
            } : current;
            const copied = normalizeOutlookAssistDraftRecord({
                ...source, mailStatus: 'unsent', replyDue: '', reminderFor:undefined, reminderBaseRevision:undefined, quoteAnswers:undefined, quoteCancellations:undefined, quoteSourceId:undefined, reminderSourceId:undefined, mailSourceId:undefined,
                pageId: newOutlookPageId(),
                pageTitle: this.getUniqueOutlookAssistDraftPageTitle(baseTitle, pages),
                updatedAt: new Date().toISOString()
            });
            pages.splice(index + 1, 0, copied);
            state.draftPagesByWorker[worker] = pages;
            state.draftPageIndexByWorker[worker] = index + 1;
            state.draftsByWorker[worker] = copied;
            if (textOnly) this._outlookAssistShowDraftPageList = false;
            store.save();
            this.renderOutlookAssist();
            if (textOnly) {
                if (state.bodyTopCollapsed) this.toggleOutlookAssistBodyTop();
                document.getElementById('outlook-assist-to')?.focus();
                this.showToast('文面を複製しました。件名・本文に直接書いた宛名や数量は確認してください。', 'success');
            }
        },

        getCurrentOutlookAssistDraft() {
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return createEmptyDraft();
            const editor = this._outlookAssistTemplateSession;
            if (editor?.state === state && editor.worker === worker) return editor.draft;
            const pages = this.getOutlookAssistDraftPages(worker);
            const draft = pages[this.getOutlookAssistDraftPageIndex(worker)] || createEmptyDraft();
            if (!draft.wrapAt) draft.wrapAt = DEFAULT_WRAP_AT;
            if (typeof draft.autoWrap !== 'boolean') draft.autoWrap = true;
            if (typeof draft.machineName !== 'string') draft.machineName = '';
            if (typeof draft.insertLabel !== 'string') draft.insertLabel = TXT.machine;
            return draft;
        },

        markOutlookAssistPageTitleLocked() {
            const checkbox = document.getElementById('outlook-assist-page-title-lock');
            if (checkbox) checkbox.checked = true;
        },

        previewOutlookAssistDraftPageColor(color) {
            const normalizedColor = normalizeOutlookAssistTemplateColor(color || '');
            const pageColor = normalizedColor === '#ffffff' ? '' : normalizedColor;
            const composeCard = document.querySelector('.outlook-compose-card');
            if (!composeCard) return;
            composeCard.classList.toggle('has-page-color', !!pageColor);
            if (!pageColor) {
                composeCard.style.removeProperty('--outlook-page-color');
                composeCard.style.removeProperty('--outlook-page-text');
                return;
            }
            composeCard.style.setProperty('--outlook-page-color', pageColor);
            composeCard.style.setProperty('--outlook-page-text', getReadableTextColor(pageColor));
        },

        renderOutlookAssistComposer() {
            const container = document.getElementById('outlook-assist-main');
            if (!container) return;
            this.captureOutlookEditorForms(container);
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            if (!worker) {
                container.innerHTML = `<div class="outlook-assist-start"><i class="fa-regular fa-envelope-open"></i><h3>${TXT.selectCoreTitle}</h3><p>${TXT.selectCoreBody}</p></div>`;
                return;
            }
            const draft = this.getCurrentOutlookAssistDraft();
            const extraOpen = container.dataset.draftPageId === draft.pageId && container.querySelector('#outlook-more-inserts')?.open;
            const editingTemplate = this.getOutlookAssistEditingTemplate();
            const editingTitle = editingTemplate?.title || '';
            const samePage = container.outlookState === state && container.dataset.draftWorker === worker &&
                container.dataset.draftPageId === draft.pageId;
            const remembered = samePage ? container.querySelector('.outlook-template-form') : null;
            const templateFormTitle = remembered?.querySelector('#outlook-template-title')?.value ?? editingTitle;
            const templateRecipients = remembered?.querySelector('#outlook-template-recipients')?.value
                ?? (editingTemplate ? 'full' : 'text');
            const templateFormInsertLabel = this.getOutlookAssistInsertLabel();
            const templateFormCategory = remembered?.querySelector('#outlook-template-category')?.value ??
                (editingTemplate ? this.getOutlookAssistTemplateCategoryId(editingTemplate.category || 'other') : 'request');
            if (!samePage && (container.dataset.draftWorker !== worker || container.outlookState !== state)) {
                this._outlookAssistEditingRecipientContactId = '';
                this._outlookAssistManagingGroup = '';
                this._outlookAssistAddressBookQuery = '';
            }
            const oldSetName = samePage && container.querySelector('#outlook-recipient-set-name')?.value;
            container.outlookState = state;
            const bodyTopCollapsed = !!state.bodyTopCollapsed;
            const draftPages = this.getOutlookAssistDraftPages(worker);
            const answerSummary = this.outlookQuoteAnswerSummary?.(draft,draftPages) || '';
            const draftPageIndex = this.getOutlookAssistDraftPageIndex(worker);
            const draftPageColor = normalizeOutlookAssistTemplateColor(draft.pageColor || '');
            const draftPageTextColor = getReadableTextColor(draftPageColor);
            const pageControlsDisabled = editingTemplate ? 'disabled' : '';
            const pageControlsTitle = editingTemplate ? '\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u7de8\u96c6\u4e2d\u306f\u4e0b\u66f8\u304d\u30da\u30fc\u30b8\u3092\u5207\u308a\u66ff\u3048\u3067\u304d\u307e\u305b\u3093' : '';
            container.dataset.draftPageId = draft.pageId;
            container.dataset.draftWorker = worker;
            container.dataset.draftDepartment = store.data.currentDepartmentId;
            const markup = `
                <div class="outlook-compose-card ${bodyTopCollapsed ? 'body-focus' : ''} ${editingTemplate ? 'template-editing' : ''} ${draftPageColor ? 'has-page-color' : ''}" style="${draftPageColor ? `--outlook-page-color:${this.escapeHtml(draftPageColor)};--outlook-page-text:${this.escapeHtml(draftPageTextColor)}` : ''}">
                    <div class="outlook-compose-top">
                        <div class="outlook-compose-title-area">
                            <div class="outlook-compose-worker-name">${this.escapeHtml(worker)}</div>
                        </div>
                        <div class="outlook-compose-actions">
                            <div class="outlook-draft-page-switcher" style="${draftPageColor ? `--page-color:${this.escapeHtml(draftPageColor)}` : ''}">
                                <button type="button" class="secondary-btn" title="${pageControlsTitle}" onclick="app.switchOutlookAssistDraftPage(-1)" ${pageControlsDisabled || (draftPageIndex <= 0 ? 'disabled' : '')}>&#9664;</button>
                                <button type="button" class="outlook-draft-page-count" title="${pageControlsTitle || '下書きの検索・整理'}" aria-haspopup="dialog" onclick="app.toggleOutlookAssistDraftPageList()" ${pageControlsDisabled}><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> ${draftPageIndex + 1}/${draftPages.length}</button>
                                <button type="button" class="secondary-btn" title="${pageControlsTitle}" onclick="app.switchOutlookAssistDraftPage(1)" ${pageControlsDisabled}>&#9654;</button>
                                <input id="outlook-assist-page-title" value="${this.escapeHtml(draft.pageTitle || '')}" placeholder="${TXT.pageName}" oninput="app.markOutlookAssistPageTitleLocked(); app.saveOutlookAssistDraftFromForm()" ${pageControlsDisabled}>
                                <label class="outlook-page-color-picker ${editingTemplate ? 'disabled' : ''}" title="${pageControlsTitle || TXT.pageColor}" style="${draftPageColor ? `--page-color:${this.escapeHtml(draftPageColor)}` : ''}"><i class="fa-solid fa-palette"></i><input id="outlook-assist-page-color" type="color" value="${this.escapeHtml(draftPageColor || '#ffffff')}" oninput="app.previewOutlookAssistDraftPageColor(this.value); app.saveOutlookAssistDraftFromForm(); app.renderOutlookAssistWorkers()" ${pageControlsDisabled}></label>
                                ${editingTemplate ? '' : this.getOutlookAssistDraftPageColorPresetHtml(null, draftPageColor)}
                                <label class="outlook-page-title-lock"><input id="outlook-assist-page-title-lock" type="checkbox" ${draft.pageTitleLocked ? 'checked' : ''} onchange="app.saveOutlookAssistDraftFromForm()" ${pageControlsDisabled}> ${TXT.pageTitleLock}</label>
                                <button type="button" class="secondary-btn" title="${pageControlsTitle || TXT.duplicateDraftPage}" onclick="app.duplicateOutlookAssistDraftPage()" ${pageControlsDisabled}><i class="fa-regular fa-copy"></i></button>
                                <button type="button" class="secondary-btn outlook-text-duplicate" title="宛先・CC・BCC・差し込み値を含めずに複製" onclick="app.duplicateOutlookAssistDraftPage(null, true)" ${pageControlsDisabled}>文面のみ複製</button>
                                <button type="button" class="secondary-btn outlook-draft-page-delete" title="${pageControlsTitle || TXT.deleteDraftPage}" onclick="app.deleteOutlookAssistDraftPage()" ${pageControlsDisabled || (draftPages.length <= 1 ? 'disabled' : '')}><i class="fa-solid fa-trash-can"></i></button>
                                ${this.getOutlookAssistDraftPageListHtml(draftPages, draftPageIndex)}
                            </div>
                            <button type="button" class="secondary-btn" onclick="app.openOutlookAssistAddressBook('manage')"><i class="fa-solid fa-address-book"></i> ${TXT.addressBook}</button>
                        <button type="button" class="outlook-bulk-name-email-import" onclick="app.bulkRegisterOutlookAssistNameEmailGroup()"><i class="fa-solid fa-address-book"></i> 名前メール一括登録</button>
                            ${editingTemplate ? `<div class="outlook-template-edit-top-indicator"><span><i class="fa-solid fa-pen-to-square"></i> \u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u7de8\u96c6\u753b\u9762: ${this.escapeHtml(editingTitle || TXT.unnamed)}</span><button type="button" class="save" onclick="app.saveOutlookAssistTemplate('overwrite')"><i class="fa-solid fa-floppy-disk"></i> \u4e0a\u66f8\u304d</button><button type="button" onclick="app.saveOutlookAssistTemplate('copy')"><i class="fa-regular fa-copy"></i> \u5225\u540d</button><button type="button" onclick="app.clearOutlookAssistTemplateEditMode()"><i class="fa-solid fa-arrow-left"></i> \u4e0b\u66f8\u304d\u306b\u623b\u308b</button></div>` : ''}
                            <button type="button" class="secondary-btn" onclick="app.exportOutlookAssistPersonalData()"><i class="fa-solid fa-file-export"></i> ${TXT.exportPersonal}</button>
                            <button type="button" class="secondary-btn" onclick="document.getElementById('outlook-personal-import-file')?.click()"><i class="fa-solid fa-file-import"></i> ${TXT.importPersonal}</button>
                            <input id="outlook-personal-import-file" type="file" accept="application/json,.json" hidden onchange="app.importOutlookAssistPersonalDataFromFile(this.files?.[0]); this.value = '';">
                            ${editingTemplate ? '' : `<button type="button" class="secondary-btn po-open-quote-batch" onclick="app.openOutlookQuoteBatch()">まとめて見積依頼</button>
                                <button type="button" class="secondary-btn" id="outlook-open-quote-status" onclick="app.openOutlookQuoteStatus()"><i class="fa-solid fa-list-check" aria-hidden="true"></i> ${this.outlookQuoteReturn(draft) ? '見積状況に戻る' : '見積状況'}</button>`}
                            <button type="button" class="secondary-btn" onclick="app.clearOutlookAssistDraft()"><i class="fa-solid fa-eraser"></i> ${TXT.clear}</button>
                            <button type="button" class="primary-btn outlook-copy-btn" title="宛先・CC・件名・本文をコピーします。BCCは別にコピーしてください。" onclick="app.copyOutlookAssistAll()"><i class="fa-regular fa-copy"></i> ${TXT.copyAll}<small id="outlook-bcc-note" ${draft.bcc ? '' : 'hidden'}>（BCC除外）</small></button>
                        </div>
                    </div>
                    ${this._outlookAssistShowDraftPageList ? '' : this.outlookPageUndoHtml()}
                        ${this.outlookMailUndoHtml()}
                    <div class="outlook-personal-io-options">
                        <span>${TXT.exportPersonal}</span>
                        <label class="outlook-export-scope">下書きの範囲
                            <select id="outlook-export-scope" onchange="app.setOutlookAssistPersonalExportOption('scope', this.value)" ${state.personalExportOptions.draft ? '' : 'disabled'}>
                                <option value="current">現在のページ</option>
                                <option value="all" ${state.personalExportOptions.scope === 'all' ? 'selected' : ''}>全ページ（${draftPages.length}件）</option>
                            </select>
                        </label>
                        <label><input type="checkbox" id="outlook-export-draft" ${state.personalExportOptions.draft ? 'checked' : ''} onchange="app.setOutlookAssistPersonalExportOption('draft', this.checked)"> ${TXT.exportDraft}</label>
                        <label><input type="checkbox" id="outlook-export-copy-status" ${state.personalExportOptions.copyStatus ? 'checked' : ''} onchange="app.setOutlookAssistPersonalExportOption('copyStatus', this.checked)"> ${TXT.exportCopyStatus}</label>
                        <label><input type="checkbox" id="outlook-export-templates" ${state.personalExportOptions.templates ? 'checked' : ''} onchange="app.setOutlookAssistPersonalExportOption('templates', this.checked)"> ${TXT.exportTemplates}</label>
                        <label><input type="checkbox" id="outlook-export-address-book" ${state.personalExportOptions.addressBook ? 'checked' : ''} onchange="app.setOutlookAssistPersonalExportOption('addressBook', this.checked)"> ${TXT.exportAddressBook}</label>
                    </div>
                        ${editingTemplate ? '' : this.outlookMailProgressHtml(draft)}
                    ${!editingTemplate && draft.partMail?.departmentId === store.data.currentDepartmentId &&
                        (draft.partMail?.quote?.stockCardId || draft.partMail?.orders?.length) ? `
                        <div class="outlook-rebuild-part">
                            <span><i class="fa-solid fa-box" aria-hidden="true"></i> ${draft.partMail.quote ? '見積依頼' : '納期確認'}　${this.escapeHtml(String(draft.partMail.company || ''))}</span>
                            <button type="button" class="secondary-btn" id="outlook-open-part" onclick="app.openOutlookPartSource('part')">元の部品</button>
                            ${draft.partMail.quote ? '' : `<button type="button" class="secondary-btn" id="outlook-open-order" onclick="app.openOutlookPartSource('order')">注文履歴</button>`}
                            ${draft.partMail.quote ? `<button type="button" class="secondary-btn" id="outlook-quote-answer" onclick="app.openOutlookQuoteAnswers()">見積回答・発注${answerSummary}</button>` : ''}
                            <button type="button" class="secondary-btn" id="outlook-rebuild-part" onclick="app.rebuildOutlookPartDraft()">
                                <i class="fa-solid fa-rotate" aria-hidden="true"></i> 最新情報で再作成</button>
                        </div>` : ''}
                    <section id="outlook-order-warning" role="status" hidden></section>
                    <section id="outlook-bcc-exposure" class="outlook-review-alert" role="status" hidden></section>
                    <section id="outlook-recipient-addition" class="outlook-review-alert" role="status" hidden></section>
                    <section id="outlook-text-change" class="outlook-review-alert" role="status" hidden></section>
                <section id="outlook-recipient-removal" role="status" hidden>
                    <span></span>
                    <button type="button" class="secondary-btn" onclick="app.confirmOutlookRecipientRemoval()">確認済み</button>
                </section>
                    <div class="outlook-mail-window">
                        <div class="outlook-body-top-fold">
                            ${this.getOutlookAssistRecipientDatalistHtml()}
                            <label class="outlook-recipient-field"><span>${TXT.to}</span><div class="outlook-recipient-entry">${this.getOutlookAssistRecipientChipsHtml('to', draft.to)}<input id="outlook-assist-to" list="outlook-recipient-candidates" value="${this.splitOutlookAssistRecipients(draft.to).length ? '' : this.escapeHtml(this.getOutlookAssistRecipientDisplay(draft.to))}" onfocus="app.focusOutlookAssistRecipientField('to')" onblur="app.blurOutlookAssistRecipientField('to')" oninput="app.onOutlookAssistRecipientInput('to')"></div><button type="button" class="outlook-recipient-picker-btn" onclick="app.openOutlookAssistAddressBook('pick', 'to')">${TXT.select}</button></label>
                            <label class="outlook-recipient-field"><span>CC</span><div class="outlook-recipient-entry">${this.getOutlookAssistRecipientChipsHtml('cc', draft.cc)}<input id="outlook-assist-cc" list="outlook-recipient-candidates" value="${this.splitOutlookAssistRecipients(draft.cc).length ? '' : this.escapeHtml(this.getOutlookAssistRecipientDisplay(draft.cc))}" onfocus="app.focusOutlookAssistRecipientField('cc')" onblur="app.blurOutlookAssistRecipientField('cc')" oninput="app.onOutlookAssistRecipientInput('cc')"></div><button type="button" class="outlook-recipient-picker-btn" onclick="app.openOutlookAssistAddressBook('pick', 'cc')">${TXT.select}</button></label>
                            <label class="outlook-recipient-field"><span>BCC</span><div class="outlook-recipient-entry">${this.getOutlookAssistRecipientChipsHtml('bcc', draft.bcc)}<input id="outlook-assist-bcc" list="outlook-recipient-candidates" value="${this.splitOutlookAssistRecipients(draft.bcc).length ? '' : this.escapeHtml(this.getOutlookAssistRecipientDisplay(draft.bcc))}" onfocus="app.focusOutlookAssistRecipientField('bcc')" onblur="app.blurOutlookAssistRecipientField('bcc')" oninput="app.onOutlookAssistRecipientInput('bcc')"></div><button type="button" class="outlook-recipient-picker-btn" onclick="app.openOutlookAssistAddressBook('pick', 'bcc')">${TXT.select}</button></label>
                            <div class="outlook-recipient-delimiter-help"><i class="fa-solid fa-circle-info"></i>${TXT.recipientDelimiterHelp}</div>
                            <label><span>${TXT.subject}</span><input id="outlook-assist-subject" value="${this.escapeHtml(draft.subject)}" oninput="app.saveOutlookAssistDraftFromForm()"></label>
                            <div class="outlook-subject-variable-bar">
                                <span>${TXT.subjectInsert}</span>
                                <button type="button" onclick="app.insertOutlookAssistVariableToField('subject', '${TXT.varDate}')">${TXT.varDate}</button>
                                ${this.outlookInsertButtons('subject', draft)}
                            </div>
                            ${this.getOutlookAssistSubjectPresetsHtml()}
                            ${this.outlookInsertFields(draft, extraOpen)}
                            <div id="outlook-insert-feedback" role="status" hidden></div>
                        </div>
                        <div class="outlook-body-toolbar">
                            <button type="button" class="secondary-btn outlook-body-focus-toggle ${bodyTopCollapsed ? 'active' : ''}" onclick="app.toggleOutlookAssistBodyTop()"><i class="fa-solid ${bodyTopCollapsed ? 'fa-compress' : 'fa-expand'}"></i> ${bodyTopCollapsed ? TXT.expandBodyTop : TXT.collapseBodyTop}</button>
                            <button type="button" id="outlook-body-undo-btn" class="secondary-btn" onclick="app.undoOutlookAssistBody()" disabled><i class="fa-solid fa-rotate-left"></i> ${TXT.undoBody}</button>
                            <button type="button" id="outlook-body-redo-btn" class="secondary-btn" onclick="app.redoOutlookAssistBody()" disabled><i class="fa-solid fa-rotate-right"></i> ${TXT.redoBody}</button>
                            <label class="outlook-wrap-control"><i class="fa-solid fa-align-left"></i><span>${TXT.autoWrap}</span><input id="outlook-assist-auto-wrap" type="checkbox" ${draft.autoWrap ? 'checked' : ''} onchange="app.saveOutlookAssistDraftFromForm(); app.applyOutlookAssistWrap()"></label>
                            <label class="outlook-wrap-control outlook-merge-wrap-control ${draft.mergeWrap ? 'active' : ''}" title="${TXT.mergeWrapHelp}"><i class="fa-solid fa-link"></i><span>${TXT.mergeWrap}</span><input id="outlook-assist-merge-wrap" type="checkbox" ${draft.mergeWrap ? 'checked' : ''} onchange="app.toggleOutlookAssistMergeWrap(this.checked)"></label>
                            <label class="outlook-wrap-control"><span>${TXT.chars}</span><input id="outlook-assist-wrap-at" type="number" min="10" max="120" step="1" value="${this.escapeHtml(draft.wrapAt)}"
                                onchange="app.commitOutlookWrapWidth(this)" onblur="app.commitOutlookWrapWidth(this)"
                                onkeydown="if(event.key==='Enter' &amp;&amp; !event.isComposing){event.preventDefault();this.blur()}"></label>
                            <button type="button" class="secondary-btn" onclick="app.applyOutlookAssistWrap(true)"><i class="fa-solid fa-align-left"></i> ${TXT.wrapNow}</button>
                            <button type="button" class="secondary-btn" onclick="app.unwrapOutlookAssistBody()"><i class="fa-solid fa-arrow-rotate-left"></i> ${TXT.unwrapNow}</button>
                            <button type="button" class="secondary-btn" onclick="app.removeOutlookAssistBlankLines()"><i class="fa-solid fa-compress-lines"></i> ${TXT.removeBlankLines}</button>
                            ${MAIL_FIELDS.map((field, index) => `<button type="button" class="secondary-btn outlook-copy-btn" data-mail-copy="${field}" onclick="app.copyOutlookAssistField('${field}')"><i class="fa-regular fa-copy"></i> ${[TXT.copyTo, TXT.copyCc, TXT.copyBcc, TXT.copySubject, TXT.copyBody][index]}</button>`).join('')}
                            <label id="outlook-assist-date-format-safe" class="outlook-date-format-control">
                                <i class="fa-solid fa-calendar-day"></i><span>日付形式</span>
                                <select aria-label="差し込む日付の形式" onchange="app.setOutlookAssistDateFormat(this.value)">
                                    ${[['slash', '7/4'], ['jp', '7月4日'], ['weekday', '7/4(火)']].map(([value, label]) =>
                                        `<option value="${value}" ${getOutlookAssistDateFormatSafe() === value ? 'selected' : ''}>${label}</option>`).join('')}
                                </select>
                            </label>
                        </div>
                        ${this.getOutlookAssistRecipientCheckHtml(draft)}
                        <div class="outlook-variable-bar">
                            <span>${TXT.insertVars}</span>
                            <button type="button" onclick="app.insertOutlookAssistVariable('${TXT.varDate}')">${TXT.varDate}</button>
                            ${this.outlookInsertButtons('body', draft)}
                        </div>
                        ${this.getOutlookAssistQuickPhrasesHtml()}
                            <textarea id="outlook-assist-body" class="outlook-body-input" placeholder="${TXT.bodyPlaceholder}" onkeydown="app.handleOutlookAssistBodyKeydown(event)" oninput="app.onOutlookAssistBodyInput(event)" onpaste="app.pastePlainTextIntoOutlookBody(event)">${this.escapeHtml(draft.body)}</textarea>
                        <div id="outlook-assist-warning" class="outlook-assist-warning" hidden></div>
                        ${this.getOutlookAssistTemplateDiffHtml()}
                        <div class="outlook-copy-preview">
                            <div><i class="fa-regular fa-eye"></i> ${TXT.previewTitle}</div>
                            <pre id="outlook-copy-preview-text"></pre>
                        </div>
                    </div>
                </div>
                <aside class="outlook-template-panel">
                    <div class="outlook-template-head">
                        <div><h3><i class="fa-solid fa-address-book"></i> ${TXT.recipientSets}</h3><p>${TXT.apply}</p></div>
                    </div>
                    ${this.getOutlookAssistRecipientSetsHtml()}
                    <div class="outlook-template-head">
                        <div><h3><i class="fa-solid fa-layer-group"></i> ${TXT.templates}</h3><p>${TXT.searchApply}</p></div>
                        ${editingTemplate ? `
                            <div class="outlook-template-edit-actions">
                                <button type="button" class="primary-btn" onclick="app.saveOutlookAssistTemplate('overwrite')"><i class="fa-solid fa-floppy-disk"></i> ${TXT.overwriteSave}</button>
                                <button type="button" class="secondary-btn" onclick="app.saveOutlookAssistTemplate('copy')"><i class="fa-regular fa-copy"></i> ${TXT.saveAsTemplate}</button>
                                <button type="button" class="secondary-btn" onclick="app.clearOutlookAssistTemplateEditMode()"><i class="fa-solid fa-xmark"></i> ${TXT.cancelEdit}</button>
                            </div>
                        ` : `<button type="button" class="primary-btn" onclick="app.saveOutlookAssistTemplate()"><i class="fa-solid fa-floppy-disk"></i> ${TXT.register}</button>`}
                    </div>
                    ${editingTemplate ? `<div class="outlook-template-edit-banner"><i class="fa-solid fa-pen-to-square"></i><span>${TXT.editingTemplate}: ${this.escapeHtml(editingTitle || TXT.unnamed)}</span></div>` : ''}
                        <div class="outlook-template-form" oninput="app.renderOutlookAssistTemplateDiff()" onchange="app.renderOutlookAssistTemplateDiff()">
                        <input id="outlook-template-title" class="outlook-template-title-input" placeholder="${TXT.templateTitle}" value="${this.escapeHtml(templateFormTitle)}" oninput="app.renderOutlookAssistTemplateTitleWarning()">
                        <input id="outlook-template-insert-label" class="outlook-template-title-input" placeholder="${TXT.insert1Label}" value="${this.escapeHtml(templateFormInsertLabel)}" oninput="app.updateOutlookInsertNames(true)">
                        ${this.outlookExtraTemplateLabels(draft, remembered)}
                        <select id="outlook-template-category">${this.getOutlookAssistCategoryOptions(templateFormCategory)}</select>
                                <label class="outlook-template-scope">保存する内容
                                    <select id="outlook-template-recipients" onchange="this.parentElement.querySelector('small').hidden = this.value !== 'full'">
                                        <option value="text">文面のみ（宛先なし）</option>
                                        <option value="full" ${templateRecipients === 'full' ? 'selected' : ''}>宛先・CC・BCCも保存</option>
                                    </select>
                                    <small ${templateRecipients === 'full' ? '' : 'hidden'}>宛先・CC・BCCも共有されます。</small>
                                </label>
                    </div>
                        <div id="outlook-template-title-warning">${this.getOutlookAssistTemplateTitleWarningHtml(templateFormTitle)}</div>
                    <div class="outlook-template-filter">
                        <select id="outlook-template-filter-category" onchange="app.renderOutlookAssistTemplates()">${this.getOutlookAssistCategoryOptions(state.templateFilterCategory || 'all', true)}</select>
                        <select id="outlook-template-filter-color" onchange="app.renderOutlookAssistTemplates()">${this.getOutlookAssistColorFilterOptions(state.templateFilterColor || 'all')}</select>
                        <select id="outlook-template-sort-mode" onchange="app.renderOutlookAssistTemplates()">${this.getOutlookAssistTemplateSortOptions(state.templateSortMode || 'manual')}</select>
                        <button type="button" class="secondary-btn outlook-template-color-toggle ${state.showTemplateColorPresets ? 'active' : ''}" onclick="app.toggleOutlookAssistTemplateColorPresets()"><i class="fa-solid fa-palette"></i> ${TXT.colorPresets}</button>
                        <button type="button" class="secondary-btn outlook-template-compact-toggle ${state.compactTemplateCards ? 'active' : ''}" onclick="app.toggleOutlookAssistTemplateCompact()"><i class="fa-solid fa-compress"></i> ${TXT.compactCards}</button>
                    </div>
                    <div class="outlook-template-search-box">
                        <div class="outlook-assist-search">
                            <i class="fa-solid fa-magnifying-glass"></i>
                            <input type="search" id="outlook-template-search" aria-label="テンプレート検索"
                                placeholder="題名・本文・氏名・アドレス" value="${this.escapeHtml(this.outlookEditorTools().search)}"
                                oninput="app.renderOutlookAssistTemplates()">
                        </div>
                        <div class="outlook-template-search-info">
                            <output id="outlook-template-matches" aria-live="polite"></output>
                            <button type="button" class="secondary-btn" data-outlook-template-clear onclick="app.clearOutlookTemplateQuery()">検索をクリア</button>
                        </div>
                    </div>
                    <div id="outlook-template-list" class="outlook-template-list"></div>
                </aside>
                ${this.getOutlookAssistAddressBookModalHtml()}
            `;
            // Removing a focused recipient input fires blur synchronously. Its old fields must not
            // overwrite a confirmed paste, move or page switch as the new editor is mounted.
            this._renderingOutlookComposer = true;
            try { container.innerHTML = markup; }
            finally { this._renderingOutlookComposer = false; }
            const newForm = container.querySelector('.outlook-address-form');
            this.restoreOutlookContactFields(newForm);
            if (oldSetName) container.querySelector('#outlook-recipient-set-name').value = oldSetName;
            const bulk = this.outlookEditorTools(state, worker).bulk;
            if (bulk?.open) installOutlookAssistInlineBulkPanelSafe();
            this.attachOutlookAssistPlainPasteHandlers();
            this.mountOutlookPageSearch();
            const bodyEditor = document.getElementById('outlook-assist-body');
            bodyEditor.value = draft.body;
            bodyEditor.outlookLayout = { body: bodyEditor.value, softBreaks: validSoftBreaks(draft), manualLayout:!!draft.manualLayout };
            this.syncOutlookAssistBodyHistory(draft.body || '');
            this.updateOutlookAssistBodyHistoryButtons();
            this.updateOutlookInsertNames();
            this.refreshOutlookMailProgress(draft);
            this.renderOutlookOrderWarning(draft);
            this.renderOutlookAssistCopyChecklist();
            this.renderOutlookAssistTemplates();
            this.scheduleOutlookAssistDateRefresh();
        },

        getOutlookAssistTemplateListHtml(templates, query = '', category = 'all', colorFilter = 'all', showColorPresets = false, compactCards = false) {
            const terms = outlookKey(query).split(/\s+/u).filter(Boolean);
            const names = new Map();
            if (terms.length) for (const contact of this.getOutlookAssistState().recipientContacts) {
                const key = outlookKey(contact.email);
                const name = this.getOutlookAssistContactName(contact);
                if (key) names.set(key, [names.get(key), name, name.replace(/\s+/g, '')].join(' '));
            }
            const filtered = this.sortOutlookAssistTemplates(templates || [])
                .filter(t => category === 'all' || this.getOutlookAssistTemplateCategoryId(t.category || 'other') === category)
                .filter(t => {
                    const cardColor = normalizeOutlookAssistTemplateColor(t.cardColor);
                    if (colorFilter === 'any') return !!cardColor;
                    if (colorFilter === 'none') return !cardColor;
                    if (colorFilter === 'all') return true;
                    return this.getOutlookAssistTemplateColorPresetId(cardColor) === colorFilter;
                })
                .filter(t => {
                    if (!terms.length) return true;
                    const recipients = RECIPIENT_FIELDS.flatMap(k =>
                        this.splitOutlookAssistRecipients(t[k]).map(address => names.get(outlookKey(address))));
                    const text = outlookKey([t.title, t.subject, t.body, originalLines(t), ...INSERTS.map(slot => t[slot.label]), t.to, t.cc, t.bcc,
                        t.category, this.getOutlookAssistTemplateCategoryLabel(t.category), ...recipients].join(' '));
                    return terms.every(word => text.includes(word));
                });
            if (!filtered.length) return `<div class="outlook-template-empty">${terms.length ? '検索に一致するテンプレートはありません。' : TXT.noTemplate}</div>`;
            return filtered.map(t => {
                const categoryId = this.getOutlookAssistTemplateCategoryId(t.category || 'other');
                const categoryLabel = this.getOutlookAssistTemplateCategoryLabel(categoryId);
                const cardColor = normalizeOutlookAssistTemplateColor(t.cardColor);
                const cardTextColor = getReadableTextColor(cardColor);
                const cardStyle = cardColor ? ` style="background:${this.escapeHtml(cardColor)}; border-color:${this.escapeHtml(cardColor)}; color:${this.escapeHtml(cardTextColor)};"` : '';
                const useCount = Math.max(0, Number(t.useCount) || 0);
                const lastUsed = formatUpdatedAt(t.lastUsedAt) || '-';
                return `
                <div class="outlook-template-item ${t.favorite ? 'favorite' : ''} ${cardColor ? 'has-card-color' : ''} ${compactCards ? 'compact' : ''}" draggable="true" ondragstart="app.startOutlookAssistTemplateDrag(event, '${this.escapeJs(t.id)}')" ondragend="app.clearOutlookAssistTemplateDrag()" ondragover="app.allowOutlookAssistTemplateDrop(event)" ondrop="app.dropOutlookAssistTemplate(event, '${this.escapeJs(t.id)}')">
                    <button type="button" onclick="app.applyOutlookAssistTemplate('${this.escapeJs(t.id)}')"${cardStyle}>
                        <b>${t.favorite ? '<i class="fa-solid fa-star"></i> ' : ''}${this.escapeHtml(t.title || TXT.unnamed)}</b>
                        <span class="outlook-template-subject">${this.escapeHtml(t.subject || TXT.noSubject)}</span>
                        <span class="outlook-template-meta"><em class="outlook-template-category-badge category-${this.escapeHtml(categoryId)}">${this.escapeHtml(categoryLabel)}</em><small>${TXT.usedCount}${useCount}${TXT.times}</small><small>${TXT.lastUsed}: ${this.escapeHtml(lastUsed)}</small></span>
                        ${showColorPresets ? `<span class="outlook-template-color-presets" aria-label="${TXT.colorPresets}">
                            ${TEMPLATE_COLOR_PRESETS.map(item => `<i title="${this.escapeHtml(item.label)}" style="background:${this.escapeHtml(item.color)}" onclick="event.stopPropagation(); app.setOutlookAssistTemplateColor('${this.escapeJs(t.id)}', '${this.escapeJs(item.color)}')"></i>`).join('')}
                        </span>` : ''}
                    </button>
                    <div class="outlook-template-item-actions">
                        <button type="button" class="icon-btn" title="${t.favorite ? TXT.unfavorite : TXT.favorite}" onclick="app.toggleOutlookAssistTemplateFavorite('${this.escapeJs(t.id)}')"><i class="fa-${t.favorite ? 'solid' : 'regular'} fa-star"></i></button>
                        <button type="button" class="icon-btn outlook-template-drag-handle" title="${TXT.dragTemplate}"><i class="fa-solid fa-grip-vertical"></i></button>
                        <label class="icon-btn outlook-template-color-btn" title="${TXT.changeColor}"><i class="fa-solid fa-palette"></i><input type="color" value="${this.escapeHtml(cardColor || '#ffffff')}" onchange="app.setOutlookAssistTemplateColor('${this.escapeJs(t.id)}', this.value)"></label>
                        <button type="button" class="icon-btn" title="${TXT.edit}" onclick="app.loadOutlookAssistTemplateForEdit('${this.escapeJs(t.id)}')"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" class="icon-btn" title="${TXT.duplicate}" onclick="app.duplicateOutlookAssistTemplate('${this.escapeJs(t.id)}')"><i class="fa-regular fa-clone"></i></button>
                        <button type="button" class="icon-btn" title="${TXT.clearColor}" onclick="app.setOutlookAssistTemplateColor('${this.escapeJs(t.id)}', '')"><i class="fa-solid fa-droplet-slash"></i></button>
                        <button type="button" class="icon-btn danger" title="${TXT.delete}" onclick="app.deleteOutlookAssistTemplate('${this.escapeJs(t.id)}')"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
                `;
            }).join('');
        },

        clearOutlookTemplateQuery() {
            const search = document.getElementById('outlook-template-search');
            if (!search) return;
            search.value = '';
            this.renderOutlookAssistTemplates();
            search.focus();
        },
        renderOutlookAssistTemplates(query = document.getElementById('outlook-template-search')?.value || '') {
            const list = document.getElementById('outlook-template-list');
            const category = document.getElementById('outlook-template-filter-category')?.value || 'all';
            const color = document.getElementById('outlook-template-filter-color')?.value || 'all';
            const sortMode = document.getElementById('outlook-template-sort-mode')?.value || 'manual';
            const state = this.getOutlookAssistState();
            if (state.templateFilterCategory !== category) {
                state.templateFilterCategory = category;
                store.save();
            }
            if (state.templateFilterColor !== color) {
                state.templateFilterColor = color;
                store.save();
            }
            if (state.templateSortMode !== sortMode) {
                state.templateSortMode = sortMode;
                store.save();
            }
            if (!list) return;
            this.outlookEditorTools().search = query;
            list.innerHTML = this.getOutlookAssistTemplateUndoHtml() +
                this.getOutlookAssistTemplateListHtml(state.templates, query, category, color, state.showTemplateColorPresets, state.compactTemplateCards);
            const output = document.getElementById('outlook-template-matches');
            if (output) output.textContent = query.trim()
                ? list.querySelectorAll('.outlook-template-item').length + ' / ' + state.templates.length + ' 件'
                : '空白で区切って複数語を検索';
            const clear = document.querySelector('[data-outlook-template-clear]');
            if (clear) clear.hidden = !query;
        },

        toggleOutlookAssistTemplateColorPresets() {
            const state = this.getOutlookAssistState();
            state.showTemplateColorPresets = !state.showTemplateColorPresets;
            store.save();
            this.renderOutlookAssist();
        },

        toggleOutlookAssistTemplateCompact() {
            const state = this.getOutlookAssistState();
            state.compactTemplateCards = !state.compactTemplateCards;
            store.save();
            this.renderOutlookAssist();
        },

        setOutlookAssistPersonalExportOption(key, checked) {
            const state = this.getOutlookAssistState();
            if (!state.personalExportOptions || typeof state.personalExportOptions !== 'object') state.personalExportOptions = {};
            if (key === 'scope') state.personalExportOptions.scope = checked === 'all' ? 'all' : 'current';
            else state.personalExportOptions[key] = !!checked;
            if (key === 'draft') document.getElementById('outlook-export-scope').disabled = !checked;
            store.save();
        },

        toggleOutlookAssistBodyTop() {
            const state = this.getOutlookAssistState();
            this.saveOutlookAssistDraftFromForm();
            state.bodyTopCollapsed = !state.bodyTopCollapsed;
            store.save();
            this.renderOutlookAssist();
            setTimeout(() => document.getElementById('outlook-assist-body')?.focus(), 0);
        },

        startOutlookAssistTemplateDrag(event, id) {
            this._outlookAssistDraggingTemplateId = id;
            event.dataTransfer?.setData('text/plain', id);
            event.dataTransfer?.setDragImage?.(event.currentTarget, 16, 16);
            event.currentTarget?.classList.add('dragging');
        },

        allowOutlookAssistTemplateDrop(event) {
            event.preventDefault();
        },

        clearOutlookAssistTemplateDrag() {
            this._outlookAssistDraggingTemplateId = '';
            document.querySelectorAll('.outlook-template-item.dragging').forEach(item => item.classList.remove('dragging'));
        },

        dropOutlookAssistTemplate(event, targetId) {
            event.preventDefault();
            const state = this.getOutlookAssistState();
            const sourceId = event.dataTransfer?.getData('text/plain') || this._outlookAssistDraggingTemplateId || '';
            this.clearOutlookAssistTemplateDrag();
            if (!sourceId || !targetId || sourceId === targetId) return;
            const ordered = this.sortOutlookAssistTemplates(state.templates, 'manual');
            const from = ordered.findIndex(item => item.id === sourceId);
            const to = ordered.findIndex(item => item.id === targetId);
            if (from < 0 || to < 0) return;
            const [moved] = ordered.splice(from, 1);
            ordered.splice(to, 0, moved);
            ordered.forEach((template, index) => { template.order = index + 1; });
            state.templateSortMode = 'manual';
            store.save();
            this.renderOutlookAssist();
        },

        renderOutlookAssistTemplateTitleWarning() {
            const target = document.getElementById('outlook-template-title-warning');
            if (target) target.innerHTML = this.getOutlookAssistTemplateTitleWarningHtml();
        },

        scheduleOutlookAssistDateRefresh() {
            clearTimeout(this._outlookDateTimer);
            const now = new Date();
            const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            this._outlookDateKey = copyDateKey();
            this._outlookDateTimer = setTimeout(() => this.refreshOutlookAssistDate(), next - now + 100);
        },

        refreshOutlookAssistDate() {
            if (this.currentView !== 'outlookAssist' || !this._outlookDateKey) return;
            if (this._outlookDateKey !== copyDateKey()) {
                document.dispatchEvent(new Event('outlook-day-change'));
                this.renderOutlookAssistPreview();
                this.renderOutlookOrderWarning(this.getCurrentOutlookAssistDraft());
                this.renderOutlookAssistCopyChecklist();
                this.renderOutlookAssistAssistPanels();
                this.refreshOutlookPageSummaries();
                this.refreshOutlookMailProgress(this.getCurrentOutlookAssistDraft());
            }
            this.scheduleOutlookAssistDateRefresh();
        },
        setOutlookAssistDateFormat(format) {
            if (!['slash', 'jp', 'weekday'].includes(format) || format === getOutlookAssistDateFormatSafe()) return;
            saveOutlookAssistDateFormatForWorkerSafe(format);
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            for (const page of this.getOutlookAssistDraftPages(worker)) {
                const flags = state.copyStatus[pageStatusKey(worker, page)];
                if (flags && !page.sentDateText) MAIL_FIELDS.forEach(field => {
                    if (dateVariable.test(page[field])) invalidateCopy(flags,field);
                });
            }
            this.renderOutlookAssistPreview();
            this.renderOutlookAssistCopyChecklist();
            this.renderOutlookAssistAssistPanels();
            this.refreshOutlookPageSummaries();
            this.scheduleOutlookAssistDateRefresh();
            store.save();
        },
        renderOutlookAssistPreview() {
            const preview = document.getElementById('outlook-copy-preview-text');
            const warning = document.getElementById('outlook-assist-warning');
            if (!preview && !warning) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const names = this.outlookTemplateInsertNames(draft);
            const warningText = this.getOutlookAssistMissingInsertWarning({ ...draft, ...names });
            if (warning) {
                warning.hidden = !warningText;
                warning.textContent = warningText;
            }
            const used = INSERTS.filter(slot => insertUsed(draft, slot));
            const more = document.getElementById('outlook-more-inserts');
            for (const slot of INSERTS) {
                const input = document.getElementById(slot.input);
                const missing = used.includes(slot) && !String(draft[slot.value] || '').trim();
                input?.setAttribute('aria-invalid', String(missing));
                if (more && missing && slot.n > 1) more.open = true;
            }
            const feedback = document.getElementById('outlook-insert-feedback');
            if (feedback) {
                feedback.hidden = !used.length;
                feedback.classList.toggle('missing', !!warningText);
                const fields = MAIL_FIELDS.filter(k => hasOutlookInsert(draft[k]));
                const labels = { to: '宛先', cc: 'CC', bcc: 'BCC', subject: '件名', body: '本文' };
                feedback.textContent = warningText || fields.map(field => labels[field]).join('・') + 'に' +
                    used.map(slot => '「' + names[slot.label] + '」').join('、') + 'を差し込みます。';
            }
            const plan = this.getOutlookAssistRecipientPlan(draft);
            const values = this.getOutlookAssistCopyValues(draft, plan);
            const exposure = document.getElementById('outlook-bcc-exposure');
            if (exposure) {
                const notice = bccInMailText(plan.groups, values.subject, this.applyOutlookAssistVariables(originalLines(draft), draft));
                exposure.hidden = !notice;
                if (exposure.textContent !== notice) exposure.textContent = notice;
            }
            if (preview) {
                const previewText = plan.blocked[0]?.message || this.buildOutlookAssistCopyText({
                ...values,
                subject:privateMailLink(values.subject) ? '件名のBCC情報を確認' : values.subject,
                body:privateMailLink(this.outlookResolvedBody(draft)) ? '本文のBCC情報を確認' : values.body
            });
                preview.textContent = previewText;
                if (warningText) {
                    const nodes = [];
                    let last = 0;
                    for (const match of previewText.matchAll(insertPattern)) {
                        const mark = document.createElement('mark');
                        mark.textContent = match[0];
                        nodes.push(previewText.slice(last, match.index), mark);
                        last = match.index + match[0].length;
                    }
                    preview.replaceChildren(...nodes, previewText.slice(last));
                }
            }
        },

        confirmOutlookRecipientRemoval() {
            const flags = this.getOutlookAssistCopyStatus();
            for (const field of markedRecipients(flags, 'removedRecipients')) {
                markRecipientField(flags, 'editedRecipients', field, false);
            }
            delete flags.removedRecipients;
            this.renderOutlookAssistCopyChecklist();
            this.refreshOutlookPageSummaries();
            store.save();
        },
        renderOutlookAssistCopyChecklist() {
            const status = this.getOutlookAssistCopyStatus();
            const draft = this.getCurrentOutlookAssistDraft();
            const stale = !!this.outlookReminderIssue(draft);
            const textChange = document.getElementById('outlook-text-change');
            if (textChange) {
                const updated = changedCopyText(status);
                const names = updated.map(key => key === 'subject' ? '件名' : '本文').join('・');
                const message = names ? 'コピー後に「' + names + '」が変わりました。再コピーしてOutlookに反映してください。' : '';
                textChange.hidden = !message;
                if (textChange.textContent !== message) textChange.textContent = message;
            }
            const addition = document.getElementById('outlook-recipient-addition');
            if (addition) {
                const fields = recipientsToRecopy(status);
                addition.hidden = !fields.length;
                const message = fields.length ? 'コピー後にアドレスを追加しました。「' +
                    fields.map(recipientFieldName).join('・') + '」を再コピーし、Outlookに貼り直してください。' : '';
                if (addition.textContent !== message) addition.textContent = message;
            }
            const note = document.getElementById('outlook-bcc-note');
            if (note) note.hidden = !draft.bcc.trim();
            const banner = document.getElementById('outlook-recipient-removal');
            if (banner) {
                const removed = markedRecipients(status, 'removedRecipients');
                banner.hidden = !removed.length;
                banner.querySelector('span').textContent = removed.length
                    ? 'コピー後に宛先を外しました。Outlookの「' + removed.map(recipientFieldName).join('・') +
                        '」に貼り付け済みの場合は、不要なアドレスを削除してください。'
                    : '';
            }
            document.querySelectorAll('#outlook-assist-main [data-mail-copy]').forEach(button => {
                const field = button.dataset.mailCopy;
                const done = !stale && !!draft[field].trim() && !!status[field];
                button.classList.toggle('is-copied', done);
                button.querySelector('i').className = done ? 'fa-solid fa-check' : 'fa-regular fa-copy';
                button.title = stale ? '催促メールの更新が必要です。' : done ? 'コピー済み。もう一度コピーできます。' : 'この項目をコピーします。';
                button.setAttribute('aria-label', button.textContent.trim() + (stale ? '（更新が必要）' : done ? '（コピー済み）' : ''));
            });
        },

        renderOutlookAssistAssistPanels() {
            const next = document.getElementById('outlook-next-copy-guide');
            if (next) next.outerHTML = this.getOutlookAssistNextCopyHtml();
            const recipient = document.getElementById('outlook-recipient-check');
            if (recipient) {
                const nextHtml = this.getOutlookAssistRecipientCheckHtml();
                if (recipient.outlookMarkup !== nextHtml) {
                    recipient.outerHTML = nextHtml;
                    document.getElementById('outlook-recipient-check').outlookMarkup = nextHtml;
                }
            }
            this.renderOutlookAssistTemplateDiff();
        },

        renderOutlookAssistTemplateDiff() {
            const diff = document.getElementById('outlook-template-diff');
            if (diff) diff.outerHTML = this.getOutlookAssistTemplateDiffHtml();
        },

        attachOutlookAssistPlainPasteHandlers() {
            const body = document.getElementById('outlook-assist-body');
            if (body && !body.dataset.imeReady) {
                body.dataset.imeReady = 'true';
                body.addEventListener('beforeinput', () => {
                    rememberBodySelection(body);
                    body.outlookEditRange = { start: body.selectionStart, end: body.selectionEnd };
                });
                body.addEventListener('compositionstart', () => {
                    rememberBodySelection(body);
                    body.dataset.composing = 'true';
                });
                body.addEventListener('compositionend', event => {
                    body.dataset.composing = 'false';
                    this.onOutlookAssistBodyInput(event);
                });
            }
            ['outlook-assist-to', 'outlook-assist-cc', 'outlook-assist-bcc', 'outlook-assist-subject'].forEach(id => {
                const el = document.getElementById(id);
                if (!el || el.dataset.plainPasteReady) return;
                el.dataset.plainPasteReady = 'true';
                el.addEventListener('paste', event => this.pastePlainTextIntoInput(event));
                if (id !== 'outlook-assist-subject') {
                    const field = id.slice('outlook-assist-'.length);
                    el.dataset.baseRecipients = this.getCurrentOutlookAssistDraft()[field] || '';
                }
            });
        },

        outlookPasteMismatches(text) {
            const entries = (Array.isArray(text) ? text : this.parseOutlookAssistNameEmailEntries(text))
                .filter(row => row.displayName && looksLikeOutlookEmail(row.email));
            if (!entries.length) return [];
            const normalize = outlookPersonKey;
            const byMail = new Map();
            const byName = new Map();
            function index(map, key, contact) {
                if (!key) return;
                if (!map.has(key)) map.set(key, []);
                map.get(key).push(contact);
            }
            const person = c => this.getOutlookAssistContactName(c);
            for (const contact of this.getOutlookAssistState().recipientContacts) {
                if (!contact.email || !(contact.familyName || contact.givenName)) continue;
                index(byMail, outlookKey(contact.email), contact);
                const names = new Set([normalize(person(contact)), normalize(contact.familyName)]);
                for (const key of names) index(byName, key, contact);
            }
            const errors = [];
            for (const { displayName, email } of entries) {
                const registered = byMail.get(outlookKey(email)) || [];
                const named = byName.get(normalize(displayName)) || [];
                if (registered.some(c => named.includes(c)) || !(registered.length || named.length)) continue;
                const reference = registered.length
                    ? 'このアドレスの登録名　' + registered.map(person).join('、')
                    : '同じ名前の登録先　' + named.map(c => c.email).join('、');
                errors.push(displayName + ' 〈' + email + '〉\n' + reference);
            }
            return errors;
        },
        pasteOutlookRecipientHeaders(target, input, headers) {
            if (headers.link && headers.invalid) {
                this.showToast('メールリンクの宛先を読み取れません。宛先・CC・BCCを確認し、アドレスだけを貼り付けてください。','warning');
                return;
            }
            if (headers.invalid || input.value.trim()) {
                this.showToast(headers.invalid ? '宛先・CC・BCCの行だけを貼り付けてください。'
                    : '入力中の宛先を確定してから、もう一度まとめて貼り付けてください。', 'warning');
                return;
            }
            const draft = this.getCurrentOutlookAssistDraft();
            const next = { ...draft };
            const preview = [], entries = [];
            for (const field of RECIPIENT_FIELDS) {
                const parts = this.parseOutlookAssistNameEmailEntries(headers.sections[field].join('\n'));
                entries.push(...parts);
                const current = this.splitOutlookAssistRecipients(draft[field]);
                const keys = new Set(current.map(outlookKey));
                const values = parts.map(part => part.email || this.resolveOutlookAssistRecipientItem(part.displayName));
                const adding = this.normalizeOutlookAssistRecipientItems(values).filter(value => !keys.has(outlookKey(value)));
                if (!adding.length) continue;
                next[field] = [...current, ...adding].join('; ');
                preview.push(recipientFieldName(field) + '　' + adding.length + '件\n' + adding.join('\n'));
            }
            if (!preview.length) {
                this.showToast('新しく追加できる宛先がありません。', 'warning');
                return;
            }
            const plan = this.getOutlookAssistRecipientPlan(next);
            if (plan.blocked.length) return this.showToast(plan.blocked[0].message,'warning');
            if (plan.duplicate) {
                this.showToast('宛先・CC・BCCの間で重複しています。貼り付けを中止しました。既存の宛先は移動ボタンで移せます。', 'warning');
                return;
            }
            const mismatches = this.outlookPasteMismatches(entries);
            const warning = mismatches.length ? '氏名とメールアドレスが宛先帳と一致しません。\n' + mismatches.join('\n') + '\n\n' : '';
            const note = headers.ignored ? 'メールリンクの件名・本文は取り込まず、宛先だけを追加します。\n' : '';
            if (!confirm(warning + note + '次の欄に振り分けて追加しますか？\n\n' + preview.join('\n\n') +
                (plan.invalid.length ? '\n\n未確定の宛先があります。追加後に確認してください。' : ''))) return;
            this.beginOutlookMailChange('宛先の一括貼り付け', next, null, {recipientsOnly:true});
            this.setCurrentOutlookAssistDraft({ ...next, updatedAt: new Date().toISOString() });
            store.save();
            this.renderOutlookAssist();
            document.getElementById('outlook-assist-' + target)?.focus({preventScroll:true});
        },

        pastePlainTextIntoInput(event) {
            event.preventDefault();
            const el = event.currentTarget;
            let raw = normalizePlainText(event.clipboardData?.getData('text/plain') || '');
            const field = el.id.slice('outlook-assist-'.length);
            if (RECIPIENT_FIELDS.includes(field)) {
                raw = raw.replace(/[\u2028\u2029]/gu, '\n').replace(/^(?:[ \t　]*[>＞])+[ \t　]*/gmu, '');
                const headers = mailLinkSections(raw, field) || splitRecipientHeaders(raw, field);
                if (headers) return this.pasteOutlookRecipientHeaders(field, el, headers);
                raw = joinRecipientLines(raw);
            }
            const text = raw.replace(/\n+/g, field === 'subject' ? ' ' : '; ');
            if (el.id !== 'outlook-assist-subject') {
                const issues = this.outlookPasteMismatches(text);
                if (issues.length && !confirm('氏名とメールアドレスが宛先帳と一致しません（' + issues.length +
                    '件）。\n\n' + issues.slice(0, 5).join('\n\n') + (issues.length > 5 ? '\nほか' + (issues.length - 5) + '件' : '') +
                    '\n\n貼り付けたアドレスをそのまま使いますか？\nキャンセルすると今回の貼り付けをすべて取り消します。')) return;
            }
            const start = el.selectionStart ?? el.value.length;
            const end = el.selectionEnd ?? el.value.length;
            el.value = el.value.slice(0, start) + text + el.value.slice(end);
            el.selectionStart = el.selectionEnd = start + text.length;
            this.saveOutlookAssistDraftFromForm();
        },

        pastePlainTextIntoOutlookBody(event) {
            event.preventDefault();
            const text = normalizePlainText(event.clipboardData?.getData('text/plain') || '');
            const el = event.currentTarget;
            rememberBodySelection(el);
            const start = el.selectionStart ?? el.value.length;
            const end = el.selectionEnd ?? el.value.length;
            el.value = el.value.slice(0, start) + text + el.value.slice(end);
            el.selectionStart = el.selectionEnd = start + text.length;
            this.onOutlookAssistBodyInput();
        },

        handleOutlookAssistBodyKeydown(event) {
            if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 ||
                event.currentTarget?.dataset.composing === 'true' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const mergeWrap = !!document.getElementById('outlook-assist-merge-wrap')?.checked || !!draft.mergeWrap;
            if (!mergeWrap) return;
            event.preventDefault();
            const body = event.currentTarget;
            const selectionStart = body.selectionStart ?? body.value.length;
            const selectionEnd = body.selectionEnd ?? selectionStart;
            const value = body.value.slice(0, selectionStart) + body.value.slice(selectionEnd);
            const cursor = selectionStart;
            const lineStart = value.lastIndexOf('\n', cursor - 1) + 1;
            const lineEndRaw = value.indexOf('\n', cursor);
            const lineEnd = lineEndRaw >= 0 ? lineEndRaw : value.length;
            const beforeAll = value.slice(0, lineStart);
            const beforeCursor = value.slice(lineStart, cursor);
            const afterCursor = value.slice(cursor, lineEnd);
            const afterLine = value.slice(lineEnd);
            rememberBodySelection(body);
            const tail = afterLine.startsWith('\n') ? afterLine.slice(1) : afterLine;
            // Japanese prose can be joined directly. Alphanumeric codes and quantities need a separator.
            const space = /[A-Za-z0-9Ａ-Ｚａ-ｚ０-９]$/u.test(afterCursor) && /^[A-Za-z0-9Ａ-Ｚａ-ｚ０-９]/u.test(tail);
            body.value = beforeAll + beforeCursor + '\n' + afterCursor + (space ? ' ' : '') + tail;
            const nextCursor = beforeAll.length + beforeCursor.length + 1;
            body.selectionStart = body.selectionEnd = nextCursor;
            this.onOutlookAssistBodyInput();
        },

        // This snapshot lives only as long as the undo entry, never in an exported draft.
        rememberOutlookRecipients(record) {
            const addresses = new Set(RECIPIENT_FIELDS.flatMap(k =>
                this.splitOutlookAssistRecipients(record[k]).map(outlookKey)));
            return this.getOutlookAssistState().recipientContacts
                .filter(c => addresses.has(outlookKey(c.email)))
                .map(c => ({ id: c.id, email: c.email, name: this.getOutlookAssistContactName(c) }));
        },

        reviewRestoredRecipients(record, saved, flags, restoreFields = RECIPIENT_FIELDS) {
            if (!saved?.length) return record;
            const live = new Map(this.getOutlookAssistState().recipientContacts.map(c => [c.id, c]));
            const changed = new Map();
            for (const contact of saved) {
                const latest = live.get(contact.id);
                const key = outlookKey(contact.email);
                if (key === outlookKey(latest?.email)) continue;
                // Never infer a replacement from a display name or from another person's email.
                const next = looksLikeOutlookEmail(latest?.email) ? latest.email : '';
                changed.set(key, { ...contact, next });
            }
            if (!changed.size) return record;
            const updated = { ...record };
            const fields = [];
            for (const key of restoreFields) {
                const old = this.splitOutlookAssistRecipients(record[key]);
                if (!old.some(x => changed.has(outlookKey(x)))) continue;
                updated[key] = this.normalizeOutlookAssistRecipientItems(old.map(address =>
                    changed.get(outlookKey(address))?.next ?? address)).join('; ');
                fields.push(key);
            }
            if (!fields.length) return record;
            const details = [...changed.values()].map(c =>
                c.name + '　' + c.email + ' → ' + (c.next || '削除済みのため宛先から外します'));
            const conflict = this.getOutlookAssistRecipientPlan(updated).conflicts.length;
            if (!confirm('宛先帳に変更があります。\n\n' + details.join('\n') +
                (conflict ? '\n\nBCCと重複します。コピー前に宛先を修正してください。' : '') +
                '\n\n変更を反映して復元しますか？')) return null;
            if (flags) for (const k of fields) {
                if (flags[k] || markedRecipients(flags,'editedRecipients').includes(k)) {
                    trackCopiedRecipientChange(flags,k,this.splitOutlookAssistRecipients(record[k]),
                        this.splitOutlookAssistRecipients(updated[k]));
                }
                if (flags.dates) delete flags.dates[k];
            }
            if (record.pageId) advanceMailRevision(updated,record,fields.every(k => k === 'cc'));
            return updated;
        },
        // A replacement is a boundary for body-only Undo. Never mix a previous letter with new recipients.
        beginOutlookMailChange(label, after, removal = null, {recipientsOnly = false} = {}) {
            if (this._outlookAssistTemplateSession && !removal) return;
            const h = this.getOutlookAssistBodyHistory();
            const before = this.getCurrentOutlookAssistDraft();
            if (!h) return;
            if (!this._outlookAssistTemplateSession && protectedLetter(before)) return;
            const stack = h.mailChanges ||= [];
            stack.push({
                label, removal, recipientsOnly, before, after: normalizeOutlookAssistDraftRecord(after), flags: normalizeCopyStatus(this.getOutlookAssistCopyStatus()),
                recipients: this.rememberOutlookRecipients(before), undo: h.undo, redo: h.redo
            });
            if (stack.length > 10) stack.shift();
            if (removal || recipientsOnly) return;
            Object.assign(h, { current: after.body || '', softBreaks: validSoftBreaks(after),
                manualLayout:!!after.manualLayout, selection:null, undo: [], redo: [] });
        },

        outlookMailUndoHtml() {
            const change = this.getOutlookAssistBodyHistory()?.mailChanges?.at(-1);
            if (!change) return '';
            return `<div class="outlook-mail-undo" role="status">
                    <span>${change.removal ? '外したアドレスだけを元の欄に戻せます。' : change.recipientsOnly ? '変更した宛先だけを元に戻せます。' : '宛先・件名・本文をまとめて元に戻せます。'}</span>
                <button type="button" class="secondary-btn" data-outlook-undo-mail onclick="app.undoOutlookMailChange()">
                    <i class="fa-solid fa-rotate-left"></i> ${this.escapeHtml(change.label)}を取り消す</button>
            </div>`;
        },

        undoOutlookRecipientRemoval(history, change, current) {
            const {field, index, email} = change.removal;
            const original = { [field]:email };
            const reviewed = this.reviewRestoredRecipients(original, change.recipients.filter(c => outlookKey(c.email) === outlookKey(email)));
            if (!reviewed) return;
            const address = reviewed[field];
            if (address) {
                const items = this.splitOutlookAssistRecipients(current[field]);
                if (RECIPIENT_FIELDS.some(k => this.splitOutlookAssistRecipients(current[k]).some(x => outlookKey(x) === outlookKey(address)))) {
                    this.showToast('このアドレスは追加済みのため、重複して復元しません。', 'warning');
                } else {
                    items.splice(index, 0, address);
                    const flags = this.getOutlookAssistCopyStatus();
                    const originalCopy = current[field] === change.after[field] && email === address &&
                        !changedInsert(current, change.before, field) && !flags[field] &&
                        (!change.flags[field] || markedRecipients(flags, 'removedRecipients').includes(field));
                    this.setCurrentOutlookAssistDraft({ ...current, [field]:items.join('; '), updatedAt:new Date().toISOString() });
                    if (originalCopy) {
                        flags[field] = change.flags[field];
                        for (const key of copyRecipientKeys) {
                            markRecipientField(flags, key, field, markedRecipients(change.flags, key).includes(field));
                        }
                    }
                }
            }
            history.mailChanges.pop();
            store.save();
            this.renderOutlookAssist();
        },
        undoOutlookRecipientChange(history, change, current) {
            // Reply data and orders can change after an address operation, even if the
            // mail text never changes. Only undo the recipient fields this action touched.
            const fields = RECIPIENT_FIELDS.filter(k => change.before[k] !== change.after[k]);
            if (fields.some(k => current[k] !== change.after[k]) &&
                !confirm('その後に変更した宛先も元に戻ります。\n「' + change.label + '」を取り消しますか？')) return;
            const restore = {...current};
            for (const key of fields) restore[key] = change.before[key];
            const flags = normalizeCopyStatus(this.getOutlookAssistCopyStatus());
            const reviewed = this.reviewRestoredRecipients(restore, change.recipients, undefined, fields);
            if (!reviewed) return;
            for (const key of fields) restore[key] = reviewed[key] || '';
            const saved = this.setCurrentOutlookAssistDraft({...restore,updatedAt:new Date().toISOString()});
            if (saved.pageId === current.pageId) {
                const status = this.getOutlookAssistCopyStatus();
                for (const key of fields) {
                    if (flags[key] || current[key] !== change.after[key] || saved[key] !== change.before[key] ||
                        changedInsert(saved,change.before,key)) continue;
                    status[key] = change.flags[key];
                    for (const name of copyRecipientKeys)
                        markRecipientField(status,name,key,markedRecipients(change.flags,name).includes(key));
                }
            }
            history.mailChanges.pop();
            store.save();
            this.renderOutlookAssist();
            this.showToast('変更した宛先を元に戻しました。','success');
        },

        undoOutlookMailChange() {
            if (!this.saveOutlookAssistDraftFromForm()) return;
            const history = this.getOutlookAssistBodyHistory();
            const change = history?.mailChanges?.at(-1);
            const current = this.getCurrentOutlookAssistDraft();
            if (!change || current.pageId !== change.before.pageId) return;
            if (change.removal) return this.undoOutlookRecipientRemoval(history, change, current);
            if (this._outlookAssistTemplateSession) return;
            if (change.recipientsOnly) return this.undoOutlookRecipientChange(history,change,current);
            if (quoteRecords(current) && (JSON.stringify(current.quoteAnswers) !== JSON.stringify(change.after.quoteAnswers) ||
                JSON.stringify(current.quoteCancellations) !== JSON.stringify(change.after.quoteCancellations)))
                return this.showToast('見積の記録が更新されています。安全のため、下書き全体を元に戻せません。','warning');
            const keys = [...MAIL_FIELDS, ...INSERT_KEYS, 'pageTitle', 'pageTitleLocked',
                'pageColor', 'wrapAt', 'autoWrap', 'mergeWrap', 'manualLayout', 'mailStatus', 'replyDue'];
            if (keys.some(k => current[k] !== change.after[k]) &&
                !confirm('この後に入力した内容も元に戻ります。\n「' + change.label + '」を取り消しますか？')) return;
            const state = this.getOutlookAssistState();
            const reviewed = this.reviewRestoredRecipients(change.before, change.recipients, change.flags);
            if (!reviewed) return;
            const page = this.setCurrentOutlookAssistDraft({ ...reviewed, updatedAt: new Date().toISOString() });
            page.mailRevision = reviewed.mailRevision;
            if (reviewed.reminderBaseRevision) page.reminderBaseRevision = reviewed.reminderBaseRevision;
            else delete page.reminderBaseRevision;
            state.copyStatus[pageStatusKey(state.selectedWorker, page)] = change.flags;
            history.mailChanges.pop();
            Object.assign(history, { current: page.body, softBreaks: validSoftBreaks(page), manualLayout:!!page.manualLayout,
                selection:null, undo: change.undo, redo: change.redo });
            store.save();
            this.renderOutlookAssist();
            this.showToast('宛先・件名・本文を元に戻しました。', 'success');
        },
        getOutlookAssistBodyHistory() {
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker || '';
            if (!worker) return null;
            if (!this._outlookAssistBodyHistoryByWorker) this._outlookAssistBodyHistoryByWorker = {};
            const key = pageHistoryKey(worker, this.getCurrentOutlookAssistDraft());
            if (!this._outlookAssistBodyHistoryByWorker[key]) {
                this._outlookAssistBodyHistoryByWorker[key] = {
                    undo: [],
                    redo: [],
                    current: String(this.getCurrentOutlookAssistDraft().body || ''),
                    softBreaks: validSoftBreaks(this.getCurrentOutlookAssistDraft()),
                    manualLayout: !!this.getCurrentOutlookAssistDraft().manualLayout
                };
            }
            return this._outlookAssistBodyHistoryByWorker[key];
        },

        syncOutlookAssistBodyHistory(value) {
            this.recordOutlookAssistBodyHistory(value);
        },

        recordOutlookAssistBodyHistory(nextValue) {
            const history = this.getOutlookAssistBodyHistory();
            if (!history) return;
            const next = String(nextValue || '');
            const el = document.getElementById('outlook-assist-body');
            const layout = el ? readBodyLayout(el) : {};
            const breaks = layout.softBreaks || [];
            if (history.current !== next || String(history.softBreaks || []) !== String(breaks) ||
                !!history.manualLayout !== !!layout.manualLayout) {
                history.undo.push({body: history.current, softBreaks: history.softBreaks || [], manualLayout:!!history.manualLayout,
                    selection:el?.outlookBeforeEdit || history.selection });
                if (history.undo.length > 80) history.undo.shift();
                history.redo = [];
                history.current = next;
                history.softBreaks = breaks;
                history.manualLayout = !!layout.manualLayout;
            }
            if (el) {
                history.selection = bodySelection(el);
                el.outlookBeforeEdit = null;
            }
            this.updateOutlookAssistBodyHistoryButtons();
        },

        updateOutlookAssistBodyHistoryButtons() {
            const history = this.getOutlookAssistBodyHistory();
            const undoBtn = document.getElementById('outlook-body-undo-btn');
            const redoBtn = document.getElementById('outlook-body-redo-btn');
            if (undoBtn) {
                const change = !history?.undo?.length && history?.mailChanges?.at(-1);
                undoBtn.disabled = !history?.undo?.length && !change;
                const caption = change ? change.label + 'を取り消す' : TXT.undoBody;
                if (undoBtn.textContent.trim() !== caption) {
                    undoBtn.replaceChildren(undoBtn.querySelector('i'), ' ' + caption);
                }
            }
            if (redoBtn) redoBtn.disabled = !history?.redo?.length;
        },

        applyOutlookAssistBodyHistoryValue(value) {
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            const entry = typeof value === 'string' ? { body: value, softBreaks: [] } : value;
            const {selection, ...layout} = entry;
            setBodyLayout(body, layout, false);
            body.outlookBeforeEdit = null;
            body.focus({preventScroll:true});
            const start = selection?.start ?? body.value.length;
            body.setSelectionRange(start, selection?.end ?? start, selection?.direction || 'none');
            if (selection) {
                body.scrollTop = selection.scroll;
                body.scrollLeft = selection.left;
            }
            Object.assign(this.getOutlookAssistBodyHistory(), { current: entry.body, softBreaks: entry.softBreaks,
                manualLayout:!!entry.manualLayout, selection:bodySelection(body) });
            this.saveOutlookAssistDraftFromForm();
            this.updateOutlookAssistBodyHistoryButtons();
        },

        undoOutlookAssistBody() {
            const body = document.getElementById('outlook-assist-body');
            const history = this.getOutlookAssistBodyHistory();
            if (!body || !history) return;
            if (!history.undo.length) {
                if (history.mailChanges?.length) this.undoOutlookMailChange();
                return;
            }
            const previous = history.undo.pop();
            history.redo.push(bodyHistoryEntry(body));
            this.applyOutlookAssistBodyHistoryValue(previous);
        },

        redoOutlookAssistBody() {
            const body = document.getElementById('outlook-assist-body');
            const history = this.getOutlookAssistBodyHistory();
            if (!body || !history?.redo?.length) return;
            const next = history.redo.pop();
            history.undo.push(bodyHistoryEntry(body));
            this.applyOutlookAssistBodyHistoryValue(next);
        },

        onOutlookAssistBodyInput(event) {
            const draft = this.getCurrentOutlookAssistDraft();
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            if (event?.isComposing || body.dataset.composing === 'true') {
                this.saveOutlookAssistDraftFromForm();
                return;
            }
            if (draft.autoWrap) reflowBody(body, draft.wrapAt);
            this.recordOutlookAssistBodyHistory(body.value);
            this.saveOutlookAssistDraftFromForm();
        },

        commitOutlookWrapWidth(input) {
            if (!input?.isConnected) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const width = input.valueAsNumber;
            if (!Number.isInteger(width) || width < 10 || width > 120) {
                input.value = draft.wrapAt;
                this.showToast('文字数は10〜120の整数で指定してください。元の文字数を保ちました。', 'warning');
                return;
            }
            input.value = width;
            if (draft.wrapAt !== width) this.applyOutlookAssistWrap(false, width);
        },

        applyOutlookAssistWrap(force = false, width = this.getCurrentOutlookAssistDraft().wrapAt) {
            const draft = this.getCurrentOutlookAssistDraft();
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            if (draft.autoWrap || force) {
                rememberBodySelection(body);
                reflowBody(body, width);
            }
            this.recordOutlookAssistBodyHistory(body.value);
            this.saveOutlookAssistDraftFromForm({wrapAt:width});
        },

        toggleOutlookAssistMergeWrap(checked) {
            this.saveOutlookAssistDraftFromForm();
            document.querySelector('.outlook-merge-wrap-control')?.classList.toggle('active', !!checked);
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            if (!worker) return;
            const draft = this.getCurrentOutlookAssistDraft();
            this.setCurrentOutlookAssistDraft({ ...draft, mergeWrap: !!checked, updatedAt: new Date().toISOString() });
            store.save();
            this.applyOutlookAssistWrap();
        },

        unwrapOutlookAssistBody() {
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            rememberBodySelection(body);
            reflowBody(body, null);
            this.recordOutlookAssistBodyHistory(body.value);
            this.saveOutlookAssistDraftFromForm();
            body.focus();
        },

        removeOutlookAssistBlankLines() {
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            const layout = readBodyLayout(body);
            const offset = n => n - layout.softBreaks.filter(i => i < n).length;
            const value = originalLines(layout);
            const start = offset(body.selectionStart ?? 0);
            const end = offset(body.selectionEnd ?? start);
            const from = start === end ? 0 : start;
            const to = start === end ? value.length : end;
            // Work with complete rows. Trimming only the selected substring could
            // erase both separators between a model number and its quantity.
            rememberBodySelection(body);
            const kept = [], removed = [];
            const lines = value.split('\n');
            let offsetInText = 0;
            for (const [i, line] of lines.entries()) {
                const endOfLine = offsetInText + line.length;
                const selected = from <= offsetInText && (endOfLine < to ||
                    (endOfLine === to && (line.length || to === value.length)));
                if (!line.trim() && selected) {
                    if (i < lines.length - 1) removed.push([offsetInText, endOfLine + 1]);
                    else removed.push([Math.max(0, offsetInText - 1), endOfLine]);
                } else kept.push(line);
                offsetInText = endOfLine + 1;
            }
            const plain = kept.join('\n');
            const mapped = pos => Math.max(0, pos - removed.reduce((n, [a, b]) =>
                n + Math.max(0, Math.min(pos, b) - a), 0));
            setBodyLayout(body, {body: plain, softBreaks: [], manualLayout: layout.manualLayout}, false);
            body.setSelectionRange(mapped(start), mapped(end));
            if (layout.softBreaks.length) reflowBody(body, this.getCurrentOutlookAssistDraft().wrapAt);
            this.recordOutlookAssistBodyHistory(body.value);
            this.saveOutlookAssistDraftFromForm();
            body.focus();
        },

        insertOutlookAssistVariable(token) {
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            rememberBodySelection(body);
            const start = body.selectionStart ?? body.value.length;
            const end = body.selectionEnd ?? body.value.length;
            body.value = body.value.slice(0, start) + token + body.value.slice(end);
            body.selectionStart = body.selectionEnd = start + token.length;
            this.onOutlookAssistBodyInput();
            body.focus();
        },

        insertOutlookAssistVariableToField(field, token) {
            const targetId = field === 'subject' ? 'outlook-assist-subject' : 'outlook-assist-body';
            const input = document.getElementById(targetId);
            if (!input) return;
            if (field !== 'subject') rememberBodySelection(input);
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? input.value.length;
            input.value = input.value.slice(0, start) + token + input.value.slice(end);
            input.selectionStart = input.selectionEnd = start + token.length;
            if (field === 'subject') this.saveOutlookAssistDraftFromForm();
            else this.onOutlookAssistBodyInput();
            input.focus();
        },

        insertOutlookAssistQuickPhrase(phrase) {
            const body = document.getElementById('outlook-assist-body');
            if (!body) return;
            const text = normalizePlainText(phrase || '');
            rememberBodySelection(body);
            const start = body.selectionStart ?? body.value.length;
            const end = body.selectionEnd ?? body.value.length;
            const prefix = start > 0 && body.value[start - 1] !== '\n' ? '\n' : '';
            const suffix = body.value.slice(end, end + 1) && body.value.slice(end, end + 1) !== '\n' ? '\n' : '';
            body.value = body.value.slice(0, start) + prefix + text + suffix + body.value.slice(end);
            const position = start + prefix.length + text.length;
            body.selectionStart = body.selectionEnd = position;
            this.onOutlookAssistBodyInput();
            body.focus();
            this.showToast(TXT.inserted, 'success');
        },

        refreshOutlookLibrary(kind) {
            if (kind === 'templates') return this.renderOutlookAssistTemplates();
            const phrase = kind === 'quickPhrases';
            const panel = document.querySelector(phrase ? '.outlook-quick-phrases' : '.outlook-subject-preset-bar');
            if (panel) panel.outerHTML = phrase ? this.getOutlookAssistQuickPhrasesHtml() : this.getOutlookAssistSubjectPresetsHtml();
        },

        renderOutlookAssistQuickPhrases() {
            this.captureOutlookEditorForms();
            this.refreshOutlookLibrary('quickPhrases');
        },

        selectOutlookShortcut(kind, index) {
            const list = this.getOutlookAssistState()[kind];
            if (!list[index]) return;
            this.captureOutlookEditorForms();
            this.outlookEditorTools()[kind].target = this.outlookLibraryLabel(kind, list[index]);
            this.refreshOutlookLibrary(kind);
            document.querySelector('[data-library-editor="' + kind + '"]')?.focus();
        },

        cancelOutlookShortcutEdit(button) {
            const el = button.parentElement.querySelector('[data-library-editor]');
            const section = this.outlookEditorTools()[el.dataset.libraryEditor];
            if (el.value !== section.target && !confirm('編集した内容を破棄しますか？')) return;
            section.drafts.delete(section.target);
            section.target = '';
            this.refreshOutlookLibrary(el.dataset.libraryEditor);
        },

        async saveOutlookShortcut(kind) {
            const field = document.querySelector('[data-library-editor="' + kind + '"]');
            if (!field || this._outlookSharedBusy) return false;
            const tools = this.outlookEditorTools()[kind];
            const target = tools.target;
            const text = normalizePlainText(field.value).replace(/\n+/g, ' ').trim();
            if (!text) return this.showToast('登録する内容を入力してください。', 'warning');
            const context = this.outlookSharedContext();
            const labels = context.state[kind].map(item => this.outlookLibraryLabel(kind, item));
            const idx = target ? labels.indexOf(target) : -1;
            if (target && (idx < 0 || labels.lastIndexOf(target) !== idx)) {
                this.showToast('編集元を特定できません。登録を確認してください。', 'warning');
                return false;
            }
            if (labels.some((v, i) => i !== idx && outlookKey(v) === outlookKey(text))) {
                this.showToast('同じ内容がすでに登録されています。', 'warning');
                return false;
            }
            const saved = await this.saveOutlookSharedChange(context, () => {
                const list = context.state[kind];
                const record = kind === 'quickPhrases' ? { text, visible: list[idx]?.visible !== false } : text;
                if (idx < 0) list.push(record);
                else list[idx] = record;
            });
            if (!saved) return false;
            tools.drafts.delete(target);
            tools.target = '';
            this.refreshOutlookLibrary(kind);
            this.showToast(kind === 'quickPhrases' ? TXT.phraseSaved : TXT.presetSaved, 'success');
            return true;
        },

        editOutlookAssistQuickPhrase(index) {
            this.selectOutlookShortcut('quickPhrases', index);
        },

        saveOutlookAssistQuickPhrase() {
            return this.saveOutlookShortcut('quickPhrases');
        },
        toggleOutlookAssistQuickPhraseVisible(index) {
            const state = this.getOutlookAssistState();
            const phrases = state.quickPhrases || [];
            if (index < 0 || index >= phrases.length) return;
            phrases[index].visible = phrases[index].visible === false;
            state.quickPhrases = phrases;
            store.save();
            this.renderOutlookAssistQuickPhrases();
        },

        toggleOutlookAssistHiddenQuickPhrasesPanel() {
            this._outlookAssistShowHiddenQuickPhrases = !this._outlookAssistShowHiddenQuickPhrases;
            this.renderOutlookAssistQuickPhrases();
        },

        restoreOutlookAssistQuickPhrase(index) {
            const state = this.getOutlookAssistState();
            const phrases = state.quickPhrases || [];
            if (index < 0 || index >= phrases.length) return;
            phrases[index].visible = true;
            state.quickPhrases = phrases;
            this._outlookAssistShowHiddenQuickPhrases = false;
            store.save();
            this.renderOutlookAssistQuickPhrases();
        },

        deleteOutlookAssistQuickPhrase(index) {
            return this.deleteOutlookLibraryItem('quickPhrases', index);
        },

        addOutlookAssistSubjectPreset(prefix) {
            const input = document.getElementById('outlook-assist-subject');
            if (!input) return;
            const text = normalizePlainText(prefix || '').replace(/\n+/g, ' ').trim();
            if (!text) return;
            const current = input.value.trim();
            input.value = current.startsWith(text) ? current : `${text}${current ? ' ' : ''}${current}`;
            this.saveOutlookAssistDraftFromForm();
            input.focus();
            this.showToast(TXT.prefixAdded, 'success');
        },

        editOutlookAssistSubjectPreset(index) {
            this.selectOutlookShortcut('subjectPresets', index);
        },

        saveOutlookAssistSubjectPreset() {
            return this.saveOutlookShortcut('subjectPresets');
        },

        deleteOutlookAssistSubjectPreset(index) {
            return this.deleteOutlookLibraryItem('subjectPresets', index);
        },

        saveOutlookAssistDraftFromForm(options = {}) {
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            if (!worker || this._outlookAssistImporting) return false;
            const previous = this.getCurrentOutlookAssistDraft();
            const form = document.getElementById('outlook-assist-main')?.dataset;
            if (!form || form.draftWorker !== worker || form.draftPageId !== previous.pageId ||
                form.draftDepartment !== String(store.data.currentDepartmentId)) return false;
            const pageTitleInput = normalizePlainText(getFieldValue('outlook-assist-page-title')).replace(/\n+/g, ' ').trim();
            const subjectInput = normalizePlainText(getFieldValue('outlook-assist-subject')).replace(/\n+/g, ' ');
            const pageTitleLocked = !!document.getElementById('outlook-assist-page-title-lock')?.checked;
            const pageColorInput = normalizeOutlookAssistTemplateColor(document.getElementById('outlook-assist-page-color')?.value || '');
            const previousPageTitle = String(previous.pageTitle || '').trim();
            const previousSubject = String(previous.subject || '').trim();
            const shouldAutoPageTitle = !pageTitleLocked && (!pageTitleInput || (pageTitleInput === previousPageTitle && previousPageTitle === previousSubject));
            const nextDraft = {
                pageTitle: shouldAutoPageTitle ? subjectInput.trim() : pageTitleInput,
                pageTitleLocked,
                pageColor: pageColorInput === '#ffffff' ? '' : pageColorInput,
                to: this.readOutlookAssistRecipientField('to', previous),
                cc: this.readOutlookAssistRecipientField('cc', previous),
                bcc: this.readOutlookAssistRecipientField('bcc', previous),
                subject: subjectInput,
                ...Object.fromEntries(INSERTS.map(slot => [slot.value,
                    normalizePlainText(getFieldValue(slot.input)).replace(/\n+/g, ' ')])),
                ...this.outlookTemplateInsertNames(previous),
                ...readBodyLayout(document.getElementById('outlook-assist-body')),
                partMail: previous.partMail,
                mailStatus: previous.mailStatus, replyDue: previous.replyDue, sentDateText:previous.sentDateText,
                reminderFor:previous.reminderFor, reminderRevision:previous.reminderRevision, quoteAnswers:previous.quoteAnswers,
                quoteCancellations:previous.quoteCancellations, quoteSourceId:previous.quoteSourceId, reminderSourceId:previous.reminderSourceId, mailSourceId:previous.mailSourceId,
                wrapAt: options.wrapAt ?? previous.wrapAt,
                autoWrap: !!document.getElementById('outlook-assist-auto-wrap')?.checked,
                mergeWrap: !!document.getElementById('outlook-assist-merge-wrap')?.checked,
                updatedAt: new Date().toISOString()
            };
            if (shouldAutoPageTitle && pageTitleInput !== nextDraft.pageTitle) {
                document.getElementById('outlook-assist-page-title').value = nextDraft.pageTitle;
            }
            const editable = [...MAIL_FIELDS, ...INSERTS.map(slot => slot.value), 'pageTitle', 'pageTitleLocked', 'pageColor', 'autoWrap', 'mergeWrap', 'wrapAt'];
            if (editable.every(field => (previous[field] ?? '') === (nextDraft[field] ?? '')) &&
                !!previous.manualLayout === !!nextDraft.manualLayout &&
                INSERTS.every(slot => insertName(previous, slot) === insertName(nextDraft, slot))) nextDraft.updatedAt = previous.updatedAt;
            this.setCurrentOutlookAssistDraft(nextDraft);
            clearTimeout(this._outlookAssistSaveTimer);
            this.renderOutlookAssistPreview();
            if (MAIL_FIELDS.some(k => previous[k] !== nextDraft[k]) || changedInsert(previous, nextDraft)) {
                this.renderOutlookOrderWarning(this.getCurrentOutlookAssistDraft());
            }
            this.renderOutlookAssistCopyChecklist();
            this.renderOutlookAssistAssistPanels();
            this._outlookAssistSaveTimer = setTimeout(() => {
                store.save();
                this.renderOutlookAssistWorkers();
            }, 250);
            return true;
        },

        getOutlookAssistCopyValues(draft = this.getCurrentOutlookAssistDraft(), plan = this.getOutlookAssistRecipientPlan(draft)) {
            const apply = text => this.applyOutlookAssistVariables(text, draft);
            if (plan.blocked.length) return {to:'',cc:'',bcc:'',subject:'',body:''};
            const body = apply(draft.body);
            return {
                to: plan.groups.to.join('; '),
                cc: plan.groups.cc.join('; '),
                bcc: plan.groups.bcc.join('; '),
                subject: apply(draft.subject),
                body: draft.autoWrap && !draft.manualLayout && body !== draft.body
                    ? layoutOutlookText(apply(originalLines(draft)), draft.wrapAt).body : body
            };
        },

        buildOutlookAssistCopyText(values = this.getOutlookAssistCopyValues()) {
            // BCC is a separate private transfer. Never concatenate it into pasteable mail text.
            return [
                values.to ? TXT.mailTo + values.to : '',
                values.cc ? TXT.mailCc + values.cc : '',
                values.subject ? TXT.mailSubject + values.subject : '',
                values.body ? '\n' + values.body : ''
            ].filter(Boolean).join('\n');
        },

        async copyOutlookAssistText(text) {
            if (!text?.trim()) return false;
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch {
                const temp = document.createElement('textarea');
                const previous = document.activeElement;
                try {
                    temp.value = text;
                    temp.readOnly = true;
                    temp.style.cssText = 'position:fixed;left:-9999px;top:0';
                    document.body.appendChild(temp);
                    temp.select();
                    return document.execCommand('copy') === true;
                } catch {
                    return false;
                } finally {
                    temp.remove();
                    if (previous?.isConnected && document.activeElement !== previous) previous.focus({ preventScroll: true });
                }
            }
        },

        renderOutlookOrderWarning(draft) {
            const banner = document.getElementById('outlook-order-warning');
            let warnings = [];
            try {
                warnings = this.outlookPartMailWarnings(draft);
                if (draft.partMail) {
                    const n = waitingDuplicates(draft, waitingInquiries(this));
                    if (n) warnings.unshift(duplicateNotice(n));
                }
            } catch {
                if (draft.partMail || this.isOutlookQuote(draft) || /^【納期確認】/.test(draft.subject)) warnings = ['発注内容と連絡先を照合できません。'];
            }
            if (banner) {
                const stale = !!this.outlookReminderIssue(draft);
                banner.dataset.stale = String(stale);
                banner.hidden = !warnings.length;
                banner.replaceChildren();
                if (warnings.length) {
                    const title = document.createElement('strong');
                    title.textContent = stale ? '催促メールの更新が必要です' : draft.partMail ? '部品管理の最新情報を確認してください' : '下書きの内容を確認してください';
                    const list = document.createElement('ul');
                    for (const warning of warnings) {
                        const li = document.createElement('li');
                        li.textContent = warning;
                        list.appendChild(li);
                    }
                    banner.append(title, list);
                }
            }
            return warnings;
        },
        copyOutlookAssistAll() {
            return this.copyOutlookAssistField('all');
        },

        async copyOutlookAssistField(field) {
            const all = field === 'all';
            if ((!all && !MAIL_FIELDS.includes(field)) || !this.saveOutlookAssistDraftFromForm()) return false;
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            let draft = this.getCurrentOutlookAssistDraft();
            let plan = this.getOutlookAssistRecipientPlan(draft);
            const requested = all ? ['to', 'cc', 'subject', 'body'] : [field];
            // A confirmed check is independent of later questions or clipboard
            // permission. Editing its field invalidates only that check.
            const check = (notices, message) => {
                const flags = this.getOutlookAssistCopyStatus();
                const accepted = confirm(message);
                updateNotices(flags,Object.keys(notices),accepted);
                return accepted;
            };
            const stale = this.outlookReminderIssue(draft);
            if (stale) {
                this.showToast(stale,'warning');
                return false;
            }
            const unknown = plan.blocked[0] || unknownOutlookInsert(draft, requested);
            if (unknown) {
                this.showToast(unknown.message, 'warning');
                if (state.bodyTopCollapsed && (unknown.slot || unknown.field !== 'body')) this.toggleOutlookAssistBodyTop();
                if (unknown.slot?.n > 1) document.getElementById('outlook-more-inserts').open = true;
                document.getElementById(unknown.slot?.input || 'outlook-assist-' + unknown.field)?.focus();
                return false;
            }
            const missing = INSERTS.find(slot => insertUsed(draft, slot, requested) && !String(draft[slot.value] || '').trim());
            if (missing) {
                this.showToast(this.getOutlookAssistMissingInsertWarning(draft, requested), 'warning');
                if (state.bodyTopCollapsed) this.toggleOutlookAssistBodyTop();
                if (missing.n > 1) document.getElementById('outlook-more-inserts').open = true;
                document.getElementById(missing.input)?.focus();
                return false;
            }
            if (all || RECIPIENT_FIELDS.includes(field)) {
                const updated = this.reviewOutlookOldAddresses(draft, plan, requested.filter(k => RECIPIENT_FIELDS.includes(k)));
                if (!updated) return false;
                if (updated !== draft) {
                    draft = updated;
                    plan = this.getOutlookAssistRecipientPlan(draft);
                }
                if (plan.conflicts.length) {
                    this.showToast('BCCと宛先・CCが重複しています。どちらか一方から外してください。', 'warning');
                    return false;
                }
                if (plan.copies.length && (all || field === 'to' || field === 'cc')) {
                    if (state.bodyTopCollapsed) this.toggleOutlookAssistBodyTop();
                    this.showToast('宛先とCCが重複しています。移動先のボタンで1つにまとめてください。', 'warning');
                    return false;
                }
                if (requested.some(k => plan.groups[k]?.some(item => !/[@＠]/.test(item)))) {
                    if (state.bodyTopCollapsed) this.toggleOutlookAssistBodyTop();
                    this.showToast('未確定の宛先があります。候補を選ぶかメールアドレスを入力してください。', 'warning');
                    document.querySelector('[data-outlook-name-choice]')?.focus();
                    return false;
                }
                const invalid = requested.some(k => plan.groups[k]?.some(item => !looksLikeOutlookEmail(item)));
                if (invalid && !confirm('形式が不正なアドレスか、宛先帳で確認できない名前があります。そのままコピーしますか？')) return false;
                const sharing = field === 'bcc' ? {} : visibleNotices(this,draft,plan.groups,field);
                if (Object.keys(sharing).length) {
                    const label = this.outlookContactLabels();
                    const addresses = plan.groups.to.map((address, i) => (i + 1) + '. ' + label(address, true));
                    if (sharing.company || sharing.domain) addresses.push(...plan.groups.cc.map(address => 'CC　' + label(address,true)));
                    const notice = Object.values(sharing).join('');
                    if (!check(sharing,notice + '受信者同士にアドレスが表示されます。\n\n' +
                        addresses.join('\n') + '\n\n' + (all ? '全文' : recipientFieldName(field)) + 'をコピーしますか？')) return false;
                }
                if (all && !plan.groups.to.length) {
                    if (!confirm(TXT.copyWithRecipientIssues + '\n' + this.getOutlookAssistRecipientIssues(draft).join('\n'))) return false;
                }
            }
            const changes = this.renderOutlookOrderWarning(draft);
            if (changes.length && !confirm((draft.partMail ? '部品管理の最新情報を確認してください。' : '下書きの内容を確認してください。') + '\n\n' +
                changes.slice(0, 6).join('\n') + (changes.length > 6 ? '\nほか' + (changes.length - 6) + '件' : '') +
                '\n\n元の下書きの内容でコピーしますか？')) return false;
            const copiedDay = copyDateKey();
            const values = this.getOutlookAssistCopyValues(draft, plan);
            const text = all ? this.buildOutlookAssistCopyText(values) : values[field];
            if (!text.trim()) {
                this.showToast('コピーする内容がありません。', 'warning');
                return false;
            }
            if (all) {
                const missing = [!values.subject.trim() && '件名', !values.body.trim() && '本文'].filter(Boolean);
                if (missing.length && !confirm(missing.join('と') + 'が空欄です。このまま全文をコピーしますか？')) return false;
            }
            if (all || field === 'body' || field === 'subject') {
                const plain = field === 'subject' ? '' : this.applyOutlookAssistVariables(originalLines(draft), draft);
                const exposure = bccInMailText(plan.groups, field === 'body' ? '' : values.subject, plain);
                if (exposure && !confirm(exposure + '\n\nこのままコピーしますか？')) return false;
                const attachments = attachmentNotices(values.subject,plain);
                const mentions = Object.values(attachments);
                if (mentions.length && !check(attachments,'添付の確認\n\n' + mentions.join('\n') +
                    '\nOutlookで必要なファイルを添付してください。\n\nコピーを続けますか？')) return false;
            }
            const sourceSession = this._outlookAssistTemplateSession || null;
            const position = this.getOutlookAssistDraftPageIndex(worker) + 1;
            const copied = await this.copyOutlookAssistText(text);
            if (!copied) {
                this.showToast('コピーできませんでした。ブラウザーの許可を確認し、再試行してください。', 'error');
                return false;
            }
            // Clipboard permission can resolve after a page switch, edit, or deletion.
            const removedDuringCopy = [];
            let saveFailed = false;
            if (state === this.getOutlookAssistState()) {
                const session = this._outlookAssistTemplateSession;
                const editing = sourceSession && session === sourceSession && session.draft.pageId === draft.pageId;
                const page = sourceSession ? (editing && session.draft) :
                    state.draftPagesByWorker[worker]?.find(p => p.pageId === draft.pageId);
                if (page) {
                    const flags = editing ? session.flags : (state.copyStatus[pageStatusKey(worker, page)] ||= {});
                    for (const key of requested) {
                        // Empty fields on a full copy are a baseline too. Reconcile even
                        // when the user filled one in while permission was pending.
                        if (textFields.includes(key)) {
                            const blank = !values[key].trim();
                            setTextMarker(flags,'emptyText',key,blank);
                            if (blank) {
                                flags[key] = false;
                                setTextMarker(flags,'changedText',key,!!page[key].trim());
                                continue;
                            }
                        }
                        if (RECIPIENT_FIELDS.includes(key)) {
                            markRecipientField(flags,'copiedEmpty',key,!values[key]);
                            if (!values[key]) markRecipientField(flags,'addedRecipients',key,false);
                        }
                        if (RECIPIENT_FIELDS.includes(key) && (page[key] !== draft[key] || changedInsert(draft,page,key))) {
                            const latest = this.getOutlookAssistRecipientPlan(page).groups;
                            if (trackCopiedRecipientChange(flags,key,plan.groups[key],latest[key]))
                                removedDuringCopy.push(recipientFieldName(key));
                            continue;
                        }
                        if (!values[key]) continue;
                        if (page[key] !== draft[key] || changedInsert(draft, page, key) ||
                            (key === 'body' && (page.autoWrap !== draft.autoWrap || page.wrapAt !== draft.wrapAt ||
                                !!page.manualLayout !== !!draft.manualLayout)) ||
                            (!draft.sentDateText && dateVariable.test(draft[key]) && copiedDay !== copyDateKey())) {
                            invalidateCopy(flags,key,true);
                            continue;
                        }
                        if (!draft.sentDateText && dateVariable.test(draft[key])) (flags.dates ||= {})[key] = copiedDay;
                        flags[key] = true;
                        if (textFields.includes(key)) setTextMarker(flags,'changedText',key,false);
                        if (RECIPIENT_FIELDS.includes(key)) {
                            for (const marker of ['editedRecipients','addedRecipients','copiedEmpty'])
                                markRecipientField(flags,marker,key,false);
                        }
                    }
                    this.recordOutlookAssistInsertHistory(draft, worker, requested);
                    if (state.selectedWorker === worker && this.currentView === 'outlookAssist') {
                        this.renderOutlookInsertHistory();
                        this.renderOutlookAssistCopyChecklist();
                        this.renderOutlookAssistAssistPanels();
                    }
                    try { await store.save(); }
                    catch { saveFailed = true; }
                }
            }
            // The user may also leave during the save. Never identify another
            // employee's message by subject, recipient or inserted text in a toast.
            const labels = { all: '全文', to: '宛先', cc: 'CC', bcc: 'BCC', subject: '件名', body: '本文' };
            const notices = [];
            const sameWorker = state === this.getOutlookAssistState() && state.selectedWorker === worker;
            const current = sameWorker && this.currentView === 'outlookAssist' &&
                (this._outlookAssistTemplateSession || null) === sourceSession && this.getCurrentOutlookAssistDraft();
            if (!current || current.pageId !== draft.pageId) {
                const source = !sameWorker ? '社員・部署を切り替える前のメール' :
                    sourceSession ? '切り替え前のテンプレート' : '切り替え前の下書き（開始時の' + position + 'ページ目）';
                notices.push(source + 'の' + labels[field] + 'をコピーしました。貼り付ける前に内容を確認してください。');
            } else if (!removedDuringCopy.length) {
                const latest = this.getOutlookAssistCopyValues(current);
                if (requested.some(k => latest[k] !== values[k]))
                    notices.push('コピー中に内容が変わりました。変更前の' + labels[field] + 'がコピーされています。再コピーしてください。');
            }
            if (removedDuringCopy.length && sameWorker)
                notices.push('コピー中に' + removedDuringCopy.join('・') + 'から外したアドレスがコピーされました。貼り付ける前に宛先を確認してください。');
            if (saveFailed) notices.push('コピーはできましたが、コピー状態を保存できませんでした。');
            if (notices.length) {
                this.showToast(notices.join(' '),'warning');
                return true;
            }
            this.showToast(`${labels[field]}をコピーしました${all && values.bcc ? '（BCCは別にコピーしてください）' : ''}`, 'success');
            return true;
        },

        applyOutlookAssistInsertHistory(value, number = 1) {
            const slot = INSERTS[number - 1];
            const input = slot && document.getElementById(slot.input);
            if (!input) return;
            const label = insertName(this.getCurrentOutlookAssistDraft(),slot);
            if (!this.outlookHistoryEntries().some(row => row.n === number && row.label === label && row.value === value)) return;
            input.value = value;
            this.saveOutlookAssistDraftFromForm();
            this.toggleOutlookInsertHistory(0);
            input.focus({ preventScroll:true });
        },

        outlookAddressComparison(before, after) {
            const label = this.outlookContactLabels();
            const safe = value => this.escapeHtml(String(value || ''));
            const mail = (type, caption, entry) => `<li class="is-${type}"><b>${caption}</b> ${safe(label(entry, true))}</li>`;
            return RECIPIENT_FIELDS.map(key => {
                const prev = new Set(before[key].map(outlookKey));
                const added = new Set(after[key].map(outlookKey));
                const rows = after[key].map(item => prev.has(outlookKey(item))
                    ? mail('same', '維持', item) : mail('added', '＋追加', item));
                for (const address of before[key]) {
                    if (!added.has(outlookKey(address))) rows.push(mail('removed', '−削除', address));
                }
                return `<section><h4>${key === 'to' ? '宛先' : key.toUpperCase()} <small>反映後 ${after[key].length}件</small></h4>
                    <ul>${rows.join('') || '<li>なし</li>'}</ul></section>`;
            }).join('');
        },

        saveOutlookAssistRecipientSet() {
            if (!this.saveOutlookAssistDraftFromForm()) return;
            const context = this.outlookSharedContext();
            const { state } = context;
            const draft = this.getCurrentOutlookAssistDraft();
            const input = document.getElementById('outlook-recipient-set-name');
            const name = String(input?.value || '').trim();
            if (!name) return this.showToast(TXT.recipientSetName, 'warning');
            const matches = state.recipientSets.filter(set => outlookKey(set.name) === outlookKey(name));
            if (matches.length > 1) return this.showToast('同じ名前の宛先セットが複数あります。別の名前で登録してください。', 'warning');
            const existing = matches[0];
            const record = { id: existing?.id || newOutlookRecordId('rcpt'), name,
                to: draft.to || '', cc: draft.cc || '', bcc: draft.bcc || '', updatedAt: new Date().toISOString() };
            const { groups: after, conflicts, copies, blocked, invalid } = this.getOutlookAssistRecipientPlan(record);
            if (blocked.length) return this.showToast(blocked[0].message,'warning');
            if (copies.length) {
                this.showToast('宛先とCCが重複しています。「宛先へ」か「CCへ」で1つにまとめてから保存してください。','warning');
                const button = [...document.querySelectorAll('[data-mail-from="cc"][data-mail-to="to"]')]
                    .find(b => copies.some(email => outlookKey(email) === outlookKey(b.dataset.email)));
                (button || document.getElementById('outlook-assist-cc'))?.focus();
                return;
            }
            if (!RECIPIENT_FIELDS.some(k => after[k].length)) return this.showToast('宛先・CC・BCCのいずれかを入力してください。', 'warning');
            if (conflicts.length) return this.showToast('BCCと重複している宛先を確認してください。', 'warning');
            if (invalid.length) return this.showToast('宛先を確認してからセットを登録してください。', 'warning');
            const save = async () => {
                if (!await this.saveOutlookSharedChange(context, () => {
                    if (existing) Object.assign(existing, record);
                    else state.recipientSets.push(record);
                })) return false;
                input.value = '';
                this.renderOutlookAssist();
                this.showToast('宛先セット「' + name + '」を保存しました。', 'success');
                return true;
            };
            if (!existing) return save();
            const before = this.getOutlookAssistRecipientPlan(existing).groups;
            const dialog = document.createElement('dialog');
            dialog.id = 'outlook-set-overwrite';
            dialog.className = 'outlook-review';
            dialog.setAttribute('aria-labelledby', 'outlook-set-question');
            dialog.innerHTML = `
                <header><small>共有の宛先セット</small>
                    <h3 id="outlook-set-question">「${this.escapeHtml(existing.name)}」を上書きしますか？</h3></header>
                <div class="outlook-review-content">
                    <h4>登録済みの宛先からの変更</h4>
                    <div class="outlook-review-fields">${this.outlookAddressComparison(before, after)}</div>
                    <p>別のセットにするには、キャンセルして名前を変えてください。</p>
                </div>
                <footer>
                    <button type="button" class="secondary-btn" value="cancel" autofocus>キャンセル</button>
                    <button type="button" class="primary-btn" value="apply">上書き保存</button>
                </footer>`;
            dialog.onclose = () => dialog.remove();
            dialog.querySelector('footer').onclick = event => {
                const button = event.target.closest('button');
                if (!button || !dialog.open) return;
                dialog.close();
                dialog.remove();
                if (button.value === 'apply') save();
            };
            document.body.appendChild(dialog);
            dialog.showModal();
        },

        applyOutlookAssistRecipientSet(id) {
            this.reviewOutlookRecipients('recipientSets', id);
        },

        commitOutlookRecipientSet(id) {
            const state = this.getOutlookAssistState();
            const set = (state.recipientSets || []).find(item => item.id === id);
            const worker = state.selectedWorker;
            if (!set || !worker) return;
            const draft = this.getCurrentOutlookAssistDraft();
            const next = this.outlookDraftWithSelection(draft, set, false);
            if (RECIPIENT_FIELDS.some(k => next[k] !== draft[k])) this.beginOutlookMailChange('宛先セットの適用', next, null, {recipientsOnly:true});
            this.setCurrentOutlookAssistDraft({ ...next, updatedAt: new Date().toISOString() });
            const status = this.getOutlookAssistCopyStatus(worker);
            status.to = false;
            status.cc = false;
            status.bcc = false;
            store.save();
            this.renderOutlookAssist();
        },

        outlookSharedDeletions() {
            const state = this.getOutlookAssistState();
            this._outlookSharedTrash ||= new WeakMap();
            if (!this._outlookSharedTrash.has(state)) this._outlookSharedTrash.set(state, new Map());
            const workers = this._outlookSharedTrash.get(state);
            if (!workers.has(state.selectedWorker)) workers.set(state.selectedWorker, []);
            return workers.get(state.selectedWorker);
        },

        outlookSharedUndoHtml() {
            const last = this.outlookSharedDeletions().at(-1);
            if (!last) return '';
            return `<div class="outlook-shared-undo" role="status">
                <span>${this.escapeHtml(last.label)}を削除しました。</span>
                <button type="button" class="secondary-btn" data-undo-address onclick="app.undoOutlookSharedDeletion()">削除を取り消す</button>
                <button type="button" class="icon-btn" aria-label="この削除履歴を閉じる" onclick="app.dismissOutlookSharedDeletion()">×</button>
            </div>`;
        },

        dismissOutlookSharedDeletion() {
            this.outlookSharedDeletions().pop();
            this.renderOutlookAssist();
        },

        async deleteOutlookSharedItem(item, note, remove) {
            const context = this.outlookSharedContext();
            if (!confirm('共有の' + item.label + 'を削除しますか？\n' + note)) return false;
            if (!await this.saveOutlookSharedChange(context, remove)) return false;
            const stack = this.outlookSharedDeletions();
            stack.push(item);
            if (stack.length > 10) stack.shift();
            if (item.kind === 'group') {
                this._outlookAssistManagingGroup = '';
                const input = document.getElementById('outlook-address-group');
                if (input && !this._outlookAssistEditingRecipientContactId && input.value === item.name) input.value = '';
            }
            if (item.kind === 'recipientContacts' && this._outlookAssistEditingRecipientContactId === item.record.id) {
                this._outlookAssistEditingRecipientContactId = '';
            }
            this.renderOutlookAssist();
            this.showToast(item.label + 'を削除しました。', 'info');
            return true;
        },

        async undoOutlookSharedDeletion() {
            const stack = this.outlookSharedDeletions();
            const item = stack.at(-1);
            if (!item) return;
            const context = this.outlookSharedContext();
            const { state } = context;
            let restore;
            if (item.kind === 'group') {
                const byId = new Map(state.recipientContacts.map(c => [c.id, c]));
                const members = item.members.map(({ id }) => byId.get(id));
                if (state.recipientContacts.some(c => c.groups.includes(item.name))) {
                    return this.showToast('同名のグループが登録されています。現在の登録を残しました。', 'warning');
                }
                if (members.some((c,i) => !c || c.email !== item.members[i].email || c.groups.length >= 7)) {
                    return this.showToast('元の連絡先または所属の上限を確認してください。グループはまだ復元していません。', 'warning');
                }
                restore = () => {
                    members.forEach((c, i) => {
                        c.groups.splice(item.members[i].position, 0, item.name);
                        c.group = c.groups[0];
                        c.updatedAt = new Date().toISOString();
                    });
                    if (item.color) state.recipientGroupColors[item.name] = item.color;
                    this.touchOutlookAssistRecipientGroup(item.name);
                };
            } else {
                const list = state[item.kind];
                const exists = list.some(x => x.id === item.record.id || (item.kind === 'recipientSets'
                    ? outlookKey(x.name) === outlookKey(item.record.name)
                    : outlookKey(x.email) === outlookKey(item.record.email) && !item.aliases.includes(x.id)));
                if (exists) return this.showToast('同じ名前またはアドレスが登録されています。現在の登録を残しました。', 'warning');
                const checked = this.reviewRestoredRecipients(item.record, item.recipients);
                if (!checked) return;
                restore = () => {
                    list.splice(Math.min(item.index, list.length), 0, checked);
                    if (item.kind === 'recipientContacts') this.touchOutlookAssistRecipientGroups(item.record.groups);
                };
            }
            if (!await this.saveOutlookSharedChange(context, restore)) return false;
            stack.pop();
            this.renderOutlookAssist();
            this.showToast(item.label + 'を復元しました。', 'success');
            return true;
        },

        deleteOutlookAssistRecipientSet(id) {
            const state = this.getOutlookAssistState();
            const index = state.recipientSets.findIndex(x => x.id === id);
            if (index < 0) return;
            const record = state.recipientSets[index];
            return this.deleteOutlookSharedItem({
                kind: 'recipientSets', record, index, label: '宛先セット「' + record.name + '」',
                recipients: this.rememberOutlookRecipients(record)
            }, '宛先帳の連絡先は残ります。', () => state.recipientSets.splice(index, 1));
        },

        openOutlookAssistAddressBook(mode = 'manage', target = 'to') {
            this._outlookAssistAddressBookOpen = true;
            this._outlookAssistAddressBookMode = mode;
            this._outlookAssistAddressBookTarget = ['to', 'cc', 'bcc'].includes(target) ? target : 'to';
            this.renderOutlookAssist();
        },

        closeOutlookAssistAddressBook() {
            this._outlookAssistAddressBookOpen = false;
            this._outlookAssistEditingRecipientContactId = '';
            this._outlookAssistManagingGroup = '';
            this._outlookAssistAddressBookQuery = '';
            this.renderOutlookAssist();
        },

        filterOutlookAssistAddressBook(query) {
            this._outlookAssistAddressBookQuery = String(query || '');
            // Keep the search element, IME session and unfinished contact form mounted.
            const list = document.querySelector('#outlook-assist-main .outlook-address-list');
            if (list) list.innerHTML = this.outlookAddressRows();
        },

        touchOutlookAssistRecipientGroup(group) {
            const state = this.getOutlookAssistState();
            const key = String(group || TXT.noGroup).trim() || TXT.noGroup;
            state.recipientGroupUpdatedAt[key] = new Date().toISOString();
        },

        touchOutlookAssistRecipientGroups(groups) {
            const items = normalizeOutlookAssistGroups(groups);
            (items.length ? items : [TXT.noGroup]).forEach(group => this.touchOutlookAssistRecipientGroup(group));
        },

        editOutlookAssistRecipientContact(id) {
            const contact = this.getOutlookAssistState().recipientContacts.find(item => item.id === id);
            if (!contact) return;
            this._outlookAssistEditingRecipientContactId = id;
            this.renderOutlookAssist();
            setTimeout(() => document.getElementById('outlook-address-family')?.focus(), 0);
        },

        clearOutlookAssistRecipientContactEdit() {
            this.discardOutlookContactFields();
        },

        openOutlookAssistGroupManager(group) {
            this._outlookAssistManagingGroup = String(group || '').trim();
            this.renderOutlookAssist();
        },

        prepareOutlookAssistNewContactForGroup(group) {
            const groupName = String(group || '').trim();
            if (!groupName || groupName === TXT.noGroup) return;
            this._outlookAssistEditingRecipientContactId = '';
            this._outlookAssistManagingGroup = groupName;
            this.renderOutlookAssist();
            setTimeout(() => {
                const groupInput = document.getElementById('outlook-address-group');
                if (groupInput && !groupInput.value) groupInput.value = groupName;
                document.getElementById('outlook-address-family')?.focus();
            }, 0);
        },

        addOutlookAssistContactToGroup(id, group) {
            const state = this.getOutlookAssistState();
            const contact = state.recipientContacts.find(item => item.id === id);
            const groupName = String(group || '').trim();
            if (!contact || !groupName || groupName === TXT.noGroup) return;
            const groups = normalizeOutlookAssistGroups(contact.groups || contact.group);
            if (groups.includes(groupName)) return;
            if (groups.length >= 7) return this.showToast(TXT.groupLimit, 'warning');
            groups.push(groupName);
            contact.groups = groups;
            contact.group = groups[0] || '';
            contact.updatedAt = new Date().toISOString();
            this.touchOutlookAssistRecipientGroup(groupName);
            store.save();
            this.showToast(TXT.groupUpdated, 'success');
            this.renderOutlookAssist();
        },

        removeOutlookAssistContactFromGroup(id, group) {
            const state = this.getOutlookAssistState();
            const contact = state.recipientContacts.find(item => item.id === id);
            const groupName = String(group || '').trim();
            if (!contact || !groupName || groupName === TXT.noGroup) return;
            const groups = normalizeOutlookAssistGroups(contact.groups || contact.group).filter(item => item !== groupName);
            contact.groups = groups;
            contact.group = groups[0] || '';
            contact.updatedAt = new Date().toISOString();
            this.touchOutlookAssistRecipientGroup(groupName);
            store.save();
            this.showToast(TXT.groupUpdated, 'info');
            this.renderOutlookAssist();
        },

        outlookSharedContext() {
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            const draft = this.getCurrentOutlookAssistDraft();
            const shared = this.outlookSharedSnapshot(state);
            const stillCurrent = () => {
                if (state !== this.getOutlookAssistState() || worker !== state.selectedWorker ||
                    shared !== this.outlookSharedSnapshot(state)) return false;
                const now = this.getCurrentOutlookAssistDraft();
                return now.pageId === draft.pageId && now.mailRevision === draft.mailRevision;
            };
            return { state, worker, stillCurrent };
        },

        async saveOutlookSharedChange(context, mutate) {
            const { state, stillCurrent } = context;
            if (this._outlookSharedBusy || this._outlookAssistImporting || !stillCurrent()) {
                this.showToast('宛先や下書きが変わりました。もう一度内容を確認してください。', 'warning');
                return false;
            }
            const data = store.data;
            const department = data.currentDepartmentId;
            const main = document.getElementById('outlook-assist-main');
            this._outlookSharedBusy = true;
            if (main) main.inert = true;
            try {
                await store.runAtomicSaveBatch(() => {
                    if (!stillCurrent()) throw Error('内容が変更されました');
                    mutate();
                });
                return state === this.getOutlookAssistState();
            } catch {
                // An atomic rollback recreates the department objects. Keep this editor and its undo lists attached.
                if (store.data === data && data.currentDepartmentId === department) {
                    const restored = this.getOutlookAssistState();
                    if (this._outlookAssistTemplateSession?.state === state) this._outlookAssistTemplateSession.state = restored;
                    if (main?.outlookState === state) main.outlookState = restored;
                    for (const memo of [this._outlookRemovedPages, this._outlookSharedTrash, this._outlookEditorTools]) {
                        if (memo?.has(state)) memo.set(restored, memo.get(state));
                    }
                }
                this.showToast('変更を保存できませんでした。入力内容と保存状態を確認してください。', 'error');
                return false;
            } finally {
                this._outlookSharedBusy = false;
                if (main) main.inert = false;
            }
        },

        outlookAddressPatchIssue(item, patch) {
            const plan = this.getOutlookAssistRecipientPlan({...item,...patch});
            if (plan.blocked.length) return plan.blocked[0].link ? 'メールリンクの指定を確認してください' : 'BCCの指定を確認してください';
            return plan.conflicts.length ? 'BCCと重複するため更新できません' : '';
        },
        outlookEmailReferences(previous, next) {
            const state = this.getOutlookAssistState();
            const rows = [];
            const replace = value => String(value || '').replace(
                /[<＜]([^<>＜＞]*)[>＞]|[^\s,，;；、<>＜＞@＠]*[@＠][^\s,，;；、<>＜＞]+/gu, (token, enclosed) => {
                    const raw = enclosed ?? token;
                    const address = raw.trim().replace(/^mailto:/i, '');
                    if (outlookKey(address) !== outlookKey(previous)) return token;
                    const start = (enclosed != null ? 1 : 0) + raw.lastIndexOf(address);
                    return token.slice(0, start) + next + token.slice(start + address.length);
                });
            const inspect = (kind, item, name, identifier) => {
                const patch = {};
                for (const key of RECIPIENT_FIELDS) {
                    const changed = replace(item[key]);
                    if (changed !== String(item[key] || '')) patch[key] = changed;
                }
                if (!Object.keys(patch).length) return;
                const fields = Object.keys(patch).map(k => k === 'to' ? '宛先' : k.toUpperCase());
                const archived = kind === 'page' && mailState(item) !== 'unsent';
                const note = archived ? MAIL_STATES[mailState(item)] + 'の控えは変更しません' :
                    this.outlookAddressPatchIssue(item,patch);
                rows.push({ kind, name, id: identifier, patch, original: Object.fromEntries(Object.keys(patch).map(k => [k, item[k]])),
                    revision: item.mailRevision, disabled:!!note, detail: fields.join('・'), note });
            };
            state.templates.forEach(x => inspect('templates', x, 'テンプレート　' + x.title, x.id));
            state.recipientSets.forEach(x => inspect('recipientSets', x, '宛先セット　' + x.name, x.id));
            this.getOutlookAssistDraftPages().forEach((x, i) => inspect('page', x,
                state.selectedWorker + ' の下書き ' + (i + 1) + '　' + this.outlookDraftPreview(x).title, x.pageId));
            return rows;
        },
        deleteOutlookAssistRecipientGroup(group) {
            const state = this.getOutlookAssistState();
            const groupName = String(group || '').trim();
            if (!groupName || groupName === TXT.noGroup) return;
            const affected = state.recipientContacts.filter(c => c.groups.includes(groupName));
            if (!affected.length) return;
            const members = affected.map(c => ({ id: c.id, email: c.email, position: c.groups.indexOf(groupName) }));
            return this.deleteOutlookSharedItem({
                kind: 'group', name: groupName, label: 'グループ「' + groupName + '」',
                members, color: state.recipientGroupColors[groupName]
            }, members.length + '人の所属を外します。連絡先自体は残ります。', () => {
                for (const contact of affected) {
                    contact.groups = contact.groups.filter(item => item !== groupName);
                    contact.group = contact.groups[0] || '';
                    contact.updatedAt = new Date().toISOString();
                }
                delete state.recipientGroupUpdatedAt[groupName];
                delete state.recipientGroupColors[groupName];
            });
        },

        saveOutlookAssistRecipientContact() {
            const state = this.getOutlookAssistState();
            const familyName = normalizePlainText(document.getElementById('outlook-address-family')?.value || '').replace(/\n+/g, ' ').trim();
            const givenName = normalizePlainText(document.getElementById('outlook-address-given')?.value || '').replace(/\n+/g, ' ').trim();
            const email = normalizePlainText(document.getElementById('outlook-address-email')?.value || '').replace(/\n+/g, ' ').trim();
            const groupText = normalizePlainText(document.getElementById('outlook-address-group')?.value || '').trim();
            const groups = normalizeOutlookAssistGroups(groupText);
            const note = normalizePlainText(document.getElementById('outlook-address-note')?.value || '').trim();
            if (!familyName) return this.showToast(TXT.familyRequired, 'warning');
            if (!email) return this.showToast(TXT.emailRequired, 'warning');
            if (!looksLikeOutlookEmail(email)) return this.showToast('メールアドレスの形式を確認してください。', 'warning');
            if (groupText.split(/[,\u3001;\n]+/).map(item => item.trim()).filter(Boolean).length > 7) return this.showToast(TXT.groupLimit, 'warning');
            const editingId = this._outlookAssistEditingRecipientContactId || '';
            const existing = state.recipientContacts.find(contact => contact.id === editingId);
            const duplicate = state.recipientContacts.some(c => c.id !== editingId && outlookKey(c.email) === outlookKey(email));
            if (duplicate && outlookKey(existing?.email) !== outlookKey(email)) return this.showToast(TXT.duplicateEmail, 'warning');
            const previousGroups = normalizeOutlookAssistGroups(existing?.groups || existing?.group);
            const record = {
                id: existing?.id || `addr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                familyName,
                givenName,
                email,
                group: groups[0] || '',
                groups,
                note,
                updatedAt: new Date().toISOString()
            };
            if (editingId && !existing) return this.showToast('編集元の連絡先が見つかりません。', 'warning');
            const form = document.querySelector('.outlook-address-form');
            if (form?.dataset.contact !== editingId) return this.showToast('連絡先を選び直してください。', 'warning');
            const conflicting = [...form.querySelectorAll('[data-original]')].some(el =>
                el.defaultValue !== el.dataset.original && el.value !== el.defaultValue);
            if (conflicting && !confirm('入力途中に登録内容が変わりました。入力中の内容を優先して更新しますか？')) return;
            const context = this.outlookSharedContext();
            const emailChanged = existing?.email && outlookKey(existing.email) !== outlookKey(record.email);
            const rows = emailChanged ? this.outlookEmailReferences(existing.email, record.email) : [];
            const commit = async selected => {
                const saved = await this.saveOutlookSharedChange(context, () => {
                    const pages = this.getOutlookAssistDraftPages();
                    for (const row of selected) {
                        const page = row.kind === 'page';
                        const target = page ? pages.find(x => x.pageId === row.id) : state[row.kind].find(x => x.id === row.id);
                        if (!target || (page && (mailState(target) !== 'unsent' || row.revision !== target.mailRevision))) throw Error('更新先が変わりました');
                        const issue = this.outlookAddressPatchIssue(target,row.patch);
                        if (issue) throw Error(issue);
                        if (page) {
                            const flags = state.copyStatus[pageStatusKey(context.worker, target)];
                            if (flags) for (const field of Object.keys(row.patch)) {
                                forgetNotices(flags,field);
                                if (flags[field] || markedRecipients(flags,'editedRecipients').includes(field))
                                    trackCopiedRecipientChange(flags,field,this.splitOutlookAssistRecipients(target[field]),
                                        this.splitOutlookAssistRecipients(row.patch[field]));
                            }
                            advanceMailRevision(target,target,Object.keys(row.patch).every(k => k === 'cc'));
                        }
                        Object.assign(target, row.patch, { updatedAt: record.updatedAt });
                    }
                if (emailChanged) {
                    const previous = Array.isArray(existing.previousEmails) ? existing.previousEmails : [];
                    record.previousEmails = this.normalizeOutlookAssistRecipientItems([...previous, existing.email])
                        .filter(address => outlookKey(address) !== outlookKey(record.email));
                    // Recheck unsent recipients across employees, keeping sent copies and their flags intact.
                    for (const [name, savedPages] of Object.entries(state.draftPagesByWorker)) {
                        if (!Array.isArray(savedPages)) continue;
                        for (const page of savedPages) {
                            const flags = page && state.copyStatus[pageStatusKey(name, page)];
                            if (!flags || mailState(page) !== 'unsent') continue;
                            for (const key of RECIPIENT_FIELDS) {
                                const current = this.applyOutlookAssistVariables(page[key], page);
                                if (this.splitOutlookAssistRecipients(current).some(address =>
                                    outlookKey(address) === outlookKey(existing.email))) {
                                    forgetNotices(flags,key);
                                    if (flags[key]) markRecipientField(flags,'editedRecipients',key,true);
                                    flags[key] = false;
                                }
                            }
                        }
                    }
                }
                if (existing) Object.assign(existing, record);
                    else state.recipientContacts.push(record);
                    this.touchOutlookAssistRecipientGroups(groups);
                    previousGroups.filter(group => !groups.includes(group)).forEach(group => this.touchOutlookAssistRecipientGroup(group));
                });
                if (!saved) return false;
                // If the selected template is open, update matching fields without overwriting unrelated edits.
                const session = this._outlookAssistTemplateSession;
                const edited = selected.find(row => row.kind === 'templates' && row.id === this._outlookAssistEditingTemplateId);
                if (session && edited) {
                    const draft = this.getCurrentOutlookAssistDraft();
                    const patch = {};
                    for (const key of Object.keys(edited.patch)) {
                        if (draft[key] === edited.original[key]) patch[key] = edited.patch[key];
                    }
                    if (!this.outlookAddressPatchIssue(draft,patch))
                        this.setCurrentOutlookAssistDraft({ ...draft, ...patch });
                }
                this._outlookAssistEditingRecipientContactId = '';
                this.outlookEditorTools().contacts.delete(editingId);
                form.reset();
                this.renderOutlookAssist();
                this.showToast(selected.length ? '連絡先と関連項目 ' + selected.length + '件を更新しました。' : TXT.saved, 'success');
                return true;
            };
            if (!rows.length) return commit([]);
            this.openOutlookChecklist({
                id: 'outlook-address-update', title: 'アドレス変更の反映先',
                caption: this.getOutlookAssistContactName(record) + ' ／ ' + existing.email + ' → ' + record.email,
                description: '更新する項目を選んでください。対象は共有テンプレート・宛先セットと選択中の社員の未送信の下書きです。送信済み・返信待ち・完了の控えは変わりません。',
                rows, verb: n => n ? '連絡先と' + n + '件を更新' : '連絡先だけ更新',
                allowEmpty: true, apply: commit
            });
        },

        deleteOutlookAssistRecipientContact(id) {
            const state = this.getOutlookAssistState();
            const contact = state.recipientContacts.find(item => item.id === id);
            if (!contact) return;
            const index = state.recipientContacts.indexOf(contact);
            const aliases = state.recipientContacts.filter(x => x !== contact && outlookKey(x.email) === outlookKey(contact.email));
            return this.deleteOutlookSharedItem({
                kind: 'recipientContacts', record: contact, index, aliases: aliases.map(x => x.id),
                label: '連絡先「' + this.getOutlookAssistContactName(contact) + '」'
            }, contact.email + '\n登録済みの宛先セット・テンプレート・下書きにはアドレスが残ります。', () => {
                state.recipientContacts.splice(index, 1);
                this.touchOutlookAssistRecipientGroups(contact.groups || contact.group);
            });
        },

        appendOutlookAssistEmailsToField(field, emails) {
            if (!RECIPIENT_FIELDS.includes(field)) return;
            this.saveOutlookAssistDraftFromForm();
            const draft = this.getCurrentOutlookAssistDraft();
            const additions = (Array.isArray(emails) ? emails : [emails])
                .flatMap(item => this.splitOutlookAssistRecipients(typeof item === 'string' ? item : item?.email || item?.value));
            const items = this.normalizeOutlookAssistRecipientItems([...this.splitOutlookAssistRecipients(draft[field]), ...additions]);
            this.setCurrentOutlookAssistDraft({ ...draft, [field]: items.join('; '), updatedAt: new Date().toISOString() });
            store.save();
            this.renderOutlookAssist();
        },
        addOutlookAssistRecipientContactToField(id, field = this._outlookAssistAddressBookTarget || 'to') {
            const contact = this.getOutlookAssistState().recipientContacts.find(item => item.id === id);
            if (!contact || !this.saveOutlookAssistDraftFromForm() ||
                !this.canAddOutlookAddress(this.getCurrentOutlookAssistDraft(), field, contact.email)) return;
            this.appendOutlookAssistEmailsToField(field, [contact.email]);
            this.showToast(TXT.inserted, 'success');
        },

        openOutlookChecklist({ id, title, caption, description, rows, verb, allowEmpty, apply }) {
            const previous = document.getElementById(id);
            if (previous?.open) return;
            previous?.remove();
            const modal = document.createElement('dialog');
            modal.className = 'outlook-review outlook-check-dialog';
            modal.id = id;
            modal.setAttribute('aria-labelledby', id + '-title');
            const safe = text => this.escapeHtml(String(text || ''));
            modal.innerHTML = `
                <header><small>${safe(caption)}</small><h3 id="${id}-title">${safe(title)}</h3></header>
                <div class="outlook-review-content">
                    <p>${safe(description)}</p>
                    <div class="outlook-check-tools">
                        <button type="button" class="secondary-btn" value="all">すべて選択</button>
                        <button type="button" class="secondary-btn" value="none">すべて解除</button>
                        <output aria-live="polite"></output>
                    </div>
                    <div class="outlook-check-rows">${rows.map(row => `
                        <label>
                            <input type="checkbox" ${row.disabled ? 'disabled' : row.checked ? 'checked' : ''}>
                            <span><b>${safe(row.name)}</b><small>${safe(row.detail)}</small>
                            ${row.note ? `<em>${safe(row.note)}</em>` : ''}</span>
                        </label>`).join('')}
                    </div>
                </div>
                <footer>
                    <button type="button" class="secondary-btn" value="cancel" autofocus>キャンセル</button>
                    <button type="button" class="primary-btn" value="apply"></button>
                </footer>`;
            const checks = [...modal.querySelectorAll('input')];
            const submit = modal.querySelector('[value=apply]');
            const selected = () => rows.filter((row, i) => !row.disabled && checks[i].checked);
            const refresh = () => {
                const n = selected().length;
                modal.querySelector('output').textContent = n + ' / ' + rows.length + ' 件を選択';
                submit.textContent = verb(n);
                submit.disabled = !allowEmpty && n === 0;
            };
            modal.querySelector('.outlook-check-tools').onclick = event => {
                const button = event.target.closest('button');
                if (!button) return;
                for (const input of checks) if (!input.disabled) input.checked = button.value === 'all';
                refresh();
            };
            modal.onchange = refresh;
            modal.querySelector('[value=cancel]').onclick = () => modal.close();
            submit.onclick = () => {
                const chosen = selected();
                if ((!allowEmpty && !chosen.length) || submit.disabled) return;
                submit.disabled = true;
                modal.close();
                apply(chosen);
            };
            modal.onclose = () => modal.remove();
            refresh();
            document.body.appendChild(modal);
            modal.showModal();
        },

        addOutlookAssistRecipientGroupToField(group, field = this._outlookAssistAddressBookTarget || 'to') {
            if (!RECIPIENT_FIELDS.includes(field) || !this.saveOutlookAssistDraftFromForm()) return;
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            const key = String(group || TXT.noGroup);
            const members = this.getOutlookAssistRecipientGroups().find(([name]) => name === key)?.[1];
            if (!members?.length) return this.showToast(TXT.noContact, 'warning');
            const snapshot = JSON.stringify(members);
            const draft = this.getCurrentOutlookAssistDraft();
            const { groups } = this.getOutlookAssistRecipientPlan(draft);
            const used = new Map();
            for (const k of RECIPIENT_FIELDS) for (const mail of groups[k]) used.set(outlookKey(mail), k);
            const caption = k => k === 'to' ? '宛先' : k.toUpperCase();
            const query = String(this._outlookAssistAddressBookQuery || '').trim();
            const seen = new Set();
            const rows = members.map(contact => ({
                name: this.getOutlookAssistContactName(contact), detail: contact.email,
                checked: this.outlookAddressMatches(contact, query)
            })).sort((a, b) => Number(b.checked) - Number(a.checked));
            for (const row of rows) {
                const email = outlookKey(row.detail);
                const current = used.get(email);
                if (!looksLikeOutlookEmail(row.detail)) row.note = 'メールアドレスを確認してください';
                else if (current) row.note = caption(current) + 'に追加済み';
                else if (seen.has(email)) row.note = '同じアドレスのため対象外';
                row.disabled = !!row.note;
                seen.add(email);
            }
            this.openOutlookChecklist({
                id: 'outlook-group-review', title: key + '（' + members.length + '人）',
                caption: worker + ' ／ ' + caption(field) + 'に追加',
                description: query ? '検索「' + query + '」に一致する人を選択しました。追加する人を確認してください。'
                    : 'チェックした人だけを追加します。追加済みのアドレスは除きます。',
                rows, verb: n => caption(field) + 'に' + n + '人追加',
                apply: chosen => {
                    const current = this.getCurrentOutlookAssistDraft();
                    const live = this.getOutlookAssistRecipientGroups().find(([name]) => name === key)?.[1];
                    if (state !== this.getOutlookAssistState() || worker !== state.selectedWorker ||
                        draft.pageId !== current.pageId || draft.mailRevision !== current.mailRevision ||
                        JSON.stringify(live) !== snapshot) {
                        return this.showToast('宛先やグループが変わりました。もう一度確認してください。', 'warning');
                    }
                    this.appendOutlookAssistEmailsToField(field, chosen.map(row => row.detail));
                    this.showToast(caption(field) + 'に' + chosen.length + '人追加しました。', 'success');
                }
            });
        },

        async loadOutlookAssistTemplateForEdit(id) {
            if (this._outlookSharedBusy) return false;
            const state = this.getOutlookAssistState();
            const template = state.templates.find(t => t.id === id);
            const worker = state.selectedWorker;
            if (!template || !worker) return;
            if (this._outlookAssistEditingTemplateId === id) {
                this.clearOutlookAssistTemplateEditMode();
                return;
            }
            if (this._outlookAssistTemplateSession) {
                const currentEditing = this.getOutlookAssistEditingTemplate();
                if (currentEditing && this.hasOutlookAssistTemplateEditChanges(currentEditing)) {
                    const saveAndSwitch = confirm('\u7de8\u96c6\u4e2d\u306e\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u306b\u5909\u66f4\u304c\u3042\u308a\u307e\u3059\u3002\n\u4fdd\u5b58\u3057\u3066\u304b\u3089\u5225\u306e\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u3092\u7de8\u96c6\u3057\u307e\u3059\u304b\uff1f');
                    if (saveAndSwitch) {
                        if (!await this.saveOutlookAssistTemplate('overwrite', { skipOverwriteConfirm: true })) return false;
                        if (state !== this.getOutlookAssistState() || !state.templates.includes(template)) return false;
                    } else if (!confirm('\u4fdd\u5b58\u305b\u305a\u306b\u5225\u306e\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u7de8\u96c6\u3078\u5207\u308a\u66ff\u3048\u307e\u3059\u304b\uff1f')) {
                        return;
                    }
                }
                this.restoreOutlookAssistDraftAfterTemplateEdit();
                this._outlookAssistEditingTemplateId = '';
            } else {
                this.saveOutlookAssistDraftFromForm();
            }
            // Template edits stay outside persisted drafts, including during autosaves and reloads.
            this._outlookAssistEditingTemplateId = id;
            const draft = normalizeOutlookAssistDraftRecord({
                pageId: newOutlookPageId(),
                to: template.to || '',
                cc: template.cc || '',
                bcc: template.bcc || '',
                subject: template.subject || '',
                machineName: template.machineName || '', insertLabel: template.insertLabel || TXT.machine,
                ...extraInsertFields(template, false), manualLayout: !!template.manualLayout,
                body: template.body || '', softBreaks: validSoftBreaks(template),
                wrapAt: template.wrapAt || DEFAULT_WRAP_AT,
                autoWrap: true,
                mergeWrap: false,
                updatedAt: new Date().toISOString()
            });
            this._outlookAssistTemplateSession = { worker, state, draft, flags: {}, historyKey: pageHistoryKey(worker, draft) };
            this.renderOutlookAssist();
            setTimeout(() => document.getElementById('outlook-template-title')?.focus(), 0);
            this.showToast(TXT.editLoaded, 'success');
        },

        restoreOutlookAssistDraftAfterTemplateEdit() {
            const session = this._outlookAssistTemplateSession;
            if (session) delete this._outlookAssistBodyHistoryByWorker?.[session.historyKey];
            this._outlookAssistTemplateSession = null;
            this._outlookAssistEditingTemplateId = '';
        },

        clearOutlookAssistTemplateEditMode(options = {}) {
            const editing = this.getOutlookAssistEditingTemplate();
            if (editing && !options.skipConfirm && this.hasOutlookAssistTemplateEditChanges(editing)) {
                const saveAndReturn = confirm('\u30c6\u30f3\u30d7\u30ec\u30fc\u30c8\u306b\u5909\u66f4\u304c\u3042\u308a\u307e\u3059\u3002\n\u4fdd\u5b58\u3057\u3066\u4e0b\u66f8\u304d\u306b\u623b\u308a\u307e\u3059\u304b\uff1f');
                if (saveAndReturn) {
                    return this.saveOutlookAssistTemplate('overwrite', { skipOverwriteConfirm: true });
                }
                const discardAndReturn = confirm('\u4fdd\u5b58\u305b\u305a\u306b\u4e0b\u66f8\u304d\u306b\u623b\u308a\u307e\u3059\u304b\uff1f');
                if (!discardAndReturn) return;
            }
            this.restoreOutlookAssistDraftAfterTemplateEdit();
            this._outlookAssistEditingTemplateId = '';
            store.save();
            this.renderOutlookAssist();
        },

        buildOutlookAssistTemplateRecord(existing = null, title = '', category = 'other', insertLabel = TXT.machine, cardColor = '', draft = this.getCurrentOutlookAssistDraft()) {
            return {
                id: existing?.id || `tmpl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                title,
                category,
                cardColor: normalizeOutlookAssistTemplateColor(cardColor),
                favorite: existing?.favorite || false,
                order: existing?.order ?? this.getNextOutlookAssistTemplateOrder(),
                to: draft.to,
                cc: draft.cc,
                bcc: draft.bcc,
                subject: draft.subject,
                machineName: '',
                insertLabel,
                ...extraInsertFields(draft, false), manualLayout: !!draft.manualLayout,
                body: draft.body, softBreaks: validSoftBreaks(draft),
                wrapAt: draft.wrapAt,
                updatedAt: new Date().toISOString()
            };
        },

        getUniqueOutlookAssistTemplateTitle(baseTitle, ignoreId = '') {
            const base = String(baseTitle || TXT.unnamed).trim() || TXT.unnamed;
            const used = new Set(this.getOutlookAssistState().templates.filter(t => t.id !== ignoreId).map(t => outlookKey(t.title)));
            if (!used.has(outlookKey(base))) return base;
            let index = 2;
            let candidate = `${base}${TXT.duplicateSuffix}`;
            while (used.has(outlookKey(candidate))) {
                candidate = `${base}${TXT.duplicateSuffix}${index}`;
                index += 1;
            }
            return candidate;
        },

        async saveOutlookAssistTemplate(mode = 'normal', options = {}) {
            if (this._outlookSharedBusy || !this.saveOutlookAssistDraftFromForm()) return false;
            const context = this.outlookSharedContext();
            const { state } = context;
            const draft = this.getCurrentOutlookAssistDraft();
            const titleInput = document.getElementById('outlook-template-title');
            let title = (titleInput?.value || (this._outlookAssistTemplateSession ? '' : draft.subject) || '').trim();
            if (!title) {
                this.showToast(TXT.titleRequired, 'warning');
                titleInput?.focus();
                return false;
            }
            const category = document.getElementById('outlook-template-category')?.value || 'other';
            const insertLabel = (document.getElementById('outlook-template-insert-label')?.value || this.getOutlookAssistInsertLabel() || TXT.machine).trim();
            const editing = this.getOutlookAssistEditingTemplate();
            const editingId = editing?.id || '';
            let saving = this.outlookTemplateForSave(draft);
            const textOnly = saving !== draft;
            const risk = disclosureOnReuse(this, draft, {...draft, insertLabel}, title);
            if (risk) {
                this.showToast(risk + ' 該当箇所を削除してからテンプレートを保存してください。', 'warning');
                return false;
            }
            const privacy = templatePrivateFields(saving, title);
            if (privacy) {
                if (document.getElementById('outlook-template-privacy')) return false;
                const reviewed = await reviewTemplatePrivacy(privacy);
                if (!reviewed) return false;
                if (!context.stillCurrent() || this.getOutlookAssistEditingTemplate() !== editing ||
                    this.currentView !== 'outlookAssist' || textOnly !== (this.outlookTemplateForSave(draft) !== draft)) {
                    this.showToast('入力内容が変わりました。保存前にもう一度確認してください。', 'warning');
                    return false;
                }
                saving = reviewed.draft;
                title = reviewed.title;
                const remaining = disclosureOnReuse(this, draft, saving, title);
                if (remaining) {
                    this.showToast(remaining + ' テンプレートの内容を確認してください。', 'warning');
                    return false;
                }
            }
            const included = RECIPIENT_FIELDS.filter(k => saving[k]?.trim()).map(k => recipientFieldName(k));
            const sharing = included.length ? '「' + included.join('・') + '」も共有テンプレートに保存します。' : '';
            let existing = null;
            let finalTitle = title;
            const matches = state.templates.filter(t => outlookKey(t.title) === outlookKey(title));
            if (mode === 'copy' && editing) {
                finalTitle = this.getUniqueOutlookAssistTemplateTitle(title);
            } else {
                if ((editing && matches.some(t => t.id !== editingId)) || matches.length > 1) {
                    this.renderOutlookAssistTemplateTitleWarning();
                    this.showToast('同じ題名があります。別の題名で保存してください。', 'warning');
                    titleInput?.focus();
                    return false;
                }
                existing = editing || matches[0];
                if (existing && !options.skipOverwriteConfirm) {
                    const message = editing ? '「' + editing.title + '」を上書き保存しますか？'
                        : TXT.templateOverwriteAskA + existing.title + TXT.templateOverwriteAskB;
                    const removed = RECIPIENT_FIELDS.some(k => existing[k]) && textOnly;
                    const detail = removed ? '保存済みの宛先・CC・BCCは削除されます。' : sharing;
                    if (!confirm([message, detail].filter(Boolean).join('\n'))) return false;
                }
            }
            if (!existing && sharing && !confirm(sharing + '\n「' + finalTitle + '」を保存しますか？')) return false;
            const cardColor = normalizeOutlookAssistTemplateColor(existing?.cardColor || editing?.cardColor || '');
            const record = this.buildOutlookAssistTemplateRecord(existing, finalTitle, category, saving.insertLabel !== draft.insertLabel ? saving.insertLabel : insertLabel, cardColor, saving);
            const saved = await this.saveOutlookSharedChange(context, () => {
                if (existing) Object.assign(existing, record);
                else state.templates.push(record);
                this.recordOutlookAssistInsertHistory(draft);
            });
            if (!saved) return false;
            if (editing) this.restoreOutlookAssistDraftAfterTemplateEdit();
            else if (titleInput) {
                titleInput.value = '';
                const scope = document.getElementById('outlook-template-recipients');
                if (scope) scope.value = 'text';
            }
            this.renderOutlookAssist();
            this.showToast(`${TXT.templateSavedA}${finalTitle}${TXT.templateSavedB}`, 'success');
            return true;
        },

        duplicateOutlookAssistTemplate(id) {
            const state = this.getOutlookAssistState();
            const template = state.templates.find(t => t.id === id);
            if (!template) return;
            const copy = {
                ...template,
                id: `tmpl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                title: this.getUniqueOutlookAssistTemplateTitle(`${template.title || TXT.unnamed}${TXT.duplicateSuffix}`),
                favorite: false,
                order: this.getNextOutlookAssistTemplateOrder(),
                updatedAt: new Date().toISOString()
            };
            state.templates.push(copy);
            store.save();
            this.renderOutlookAssistTemplates();
            this.showToast(TXT.templateDuplicated, 'success');
        },

        toggleOutlookAssistTemplateFavorite(id) {
            const template = this.getOutlookAssistState().templates.find(t => t.id === id);
            if (!template) return;
            template.favorite = !template.favorite;
            store.save();
            this.renderOutlookAssistTemplates();
        },

        setOutlookAssistTemplateColor(id, color) {
            const template = this.getOutlookAssistState().templates.find(t => t.id === id);
            if (!template) return;
            const cardColor = normalizeOutlookAssistTemplateColor(color);
            template.cardColor = cardColor;
            template.updatedAt = new Date().toISOString();
            store.save();
            this.renderOutlookAssistTemplates();
        },

        moveOutlookAssistTemplate(id, direction) {
            const state = this.getOutlookAssistState();
            const ordered = this.sortOutlookAssistTemplates(state.templates);
            const index = ordered.findIndex(t => t.id === id);
            const targetIndex = index + (direction < 0 ? -1 : 1);
            if (index < 0 || targetIndex < 0 || targetIndex >= ordered.length) return;
            const current = ordered[index];
            const target = ordered[targetIndex];
            const currentOrder = Number(current.order) || index + 1;
            current.order = Number(target.order) || targetIndex + 1;
            target.order = currentOrder;
            store.save();
            this.renderOutlookAssistTemplates();
        },

        // Both the preview and the saved draft clear any address fields missing from a legacy record.
        outlookDraftWithSelection(current, record, isTemplate) {
            const addresses = { to: record.to || '', cc: record.cc || '', bcc: record.bcc || '' };
            if (!isTemplate) return { ...current, ...addresses };
            const wrapAt = record.wrapAt || current.wrapAt || DEFAULT_WRAP_AT;
            return {
                ...current, ...addresses, partMail: null, mailStatus:'unsent', replyDue:'', reminderFor:undefined, quoteAnswers:undefined, quoteCancellations:undefined, quoteSourceId:undefined, reminderSourceId:undefined, mailSourceId:undefined,
                ...Object.fromEntries(INSERTS.flatMap(slot => [[slot.value, ''], [slot.label, insertName(record, slot)]])),
                subject: record.subject || '',
                manualLayout: !!record.manualLayout,
                ...(current.autoWrap === false || record.manualLayout === true
                    ? { body: record.body || '', softBreaks: validSoftBreaks(record) }
                    : layoutOutlookText(originalLines(record), wrapAt)),
                wrapAt
            };
        },

        applyOutlookAssistTemplate(id) {
            if (this._outlookAssistTemplateSession) return this.showToast('先にテンプレート編集を終了してください。', 'warning');
            this.openOutlookAssistTemplateApplyChoice(id);
        },

        openOutlookAssistTemplateApplyChoice(id) {
            this.reviewOutlookRecipients('templates', id);
        },

        reviewOutlookRecipients(kind, id) {
            if (!this.saveOutlookAssistDraftFromForm()) return;
            const isTemplate = kind === 'templates';
            const state = this.getOutlookAssistState();
            const record = state[kind].find(item => item.id === id);
            if (!record || !state.selectedWorker) return;
            const worker = state.selectedWorker;
            const current = this.getCurrentOutlookAssistDraft();
            const next = this.outlookDraftWithSelection(current, record, isTemplate);
            const before = this.getOutlookAssistRecipientPlan(current).groups;
            const { groups: after, conflicts } = this.getOutlookAssistRecipientPlan(next);
            const safe = value => this.escapeHtml(String(value || ''));
            const fingerprint = JSON.stringify([record, before, after]);
            const comparison = this.outlookAddressComparison(before, after);
            // Compare only recorded, unambiguous changes of this contact. Names and domains are not identities.
            const aliases = new Map(this.outlookOldRecipients({ to:after.to, cc:after.cc, bcc:before.bcc })
                .filter(row => !row.ambiguous).map(row => [outlookKey(row.before), row.after]));
            const currentAddress = address => aliases.get(outlookKey(address)) || address;
            const hidden = new Set(before.bcc.map(address => outlookKey(currentAddress(address))));
            const exposed = ['to', 'cc'].flatMap(field => after[field]
                .filter(address => hidden.has(outlookKey(currentAddress(address))))
                .map(address => 'BCC → ' + recipientFieldName(field) + '　' + currentAddress(address)));
            const exposure = exposed.length ? 'ほかの受信者にもアドレスが表示されます。\n' + exposed.join('\n') : '';
            const message = isTemplate ? this.getOutlookAssistCopyValues(next) : null;
            const missing = this.getOutlookAssistMissingInsertWarning(next);
            this.closeOutlookAssistTemplateApplyChoice();
            const modal = document.createElement('dialog');
            modal.id = 'outlook-template-apply-choice';
            modal.className = 'outlook-review';
            modal.setAttribute('aria-labelledby', 'outlook-review-title');
            modal.innerHTML = `
                <header><small>${safe(worker)} ／ ${isTemplate ? 'テンプレート' : '宛先セット'}</small>
                    <h3 id="outlook-review-title">${safe(record.title || record.name || TXT.unnamed)}</h3></header>
                <div class="outlook-review-content">
                    <h4>現在のページからの宛先の変更</h4>
                    <div class="outlook-review-fields">${comparison}</div>
                    ${exposure ? `<p class="outlook-review-alert" data-outlook-exposure role="alert">${safe(exposure)}</p>` : ''}
                    ${conflicts.length ? '<p class="outlook-review-alert">BCCと宛先・CCが重複しています。コピー前にどちらかから外してください。</p>' : ''}
                    ${isTemplate ? `<div class="outlook-template-apply-preview">
                        <b>${TXT.templatePreview}</b>
                        <span>件名　${safe(message.subject || TXT.noSubject)}</span>
                        <pre>${safe(message.body || TXT.previewNoBody)}</pre>
                    </div>${missing ? `<p class="outlook-review-alert">反映後に${safe(missing)}</p>` : ''}
                    <p>新しいページを選ぶと、現在の下書きはそのまま残ります。</p>` : ''}
                </div>
                <footer>
                    <button type="button" class="secondary-btn" value="cancel" autofocus>キャンセル</button>
                    <button type="button" value="current" class="${isTemplate ? 'secondary-btn' : 'primary-btn'}">${isTemplate ? TXT.applyCurrentPage : '宛先を反映'}</button>
                    ${isTemplate ? `<button type="button" class="primary-btn" value="new">${TXT.applyNewPage}</button>` : ''}
                </footer>`;
            modal.addEventListener('close', () => modal.remove(), { once: true });
            modal.querySelector('footer').onclick = event => {
                const button = event.target.closest('button');
                if (!button) return;
                const choice = button.value;
                if (choice === 'cancel') return this.closeOutlookAssistTemplateApplyChoice();
                if (exposure && !confirm(exposure + '\n\nこの内容で反映しますか？')) return;
                this.closeOutlookAssistTemplateApplyChoice();
                const latest = this.getCurrentOutlookAssistDraft();
                const live = state[kind].find(item => item.id === id);
                if (state !== this.getOutlookAssistState() || state.selectedWorker !== worker || !live ||
                    latest.pageId !== current.pageId || latest.mailRevision !== current.mailRevision ||
                    fingerprint !== JSON.stringify([live, this.getOutlookAssistRecipientPlan(latest).groups,
                        this.getOutlookAssistRecipientPlan(next).groups])) {
                    return this.showToast('宛先または下書きが変わりました。もう一度確認してください。', 'warning');
                }
                if (isTemplate) this.applyOutlookAssistTemplateToTarget(id, choice);
                else this.commitOutlookRecipientSet(id);
            };
            document.body.appendChild(modal);
            modal.showModal();
        },

        closeOutlookAssistTemplateApplyChoice() {
            const modal = document.getElementById('outlook-template-apply-choice');
            if (modal?.open) modal.close();
            modal?.remove();
        },
        applyOutlookAssistTemplateToTarget(id, target = 'current') {
            if (this._outlookAssistTemplateSession) return;
            const template = this.getOutlookAssistState().templates.find(t => t.id === id);
            if (!template) return;
            this.closeOutlookAssistTemplateApplyChoice();
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            if (!worker) return;
            const current = this.getCurrentOutlookAssistDraft();
            const keepQuote = target !== 'new' && this.outlookRecordsToKeep(current);
            if (keepQuote && !confirm('この下書きには' + keepQuote + 'があります。記録を残し、別ページにテンプレートを適用しますか？')) return;
            const applyToNewPage = target === 'new' || keepQuote;
            template.useCount = Math.max(0, Number(template.useCount) || 0) + 1;
            template.lastUsedAt = new Date().toISOString();
            const appliedDraft = normalizeOutlookAssistDraftRecord({
                ...this.outlookDraftWithSelection(current, template, true),
                pageTitle: current.pageTitleLocked && !applyToNewPage ? current.pageTitle : template.title || template.subject || '',
                pageTitleLocked: !applyToNewPage && current.pageTitleLocked,
                updatedAt: new Date().toISOString()
            });
            if (applyToNewPage) {
                const pages = this.getOutlookAssistDraftPages(worker);
                const index = this.getOutlookAssistDraftPageIndex(worker);
                pages.splice(index + 1, 0, {
                    ...appliedDraft,
                    pageId: newOutlookPageId(), mailRevision: newOutlookRecordId('rev'), reminderBaseRevision:undefined,
                    pageTitle: this.getUniqueOutlookAssistDraftPageTitleExact(template.title || appliedDraft.pageTitle || appliedDraft.subject, pages) || (template.title || '')
                });
                state.draftPagesByWorker[worker] = pages;
                state.draftPageIndexByWorker[worker] = index + 1;
                state.draftsByWorker[worker] = pages[index + 1];
            } else {
                this.beginOutlookMailChange('テンプレートの適用', appliedDraft);
                this.setCurrentOutlookAssistDraft(appliedDraft);
            }
            const status = this.getOutlookAssistCopyStatus(worker);
            ['to', 'cc', 'bcc', 'subject', 'body'].forEach(field => { status[field] = false; });
            store.save();
            this.renderOutlookAssist();
            const slot = INSERTS.find(item => insertUsed(appliedDraft, item)) || INSERTS[0];
            const targetInput = document.getElementById(slot.input);
            setTimeout(() => targetInput?.focus(), 0);
            this.showToast(`${TXT.templateSavedA}${template.title || TXT.unnamed}${TXT.templateAppliedB}`, 'success');
        },

        deleteOutlookAssistTemplate(id) {
            const index = this.getOutlookAssistState().templates.findIndex(t => t.id === id);
            return this.deleteOutlookLibraryItem('templates', index);
        },

        undoDeleteOutlookAssistTemplate() {
            return this.undoOutlookLibraryDeletion('templates');
        },

        dismissOutlookLibraryDeletion(kind) {
            this.captureOutlookEditorForms();
            this.outlookEditorTools()[kind].history.pop();
            this.refreshOutlookLibrary(kind);
        },

        async deleteOutlookLibraryItem(kind, index) {
            const title = {templates: 'テンプレート', quickPhrases: '定型文', subjectPresets: '件名候補'}[kind];
            if (!title || this._outlookSharedBusy) return false;
            const context = this.outlookSharedContext();
            const record = context.state[kind][index];
            if (!record) return false;
            const template = kind === 'templates';
            const editing = template && this._outlookAssistEditingTemplateId === record.id;
            if (editing && this.hasOutlookAssistTemplateEditChanges(record)) {
                this.showToast('未保存の変更があります。テンプレートの編集を終了してから削除してください。', 'warning');
                return false;
            }
            this.captureOutlookEditorForms();
            const tools = this.outlookEditorTools()[kind];
            const label = this.outlookLibraryLabel(kind, record);
            if (!confirm('共有の' + title + '「' + (label || TXT.unnamed) + '」を削除しますか？')) return false;
            const item = { index, record, recipients: template ? this.rememberOutlookRecipients(record) : null };
            if (!await this.saveOutlookSharedChange(context, () => context.state[kind].splice(index, 1))) return false;
            tools.history.push(item);
            if (tools.history.length > 10) tools.history.shift();
            if (tools.target === label) tools.target = '';
            if (editing) {
                this.restoreOutlookAssistDraftAfterTemplateEdit();
                this.renderOutlookAssist();
            } else this.refreshOutlookLibrary(kind);
            this.showToast(title + 'を削除しました。', 'info');
            return true;
        },

        async undoOutlookLibraryDeletion(kind) {
            if (!['templates','quickPhrases','subjectPresets'].includes(kind) || this._outlookSharedBusy) return false;
            const tools = this.outlookEditorTools()[kind];
            const last = tools.history.at(-1);
            if (!last) return false;
            const context = this.outlookSharedContext();
            const records = context.state[kind];
            const key = record => outlookKey(this.outlookLibraryLabel(kind, record));
            const same = records.some(r => key(r) === key(last.record));
            let record = last.record;
            if (kind === 'templates') {
                if (records.some(x => x.id === record.id)) return this.showToast('すでに復元されたテンプレートです。', 'warning');
                record = this.reviewRestoredRecipients(record, last.recipients);
                if (!record) return false;
                if (same) record = { ...record, title: this.getUniqueOutlookAssistTemplateTitle(record.title) };
            } else if (same) {
                this.showToast('同じ内容が登録済みです。現在の登録を残しました。', 'warning');
                return false;
            }
            this.captureOutlookEditorForms();
            const saved = await this.saveOutlookSharedChange(context, () => {
                const list = context.state[kind];
                list.splice(Math.min(last.index, list.length), 0, record);
            });
            if (!saved) return false;
            tools.history.pop();
            this.refreshOutlookLibrary(kind);
            this.showToast(same ? '同名のため「' + record.title + '」として復元しました。' : TXT.restored, 'success');
            return true;
        },

        async addPartOutlookDraft(worker, message, isCurrent) {
            if (this._outlookAssistImporting || this._outlookAssistEditingTemplateId) {
                throw Error('Outlook入力補助の個人入力やテンプレート編集を終了してください。');
            }
            const department = store.activeData;
            const check = () => {
                if (department !== store.activeData || !isCurrent() || !this.getOutlookAssistSelectableWorkers().includes(worker)) {
                    throw Error('部署・社員・部品・注文・仕入先のいずれかが変わりました。最新の一覧から選び直してください。');
                }
            };
            check();
            const messages = Array.isArray(message) ? message : [message];
            if (!messages.length) throw Error('下書きに追加する部品を選んでください。');
            const duplicates = () => {
                const index = waitingInquiries(this);
                return messages.reduce((sum, page) => sum + waitingDuplicates(page, index), 0);
            };
            const count = duplicates();
            if (count && !confirm(duplicateNotice(count) + '\n\n新しい下書きを作成しますか？')) {
                throw Error('作成を中止しました。下書きの「返信待ち」を確認してください。');
            }
            await store.runAtomicSaveBatch(() => {
                check();
                if (duplicates() !== count) throw Error('返信待ちの件数が変わりました。もう一度確認してください。');
                const state = this.getOutlookAssistState();
                const hasDrafts = !!state.draftPagesByWorker[worker]?.length || !!state.draftsByWorker[worker];
                const pages = hasDrafts ? this.getOutlookAssistDraftPages(worker) : (state.draftPagesByWorker[worker] = []);
                const index = pages.length;
                for (const item of messages) {
                    pages.push(normalizeOutlookAssistDraftRecord({
                        pageId: newOutlookPageId(),
                        pageTitle: this.getUniqueOutlookAssistDraftPageTitleExact(item.subject, pages),
                        to: item.to, subject: item.subject, body: item.body, partMail: item.partMail,
                        autoWrap: false
                    }));
                }
                state.draftPageIndexByWorker[worker] = index;
                state.draftsByWorker[worker] = pages[index];
                state.selectedWorker = worker;
            });
            this._outlookAssistShowDraftPageList = false;
            const workerSearch = document.getElementById('outlook-assist-worker-search');
            if (workerSearch) workerSearch.value = '';
            this._outlookAssistAddressBookOpen = false;
        },
        buildOutlookAssistPersonalPayload(worker, options) {
            const state = this.getOutlookAssistState();
            const pages = this.getOutlookAssistDraftPages(worker);
            const index = state.draftPageIndexByWorker[worker];
            const flags = page => normalizeCopyStatus(state.copyStatus[pageStatusKey(worker, page)]);
            const all = options.draft && options.scope === 'all';
            const payload = {
                type: 'outlook_assist_personal_backup',
                version: 2,
                exportedAt: new Date().toISOString(),
                worker,
                includes: { ...options, scope: all ? 'all' : 'current' }
            };
            if (all) {
                payload.draftPages = pages.map(normalizeOutlookAssistDraftRecord);
                payload.draftPageIndex = index;
                if (options.copyStatus) payload.copyStatuses = pages.map(flags);
            } else {
                if (options.draft) {
                    payload.draft = normalizeOutlookAssistDraftRecord(pages[index]);
                    if (payload.draft.reminderFor) {
                        const original = pages.find(p => p.pageId === payload.draft.reminderFor);
                        payload.draft.reminderFor = original?.quoteSourceId || original?.mailSourceId || payload.draft.reminderFor;
                    }
                }
                if (options.copyStatus) {
                    payload.copyStatus = flags(pages[index]);
                    if (!options.draft) {
                        payload.copyTarget = { pageId: pages[index].pageId, mailRevision: pages[index].mailRevision };
                    }
                }
            }
            if (options.templates) payload.templates = state.templates;
            if (options.addressBook) {
                for (const key of ['recipientContacts', 'recipientSets', 'recipientGroupUpdatedAt', 'recipientGroupColors']) {
                    payload[key] = key === 'recipientContacts'
                        ? state[key].map(({ previousEmails, ...contact }) => contact) : state[key];
                }
            }
            return payload;
        },

        downloadOutlookAssistPersonalData(payload, backup = false) {
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
            const anchor = document.createElement('a');
            const suffix = payload.draftPages ? '_全ページ' : '';
            const stamp = backup ? new Date().toISOString().replace(/[:.]/g, '-') : this.getLocalDateString();
            anchor.href = URL.createObjectURL(blob);
            anchor.download = `outlook_assist_${backup ? 'backup_' : ''}${sanitizeOutlookAssistFileName(payload.worker)}${suffix}_${stamp}.json`;
            document.body.appendChild(anchor);
            try { anchor.click(); } finally {
                anchor.remove();
                setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
            }
        },

        exportOutlookAssistPersonalData() {
            if (this._outlookAssistEditingTemplateId) return this.showToast('テンプレートの編集を終了してから個人出力してください。', 'warning');
            if (!this.saveOutlookAssistDraftFromForm()) return;
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            const options = {
                draft: !!document.getElementById('outlook-export-draft')?.checked,
                copyStatus: !!document.getElementById('outlook-export-copy-status')?.checked,
                templates: !!document.getElementById('outlook-export-templates')?.checked,
                addressBook: !!document.getElementById('outlook-export-address-book')?.checked,
                scope: document.getElementById('outlook-export-scope')?.value === 'all' ? 'all' : 'current'
            };
            if (!options.draft && !options.copyStatus && !options.templates && !options.addressBook) {
                return this.showToast('出力する項目を選んでください。', 'warning');
            }
            state.personalExportOptions = options;
            const payload = this.buildOutlookAssistPersonalPayload(worker, options);
            this.downloadOutlookAssistPersonalData(payload);
            this.showToast(TXT.personalExported + (payload.draftPages ? `（全${payload.draftPages.length}ページ）` : ''), 'success');
        },

        async importOutlookAssistPersonalDataFromFile(file) {
            if (!file) return;
            const source = this.getOutlookAssistState();
            const selected = source.selectedWorker;
            const pageId = this.getCurrentOutlookAssistDraft().pageId;
            try {
                const text = await file.text();
                if (source !== this.getOutlookAssistState() || selected !== source.selectedWorker ||
                    pageId !== this.getCurrentOutlookAssistDraft().pageId) {
                    return this.showToast('取り込み先が変わりました。ファイルを選び直してください。', 'warning');
                }
                return this.importOutlookAssistPersonalData(text);
            } catch {
                this.showToast(TXT.personalImportInvalid, 'warning');
            }
        },

        readOutlookAssistPersonalData(jsonText) {
            const payload = JSON.parse(String(jsonText).replace(/^\uFEFF/, ''));
            const object = value => value && typeof value === 'object' && !Array.isArray(value);
            const validDraft = item => object(item) && MAIL_FIELDS.some(k => typeof item[k] === 'string') &&
                [...MAIL_FIELDS, 'pageTitle', ...INSERT_KEYS].every(k => item[k] == null || typeof item[k] === 'string');
            const validFlags = value => object(value) && MAIL_FIELDS.every(k => value[k] == null || typeof value[k] === 'boolean');
            const fail = () => { throw new Error(TXT.personalImportInvalid); };
            if (payload?.type !== 'outlook_assist_personal_backup' || ![1, 2].includes(payload.version ?? 1)) fail();
            for (const key of ['templates', 'recipientContacts', 'recipientSets']) {
                if (key in payload && (!Array.isArray(payload[key]) || !payload[key].every(object))) fail();
            }
            if (payload.templates?.some(x => ['title', ...MAIL_FIELDS, ...INSERT_KEYS].some(k => x[k] != null && typeof x[k] !== 'string')) ||
                payload.recipientContacts?.some(x => ['familyName', 'givenName', 'email', 'note'].some(k => x[k] != null && typeof x[k] !== 'string')) ||
                payload.recipientSets?.some(x => ['name', ...RECIPIENT_FIELDS].some(k => x[k] != null && typeof x[k] !== 'string'))) fail();
            if ('draftPages' in payload) {
                if (!Array.isArray(payload.draftPages) || !payload.draftPages.length || !payload.draftPages.every(validDraft) ||
                    'draft' in payload || 'copyStatus' in payload || !Number.isInteger(payload.draftPageIndex) ||
                    payload.draftPageIndex < 0 || payload.draftPageIndex >= payload.draftPages.length) fail();
                if ('copyStatuses' in payload && (!Array.isArray(payload.copyStatuses) ||
                    payload.copyStatuses.length !== payload.draftPages.length || !payload.copyStatuses.every(validFlags))) fail();
            } else {
                if (payload.includes?.scope === 'all' || 'copyStatuses' in payload || ('draft' in payload && !validDraft(payload.draft)) ||
                    ('copyStatus' in payload && !validFlags(payload.copyStatus))) fail();
            }
            if (!payload.draft && !payload.draftPages && !payload.copyStatus && !payload.templates && !payload.recipientContacts && !payload.recipientSets) fail();
            return payload;
        },

        confirmOutlookAssistPersonalImport(payload, targetWorker, currentPages, currentIndex, shared = [], review = {append:[],replace:[],repeated:[],relinks:[],preserve:[]}) {
            const incoming = payload.draftPages || (payload.draft ? [payload.draft] : []);
            const extras = [];
            if (payload.copyStatus || payload.copyStatuses) extras.push(TXT.exportCopyStatus);
            if (payload.templates) extras.push(`テンプレート ${payload.templates.length}件`);
            if (payload.recipientContacts || payload.recipientSets) extras.push(this.getOutlookAssistAddressBookImportDiff(payload).slice(0, -2).join('　'));
            const dialog = document.createElement('dialog');
            dialog.className = 'outlook-import-preview';
            dialog.setAttribute('aria-labelledby', 'outlook-import-title');
            const name = value => this.escapeHtml(String(value || ''));
            const all = !!payload.draftPages;
            const destination = all ? `全${currentPages.length}ページ` : `${currentIndex + 1}ページ目「${currentPages[currentIndex].pageTitle || currentPages[currentIndex].subject || TXT.noDraft}」`;
            dialog.innerHTML = `
                <form method="dialog">
                    <h3 id="outlook-import-title">個人入力の確認</h3>
                    <p>ファイルの社員　${name(payload.worker || '指定なし')}<br>取り込み先　<strong>${name(targetWorker)}</strong></p>
                    ${payload.worker !== targetWorker ? '<p class="outlook-import-caution">同じ名前の基幹社員が見つかりません。取り込み先をご確認ください。</p>' : ''}
                    ${incoming.length ? `<b>${all ? '全ページ' : '下書き'}（${incoming.length}件）</b>
                    <ol>${incoming.map((page, i) => `<li>${i === payload.draftPageIndex ? '<strong>表示中　</strong>' : ''}${name(page.pageTitle || page.subject || TXT.noDraft)}
                        <small>宛先　${name(page.to || '未入力')}　件名　${name(page.subject || '未入力')}</small>
                        <small>${name(page.body?.slice(0, 80) || TXT.previewNoBody)}</small></li>`).join('')}</ol>` : ''}
                    ${extras.length ? `<p>${name(extras.join('　'))}</p>` : ''}
                    <div class="outlook-shared-choices"></div>
                    ${incoming.length ? `<p class="outlook-import-caution">上書きすると、${name(targetWorker)} の${name(destination)}が入れ替わります。</p>` : ''}
                    ${incoming.length || shared.some(x => x.conflict) ? '<label><input type="checkbox" checked id="outlook-import-backup"> 上書き前に対象データをファイルに保存</label>' : ''}
                    <p role="alert" class="outlook-import-error"></p>
                    <div class="outlook-import-actions">
                        <button type="button" class="secondary-btn" value="cancel" autofocus>キャンセル</button>
                        ${incoming.length ? `<button class="secondary-btn" value="replace">${all ? '全ページを上書き' : 'このページを上書き'}</button>
                        <button class="primary-btn" value="append">新しいページとして追加</button>` : '<button class="primary-btn" value="merge">取り込む</button>'}
                    </div>
                </form>`;
            document.body.appendChild(dialog);
            this.renderOutlookSharedChoices(dialog, shared);
            const skip = review.append.filter(Boolean).length;
            const blockReplace = review.replace.some(Boolean);
            if (skip || blockReplace || review.relinks.some(Boolean) || review.repeated.some(Boolean) || review.preserve.some(Boolean)) {
                const warning = document.createElement('section');
                warning.className = 'outlook-quote-check';
                if (!skip && !blockReplace && !review.repeated.some(Boolean)) warning.dataset.info = 'true';
                warning.setAttribute('role','alert');
                const line = text => {
                    const p = document.createElement('p');
                    p.textContent = text;
                    warning.appendChild(p);
                };
                line(review.preserve.some(Boolean) ? '返信状況と取り込み内容の確認' :
                    review.repeated.some(item => item?.request) ? '依頼メールの重複と取り込み内容の確認' :
                    '見積依頼・見積回答の確認' + (review.repeated.some(Boolean) || review.relinks.some(Boolean) ? '（催促メールを含む）' : ''));
                incoming.forEach((page,i) => {
                    const add = review.append[i], overwrite = review.replace[i];
                    const label = (i + 1) + 'ページ目　';
                    const saved = review.preserve[i];
                    if (saved && !blockReplace) line(label + '上書きしても現在の' + (saved.mailStatus === 'complete'
                        ? '完了状態' : '返信待ち' + (saved.replyDue ? '（返信期限 ' + saved.replyDue + '）' : '（期限なし）')) + 'を残します。');
                    const duplicate = review.repeated[i];
                    if (duplicate) line(label + (duplicate.append && duplicate.replace ? '追加・上書き時' :
                        duplicate.append ? '追加時' : '上書き時') + (duplicate.request ?
                            'に同じ依頼メールが重複します。返信待ちが二重に数えられる場合があります。' : 'に同じ催促メールが重複します。'));
                    if (!add && review.relinks[i]) line(label + '追加すると、残っている催促メール' +
                        review.relinks[i].length + '件を元の' + (page.partMail?.quote ? '見積依頼' : '依頼') + 'に再連携します。');
                    if (!add && !overwrite) return;
                    const reason = add === overwrite ? add : [add && '追加時　' + add,overwrite && '上書き時　' + overwrite].filter(Boolean).join('　');
                    line((i + 1) + 'ページ目　' + reason);
                });
                const append = dialog.querySelector('[value=append]');
                if (skip) {
                    line('追加時は該当する' + skip + 'ページを回答ごと除外します。元のファイルは変わりません。');
                    append.disabled = skip === incoming.length;
                    append.textContent = append.disabled ? '追加できません' : '残りの' + (incoming.length - skip) + 'ページを追加';
                }
                if (blockReplace) {
                    dialog.querySelector('[value=replace]').disabled = true;
                    line('見積の関連付けを保護するため上書きできません。');
                }
                dialog.querySelector('ol').after(warning);
            }
            dialog.querySelector('[value=cancel]').onclick = () => dialog.close('cancel');
            dialog.querySelector('form').onsubmit = event => {
                event.preventDefault();
                const action = event.submitter?.value;
                if (!action || (action === 'append' && skip === incoming.length) || (action === 'replace' && blockReplace)) return;
                const issue = this.validateOutlookSharedNames(shared);
                if (issue) {
                    dialog.querySelector('.outlook-import-error').textContent = '別名には、まだ使用していない名前を入力してください。';
                    issue.input.focus();
                    return;
                }
                dialog.close(action);
            };
            return new Promise(resolve => {
                dialog.addEventListener('close', () => {
                    const backup = dialog.querySelector('#outlook-import-backup')?.checked;
                    dialog.remove();
                    resolve({ action: dialog.returnValue, backup });
                }, { once: true });
                dialog.showModal();
            });
        },
        getOutlookAssistAddressBookImportDiff(payload) {
            const state = this.getOutlookAssistState();
            const existingEmails = new Set((state.recipientContacts || []).map(contact => String(contact.email || '').toLowerCase()).filter(Boolean));
            const existingSetNames = new Set((state.recipientSets || []).map(set => String(set.name || '')).filter(Boolean));
            const contacts = Array.isArray(payload.recipientContacts) ? payload.recipientContacts : [];
            const sets = Array.isArray(payload.recipientSets) ? payload.recipientSets : [];
            let newContacts = 0;
            let updateContacts = 0;
            const groups = new Set();
            contacts.forEach(contact => {
                const email = String(contact?.email || '').trim().toLowerCase();
                const familyName = String(contact?.familyName || '').trim();
                if (!email && !familyName) return;
                if (email && existingEmails.has(email)) updateContacts += 1;
                else newContacts += 1;
                normalizeOutlookAssistGroups(contact?.groups || contact?.group).forEach(group => groups.add(group));
            });
            let newSets = 0;
            let updateSets = 0;
            sets.forEach(set => {
                const name = String(set?.name || '').trim();
                if (name && existingSetNames.has(name)) updateSets += 1;
                else newSets += 1;
            });
            return [
                TXT.addressBookDiffTitle,
                `${TXT.newContacts}: ${newContacts}`,
                `${TXT.updateContacts}: ${updateContacts}`,
                `${TXT.newRecipientSets}: ${newSets}`,
                `${TXT.updateRecipientSets}: ${updateSets}`,
                `${TXT.groups}: ${groups.size}`,
                '',
                TXT.importProceed
            ];
        },

        async importOutlookAssistPersonalData(jsonText) {
            if (this._outlookAssistImporting) return false;
            if (this._outlookAssistEditingTemplateId) {
                this.showToast('テンプレートの編集を終了してから個人入力してください。', 'warning');
                return false;
            }
            let payload;
            try { payload = this.readOutlookAssistPersonalData(jsonText); }
            catch {
                this.showToast(TXT.personalImportInvalid, 'warning');
                return false;
            }
            const state = this.getOutlookAssistState();
            const selected = state.selectedWorker;
            const worker = String(payload.worker || '').trim();
            const target = this.getOutlookAssistSelectableWorkers().includes(worker) ? worker : selected;
            if (!target) {
                this.showToast(TXT.personalImportNoWorker, 'warning');
                return false;
            }
            const current = this.getOutlookAssistDraftPages(target);
            const index = state.draftPageIndexByWorker[target];
            if (payload.copyStatus && !payload.draft && !payload.draftPages &&
                (worker !== target || payload.copyTarget?.pageId !== current[index].pageId ||
                payload.copyTarget?.mailRevision !== current[index].mailRevision)) {
                this.showToast('コピー状態の保存元とページまたは内容が一致しません。元のページを開くか、下書きも含めたファイルを選んでください。', 'warning');
                return false;
            }
            const incoming = payload.draftPages || (payload.draft ? [payload.draft] : []);
            const sourcePage = this.getCurrentOutlookAssistDraft().pageId;
            const shared = this.planOutlookSharedImport(payload);
            const sharedBefore = shared.length ? this.outlookSharedSnapshot(state) : '';
            let sharedCount = 0;
            const main = document.getElementById('outlook-assist-main');
            this._outlookAssistImporting = true;
            try {
                const before = JSON.stringify(current);
                const review = reviewQuoteImport(this,payload,target,current,index);
                const { action, backup } = await this.confirmOutlookAssistPersonalImport(payload, target, current, index, shared, review);
                if (incoming.length ? !['replace', 'append'].includes(action) : action !== 'merge') return false;
                const replacing = action === 'replace';
                const accepted = incoming.flatMap((_,i) => replacing || !review.append[i] ? [i] : []);
                if ((replacing && review.replace.some(Boolean)) || (incoming.length && !accepted.length)) return false;
                const overwrite = shared.filter(x => x.action === 'overwrite');
                const changed = shared.filter(x => x.action !== 'skip');
                if (!incoming.length && !payload.copyStatus && !changed.length) {
                    this.showToast('すべてスキップしました。', 'info');
                    return false;
                }
                const warnings = [];
                if (replacing) warnings.push(`「${target}」の${payload.draftPages ? '全ページ' : (index + 1) + 'ページ目'}`);
                if (overwrite.length) warnings.push(`部署の共有データ ${overwrite.length}件`);
                const duplicates = review.repeated.filter(x => x?.[action] && !x.request).length;
                const requests = review.repeated.filter(x => x?.[action] && x.request).length;
                const prompt = [
                    requests && '同じ依頼メールが' + requests + '件重複します。返信待ちが二重に数えられる場合があります。',
                    duplicates && '同じ催促メールが' + duplicates + '件重複します。',
                    !replacing && (requests || duplicates) && 'それでも追加しますか？',
                    warnings.length && warnings.join('、') + 'を上書きしますか？'
                ].filter(Boolean).join('\n\n');
                if (prompt && !confirm(prompt)) return false;
                const checkDestination = () => {
                    if (state !== this.getOutlookAssistState() || state.selectedWorker !== selected ||
                        this.getCurrentOutlookAssistDraft().pageId !== sourcePage ||
                        !this.getOutlookAssistSelectableWorkers().includes(target) ||
                        state.draftPageIndexByWorker[target] !== index ||
                        (sharedBefore && sharedBefore !== this.outlookSharedSnapshot(state)) ||
                        before !== JSON.stringify(this.getOutlookAssistDraftPages(target)) ||
                        JSON.stringify(review) !== JSON.stringify(reviewQuoteImport(this,payload,target,current,index))) {
                        throw new Error('取り込み先が変わりました。');
                    }
                };
                checkDestination();
                if (backup && (replacing || overwrite.length)) {
                    this.exportOutlookAssistPersonalBackupForWorker(target, overwrite, replacing);
                }
                if (main) main.inert = true;
                clearTimeout(this._outlookAssistSaveTimer);
                const replaced = !replacing ? [] : payload.draftPages ? current : [current[index]];
                await store.runAtomicSaveBatch(() => {
                    checkDestination();
                    if (incoming.length) {
                        const pages = current.slice();
                        const newIds = new Map(accepted.map(i => [i,newOutlookPageId()]));
                        const idMap = new Map(accepted.flatMap(i => incoming[i].pageId ? [[incoming[i].pageId,newIds.get(i)]] : []));
                        const added = accepted.map(i => {
                            const page = incoming[i], parent = review.parents[i];
                            const reminderFor = page.partMail?.quote && replacing && idMap.has(page.reminderFor) ? idMap.get(page.reminderFor) :
                                parent?.pageId || newIds.get(parent?.position);
                            const draft = normalizeOutlookAssistDraftRecord({...page,pageId:newIds.get(i),reminderFor,
                                // A missing legacy timestamp must not make a backup newer than the current request.
                                mailStatusAt: [page.mailStatusAt,page.updatedAt].find(v => typeof v === 'string' &&
                                    Number.isFinite(Date.parse(v))) || new Date(0).toISOString(),
                                reminderSourceId:page.reminderSourceId || (page.reminderFor ? page.pageId : undefined),
                                mailSourceId:page.mailSourceId || page.pageId,quoteSourceId:page.quoteSourceId || page.pageId});
                            if (replacing && review.preserve[i]) Object.assign(draft,review.preserve[i]);
                            state.copyStatus[pageStatusKey(target, draft)] = normalizeCopyStatus(payload.copyStatuses?.[i] ?? payload.copyStatus);
                            return draft;
                        });
                        for (const page of replaced) delete state.copyStatus[pageStatusKey(target, page)];
                        const start = !replacing ? pages.length : payload.draftPages ? 0 : index;
                        const result = [...pages.slice(0, start), ...added, ...pages.slice(start + replaced.length)];
                        if (replacing && !payload.draftPages && (current[index].partMail?.quote ||
                            (ordinaryReminderMatches(current[index],added[0]) && !current[index].reminderFor &&
                                (current[index].mailSourceId || current[index].pageId) === added[0].mailSourceId))) {
                            for (const [i,page] of result.entries()) if (page.reminderFor === current[index].pageId)
                                result[i] = {...page,reminderFor:added[0].pageId};
                        }
                        const links = new Map();
                        for (const i of accepted) for (const id of review.relinks[i] || []) links.set(id,newIds.get(i));
                        for (const [i,page] of result.entries()) if (links.has(page.pageId))
                            result[i] = {...page,reminderFor:links.get(page.pageId)};
                        reconcileReminders(result,undefined,new Set(added));
                        const activeIndex = start + Math.max(0,accepted.indexOf(payload.draftPageIndex));
                        state.draftPagesByWorker[target] = result;
                        state.draftPageIndexByWorker[target] = activeIndex;
                        state.draftsByWorker[target] = result[activeIndex];
                    } else if (payload.copyStatus) {
                        state.copyStatus[pageStatusKey(target, current[index])] = normalizeCopyStatus(payload.copyStatus);
                    }
                    sharedCount = this.applyOutlookSharedImport(shared, payload);
                    state.selectedWorker = target;
                });
                for (const page of replaced) delete this._outlookAssistBodyHistoryByWorker?.[pageHistoryKey(target, page)];
                this._outlookAssistShowDraftPageList = false;
                if (payload.draftPages && replacing) this.outlookRemovedPages().length = 0;
                this.renderOutlookAssist();
                const summary = [accepted.length && `下書き ${accepted.length}件`,
                    incoming.length > accepted.length && `除外 ${incoming.length - accepted.length}ページ`,
                    sharedCount && `共有 ${sharedCount}件`,
                    shared.length > sharedCount && `スキップ ${shared.length - sharedCount}件`].filter(Boolean);
                this.showToast(target + '　' + TXT.personalImported + (summary.length ? '（' + summary.join('、') + '）' : ''), 'success');
                return true;
            } catch {
                this.renderOutlookAssist();
                this.showToast('個人入力を完了できませんでした。取り込み先と保存状態を確認してください。', 'error');
                return false;
            } finally {
                this._outlookAssistImporting = false;
                if (main) main.inert = false;
            }
        },

        exportOutlookAssistPersonalBackupForWorker(worker, overwrite = [], drafts = true) {
            const payload = this.buildOutlookAssistPersonalPayload(worker, {
                draft: drafts, copyStatus: drafts, templates: false, addressBook: false, scope: 'all'
            });
            for (const { kind, existing } of overwrite) {
                (payload[kind] ||= []).push(existing);
                payload.includes[kind === 'templates' ? 'templates' : 'addressBook'] = true;
            }
            this.downloadOutlookAssistPersonalData(payload, true);
        },

        outlookSharedSnapshot(state) {
            return JSON.stringify([state.templates, state.recipientContacts, state.recipientSets,
                state.recipientGroupColors, state.recipientGroupUpdatedAt, state.quickPhrases, state.subjectPresets]);
        },

        planOutlookSharedImport(payload) {
            const state = this.getOutlookAssistState();
            const rows = [];
            for (const [kind, label, key, prefix] of [
                ['templates', 'テンプレート', 'title', 'tmpl'],
                ['recipientContacts', '連絡先', 'email', 'addr'],
                ['recipientSets', '宛先セット', 'name', 'rcpt']
            ]) {
                const contacts = kind === 'recipientContacts';
                const title = item => contacts ? this.getOutlookAssistContactName(item) : String(item[key] || '').trim();
                const index = new Map();
                const lookup = item => outlookKey(item[key]) || (contacts ? '氏名 ' + outlookKey(title(item)) : '');
                const names = new Set(state[kind].map(item => outlookKey(title(item))));
                for (const record of state[kind]) {
                    const id = lookup(record);
                    if (!index.has(id)) index.set(id, []);
                    index.get(id).push(record);
                }
                const seen = new Set();
                for (const item of payload[kind] || []) {
                    const value = title(item);
                    const id = lookup(item);
                    if (!id || !value || (contacts && !item.email && !item.familyName)) continue;
                    const matches = index.get(id) || [];
                    const conflict = !!matches.length || seen.has(id);
                    const existing = matches.length === 1 && !seen.has(id) ? matches[0] : null;
                    let alias = value;
                    if (conflict) {
                        let ordinal = 2;
                        do { alias = value + '（' + ordinal++ + '）'; } while (names.has(outlookKey(alias)));
                    }
                    names.add(outlookKey(alias));
                    seen.add(id);
                    rows.push({ kind, label, key, prefix, value, item, conflict, existing, alias,
                        action: conflict ? 'skip' : 'add' });
                }
            }
            return rows;
        },

        renderOutlookSharedChoices(dialog, rows) {
            const host = dialog.querySelector('.outlook-shared-choices');
            const conflicts = rows.filter(row => row.conflict);
            if (!conflicts.length) return;
            const el = (parent, tag, text) => {
                const node = document.createElement(tag);
                if (text != null) node.textContent = text;
                parent.appendChild(node);
                return node;
            };
            const describe = (kind, x) => {
                if (!x) return '同じファイル内の重複、または一致する登録が複数あります。';
                return kind === 'recipientContacts' ? [this.getOutlookAssistContactName(x), x.email,
                    normalizeOutlookAssistGroups(x.groups || x.group).join('、'), x.note].filter(Boolean).join('　')
                    : [x.subject, x.body, ...RECIPIENT_FIELDS.filter(k => x[k]).map(k =>
                        (k === 'to' ? '宛先' : k.toUpperCase()) + '　' + x[k])].filter(Boolean).join('\n') || '未入力';
            };
            el(host, 'h4', `共有データの重複　${conflicts.length}件`);
            el(host, 'p', '既存の登録を残すため、初めはスキップします。変更するものだけ選んでください。');
            conflicts.forEach(row => {
                const box = el(host, 'section');
                const label = row.label + '　' + row.value;
                el(box, 'b', label);
                const choose = el(box, 'select');
                choose.setAttribute('aria-label', label + ' の取り込み方法');
                choose.add(new Option('スキップ', 'skip'));
                choose.add(new Option('別名保存', 'rename'));
                if (row.existing) choose.add(new Option('上書き', 'overwrite'));
                const alias = el(box, 'label', row.kind === 'recipientContacts'
                    ? '別名（同じメールアドレスで追加）' : '新しい名前');
                const input = el(alias, 'input');
                input.type = 'text';
                input.value = row.alias;
                alias.hidden = true;
                const details = el(box, 'details');
                el(details, 'summary', '内容を比較');
                for (const [name, x] of [['登録済み', row.existing], ['ファイル', row.item]]) {
                    el(details, 'b', name);
                    el(details, 'pre', describe(row.kind, x));
                }
                choose.onchange = () => {
                    row.action = choose.value;
                    alias.hidden = row.action !== 'rename';
                    if (!alias.hidden) input.focus();
                    dialog.querySelector('.outlook-import-error').textContent = '';
                };
                input.oninput = () => { row.alias = input.value.trim(); };
                row.input = input;
            });
        },

        validateOutlookSharedNames(rows) {
            const state = this.getOutlookAssistState();
            const names = new Set();
            for (const kind of ['templates', 'recipientContacts', 'recipientSets']) {
                for (const x of state[kind]) {
                    const text = kind === 'recipientContacts' ? this.getOutlookAssistContactName(x) :
                        (kind === 'templates' ? x.title : x.name);
                    names.add(kind + '/' + outlookKey(text));
                }
            }
            for (const row of rows) if (row.action === 'add') names.add(row.kind + '/' + outlookKey(row.value));
            for (const row of rows) {
                if (row.action !== 'rename') continue;
                const key = row.kind + '/' + outlookKey(row.alias);
                if (!row.alias || names.has(key)) return row;
                names.add(key);
            }
            return null;
        },

        applyOutlookSharedImport(rows, payload) {
            const state = this.getOutlookAssistState();
            const stamp = new Date().toISOString();
            let count = 0;
            const groups = new Set();
            for (const row of rows) {
                if (row.action === 'skip') continue;
                const { kind, item, prefix } = row;
                const list = state[kind];
                const previous = row.action === 'overwrite' && list.find(x => x.id === row.existing?.id);
                if (row.action === 'overwrite' && !previous) throw Error('共有データの変更');
                const name = row.action === 'rename' ? row.alias : row.value;
                // Preserve the local ID on explicit replacement only. Never reuse an ID from a file.
                const record = { id: previous?.id || newOutlookRecordId(prefix), updatedAt: stamp };
                if (kind === 'recipientContacts') {
                    const memberships = normalizeOutlookAssistGroups(item.groups || item.group);
                    memberships.forEach(group => groups.add(group));
                    Object.assign(record, {
                        familyName: row.action === 'rename' ? name : String(item.familyName || '').trim(),
                        givenName: row.action === 'rename' ? '' : String(item.givenName || '').trim(),
                        email: String(item.email || '').trim(), note: String(item.note || '').trim(),
                        group: memberships[0] || '', groups: memberships
                    });
                } else {
                    for (const key of RECIPIENT_FIELDS) record[key] = String(item[key] || '');
                    if (kind === 'templates') {
                        Object.assign(record, {
                            title: name, subject: String(item.subject || ''), body: String(item.body || ''),
                            softBreaks: validSoftBreaks(item),
                        insertLabel: String(item.insertLabel || TXT.machine), machineName: String(item.machineName || ''),
                        ...Object.fromEntries(EXTRA_INSERTS.map(slot => [slot.label, insertName(item, slot)])),
                        manualLayout: item.manualLayout === true,
                            category: this.getOutlookAssistTemplateCategoryId(item.category || 'other'),
                            cardColor: normalizeOutlookAssistTemplateColor(item.cardColor), favorite: !!item.favorite,
                            useCount: Math.max(0, Number(item.useCount) || 0), lastUsedAt: String(item.lastUsedAt || ''),
                            wrapAt: Math.max(10, Math.min(120, Number(item.wrapAt) || DEFAULT_WRAP_AT)),
                            order: previous?.order ?? this.getNextOutlookAssistTemplateOrder()
                        });
                    } else record.name = name;
                }
                if (previous) Object.assign(previous, record);
                else list.push(record);
                count++;
            }
            for (const group of groups) {
                if (!Object.hasOwn(state.recipientGroupColors, group) && payload.recipientGroupColors?.[group]) {
                    state.recipientGroupColors[group] = normalizeOutlookAssistTemplateColor(payload.recipientGroupColors[group]);
                }
                state.recipientGroupUpdatedAt[group] = stamp;
            }
            return count;
        },
        outlookRecordsToKeep(page) {
            const count = page.pageId && this.getOutlookAssistDraftPages().filter(p => p.reminderFor === page.pageId).length;
            return [quoteRecords(page), count && '関連する催促メール' + count + '件'].filter(Boolean).join('と');
        },

        clearOutlookAssistDraft() {
            const state = this.getOutlookAssistState();
            const worker = state.selectedWorker;
            if (!worker) return;
            const records = this.outlookRecordsToKeep(this.getCurrentOutlookAssistDraft());
            if (records && !this._outlookAssistTemplateSession) {
                if (!confirm(records + 'があります。元の下書きと記録を残し、空白ページを開きますか？')) return;
                this.newOutlookDraftPage();
                return;
            }
            if (!confirm(`${worker}${TXT.draftClearAsk}`)) return;
            const empty = createEmptyDraft();
            this.beginOutlookMailChange('クリア', empty);
            this.setCurrentOutlookAssistDraft(empty);
            if (this._outlookAssistTemplateSession) this._outlookAssistTemplateSession.flags = {};
            else state.copyStatus[this.getOutlookAssistCopyStatusKey(worker)] = {};
            store.save();
            this.renderOutlookAssist();
        }
    });

    MaintenanceApp.prototype.commitOutlookAssistRecipientField = function (field) {
        if (!RECIPIENT_FIELDS.includes(field)) return;
        const input = document.getElementById(`outlook-assist-${field}`);
        if (!input || !this.saveOutlookAssistDraftFromForm()) return;
        const draft = this.getCurrentOutlookAssistDraft();
        const value = this.normalizeOutlookAssistRecipientItems(this.splitOutlookAssistRecipients(draft[field])).join('; ');
        if (value !== draft[field]) this.setCurrentOutlookAssistDraft({ ...draft, [field]: value });
        // Do not detach the chip under the pointer when focus moves to one of its buttons.
        if (!input.value && input.dataset.baseRecipients === value) return;
        input.value = '';
        input.dataset.baseRecipients = value;
        // Keep the next click target and keyboard focus intact on blur.
        input.parentElement.querySelector('.outlook-recipient-chip-row')?.remove();
        input.insertAdjacentHTML('beforebegin', this.getOutlookAssistRecipientChipsHtml(field, value));
        this.renderOutlookAssistPreview();
        this.renderOutlookAssistCopyChecklist();
        this.renderOutlookAssistAssistPanels();
    };

MaintenanceApp.prototype.handleOutlookAssistRecipientKeydown = function (event, field) {
        if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    this.commitOutlookAssistRecipientField(field, true);
};

document.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    const input = event.target?.closest?.('#outlook-assist-to, #outlook-assist-cc, #outlook-assist-bcc');
    const outlookApp = window.app || (typeof app !== 'undefined' ? app : null);
    if (!input || !outlookApp?.handleOutlookAssistRecipientKeydown) return;
    const field = input.id.replace('outlook-assist-', '');
    outlookApp.handleOutlookAssistRecipientKeydown(event, field);
});

const outlookAssistRecipientChipStyle = document.createElement('style');
outlookAssistRecipientChipStyle.textContent = `
    .outlook-recipient-chip {
        background: #fff4d6 !important;
        border-color: #f59e0b !important;
        color: #7c2d12 !important;
        box-shadow: 0 1px 0 rgba(245, 158, 11, 0.18) !important;
    }
    .outlook-recipient-chip button {
        background: #fde68a !important;
        color: #7c2d12 !important;
    }
    .outlook-recipient-chip button:hover {
        background: #fbbf24 !important;
        color: #451a03 !important;
    }
`;
document.head.appendChild(outlookAssistRecipientChipStyle);

const OUTLOOK_ASSIST_GROUP_COLOR_KEY = 'outlookAssistGroupColors';

const getOutlookAssistGroupColors = () => {
    try {
        return JSON.parse(localStorage.getItem(OUTLOOK_ASSIST_GROUP_COLOR_KEY) || '{}') || {};
    } catch (error) {
        return {};
    }
};

const saveOutlookAssistGroupColors = colors => {
    localStorage.setItem(OUTLOOK_ASSIST_GROUP_COLOR_KEY, JSON.stringify(colors || {}));
};

const getReadableOutlookAssistGroupTextColor = color => {
    const hex = String(color || '').replace('#', '');
    if (hex.length !== 6) return '#0f172a';
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return ((r * 299 + g * 587 + b * 114) / 1000) > 150 ? '#0f172a' : '#ffffff';
};

const tintOutlookAssistGroupColor = color => {
    const hex = String(color || '').replace('#', '');
    if (hex.length !== 6) return '#eaf6ff';
    const mix = value => Math.round(parseInt(value, 16) * 0.18 + 255 * 0.82).toString(16).padStart(2, '0');
    return `#${mix(hex.slice(0, 2))}${mix(hex.slice(2, 4))}${mix(hex.slice(4, 6))}`;
};

const getOutlookAssistGroupCardName = card => {
    const clone = card.cloneNode(true);
    clone.querySelectorAll('button, input, .outlook-group-color-control').forEach(node => node.remove());
    const lines = String(clone.textContent || '').split(/\n+/).map(line => line.trim()).filter(Boolean);
    return lines.find(line => !line.includes('最終更新') && !line.includes('所属') && !line.includes('@')) || '';
};

const applyOutlookAssistGroupCardColor = (card, groupName, color) => {
    if (!card || !groupName) return;
    if (!color) {
        card.style.removeProperty('background');
        card.style.removeProperty('border-color');
        card.style.removeProperty('color');
        return;
    }
    const textColor = getReadableOutlookAssistGroupTextColor(color);
    card.style.setProperty('background', tintOutlookAssistGroupColor(color), 'important');
    card.style.setProperty('border-color', color, 'important');
    card.style.setProperty('color', textColor === '#ffffff' ? '#0f172a' : textColor, 'important');
};

const enhanceOutlookAssistGroupColorControls = () => {
    const colors = getOutlookAssistGroupColors();
    document.querySelectorAll('button').forEach(button => {
        if (!String(button.textContent || '').includes('グループ一括追加')) return;
        const card = button.closest('article, li, section, .card, [class*="card"], [class*="group"]') || button.parentElement;
        if (!card || card.dataset.outlookGroupColorReady === '1') return;
        const groupName = getOutlookAssistGroupCardName(card);
        if (!groupName) return;
        card.dataset.outlookGroupColorReady = '1';
        applyOutlookAssistGroupCardColor(card, groupName, colors[groupName]);

        const control = document.createElement('label');
        control.className = 'outlook-group-color-control';
        control.title = 'グループの色を変更';
        control.innerHTML = '<i class="fa-solid fa-palette"></i><input type="color" aria-label="グループの色">';
        const input = control.querySelector('input');
        input.value = colors[groupName] || '#eaf6ff';
        input.addEventListener('input', event => {
            const nextColors = getOutlookAssistGroupColors();
            nextColors[groupName] = event.target.value;
            saveOutlookAssistGroupColors(nextColors);
            applyOutlookAssistGroupCardColor(card, groupName, event.target.value);
        });
        button.insertAdjacentElement('afterend', control);
    });
};

const outlookAssistGroupColorStyle = document.createElement('style');
outlookAssistGroupColorStyle.textContent = `
    .outlook-group-color-control {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        margin-left: 8px;
        border: 1px solid #cbd5e1;
        border-radius: 12px;
        background: #ffffff;
        color: #0f172a;
        cursor: pointer;
        vertical-align: middle;
    }
    .outlook-group-color-control input {
        width: 0;
        height: 0;
        opacity: 0;
        position: absolute;
        pointer-events: none;
    }
    .outlook-group-color-control:hover {
        border-color: #f59e0b;
        color: #c2410c;
    }
`;
document.head.appendChild(outlookAssistGroupColorStyle);

document.addEventListener('DOMContentLoaded', enhanceOutlookAssistGroupColorControls);
new MutationObserver(enhanceOutlookAssistGroupColorControls).observe(document.documentElement, {
    childList: true,
    subtree: true
});


const outlookAssistBulkNameEmailImportStyle = document.createElement('style');
outlookAssistBulkNameEmailImportStyle.textContent = `
    .outlook-bulk-name-email-import {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: 36px;
        padding: 6px 13px;
        margin-left: 4px;
        border: 1px solid #f59e0b;
        border-radius: 12px;
        background: #fff7ed;
        color: #c2410c;
        font-size: 0.78rem;
        line-height: 1.12;
        font-weight: 800;
        cursor: pointer;
    }
    .outlook-bulk-name-email-import:hover {
        background: #fed7aa;
        color: #7c2d12;
    }
`;
document.head.appendChild(outlookAssistBulkNameEmailImportStyle);

MaintenanceApp.prototype.openOutlookAssistBulkNameEmailImportDialog = function () {
    document.getElementById('outlook-bulk-name-email-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'outlook-bulk-name-email-modal';
    modal.className = 'is-open';
    modal.innerHTML = `
        <div class="outlook-bulk-modal-backdrop"></div>
        <section class="outlook-bulk-modal-panel">
            <button type="button" class="outlook-bulk-modal-close" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
            <h2>名前メール一括登録</h2>
            <label>グループ名<input id="outlook-bulk-group-name" placeholder="例: プラント"></label>
            <label>Outlookからコピーした宛先<textarea id="outlook-bulk-name-email-text" placeholder="山田 太郎 <taro@example.com>"></textarea></label>
            <div class="outlook-bulk-modal-actions">
                <button type="button" id="outlook-bulk-preview-button"><i class="fa-solid fa-eye"></i> プレビュー</button>
                <button type="button" id="outlook-bulk-register-button"><i class="fa-solid fa-address-book"></i> 登録</button>
            </div>
            <div id="outlook-bulk-name-email-preview">貼り付け後にプレビューできます。</div>
        </section>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector('.outlook-bulk-modal-backdrop').addEventListener('click', close);
    modal.querySelector('.outlook-bulk-modal-close').addEventListener('click', close);
    const renderPreview = () => {
        const entries = this.parseOutlookAssistNameEmailEntries(modal.querySelector('#outlook-bulk-name-email-text').value).filter(entry => entry.email);
        modal.querySelector('#outlook-bulk-name-email-preview').innerHTML = entries.length
            ? entries.map(entry => `<div><b>${this.escapeHtml(entry.displayName || entry.email)}</b><span>${this.escapeHtml(entry.email)}</span></div>`).join('')
            : 'メールアドレスを読み取れませんでした。';
        return entries;
    };
    modal.querySelector('#outlook-bulk-preview-button').addEventListener('click', renderPreview);
    modal.querySelector('#outlook-bulk-register-button').addEventListener('click', () => {
        const group = modal.querySelector('#outlook-bulk-group-name').value.trim();
        const entries = renderPreview();
        if (!group) {
            alert('グループ名を入力してください。');
            return;
        }
        if (!entries.length) return;
        const state = this.getOutlookAssistState();
        const contacts = state.recipientContacts || [];
        entries.forEach(entry => {
            const emailKey = MaintenanceApp.toHalfWidthLower(entry.email);
            const existing = contacts.find(contact => MaintenanceApp.toHalfWidthLower(contact.email || '') === emailKey);
            const nameParts = String(entry.displayName || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
            const familyName = nameParts[0] || entry.email;
            const givenName = nameParts.slice(1).join(' ');
            if (existing) {
                const groups = Array.isArray(existing.groups) ? existing.groups : String(existing.group || '').split(/[;,、\n]+/).map(item => item.trim()).filter(Boolean);
                if (!groups.includes(group) && groups.length < 7) groups.push(group);
                existing.groups = groups;
                existing.group = groups.join(', ');
                existing.updatedAt = new Date().toISOString();
            } else {
                contacts.push({ id: `contact-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, familyName, givenName, email: entry.email, groups: [group], group, note: '', updatedAt: new Date().toISOString() });
            }
        });
        state.recipientContacts = contacts;
        store.save();
        close();
        this.renderOutlookAssist?.();
    });
};

MaintenanceApp.prototype.bulkRegisterOutlookAssistNameEmailGroup = function () {
    this.openOutlookAssistBulkNameEmailImportDialog();
};

const enhanceOutlookAssistChecklistToggle = () => {
    return;
    const panel = [...document.querySelectorAll('[class*="outlook"], div, section')].find(element => String(element.textContent || '').includes('宛先チェック') && !element.querySelector?.('.outlook-checklist-toggle'));
    if (!panel) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'outlook-checklist-toggle';
    button.innerHTML = '<i class="fa-solid fa-list-check"></i> チェック表示';
    button.addEventListener('click', () => panel.classList.toggle('outlook-checklist-collapsed'));
    panel.insertAdjacentElement('afterbegin', button);
    panel.classList.add('outlook-checklist-collapsed');
};


const outlookAssistEnhancementStyle = document.createElement('style');
outlookAssistEnhancementStyle.textContent = `
    #outlook-assist-duplicate-detail {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        margin: 8px 0;
        border: 1px solid #f59e0b;
        border-radius: 10px;
        background: #fff7ed;
        color: #9a3412;
        font-weight: 800;
    }
    #outlook-assist-duplicate-detail span {
        padding: 4px 8px;
        border-radius: 999px;
        background: #ffedd5;
    }
    .outlook-date-format-control {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-height: 40px;
        padding: 0 10px;
        border: 1px solid #cbd5e1;
        border-radius: 12px;
        background: #ffffff;
        color: #0f172a;
        font-weight: 800;
    }
    .outlook-date-format-control select {
        border: 0;
        background: transparent;
        font-weight: 800;
    }
    #outlook-bulk-name-email-modal {
        position: fixed;
        inset: 0;
        z-index: 99999;
    }
    .outlook-bulk-modal-backdrop {
        position: absolute;
        inset: 0;
        background: rgba(15, 23, 42, 0.42);
    }
    .outlook-bulk-modal-panel {
        position: absolute;
        top: 50%;
        left: 50%;
        width: min(720px, calc(100vw - 32px));
        max-height: calc(100vh - 48px);
        overflow: auto;
        transform: translate(-50%, -50%);
        padding: 20px;
        border-radius: 16px;
        background: #ffffff;
        box-shadow: 0 24px 80px rgba(15, 23, 42, 0.22);
    }
    .outlook-bulk-modal-panel label {
        display: grid;
        gap: 6px;
        margin: 12px 0;
        font-weight: 800;
    }
    .outlook-bulk-modal-panel input,
    .outlook-bulk-modal-panel textarea {
        width: 100%;
        border: 1px solid #bfdbfe;
        border-radius: 10px;
        background: #eff6ff;
        padding: 10px 12px;
        font: inherit;
    }
    .outlook-bulk-modal-panel textarea {
        min-height: 160px;
        resize: vertical;
    }
    .outlook-bulk-modal-close {
        float: right;
        width: 44px;
        height: 44px;
        border-radius: 12px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
    }
    .outlook-bulk-modal-actions {
        display: flex;
        gap: 10px;
        margin: 12px 0;
    }
    .outlook-bulk-modal-actions button {
        min-height: 44px;
        padding: 0 16px;
        border-radius: 12px;
        border: 1px solid #10b981;
        background: #ecfdf5;
        color: #047857;
        font-weight: 800;
    }
    #outlook-bulk-name-email-preview div {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 10px;
        border-bottom: 1px solid #e2e8f0;
    }
    .outlook-checklist-toggle {
        min-height: 36px;
        padding: 0 12px;
        border: 1px solid #f59e0b;
        border-radius: 999px;
        background: #fff7ed;
        color: #c2410c;
        font-weight: 800;
    }
    .outlook-checklist-collapsed > *:not(.outlook-checklist-toggle) {
        display: none !important;
    }
`;
document.head.appendChild(outlookAssistEnhancementStyle);

const outlookAssistChecklistRecoveryStyle = document.createElement('style');
outlookAssistChecklistRecoveryStyle.textContent = `
    .outlook-checklist-collapsed > *:not(.outlook-checklist-toggle) {
        display: revert !important;
    }
    .outlook-checklist-toggle {
        width: auto !important;
        height: 36px !important;
        min-height: 36px !important;
        padding: 0 12px !important;
        border-radius: 999px !important;
    }
    #outlook-bulk-name-email-modal:not(.is-open) {
        display: none !important;
        pointer-events: none !important;
    }
    body > .outlook-bulk-modal-backdrop,
    body > .outlook-bulk-modal-panel {
        display: none !important;
        pointer-events: none !important;
    }
`;
document.head.appendChild(outlookAssistChecklistRecoveryStyle);

var formatOutlookAssistDateSafe = function (month, day) {
    var m = Number(month);
    var d = Number(day);
    if (!m || !d) return String(month || '') + '/' + String(day || '');
    var format = getOutlookAssistDateFormatSafe();
    if (format === 'jp') return m + '月' + d + '日';
    if (format === 'weekday') {
        var now = new Date();
        var date = new Date(now.getFullYear(), m - 1, d);
        var weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        return m + '/' + d + '(' + weekdays[date.getDay()] + ')';
    }
    return m + '/' + d;
};
var getOutlookAssistDuplicateRecipientsSafe = function (outlookApp) {
    if (!outlookApp?.getCurrentOutlookAssistDraft || !outlookApp?.splitOutlookAssistRecipients) return [];
    var draft = outlookApp.getCurrentOutlookAssistDraft();
    var labels = { to: '宛先', cc: 'CC', bcc: 'BCC' };
    var contacts = outlookApp.getOutlookAssistState?.().recipientContacts || [];
        var name = outlookApp.outlookContactLabels(contacts);
    var rows = new Map();
    ['to', 'cc', 'bcc'].forEach(function (field) {
        outlookApp.splitOutlookAssistRecipients(draft[field] || '').forEach(function (item) {
            var key = MaintenanceApp.toHalfWidthLower(item);
            if (!key) return;
                var label = name(item);
            if (!rows.has(key)) rows.set(key, { label: label, fields: [] });
            rows.get(key).fields.push(labels[field]);
        });
    });
    return Array.from(rows.values()).filter(function (row) {
        return new Set(row.fields).size > 1 || row.fields.length > 1;
    }).map(function (row) {
        return {
            label: row.label,
            fields: Array.from(new Set(row.fields))
        };
    });
};

var renderOutlookAssistDuplicateWarningSafe = function () {
    var outlookApp = window.app || (typeof app !== 'undefined' ? app : null);
    var existing = document.getElementById('outlook-assist-duplicate-warning-safe');
    if (!outlookApp) {
        existing?.remove();
        return;
    }
    var duplicates = getOutlookAssistDuplicateRecipientsSafe(outlookApp);
    if (!duplicates.length) {
        existing?.remove();
        return;
    }
    var anchor = document.querySelector('#outlook-assist-bcc')?.closest?.('.outlook-recipient-field')
        || document.querySelector('#outlook-assist-bcc')?.parentElement
        || document.querySelector('#outlook-assist-to')?.parentElement;
    if (!anchor) return;
    var panel = existing || document.createElement('div');
    panel.id = 'outlook-assist-duplicate-warning-safe';
    panel.innerHTML = '<strong><i class="fa-solid fa-triangle-exclamation"></i> 宛先重複</strong>' + duplicates.map(function (item) {
        return '<span>' + outlookApp.escapeHtml(item.label) + ': ' + outlookApp.escapeHtml(item.fields.join(' / ')) + '</span>';
    }).join('');
    if (!existing) anchor.insertAdjacentElement('afterend', panel);
};

var scheduleOutlookAssistDuplicateWarningSafe = function () {
    setTimeout(renderOutlookAssistDuplicateWarningSafe, 0);
};

[
    'commitOutlookAssistRecipientField',
    'appendOutlookAssistEmailsToField',
    'removeOutlookAssistRecipientChip',
    'saveOutlookAssistDraftFromForm',
    'renderOutlookAssist'
].forEach(function (methodName) {
    var original = MaintenanceApp?.prototype?.[methodName];
    if (typeof original !== 'function' || original.outlookDuplicateSafeWrapped) return;
    var wrapped = function () {
        var result = original.apply(this, arguments);
        scheduleOutlookAssistDuplicateWarningSafe();
        return result;
    };
    wrapped.outlookDuplicateSafeWrapped = true;
    MaintenanceApp.prototype[methodName] = wrapped;
});

var outlookAssistDuplicateWarningSafeStyle = document.createElement('style');
outlookAssistDuplicateWarningSafeStyle.textContent = `
    #outlook-assist-duplicate-warning-safe {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin: 6px 0 8px;
        padding: 8px 10px;
        border: 1px solid #f59e0b;
        border-radius: 10px;
        background: #fff7ed;
        color: #9a3412;
        font-weight: 800;
    }
    #outlook-assist-duplicate-warning-safe span {
        padding: 3px 8px;
        border-radius: 999px;
        background: #ffedd5;
    }
`;
document.head.appendChild(outlookAssistDuplicateWarningSafeStyle);

    // Ver.194 stored one fallback for the entire browser. Only explicit personal choices can be migrated.
    function saveOutlookAssistDateFormatForWorkerSafe(format) {
        const state = getState();
        if (state.selectedWorker) state.dateFormatByWorker[state.selectedWorker] = format;
    }
    function getOutlookAssistDateFormatSafe() {
        const state = store.activeData.outlookAssist;
        const worker = state?.selectedWorker;
        if (!worker) return 'slash';
        const valid = value => ['slash', 'jp', 'weekday'].includes(value);
        const current = state.dateFormatByWorker?.[worker];
        if (valid(current)) return current;
        try {
            const previous = JSON.parse(localStorage.getItem('outlookAssistDateFormatByWorker') || '{}')?.[worker];
            if (!valid(previous)) return 'slash';
            const ambiguous = Object.values(store.data.deptData || {}).some(dept => dept !== store.activeData &&
                (dept?.shiftNotebookGroupPresets?.some(group => group?.members?.includes(worker)) ||
                Object.hasOwn(dept?.outlookAssist?.draftsByWorker || {}, worker)));
            if (!ambiguous) {
                (state.dateFormatByWorker ||= {})[worker] = previous;
                return previous;
            }
        } catch { /* Browsers can disable local storage. */ }
        return 'slash';
    }

var openOutlookAssistBulkTextExpandSafe = function (sourceTextarea) {
    if (!sourceTextarea) return;
    document.getElementById('outlook-bulk-text-expand-modal')?.remove();
    var modal = document.createElement('div');
    modal.id = 'outlook-bulk-text-expand-modal';
    modal.innerHTML = `
        <div class="outlook-bulk-text-expand-backdrop"></div>
        <section class="outlook-bulk-text-expand-panel" role="dialog" aria-modal="true" aria-label="名前メールを拡大編集">
            <div class="outlook-bulk-text-expand-head">
                <strong><i class="fa-solid fa-up-right-and-down-left-from-center"></i> 名前メールを拡大編集</strong>
                <button type="button" class="outlook-bulk-text-expand-close" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <textarea id="outlook-bulk-text-expand-input" placeholder="山田 太郎 <taro@example.com>"></textarea>
            <div class="outlook-bulk-text-expand-footer">
                <span>ここで編集した内容は元の入力欄へ反映されます。</span>
                <button type="button" class="outlook-bulk-text-expand-done"><i class="fa-solid fa-check"></i> 戻る</button>
            </div>
        </section>
    `;
    document.body.appendChild(modal);
    var expanded = modal.querySelector('#outlook-bulk-text-expand-input');
    var close = function () {
        sourceTextarea.value = expanded.value;
        sourceTextarea.dispatchEvent(new Event('input', { bubbles: true }));
        modal.remove();
        sourceTextarea.focus();
    };
    expanded.value = sourceTextarea.value || '';
    expanded.addEventListener('input', function () {
        sourceTextarea.value = expanded.value;
        sourceTextarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    modal.querySelector('.outlook-bulk-text-expand-backdrop').addEventListener('click', close);
    modal.querySelector('.outlook-bulk-text-expand-close').addEventListener('click', close);
    modal.querySelector('.outlook-bulk-text-expand-done').addEventListener('click', close);
    modal.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') close();
    });
    setTimeout(function () {
        expanded.focus();
        expanded.setSelectionRange(expanded.value.length, expanded.value.length);
    }, 0);
};

var installOutlookAssistInlineBulkPanelSafe = function () {
    document.getElementById('outlook-bulk-name-email-modal')?.remove();
    var outlookApp = window.app || (typeof app !== 'undefined' ? app : null);
    if (!outlookApp?.parseOutlookAssistNameEmailEntries) return null;
    const area = document.querySelector('#outlook-assist-main .outlook-compose-top');
    if (!area) return null;
    var panel = document.getElementById('outlook-inline-bulk-name-email-panel');
    if (panel) return panel;
    panel = document.createElement('section');
    panel.id = 'outlook-inline-bulk-name-email-panel';
    panel.hidden = true;
    panel.innerHTML = `
        <div class="outlook-inline-bulk-head">
            <strong><i class="fa-solid fa-address-book"></i> 名前メール一括登録</strong>
            <button type="button" class="outlook-inline-bulk-close" aria-label="閉じる"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="outlook-inline-bulk-grid">
            <label>グループ名<input id="outlook-inline-bulk-group" placeholder="例: プラント"></label>
            <label class="outlook-inline-bulk-text-label">
                <span class="outlook-inline-bulk-label-row">氏名とメールアドレス<button type="button" id="outlook-inline-bulk-expand"><i class="fa-solid fa-up-right-and-down-left-from-center"></i> 拡大</button></span>
                <textarea id="outlook-inline-bulk-text" placeholder="山田 太郎 <taro@example.com>"></textarea>
            </label>
        </div>
        <div class="outlook-inline-bulk-actions">
            <button type="button" id="outlook-inline-bulk-preview"><i class="fa-solid fa-eye"></i> プレビュー</button>
            <button type="button" id="outlook-inline-bulk-register"><i class="fa-solid fa-address-book"></i> 登録</button>
            <button type="button" id="outlook-inline-bulk-partial" hidden>登録できる行だけ追加</button>
        <button type="button" id="outlook-inline-bulk-clear">入力を消す</button>
        </div>
        <div id="outlook-inline-bulk-preview-list">貼り付け後にプレビューできます。</div>
    `;
    area.insertAdjacentElement('afterend', panel);
        const groupField = panel.querySelector('#outlook-inline-bulk-group');
        const textField = panel.querySelector('#outlook-inline-bulk-text');
        const preview = panel.querySelector('#outlook-inline-bulk-preview-list');
        preview.setAttribute('role', 'status');
    const tools = outlookApp.outlookEditorTools();
    const register = panel.querySelector('#outlook-inline-bulk-register');
    panel.outlookBulkOwner = tools;
    // The editor can be rebuilt, or another employee selected, while a save is in flight.
    const activePanel = () => {
        const live = document.getElementById('outlook-inline-bulk-name-email-panel');
        return live?.outlookBulkOwner === tools ? live : null;
    };
    register.disabled = !!tools.bulkSaving;
    const pending = tools.bulk;
    const partial = panel.querySelector('#outlook-inline-bulk-partial');
    const picks = panel.outlookBulkNames = new Map(pending?.names || []);
    if (pending) {
        groupField.value = pending.group;
        textField.value = pending.text;
        panel.hidden = !pending.open;
        textField.setSelectionRange(pending.start, pending.end);
        textField.scrollTop = pending.scroll;
    }
    const resetPreview = () => {
        if (tools.bulkSaving) tools.bulkSaving.edited = true;
        delete panel.dataset.preview;
        partial.hidden = true;
        picks.clear();
        preview.textContent = '「プレビュー」で登録内容を確認できます。';
    };
    groupField.addEventListener('input', resetPreview);
    textField.addEventListener('input', resetPreview);
    panel.querySelector('#outlook-inline-bulk-clear').onclick = () => {
        if ((groupField.value || textField.value) && !confirm('一括登録の入力を消しますか？ 登録済みの連絡先は残ります。')) return;
        groupField.value = textField.value = '';
        delete tools.bulk;
        resetPreview();
        groupField.focus();
    };
        const renderPreview = () => {
        panel.dataset.preview = '1';
            const state = outlookApp.getOutlookAssistState();
            const group = groupField.value.trim();
            const entries = outlookApp.parseOutlookAssistNameEmailEntries(textField.value);
            const existing = new Map();
            for (const contact of state.recipientContacts) {
                const key = outlookKey(contact.email);
                if (!existing.has(key)) existing.set(key, []);
                existing.get(key).push(contact);
            }
        // Group by the address first. Different spellings of the same name need no decision.
        const rows = new Map();
        for (const entry of entries) {
            if (!looksLikeOutlookEmail(entry.email)) continue;
            const key = outlookKey(entry.email);
            if (!rows.has(key)) rows.set(key, { first: entry, names: new Map() });
            const names = rows.get(key).names;
            const name = outlookPersonKey(entry.displayName);
            if (name && !names.has(name)) names.set(name, entry);
        }
        const conflicts = [];
        for (const [key, row] of rows) {
            const { first, names } = row;
            const matches = existing.get(key) || [];
            const current = matches[0];
            const registered = current && outlookApp.getOutlookAssistContactName(current);
            const currentKey = outlookPersonKey(registered || '');
            // Never overwrite a shared address-book name by default or while an edit is pending.
            const canRename = matches.length === 1 && !tools.contacts.has(current.id) &&
                current.groups.length < 7 && !current.groups.includes(group);
            const different = [...names.keys()].some(name => name !== currentKey);
            if (current) {
                row.chosen = names.get(currentKey) || names.values().next().value || first;
                if (!different || !canRename) continue;
                const pick = picks.get(key);
                const update = pick?.id === current.id && pick.before === registered ? names.get(pick.name) : null;
                if (update) {
                    row.chosen = update;
                    update.renameFrom = registered;
                }
                conflicts.push({ key, email: first.email, names, chosen: row.chosen, current, registered, currentKey, update });
            } else if (names.size > 1) {
                row.chosen = names.get(picks.get(key));
                conflicts.push({ key, email: first.email, names, chosen: row.chosen });
            } else row.chosen = names.values().next().value || first;
        }
        const unresolved = conflicts.some(c => !c.chosen);
        const tally = { invalid: 0, create: 0, join: 0, duplicate: 0, member: 0, full: 0, choose: 0 };
        for (const entry of entries) {
            const key = outlookKey(entry.email);
            const matches = existing.get(key) || [];
            const row = rows.get(key);
            entry.contact = matches[0];
            entry.status = !looksLikeOutlookEmail(entry.email) ? 'invalid' :
                !row?.chosen ? 'choose' : row.chosen !== entry ? 'duplicate' : !entry.contact ? 'create' :
                matches.some(x => x.groups.includes(group)) ? 'member' :
                entry.contact.groups.length >= 7 ? 'full' : 'join';
                tally[entry.status]++;
            }
            const counts = `新規 ${tally.create}件　既存から追加 ${tally.join}件　重複 ${tally.duplicate}件　登録済み ${tally.member}件　上限 ${tally.full}件`;
            const labels = { choose: '氏名を選択', invalid: '要確認', create: '新規', join: '追加', duplicate: '重複', member: '登録済み', full: '上限（7グループ）' };
            preview.innerHTML = entries.length ? `<strong>読み取り ${entries.length}件　要確認 ${tally.invalid}件</strong>
                <p>${counts}</p>` + entries.map(e =>
                `<div class="${['invalid','full'].includes(e.status) ? 'outlook-invalid-address' : ''}"><b>${labels[e.status]}　${outlookApp.escapeHtml(e.displayName || e.email)}</b><span>${outlookApp.escapeHtml(e.email)}</span></div>`).join('')
                : 'メールアドレスを読み取れませんでした。';
        partial.hidden = !tally.invalid || !(tally.create + tally.join) || unresolved;
        if (tally.invalid) {
            const hint = document.createElement('p');
            hint.textContent = partial.hidden ? '要確認の行を修正してください。' :
                '要確認の行を修正するか、「登録できる行だけ追加」を選んでください。未登録の行は入力欄に残ります。';
            preview.prepend(hint);
        }
        const mismatches = outlookApp.outlookPasteMismatches(entries.filter(e => e.status === 'create' || (e.status === 'join' && !e.renameFrom)));
        if (mismatches.length) {
            const alert = document.createElement('p');
            alert.className = 'outlook-review-alert';
            alert.style.whiteSpace = 'pre-line';
            alert.textContent = '氏名とアドレスを確認してください。\n' + mismatches.join('\n');
            preview.prepend(alert);
        }
        if (conflicts.length) {
            const box = document.createElement('fieldset');
            box.className = 'outlook-bulk-names';
            const caption = document.createElement('legend');
            caption.textContent = '同じアドレスに複数の氏名があります';
            box.append(caption);
            for (const { key, email, names, chosen, current, registered, currentKey, update } of conflicts) {
                const label = document.createElement('label');
                label.append(email);
                const select = document.createElement('select');
                select.add(new Option(current ? '登録名を維持　' + registered : '氏名を選択してください', ''));
                for (const [name, entry] of names) {
                    if (current && currentKey === name) continue;
                    select.add(new Option((current ? '登録名を変更　' : '') + entry.displayName, name));
                }
                select.value = current ? (update ? outlookPersonKey(update.displayName) : '') :
                    (chosen ? outlookPersonKey(chosen.displayName) : '');
                select.setAttribute('aria-invalid', String(!chosen));
                select.onchange = () => {
                    if (tools.bulkSaving) tools.bulkSaving.edited = true;
                    if (select.value) picks.set(key, current ? {id:current.id, before:registered, name:select.value} : select.value);
                    else picks.delete(key);
                    const index = conflicts.findIndex(c => c.key === key);
                    renderPreview();
                    preview.querySelectorAll('.outlook-bulk-names select')[index]?.focus({ preventScroll: true });
                };
                label.append(select);
                box.append(label);
            }
            preview.prepend(box);
        }
        return { state, group, entries, counts, tally, mismatches, unresolved };
        };
    if (pending?.preview && textField.value) renderPreview();
    panel.querySelector('.outlook-inline-bulk-close').addEventListener('click', function () {
        panel.hidden = true;
    });
    panel.querySelector('#outlook-inline-bulk-expand').addEventListener('click', function () {
        openOutlookAssistBulkTextExpandSafe(panel.querySelector('#outlook-inline-bulk-text'));
    });
    panel.querySelector('#outlook-inline-bulk-preview').addEventListener('click', renderPreview);
    register.addEventListener('click', () => submit(false));
    partial.addEventListener('click', () => submit(true));
    async function submit(allowPartial) {
        if (tools.bulkSaving || activePanel() !== panel) return;
        const { state, group, entries, counts, tally, mismatches, unresolved } = renderPreview();
            if (!group || group === TXT.noGroup || /[,，、;；\r\n]/.test(group)) {
                preview.textContent = 'グループ名を1つ入力してください。';
                groupField.focus();
                return;
            }
        if (unresolved) {
            preview.querySelector('.outlook-bulk-names select[aria-invalid="true"]')?.focus();
            return;
        }
        if (!entries.length || (tally.invalid && !allowPartial)) return;
            const changes = entries.filter(e => e.status === 'create' || e.status === 'join');
            if (!changes.length) {
                preview.insertAdjacentHTML('afterbegin', '<strong>追加 0件</strong>');
                return;
            }
        if (tally.invalid && !confirm('登録できる ' + changes.length + '件だけを追加しますか？ 要確認・上限の行は入力欄に残ります。')) return;
        const renames = changes.filter(e => e.renameFrom);
        if (renames.length) {
            const details = renames.map(e => e.email + '\n' + e.renameFrom + ' → ' + e.displayName);
            if (!confirm('宛先帳の登録名を変更しますか？ ほかのグループにも反映されます。\n\n' + details.join('\n\n'))) return;
        }
        if (mismatches.length && !confirm('氏名とメールアドレスが宛先帳と一致しません（' + mismatches.length +
            '件）。\n\n' + mismatches.slice(0, 5).join('\n\n') + '\n\n「' + group + '」にアドレスを基準に追加しますか？')) return;
        const snapshot = JSON.stringify(state.recipientContacts);
        const request = { group: groupField.value, text: textField.value, edited: false };
        tools.bulkSaving = request;
        panel.inert = true;
            try {
                await store.runAtomicSaveBatch(() => {
                    if (state !== outlookApp.getOutlookAssistState() || snapshot !== JSON.stringify(state.recipientContacts)) {
                        throw new Error('連絡先が変わりました。');
                    }
                    const now = new Date().toISOString();
                    for (const entry of changes) {
                        if (entry.contact) {
                            const current = state.recipientContacts.find(c => c.id === entry.contact.id);
                    if (entry.renameFrom) {
                        if (!current || tools.contacts.has(current.id) ||
                            outlookApp.getOutlookAssistContactName(current) !== entry.renameFrom) throw Error('登録名を確認してください。');
                        const [family, ...rest] = entry.displayName.split(/\s+/).filter(Boolean);
                        current.familyName = family;
                        current.givenName = rest.join(' ');
                        for (const name of current.groups) state.recipientGroupUpdatedAt[name] = now;
                    }
                            current.groups = [...current.groups, group];
                            current.group = current.groups[0];
                            current.updatedAt = now;
                        } else {
                            const [family, ...rest] = entry.displayName.split(/\s+/).filter(Boolean);
                            state.recipientContacts.push({
                                id: newOutlookRecordId('addr'), familyName: family || entry.email, givenName: rest.join(' '),
                                email: entry.email, groups: [group], group, note: '', updatedAt: now
                            });
                        }
                    }
                    state.recipientGroupUpdatedAt[group] = now;
                });
            } catch {
                const failure = '保存できませんでした。連絡先と入力内容を確認してください。';
                const live = activePanel();
                if (live && !request.edited) live.querySelector('#outlook-inline-bulk-preview-list').textContent = failure;
                else outlookApp.showToast(failure, 'error');
                return;
            } finally {
                delete tools.bulkSaving;
                panel.inert = false;
                const live = activePanel();
                if (live) live.querySelector('#outlook-inline-bulk-register').disabled = false;
            }
        // Leave only unresolved rows for correction. A newer edit always wins.
        if (request.edited) return;
        const skipped = entries.filter(entry => ['full', 'invalid'].includes(entry.status));
        const retryText = skipped.map(({displayName, email}) => {
            const name = /[,;，；、]/.test(displayName) ? '"' + displayName + '"' : displayName;
            return name && email ? name + ' <' + email + '>' : name || email;
        }).join('\n');
        if (tools.bulk?.group === request.group && tools.bulk.text === request.text) {
            Object.assign(tools.bulk, { text: retryText, names: [], preview: false, start: 0, end: 0, scroll: 0 });
        }
        const live = activePanel();
        if (!live || state !== outlookApp.getOutlookAssistState()) return;
        const liveText = live.querySelector('#outlook-inline-bulk-text');
        if (liveText.value !== request.text || live.querySelector('#outlook-inline-bulk-group').value !== request.group) return;
        liveText.value = retryText;
        live.outlookBulkNames.clear();
        delete live.dataset.preview;
        const message = `「${group}」に ${changes.length}件追加しました。${counts}`;
        outlookApp.showToast(message, 'success');
        outlookApp.renderOutlookAssist();
        const next = activePanel();
        if (!next) return;
        next.querySelector('#outlook-inline-bulk-group').value = group;
        next.querySelector('#outlook-inline-bulk-preview-list').textContent = message +
            (skipped.length ? '　未追加 ' + skipped.length + '件を入力欄に残しました。' +
                skipped.map(e => e.email || e.displayName).join('、') : '');
    }
    return panel;
};

MaintenanceApp.prototype.bulkRegisterOutlookAssistNameEmailGroup = function () {
    var panel = installOutlookAssistInlineBulkPanelSafe();
    if (!panel) return;
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
        var groupInput = panel.querySelector('#outlook-inline-bulk-group');
        var managingGroup = String(this._outlookAssistManagingGroup || '').trim();
        if (groupInput && managingGroup && managingGroup !== TXT.noGroup && !groupInput.value.trim()) {
            groupInput.value = managingGroup;
        }
        groupInput?.focus();
    }
};

var outlookAssistInlineBulkPanelStyle = document.createElement('style');
outlookAssistInlineBulkPanelStyle.textContent = `
    #outlook-inline-bulk-name-email-panel {
        margin: 10px 0;
        padding: 12px;
        border: 1px solid #fed7aa;
        border-radius: 12px;
        background: #fff7ed;
        color: #0f172a;
    }
    .outlook-inline-bulk-head,
    .outlook-inline-bulk-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
    }
    .outlook-inline-bulk-grid {
        display: grid;
        gap: 10px;
    }
    #outlook-inline-bulk-name-email-panel label {
        display: grid;
        gap: 6px;
        font-weight: 800;
    }
    .outlook-inline-bulk-label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
    }
    #outlook-inline-bulk-expand {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 32px;
        padding: 0 10px;
        border: 1px solid #f59e0b;
        border-radius: 999px;
        background: #fff7ed;
        color: #c2410c;
        font-size: 0.74rem;
        font-weight: 900;
        cursor: pointer;
        white-space: nowrap;
    }
    #outlook-inline-bulk-expand:hover {
        background: #fed7aa;
        color: #7c2d12;
    }
    #outlook-inline-bulk-name-email-panel input,
    #outlook-inline-bulk-name-email-panel textarea {
        width: 100%;
        border: 1px solid #bfdbfe;
        border-radius: 10px;
        background: #eff6ff;
        padding: 9px 10px;
        font: inherit;
    }
    #outlook-inline-bulk-name-email-panel textarea {
        min-height: 110px;
        resize: vertical;
    }
    .outlook-inline-bulk-close,
    .outlook-inline-bulk-actions button {
        min-height: 38px;
        padding: 0 12px;
        border: 1px solid #f59e0b;
        border-radius: 10px;
        background: #ffffff;
        color: #c2410c;
        font-weight: 800;
        cursor: pointer;
    }
    #outlook-inline-bulk-preview-list {
        max-height: 180px;
        overflow: auto;
        border-radius: 10px;
        background: #ffffff;
    }
    #outlook-inline-bulk-preview-list div {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 7px 10px;
        border-bottom: 1px solid #e2e8f0;
    }
    #outlook-bulk-text-expand-modal {
        position: fixed;
        inset: 0;
        z-index: 12000;
        display: grid;
        place-items: center;
        padding: 24px;
    }
    .outlook-bulk-text-expand-backdrop {
        position: absolute;
        inset: 0;
        background: rgba(15, 23, 42, 0.46);
    }
    .outlook-bulk-text-expand-panel {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: min(980px, calc(100vw - 48px));
        height: min(720px, calc(100vh - 64px));
        padding: 16px;
        border: 2px solid #f59e0b;
        border-radius: 16px;
        background: #fff7ed;
        box-shadow: 0 24px 80px rgba(15, 23, 42, 0.26);
    }
    .outlook-bulk-text-expand-head,
    .outlook-bulk-text-expand-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }
    .outlook-bulk-text-expand-head strong {
        color: #0f172a;
        font-size: 1.05rem;
        font-weight: 950;
    }
    .outlook-bulk-text-expand-close,
    .outlook-bulk-text-expand-done {
        min-height: 42px;
        padding: 0 14px;
        border: 1px solid #f59e0b;
        border-radius: 12px;
        background: #ffffff;
        color: #c2410c;
        font-weight: 900;
        cursor: pointer;
    }
    .outlook-bulk-text-expand-close {
        width: 46px;
        padding: 0;
        font-size: 1.1rem;
    }
    #outlook-bulk-text-expand-input {
        flex: 1;
        width: 100%;
        min-height: 0;
        resize: none;
        padding: 14px;
        border: 2px solid #bfdbfe;
        border-radius: 14px;
        background: #eff6ff;
        color: #0f172a;
        font: inherit;
        font-size: 1rem;
        line-height: 1.55;
    }
    #outlook-bulk-text-expand-input:focus {
        outline: none;
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
    }
    .outlook-bulk-text-expand-footer span {
        color: #64748b;
        font-size: 0.78rem;
        font-weight: 850;
    }
`;
document.head.appendChild(outlookAssistInlineBulkPanelStyle);

    window.addEventListener('beforeunload', event => {
        const dialog = document.querySelector('#outlook-draft-browser[open], #outlook-quote-status[open]');
        if (dialog && (dialog.deadlineSaving || dialog.pendingReplyDays?.size || pendingReplyInput(dialog))) {
            event.preventDefault();
            event.returnValue = true;
        }
    });
    window.addEventListener('focus', () => window.app?.refreshOutlookAssistDate?.());
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) window.app?.refreshOutlookAssistDate?.();
    });

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (document.getElementById('outlook-salutation-choice')?.open) return;
    var outlookApp = window.app || (typeof app !== 'undefined' ? app : null);
    if (!outlookApp) return;
    if (document.getElementById('outlook-template-apply-choice')) {
        outlookApp.closeOutlookAssistTemplateApplyChoice?.();
        return;
    }
    if (outlookApp._outlookAssistShowDraftPageList) {
        event.preventDefault();
        outlookApp.closeOutlookAssistDraftPageList?.();
    }
}, true);

})();
