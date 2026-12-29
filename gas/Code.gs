var APP_DEFAULTS = {
  timeZone: 'Asia/Taipei',
  spreadsheetId: 'PUT_SPREADSHEET_ID_HERE',
  driveRootFolderId: 'PUT_DRIVE_ROOT_FOLDER_ID_HERE',
  frontendBaseUrl: 'https://visual-design-tw.github.io/Image-Design/',
  mailSenderName: '畢展形印組管理系統',
  mailReplyTo: '',
  mailFromAlias: '',
  passwordResetExpiryMinutes: 30
};

var SUPPORTED_UPLOAD_EXTENSIONS = ['.ai', '.pdf', '.psd', '.indd', '.jpg', '.jpeg', '.png', '.tif', '.tiff', '.zip'];
var ASSIGNMENT_RESOURCE_EXTENSIONS = SUPPORTED_UPLOAD_EXTENSIONS.concat([
  '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.csv', '.txt'
]);
var MAX_BROWSER_UPLOAD_SIZE_BYTES = 18 * 1024 * 1024;
var MAX_STABLE_WEBAPP_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024;
var MAX_RESUMABLE_UPLOAD_SIZE_BYTES = 2 * 1024 * 1024 * 1024;
var RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES = 8 * 1024 * 1024;
var RESUMABLE_UPLOAD_SESSION_TTL_SECONDS = 6 * 60 * 60;
var RESUMABLE_UPLOAD_CACHE_PREFIX = 'ShapePrintResumableUpload:';
var STATE_CACHE_PREFIX = 'ShapePrintState:v2:';
var STATE_CACHE_TTL_SECONDS = 60;
var STATE_CACHE_MAX_BYTES = 90 * 1024;
var ASSIGNMENT_REMINDER_TRIGGER_HANDLER = 'runScheduledAssignmentReminders_';
var ASSIGNMENT_REMINDER_LOG_META_KEY = 'AssignmentReminderLog';
var ASSIGNMENT_REMINDER_SETTINGS_META_KEY = 'AssignmentReminderSettings';
var ASSIGNMENT_REMINDER_DEFAULT_OFFSETS_HOURS = [72, 24, 6];
var RECYCLE_BIN_RETENTION_DAYS = 30;
var RECYCLE_BIN_MAX_SNAPSHOT_CHARACTERS = 45000;
var DEFERRED_DRIVE_TRASH_QUEUE_PROPERTY = 'DEFERRED_DRIVE_TRASH_QUEUE_V1';
var DEFERRED_DRIVE_TRASH_TRIGGER_HANDLER = 'runDeferredDriveTrashQueue_';
var DEFERRED_DRIVE_TRASH_MAX_ITEMS_PER_RUN = 20;
var DEFERRED_DRIVE_TRASH_MAX_ATTEMPTS = 6;
var DEFERRED_DRIVE_TRASH_RETRY_DELAY_MILLIS = 5 * 60 * 1000;
var ACTIVITY_LOG_MAX_RECORDS = 1000;
var AUTH_SESSION_TTL_HOURS = 12;
var AUTH_SESSION_MAX_PER_USER = 5;
var AUTH_LOGIN_MAX_ATTEMPTS = 5;
var AUTH_LOGIN_LOCKOUT_SECONDS = 10 * 60;
var MIN_PASSWORD_LENGTH = 8;
var APP_RELEASE = '2026.12.29-catalog-assignment.1';
var executionConfig_;
var lockedWorkspace_;
var clientBuildsHeatmap_ = false;
var PROJECT_DISPLAY_NAME = '116級 畢業製作';
var PROJECT_FALLBACK_STAGE_ID = 'S116';
var PROJECT_DEFAULT_BUDGET = 200000;
var PROJECT_BUSINESS_DATA_COLLECTIONS = [
  'Purchase_Items', 'Assignments', 'Assignment_Resources', 'Assignment_Submissions',
  'Files', 'Notifications', 'Discussion_Comments', 'Design_Service_Orders',
  'Calendar_Events', 'Work_Items', 'Recycle_Bin'
];
var PROJECT_BUSINESS_DATA_RESET_CONFIRMATION = 'CLEAR_116_PROJECT_BUSINESS_DATA';
var SHAPE_PRINT_TEAM_ID = 'T00';
var SHAPE_PRINT_TEACHER_EMAIL = 'te0063@mail.tut.edu.tw';
var COMPETITION_FUND_MAX_PERIODS = 36;
var COMPETITION_FUND_MAX_AMOUNT = 100000000;
var COMPETITION_FUND_PHOTO_LIMIT = 5 * 1024 * 1024;
var COMPETITION_FUND_PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
var SHAPE_PRINT_INVITE_DEFAULT_EXPIRY_DAYS = 14;
var SHAPE_PRINT_INVITE_MAX_EXPIRY_DAYS = 30;
var WORKSPACE_ACCESS_POLICY_PROPERTY = 'WORKSPACE_ACCESS_POLICY_V1';
var CATALOG_SIGNING_KEY_PROPERTY = 'CATALOG_LINK_SIGNING_KEY_V1';
var CATALOG_DAY_MS = 24 * 60 * 60 * 1000;
var CATALOG_FILE_LIMIT = 100 * 1024 * 1024;
var CATALOG_DRIVE_LIMIT = 500 * 1024 * 1024;
var CATALOG_DRIVE_COUNT = 10;
var CATALOG_DRAFT_TTL = 6 * 60 * 60;
var CATALOG_TEXT_FIELD_LIMIT = 8;
var CATALOG_TEXT_TOTAL_LIMIT = 5000;
var CATALOG_TEXT_LABEL_LIMIT = 60;

var TABLE_SCHEMAS = {
  Config_Stages: {
    headers: ['Stage_ID', 'Stage_Name', 'Budget_Allocated', 'Is_Active'],
    types: {
      Budget_Allocated: 'number',
      Is_Active: 'boolean'
    }
  },
  Users: {
    headers: ['User_ID', 'Email', 'Password', 'Name', 'Team_ID', 'Role', 'Status', 'Student_Role'],
    types: {}
  },
  Teams: {
    headers: ['Team_ID', 'Team_Name', 'Invite_Code'],
    types: {}
  },
  Catalog_Roster: {
    headers: ['Group_ID', 'Legacy_Team_ID', 'Group_Number', 'Project_Name', 'Advisor_Name', 'Contact_Email', 'Revision',
      'Member_Count', 'Leader_Name', 'Member_Name'],
    types: { Revision: 'number', Member_Count: 'number' }
  },
  Catalog_Items: {
    headers: ['Item_ID', 'Title', 'Requirements', 'Format', 'Due_At', 'Verify_Email', 'Revision', 'Created_At', 'Text_Fields', 'Deleted_At', 'Allow_Service_Request', 'Upload_Mode'],
    types: { Verify_Email: 'boolean', Revision: 'number', Text_Fields: 'json', Allow_Service_Request: 'boolean' },
    optionalColumns: 4
  },
  Catalog_Targets: {
    headers: ['Target_ID', 'Item_ID', 'Group_ID', 'Reviewer_ID', 'Link_Key', 'Link_Expires', 'Revision', 'Service_Public', 'Drive_Email', 'Drive_Folder_ID', 'Drive_Close_Pending'],
    types: { Revision: 'number', Link_Expires: 'number', Service_Public: 'json', Drive_Close_Pending: 'boolean' },
    optionalColumns: 4
  },
  Catalog_Service_Orders: {
    headers: ['Order_ID', 'Target_ID', 'Source_ID', 'Requested_ID', 'Owner_ID', 'Brief', 'Due_At', 'Status', 'Public',
      'Revision', 'Created_At', 'Last_Request_ID', 'Last_Actor_ID', 'Last_Action'],
    types: { Public: 'boolean', Revision: 'number' }
  },
  Catalog_Service_Files: {
    headers: ['Result_ID', 'Order_ID', 'Version', 'Owner_ID', 'File_Name', 'File_Size', 'Drive_File_ID',
      'Submitted_At', 'Status', 'Review_Note', 'Reviewed_By', 'Reviewed_At'],
    types: { Version: 'number', File_Size: 'number' }
  },
  Catalog_Submissions: {
    headers: ['Submission_ID', 'Target_ID', 'Request_ID', 'Link_Key', 'Input_Hash', 'Version', 'Text_Content',
      'File_Name', 'File_Size', 'Drive_File_ID', 'Submitted_At', 'Status', 'Review_Note', 'Reviewed_By',
      'Reviewed_At', 'Correction_Due_At', 'Mail_Status', 'Text_Answers', 'Drive_Files'],
    types: { Version: 'number', File_Size: 'number', Text_Answers: 'json', Drive_Files: 'json' },
    optionalColumns: 2
  },
  Catalog_Purged_Items: {
    headers: ['Item_ID', 'Deleted_Revision', 'Purged_At', 'Drive_Cleanup'],
    types: { Deleted_Revision: 'number', Drive_Cleanup: 'json' },
    optionalColumns: 1
  },
  Competition_Fund: {
    headers: ['Fund_ID', 'Goal_Amount', 'Monthly_Amount', 'Period_Count', 'First_Month', 'Manager_ID', 'Participants', 'Revision', 'Announcement_Day'],
    types: { Goal_Amount: 'number', Monthly_Amount: 'number', Period_Count: 'number', Participants: 'json', Revision: 'number', Announcement_Day: 'number' },
    optionalColumns: 1
  },
  Competition_Fund_Events: {
    headers: ['Event_ID', 'Month', 'Member_ID', 'Paid', 'Amount', 'Actor_ID', 'Actor_Name', 'Recorded_At'],
    types: { Paid: 'boolean', Amount: 'number' }
  },
  Competition_Fund_Announcements: {
    headers: ['Announcement_ID', 'Month', 'Due_On', 'Confirmed', 'Participant_Count', 'Collected', 'Note', 'Published_At', 'Publisher_ID',
      'Publisher_Name', 'Photo_File_ID', 'Photo_Hash'],
    types: { Confirmed: 'number', Participant_Count: 'number', Collected: 'number' }
  },
  Purchase_Items: {
    headers: ['Item_ID', 'Stage_ID', 'Item_Name', 'Vendor_Price', 'Quantity', 'Subtotal', 'Created_At'],
    types: {
      Vendor_Price: 'number',
      Quantity: 'number',
      Subtotal: 'number'
    }
  },
  Assignments: {
    headers: [
      'Assignment_ID',
      'Stage_ID',
      'Title',
      'Body',
      'Submission_Mode',
      'Requirement_Text',
      'Target_Mode',
      'Target_Team_IDs',
      'Due_At',
      'Created_At',
      'Created_By_User_ID',
      'Status',
      'Allow_ReSubmit',
      'Notify_By_Email',
      'Email_Notification_Sent',
      'Email_Notification_Status',
      'Email_Notification_Recipient_Count',
      'Email_Notification_Sent_At',
      'Email_Notification_Last_Error',
      'Display_Order',
      'Guide_URL'
    ],
    types: {
      Target_Team_IDs: 'json',
      Allow_ReSubmit: 'boolean',
      Notify_By_Email: 'boolean',
      Email_Notification_Sent: 'boolean',
      Email_Notification_Recipient_Count: 'number',
      Display_Order: 'number'
    }
  },
  Assignment_Resources: {
    headers: [
      'Resource_ID',
      'Assignment_ID',
      'File_Name',
      'Google_Drive_URL',
      'Drive_File_ID',
      'Drive_Folder_ID',
      'Mime_Type',
      'File_Size',
      'Created_At',
      'Created_By_User_ID'
    ],
    types: {
      File_Size: 'number'
    }
  },
    Assignment_Submissions: {
      headers: [
        'Submission_ID',
        'Assignment_ID',
        'User_ID',
      'Team_ID',
      'Submission_No',
      'Submission_Mode',
      'File_Name',
      'Google_Drive_URL',
      'Text_Content',
      'Submitted_At',
      'Updated_At',
        'Status',
        'Notes',
        'Drive_File_ID',
        'Drive_Folder_ID',
        'Reviewed_By_User_ID',
        'Reviewed_At',
        'Review_Note',
        'Request_ID',
        'Asset_Receipt'
      ],
      types: {
        Submission_No: 'number'
      }
  },
  Files: {
    headers: [
      'File_ID',
      'Stage_ID',
      'Team_ID',
      'File_Name',
      'Google_Drive_URL',
      'Upload_Time',
      'Check_Status',
      'Comment',
      'Base_File_Name',
      'File_Extension',
      'Version_No',
      'File_Group_Key',
      'Revision_Notes',
      'Drive_File_ID',
      'Drive_Folder_ID'
    ],
    types: {
      Version_No: 'number'
    }
  },
  Notifications: {
    headers: [
      'Notification_ID',
      'User_ID',
      'Type',
      'Title',
      'Message',
      'Created_At',
      'Read',
      'Tab',
      'Ref_Type',
      'Ref_ID',
      'Priority'
    ],
    types: {
      Read: 'boolean'
    }
  },
  Discussion_Comments: {
    headers: [
      'Comment_ID',
      'Ref_Type',
      'Ref_ID',
      'User_ID',
      'Team_ID',
      'Author_Name',
      'Author_Role',
      'Kind',
      'Message',
      'Created_At'
    ],
    types: {}
  },
  Design_Service_Settings: {
    headers: ['Settings_ID', 'Enabled', 'Eligible_User_IDs', 'Updated_At', 'Updated_By_User_ID'],
    types: {
      Enabled: 'boolean',
      Eligible_User_IDs: 'json'
    }
  },
  Design_Service_Orders: {
    headers: [
      'Service_Order_ID',
      'Assignment_ID',
      'Stage_ID',
      'Team_ID',
      'Requested_By_User_ID',
      'Requested_At',
      'Responsible_User_ID',
      'Responsible_Name',
      'Claimed_At',
      'Status',
      'File_Name',
      'Google_Drive_URL',
      'Drive_File_ID',
      'Drive_Folder_ID',
      'Submitted_At',
      'Reviewed_By_User_ID',
      'Reviewed_At',
      'Review_Note',
      'Updated_At'
    ],
    types: {}
  },
  Calendar_Events: {
    headers: [
      'Event_ID',
      'Stage_ID',
      'Title',
      'Description',
      'Starts_At',
      'Ends_At',
      'All_Day',
      'Event_Type',
      'Created_At',
      'Updated_At',
      'Created_By_User_ID',
      'Updated_By_User_ID'
    ],
    types: {
      All_Day: 'boolean'
    }
  },
  Work_Items: {
    headers: [
      'Work_Item_ID',
      'Stage_ID',
      'Title',
      'Description',
      'Due_At',
      'Priority',
      'Status',
      'Created_At',
      'Created_By_User_ID',
      'Created_By_Name',
      'Assigned_To_User_ID',
      'Assigned_To_Name',
      'Assigned_At',
      'Claimed_At',
      'Started_At',
      'Completed_At',
      'Completed_By_User_ID',
      'Updated_At',
      'Updated_By_User_ID'
    ],
    types: {}
  },
  Recycle_Bin: {
    headers: [
      'Recycle_ID',
      'Entity_Type',
      'Entity_ID',
      'Title',
      'Snapshot_JSON',
      'Drive_File_IDs',
      'Deleted_At',
      'Deleted_By_User_ID',
      'Deleted_By_Name',
      'Expires_At',
      'Status',
      'Restored_At',
      'Restored_By_User_ID'
    ],
    types: {
      Snapshot_JSON: 'json',
      Drive_File_IDs: 'json'
    }
  },
  Password_Reset_Tokens: {
    headers: [
      'Reset_ID',
      'User_ID',
      'Email',
      'Token_Hash',
      'Requested_At',
      'Expires_At',
      'Consumed_At',
      'Status',
      'Requested_At_Millis',
      'Expires_At_Millis',
      'Consumed_At_Millis'
    ],
    types: {
      Requested_At_Millis: 'number',
      Expires_At_Millis: 'number',
      Consumed_At_Millis: 'number'
    }
  },
  Auth_Sessions: {
    headers: [
      'Session_ID',
      'User_ID',
      'Token_Hash',
      'Created_At',
      'Expires_At',
      'Last_Seen_At',
      'Revoked_At',
      'Expires_At_Millis'
    ],
    types: {
      Expires_At_Millis: 'number'
    }
  },
  Shape_Print_Invites: {
    headers: [
      'Invite_ID',
      'Token_Hash',
      'Invitee_Email',
      'Invitee_Name',
      'Created_By_User_ID',
      'Created_By_Name',
      'Created_At',
      'Expires_At',
      'Status',
      'Consumed_At',
      'Consumed_By_User_ID',
      'Revoked_At',
      'Created_At_Millis',
      'Expires_At_Millis'
    ],
    types: {
      Created_At_Millis: 'number',
      Expires_At_Millis: 'number'
    }
  },
  Activity_Logs: {
    headers: [
      'Log_ID',
      'Created_At',
      'Actor_User_ID',
      'Actor_Name',
      'Actor_Role',
      'Action',
      'Summary',
      'Target_Type',
      'Target_ID',
      'Severity',
      'Metadata'
    ],
    types: {
      Metadata: 'json'
    }
  },
  Meta: {
    headers: ['Key', 'Value'],
    types: {
      Value: 'json'
    }
  }
};

function doGet(e) {
  executionConfig_ = null;
  clientBuildsHeatmap_ = false;
  try {
    var action = getAction_(e, {});

    if (action === 'health') {
      var health = buildHealthPayload_();
      if (String(e && e.parameter && e.parameter.checkServices || '') === '1') {
        health.cloudServices = diagnoseCloudServices_();
      }
      return jsonResponse_(true, health);
    }

    if (action === 'getRegistrationOptions') {
      return jsonResponse_(true, handleGetRegistrationOptions_());
    }

    if (action === 'getShapePrintInvite') {
      return jsonResponse_(true, withLock_(function() {
        return handleGetShapePrintInvite_(e && e.parameter ? e.parameter : {});
      }));
    }

    if (action === 'bootstrap' || action === 'state' || action === 'init') {
      return jsonResponse_(true, handleBootstrap_(e && e.parameter ? e.parameter : {}));
    }

    if (action === 'heatmap') {
      return jsonResponse_(true, handleHeatmap_(e && e.parameter ? e.parameter : {}));
    }

    if (action === 'largeUploadPage') {
      try {
        return renderLargeUploadPage_(e);
      } catch (pageError) {
        return renderLargeUploadErrorPage_(pageError);
      }
    }

    if (action === 'largeUploadModel') {
      return jsonResponse_(true, buildLargeUploadPageModel_(e && e.parameter ? e.parameter : {}));
    }

    throw new Error('Unsupported GET action: ' + action);
  } catch (error) {
    return jsonResponse_(false, null, error);
  }
}

function doPost(e) {
  executionConfig_ = null;
  var action;
  try {
    var payload = parsePayload_(e);
    clientBuildsHeatmap_ = payload.includeHeatmap === false;
    action = getAction_(e, payload);
    var result;

    if (/^catalog[A-Z]/.test(action)) {
      return jsonResponse_(true, dispatchCatalogAction_(action, payload));
    }

    if (/^competitionFund[A-Z]/.test(action)) {
      return jsonResponse_(true, dispatchCompetitionFundAction_(action, payload));
    }

    if (action === 'getRegistrationOptions') {
      return jsonResponse_(true, handleGetRegistrationOptions_());
    }

    if (action === 'updateRegistrationOptions') {
      result = withLock_(function() { return handleUpdateRegistrationOptions_(payload); });
      return jsonResponse_(true, result);
    }

    if (action === 'bootstrap' || action === 'state') {
      result = handleBootstrap_(payload);
      return jsonResponse_(true, result);
    }

    if (action === 'heatmap') {
      result = handleHeatmap_(payload);
      return jsonResponse_(true, result);
    }

    if (action === 'getFilePreview') {
      return jsonResponse_(true, handleGetFilePreview_(payload));
    }

    if (action === 'login') {
      result = withLock_(function() {
        return handleLogin_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'registerLeader') {
      result = withLock_(function() {
        return handleRegisterLeader_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'registerMember') {
      result = withLock_(function() {
        return handleRegisterMember_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'registerShapePrintMember') {
      result = withLock_(function() {
        return handleRegisterShapePrintMember_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'activatePending') {
      result = withLock_(function() {
        return handleActivatePending_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'getShapePrintInvite') {
      result = withLock_(function() {
        return handleGetShapePrintInvite_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'createShapePrintInvite') {
      result = withLock_(function() {
        return handleCreateShapePrintInvite_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'createAndSendShapePrintInvite') {
      return jsonResponse_(true, handleCreateAndSendShapePrintInvite_(payload));
    }

    if (action === 'listShapePrintInvites') {
      result = withLock_(function() {
        return handleListShapePrintInvites_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'revokeShapePrintInvite') {
      result = withLock_(function() {
        return handleRevokeShapePrintInvite_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'joinStudentTeam') {
      result = withLock_(function() {
        return handleJoinStudentTeam_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'createStudentTeam') {
      result = withLock_(function() {
        return handleCreateStudentTeam_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'inviteStudentMember') {
      result = withLock_(function() {
        return handleInviteStudentMember_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'requestPasswordReset') {
      result = withLock_(function() {
        return handleRequestPasswordReset_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'previewPasswordReset') {
      result = withLock_(function() {
        return handlePreviewPasswordReset_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'resetPassword') {
      result = withLock_(function() {
        return handleResetPassword_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'setup') {
      result = withLock_(function() {
        var setupState = loadState_();
        var setupUser = requireSessionUser_(setupState, payload, ['SuperAdmin']);
        setupSheets_();
        if (payload.seedDemo === true) {
          persistState_(buildDemoState_());
        }
        return buildClientStateResultForUser_(loadState_(), setupUser);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'saveState') {
      result = withLock_(function() {
        return handleSaveState_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'removeUserAccount') {
      result = withLock_(function() {
        return handleRemoveUserAccount_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'clearProjectBusinessData') {
      result = withLock_(function() {
        return handleClearProjectBusinessData_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'submitAssignment') {
      result = withLock_(function() {
        return handleSubmitAssignment_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'activateStage') {
      throw new Error('SINGLE_PROJECT_MODE: 系統已改為單一專案，不再支援切換會審期數。');
    }

    if (action === 'deletePurchaseItem') {
      result = withLock_(function() {
        return handleDeletePurchaseItem_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'deleteAssignment') {
      result = withLock_(function() {
        return handleDeleteAssignment_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'reorderAssignments') {
      result = withLock_(function() {
        return handleReorderAssignments_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'updateAssignmentGuide') {
      result = withLock_(function() {
        return handleUpdateAssignmentGuide_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'deleteStage') {
      throw new Error('SINGLE_PROJECT_MODE: 系統已改為單一專案，不再支援刪除會審期數。');
    }

    if (action === 'restoreRecycleBinItem') {
      result = withLock_(function() {
        return handleRestoreRecycleBinItem_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'createCalendarEvent') {
      result = withLock_(function() {
        return handleCreateCalendarEvent_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'updateCalendarEvent') {
      result = withLock_(function() {
        return handleUpdateCalendarEvent_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'deleteCalendarEvent') {
      result = withLock_(function() {
        return handleDeleteCalendarEvent_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'createWorkItem') {
      result = withLock_(function() {
        return handleCreateWorkItem_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'updateWorkItem') {
      result = withLock_(function() {
        return handleUpdateWorkItem_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'claimWorkItem') {
      result = withLock_(function() {
        return handleClaimWorkItem_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'updateWorkItemProgress') {
      result = withLock_(function() {
        return handleUpdateWorkItemProgress_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'deleteWorkItem') {
      result = withLock_(function() {
        return handleDeleteWorkItem_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'getActivityLogs') {
      result = handleGetActivityLogs_(payload);
      return jsonResponse_(true, result);
    }

    if (action === 'logout') {
      result = withLock_(function() {
        return handleLogoutSession_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'startResumableLargeUpload') {
      result = startResumableLargeUpload(payload);
      return jsonResponse_(true, result);
    }

    if (action === 'uploadResumableLargeUploadChunk') {
      result = uploadResumableLargeUploadChunk(payload);
      return jsonResponse_(true, result);
    }

    if (action === 'postDiscussionComment') {
      result = withLock_(function() { return handlePostDiscussionComment_(payload); });
      return jsonResponse_(true, result);
    }

    if (action === 'processLargeUpload') {
      result = withLock_(function() {
        return processLargeUploadForm_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'uploadFile') {
      result = withLock_(function() {
        return handleUploadFile_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'uploadAssignmentAsset') {
      result = withLock_(function() {
        return handleUploadAssignmentAsset_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'uploadAssignmentResource') {
      result = withLock_(function() {
        return handleUploadAssignmentResource_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'deleteAssignmentResource') {
      result = withLock_(function() {
        return handleDeleteAssignmentResource_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'configureDesignService') {
      result = withLock_(function() {
        return handleConfigureDesignService_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'requestDesignService') {
      result = withLock_(function() {
        return handleRequestDesignService_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'claimDesignServiceOrder') {
      result = withLock_(function() {
        return handleClaimDesignServiceOrder_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'uploadDesignServiceDeliverable') {
      result = withLock_(function() {
        return handleUploadDesignServiceDeliverable_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'reviewDesignServiceOrder') {
      result = withLock_(function() {
        return handleReviewDesignServiceOrder_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'reviewFile') {
      result = withLock_(function() {
        return handleReviewFile_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'reviewAssignmentSubmission') {
      result = withLock_(function() {
        return handleReviewAssignmentSubmission_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'markNotificationsRead') {
      result = withLock_(function() {
        return handleMarkNotificationsRead_(payload);
      });
      return jsonResponse_(true, result);
    }

    if (action === 'clearNotifications') {
      result = withLock_(function() {
        return handleClearNotifications_(payload);
      });
      return jsonResponse_(true, result);
    }

    throw new Error('Unsupported POST action: ' + action);
  } catch (error) {
    if (/^catalogGuest/.test(action) && !/^CATALOG_[A-Z_]+:/.test(String(error && error.message || ''))) {
      error = new Error('CATALOG_UNAVAILABLE: 暫時無法確認收件，請保留此頁並稍後重試。');
    }
    return jsonResponse_(false, null, error);
  }
}

function renderLargeUploadPage_(e) {
  var template = HtmlService.createTemplateFromFile('LargeUpload');
  template.pageModel = buildLargeUploadPageModel_(e && e.parameter ? e.parameter : {});
  return template.evaluate()
    .setTitle('形印組穩定上傳')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function renderLargeUploadErrorPage_(error) {
  var message = error && error.message ? error.message : '無法開啟大檔上傳頁。';
  var safeMessage = String(message).replace(/[<>&"']/g, function(char) {
    return {
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      '"': '&quot;',
      "'": '&#39;'
    }[char];
  });

  return HtmlService.createHtmlOutput(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>穩定上傳頁</title>' +
    '<style>body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang TC","Noto Sans TC",sans-serif;background:#f5f5f7;color:#1d1d1f;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}.card{max-width:460px;width:100%;background:#fff;border:1px solid #e5e5ea;border-radius:28px;padding:28px;box-shadow:0 16px 48px rgba(15,23,42,.08)}h1{font-size:24px;margin:0 0 10px}p{margin:0;color:#6e6e73;line-height:1.7}</style>' +
    '</head><body><div class="card"><h1>無法開啟大檔上傳頁</h1><p>' + safeMessage + '</p></div></body></html>'
  );
}

function buildLargeUploadPageModel_(params) {
  var mode = String(params.mode || '').trim();
  if (['file', 'assignment-asset', 'assignment-resource', 'design-service'].indexOf(mode) === -1) {
    throw new Error('穩定上傳頁缺少正確的 mode 參數。');
  }

  var state = loadState_();
  var userId = String(params.userId || '').trim();
  var teamId = String(params.teamId || '').trim();
  var stageId = String(params.stageId || '').trim();
  var assignmentId = String(params.assignmentId || '').trim();
  var sourceFileName = String(params.sourceFileName || '').trim();
  var parsedSource = parseFileMeta_(sourceFileName || 'upload.bin');
  var baseName = String(params.baseName || parsedSource.baseName || '').trim();
  var extension = String(params.extension || parsedSource.extension || '').trim();
  var sessionKey = String(params.sessionKey || '').trim();
  var groupKey = String(params.groupKey || '').trim();
  var serviceOrderId = String(params.serviceOrderId || '').trim();

  var currentUser = (mode === 'design-service' || mode === 'assignment-resource')
    ? requireSessionUser_(state, params, ['SuperAdmin', 'Admin'])
    : requireStudentUploadActor_(state, params);
  if (userId && userId !== String(currentUser.User_ID || '')) {
    throw new Error('FORBIDDEN: 穩定上傳頁的使用者資訊不符。');
  }
  if (mode !== 'design-service' && mode !== 'assignment-resource' && teamId && teamId !== String(currentUser.Team_ID || '')) {
    throw new Error('FORBIDDEN: 穩定上傳頁的小組資訊不符。');
  }
  userId = String(currentUser.User_ID || '');
  if (mode !== 'design-service' && mode !== 'assignment-resource') {
    teamId = String(currentUser.Team_ID || '');
  }

  var serviceOrder = null;
  if (mode === 'design-service') {
    serviceOrder = getDesignServiceOrderById_(state, serviceOrderId);
    if (!serviceOrder) {
      throw new Error('找不到指定的形印代做案件。');
    }
    if (!canUploadDesignServiceOrder_(state, serviceOrder, currentUser)) {
      throw new Error('FORBIDDEN: 只有案件負責人可以使用穩定上傳。');
    }
    if (['製作中', '退回修正'].indexOf(String(serviceOrder.Status || '')) === -1) {
      throw new Error('目前案件狀態不開放上傳成果。');
    }
    assignmentId = String(serviceOrder.Assignment_ID || '');
    stageId = String(serviceOrder.Stage_ID || '');
    teamId = String(serviceOrder.Team_ID || '');
  }

  var team = ensureArray_(state.Teams).find(function(item) {
    return String(item.Team_ID || '') === teamId;
  }) || null;
  var assignment = ensureArray_(state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === assignmentId;
  }) || null;
  var stage = ensureArray_(state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === stageId;
  }) || null;

  if (mode === 'file') {
    if (!team || team.Team_ID === 'T00') {
      throw new Error('只有正式小組可以使用一般檔案收件上傳。');
    }
    if (!stage) {
      stage = ensureArray_(state.Config_Stages).find(function(item) {
        return item.Is_Active === true;
      }) || null;
    }
    if (!stage) {
      throw new Error('找不到目前作用中的會審期數。');
    }
  }

  if (mode === 'assignment-asset') {
    if (!team || team.Team_ID === 'T00') {
      throw new Error('只有正式小組可以使用繳交項目上傳。');
    }
    if (!assignment) {
      throw new Error('找不到指定的繳交項目。');
    }
    if (!isAssignmentVisibleToTeam_(state, assignment, teamId)) {
      throw new Error('FORBIDDEN: 這份作業不在你的繳交範圍內。');
    }
    if (!stage) {
      stage = ensureArray_(state.Config_Stages).find(function(item) {
        return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
      }) || null;
    }
  }

  if (mode === 'assignment-resource') {
    if (!assignment) {
      throw new Error('找不到指定的繳交項目。');
    }
    if (!stage) {
      stage = ensureArray_(state.Config_Stages).find(function(item) {
        return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
      }) || null;
    }
    if (!stage) {
      throw new Error('找不到繳交項目所屬的會審期數。');
    }
  }

  if (mode === 'design-service') {
    if (!team || team.Team_ID === 'T00') {
      throw new Error('找不到形印代做案件的申請小組。');
    }
    if (!assignment) {
      throw new Error('找不到形印代做案件的作業。');
    }
    if (!stage) {
      stage = ensureArray_(state.Config_Stages).find(function(item) {
        return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
      }) || null;
    }
    if (!stage) {
      throw new Error('找不到形印代做案件所屬的會審期數。');
    }
  }

  var pathSegments = mode === 'assignment-asset'
    ? [stage ? stage.Stage_Name : '', team ? team.Team_Name : '', '公告作業', assignment ? assignment.Title : '']
    : mode === 'assignment-resource'
      ? [stage ? stage.Stage_Name : '', '繳交項目附件', assignment ? assignment.Title : '']
    : mode === 'design-service'
      ? [stage ? stage.Stage_Name : '', team ? team.Team_Name : '', '形印代做', assignment ? assignment.Title : '', serviceOrderId]
      : [stage ? stage.Stage_Name : '', team ? team.Team_Name : ''];
  var pathLabel = pathSegments.filter(function(segment) {
    return String(segment || '').trim();
  }).join(' / ');

  return {
    mode: mode,
    sessionToken: String(params.sessionToken || '').trim(),
    sessionKey: sessionKey,
    userId: userId,
    teamId: teamId,
    stageId: stage ? String(stage.Stage_ID || '') : stageId,
    assignmentId: assignmentId,
    serviceOrderId: serviceOrderId,
    groupKey: groupKey,
    baseName: baseName,
    extension: extension,
    sourceFileName: sourceFileName,
    stageName: stage ? String(stage.Stage_Name || '') : '',
    teamName: team ? String(team.Team_Name || '') : '',
    assignmentTitle: assignment ? String(assignment.Title || '') : '',
    pathLabel: pathLabel,
    maxDirectMb: Math.round(MAX_BROWSER_UPLOAD_SIZE_BYTES / 1024 / 1024),
    maxStableMb: Math.round(MAX_STABLE_WEBAPP_UPLOAD_SIZE_BYTES / 1024 / 1024),
    maxResumableMb: Math.round(MAX_RESUMABLE_UPLOAD_SIZE_BYTES / 1024 / 1024),
    maxResumableGb: Math.round(MAX_RESUMABLE_UPLOAD_SIZE_BYTES / 1024 / 1024 / 1024),
    resumableChunkMb: Math.round(RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES / 1024 / 1024),
    title: mode === 'assignment-asset'
      ? '繳交項目穩定上傳'
      : mode === 'assignment-resource'
        ? '項目附件穩定上傳'
      : mode === 'design-service'
        ? '形印代做成果上傳'
        : '大檔穩定上傳',
    subtitle: mode === 'assignment-asset'
      ? '大於 18 MB 的作業附件會先直接送到雲端，再回主頁完成繳交；為了穩定性，會以小段依序傳送。'
      : mode === 'assignment-resource'
        ? '規範圖片、公版與參考檔會直接放入這份繳交項目的附件資料夾；大檔會以小段依序傳送。'
      : mode === 'design-service'
        ? '成果會直接寫入案件專屬資料夾，完成後回主頁等待形印組長審核；大檔會以小段依序傳送。'
        : '大於 18 MB 的收件檔案會透過穩定上傳頁直接寫入 Google 雲端硬碟，並以小段依序傳送。',
    helperText: sourceFileName
      ? '請在下方重新選擇同一份檔案：' + sourceFileName
      : '請重新選擇要上傳的檔案。'
  };
}

function processLargeUploadForm(formObject) {
  return withLock_(function() {
    return processLargeUploadForm_(formObject);
  });
}

function processLargeUploadForm_(formObject) {
  var payload = formObject && typeof formObject === 'object' ? formObject : {};
  var mode = String(payload.uploadMode || payload.mode || '').trim();

  if (mode === 'file') {
    return handleLargeFileFormUpload_(payload);
  }

  if (mode === 'assignment-asset') {
    return handleLargeAssignmentAssetFormUpload_(payload);
  }

  if (mode === 'assignment-resource') {
    return handleLargeAssignmentResourceFormUpload_(payload);
  }

  if (mode === 'design-service') {
    return handleLargeDesignServiceFormUpload_(payload);
  }

  throw new Error('未知的穩定上傳模式。');
}

// Files larger than the HTML-service form limit use a Drive resumable upload.
// Each request carries one small base64 chunk, so a failed request can be
// retried without sending the whole file again.
function startResumableLargeUpload(payload) {
  return withLock_(function() { return startResumableLargeUploadInternal_(payload); });
}

function startResumableLargeUploadInternal_(payload) {
  payload = payload || {};
  var existing = loadResumableUploadSession_(String(payload.sessionKey || '').trim());
  if (existing && existing.status === 'completed' && existing.completedResult) {
    verifyResumableUploadSession_(existing, payload);
    var actor = requireSessionUser_(loadState_(), payload);
    if (String(actor.User_ID) !== String(existing.userId)) throw new Error('FORBIDDEN: 無法確認其他使用者的上傳。');
    ['mode', 'assignmentId', 'serviceOrderId', 'sourceFileName', 'fileSize', 'mimeType'].forEach(function(key) {
      var value = key === 'mode' ? payload.uploadMode || payload.mode : payload[key];
      if (key === 'sourceFileName') value = sanitizeDriveEntryName_(value, 'upload.bin');
      if (String(existing[key] || '') !== String(value || '')) throw new Error('UPLOAD_CONTEXT_CHANGED: 請使用原本的檔案重試確認。');
    });
    ['stageId', 'groupKey', 'baseName', 'extension'].forEach(function(key) {
      if (payload[key] && String(existing[key] || '') !== String(payload[key])) throw new Error('UPLOAD_CONTEXT_CHANGED: 請回原本的上傳位置確認。');
    });
    return buildCompletedResumableResult_(existing.completedResult);
  }
  var preparation = buildResumableUploadPreparation_(payload);
  if (existing) {
    verifyResumableUploadSession_(existing, payload);
    ['mode', 'userId', 'teamId', 'assignmentId', 'serviceOrderId', 'stageId', 'sourceFileName', 'fileSize', 'mimeType', 'baseName', 'extension', 'groupKey'].forEach(function(key) {
      var expected = key === 'userId' ? preparation.currentUser.User_ID : preparation[key];
      if (String(existing[key] || '') !== String(expected || '')) {
        throw new Error('UPLOAD_CONTEXT_CHANGED: 這個上傳視窗只供原本的檔案使用，請回主頁重新選檔。');
      }
    });
    return { status: 'started', mode: existing.mode, sessionKey: existing.sessionKey,
      chunkSize: RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES, fileSize: existing.fileSize };
  }
  var folderContext = getOrCreateNestedFolders_(
    DriveApp.getFolderById(getConfig_().driveRootFolderId),
    preparation.folderSegments
  );
  var uploadSessionUrl = createDriveResumableSession_(
    preparation.targetFileName,
    preparation.mimeType,
    preparation.fileSize,
    folderContext.folder.getId()
  );
  var sessionKey = String(preparation.sessionKey || '').trim();
  var session = {
    status: 'active',
    sessionKey: sessionKey,
    mode: preparation.mode,
    sessionTokenHash: hashSessionToken_(String(payload && payload.sessionToken || '')),
    userId: preparation.currentUser.User_ID,
    teamId: preparation.teamId,
    stageId: preparation.stageId,
    assignmentId: preparation.assignmentId,
    serviceOrderId: preparation.serviceOrderId,
    groupKey: preparation.groupKey,
    baseName: preparation.baseName,
    extension: preparation.extension,
    sourceFileName: preparation.sourceFileName,
    targetFileName: preparation.targetFileName,
    mimeType: preparation.mimeType,
    fileSize: preparation.fileSize,
    folderId: folderContext.folder.getId(),
    folderPath: folderContext.path,
    uploadSessionUrl: uploadSessionUrl,
    createdAtMillis: Date.now(),
    expiresAtMillis: Date.now() + RESUMABLE_UPLOAD_SESSION_TTL_SECONDS * 1000
  };
  saveResumableUploadSession_(session, RESUMABLE_UPLOAD_SESSION_TTL_SECONDS);

  return {
    status: 'started',
    mode: preparation.mode,
    sessionKey: sessionKey,
    chunkSize: RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES,
    totalChunks: Math.ceil(preparation.fileSize / RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES),
    fileSize: preparation.fileSize,
    maxResumableMb: Math.round(MAX_RESUMABLE_UPLOAD_SIZE_BYTES / 1024 / 1024),
    folderPath: folderContext.path
  };
}

function loadLiveAccounts_(withSession, withMeta) {
  var names = ['Users'];
  if (withSession) names.push('Auth_Sessions');
  if (withMeta) names.push('Meta');
  return readFreshWorkspaceTables_(getConfig_(), names);
}


function uploadResumableLargeUploadChunk(payload) {
  payload = payload && typeof payload === 'object' ? payload : {};
  var sessionKey = String(payload.sessionKey || '').trim();
  var session = loadResumableUploadSession_(sessionKey);
  if (!session) {
    throw new Error('大檔上傳工作階段已過期，請重新開始上傳。');
  }
  verifyResumableUploadSession_(session, payload);
  var auth;
  try { auth = loadLiveAccounts_(true); }
  catch (error) { throw new Error('UPLOAD_AUTH_UNAVAILABLE: 暫時無法確認上傳帳號，請保留此頁並重試。'); }
  var actor = requireSessionUser_(auth, payload, null, auth.Auth_Sessions);
  if (String(actor.User_ID || '') !== String(session.userId || '')) {
    throw new Error('FORBIDDEN: 無法確認其他使用者的上傳。');
  }
  if (session.status === 'completed' && session.completedResult) {
    return buildCompletedResumableResult_(session.completedResult);
  }

  var totalSize = Number(payload.totalSize || 0);
  var chunkStart = Number(payload.chunkStart);
  var chunkEnd = Number(payload.chunkEnd);
  var totalChunks = Number(payload.totalChunks || 0);
  var chunkBase64 = String(payload.chunkBase64 || '').trim();
  if (!Number.isSafeInteger(totalSize) || totalSize <= 0 || totalSize !== Number(session.fileSize)) {
    throw new Error('大檔上傳大小驗證失敗。');
  }
  if (!Number.isSafeInteger(chunkStart) || !Number.isSafeInteger(chunkEnd)
    || chunkStart < 0 || chunkEnd < chunkStart || chunkEnd >= totalSize) {
    throw new Error('大檔上傳分段範圍無效。');
  }
  if (!Number.isFinite(totalChunks) || totalChunks < 1) {
    throw new Error('大檔上傳分段數量無效。');
  }
  if (!chunkBase64) {
    throw new Error('大檔上傳缺少分段內容。');
  }

  var expectedChunkSize = chunkEnd - chunkStart + 1;
  if (expectedChunkSize > RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES
      || chunkBase64.length > Math.ceil(RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES / 3) * 4) {
    throw new Error('大檔上傳單段不可超過 ' + Math.round(RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES / 1024 / 1024) + ' MB。');
  }
  if (chunkStart % (256 * 1024) !== 0 || (chunkEnd < totalSize - 1 && expectedChunkSize % (256 * 1024) !== 0)) {
    throw new Error('大檔上傳分段邊界無效。');
  }

  var chunkBytes;
  try {
    chunkBytes = Utilities.base64Decode(chunkBase64);
  } catch (decodeError) {
    throw new Error('大檔上傳分段內容無法解析。');
  }
  if (!chunkBytes || chunkBytes.length !== expectedChunkSize) {
    throw new Error('大檔上傳分段大小驗證失敗。');
  }
  if (chunkBytes.length > RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES) {
    throw new Error('大檔上傳單段不可超過 ' + Math.round(RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES / 1024 / 1024) + ' MB。');
  }

  var driveResponse = uploadDriveResumableChunk_(
    session.uploadSessionUrl,
    session.mimeType,
    chunkStart,
    chunkEnd,
    totalSize,
    chunkBytes
  );
  var responseCode = driveResponse.responseCode;
  if (responseCode === 308) {
    var nextByte = getResumableNextByte_(driveResponse.headers, 0);
    if (!Number.isSafeInteger(nextByte) || nextByte <= chunkStart || nextByte > chunkEnd + 1
        || nextByte >= totalSize || nextByte % (256 * 1024) !== 0) {
      throw new Error('UPLOAD_PROGRESS_NOT_CONFIRMED: 尚未取得此段的儲存確認，請保留此頁並重試。');
    }
    return {
      status: 'progress',
      mode: session.mode,
      sessionKey: sessionKey,
      complete: false,
      nextByte: nextByte,
      uploadedBytes: Math.min(totalSize, nextByte),
      totalSize: totalSize
    };
  }
  if (responseCode !== 200 && responseCode !== 201) {
    throw new Error('Google Drive 分段上傳失敗（HTTP ' + responseCode + '）。');
  }

  var driveResult = buildResumableDriveResult_(driveResponse.body, session);
  var finalizePayload = {
    uploadMode: session.mode,
    mode: session.mode,
    sessionToken: payload.sessionToken,
    sessionKey: sessionKey,
    userId: session.userId,
    teamId: session.teamId,
    stageId: session.stageId,
    assignmentId: session.assignmentId,
    serviceOrderId: session.serviceOrderId,
    groupKey: session.groupKey,
    baseName: session.baseName,
    extension: session.extension,
    sourceFileName: session.sourceFileName,
    fileName: session.sourceFileName,
    mimeType: session.mimeType,
    fileSize: session.fileSize
  };

  var result;
  try {
    result = withLock_(function() {
      // A timed-out final chunk may still finish before its retry acquires the lock.
      var latestSession = loadResumableUploadSession_(sessionKey);
      if (latestSession && latestSession.status === 'completed' && latestSession.completedResult) {
        session = latestSession;
        return buildCompletedResumableResult_(latestSession.completedResult);
      }
      var completed;
      if (session.mode === 'file') {
        completed = handleLargeFileFormUpload_(finalizePayload, driveResult);
      } else if (session.mode === 'assignment-asset') {
        completed = handleLargeAssignmentAssetFormUpload_(finalizePayload, driveResult);
      } else if (session.mode === 'assignment-resource') {
        completed = handleLargeAssignmentResourceFormUpload_(finalizePayload, driveResult);
      } else {
        completed = handleLargeDesignServiceFormUpload_(finalizePayload, driveResult);
      }
      completed = buildCompletedResumableResult_(completed);
      session.status = 'completed';
      session.completedResult = completed;
      saveResumableUploadSession_(session, RESUMABLE_UPLOAD_SESSION_TTL_SECONDS);
      return completed;
    });
  } catch (finalizeError) {
    if (session.status !== 'completed') trashNewUploadAfterFailure_(driveResult);
    throw finalizeError;
  }

  return result;
}

function buildCompletedResumableResult_(result) {
  if (!result || result.status !== 'success' || !result.driveFileId || !result.fileName || !result.fileUrl
    || (result.mode === 'assignment-asset' && !result.assetReceipt)) {
    throw new Error('UPLOAD_NOT_CONFIRMED: 尚未取得完整的雲端附件確認，請保留此頁並重試。');
  }
  return Object.assign({}, result, { complete: true });
}

function buildResumableUploadPreparation_(payload) {
  payload = payload && typeof payload === 'object' ? payload : {};
  var mode = String(payload.uploadMode || payload.mode || '').trim();
  if (['file', 'assignment-asset', 'assignment-resource', 'design-service'].indexOf(mode) === -1) {
    throw new Error('未知的大檔上傳模式。');
  }

  var sessionKey = String(payload.sessionKey || '').trim();
  if (!/^[A-Za-z0-9_-]{8,120}$/.test(sessionKey)) {
    throw new Error('大檔上傳工作階段識別碼無效。');
  }

  var state = loadState_();
  var currentUser = (mode === 'design-service' || mode === 'assignment-resource')
    ? requireSessionUser_(state, payload, ['SuperAdmin', 'Admin'])
    : requireStudentUploadActor_(state, payload);
  var fileSize = Number(payload.fileSize || 0);
  if (!Number.isFinite(fileSize) || fileSize <= MAX_BROWSER_UPLOAD_SIZE_BYTES) {
    throw new Error('只有超過 18 MB 的檔案需要使用分段上傳。');
  }
  if (fileSize > MAX_RESUMABLE_UPLOAD_SIZE_BYTES) {
    throw new Error('檔案超過目前分段上傳上限 ' + Math.round(MAX_RESUMABLE_UPLOAD_SIZE_BYTES / 1024 / 1024 / 1024) + ' GB。');
  }

  var sourceFileName = sanitizeDriveEntryName_(
    payload.sourceFileName || payload.fileName || 'upload.bin',
    'upload.bin'
  );
  var parsedFile = parseFileMeta_(sourceFileName);
  var extension = String(payload.extension || parsedFile.extension || '').trim().toLowerCase();
  if (!extension || (mode === 'assignment-resource'
    ? !isSupportedAssignmentResourceExtension_(extension)
    : !isSupportedUploadExtension_(extension))) {
    throw new Error(mode === 'assignment-resource'
      ? '項目附件支援 ai、pdf、psd、indd、圖片、zip、Office 與文字檔。'
      : '目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim() || 'application/octet-stream';
  var context = {
    mode: mode,
    sessionKey: sessionKey,
    currentUser: currentUser,
    fileSize: fileSize,
    sourceFileName: sourceFileName,
    extension: extension,
    mimeType: mimeType,
    teamId: String(currentUser.Team_ID || ''),
    stageId: String(payload.stageId || '').trim(),
    assignmentId: String(payload.assignmentId || '').trim(),
    serviceOrderId: String(payload.serviceOrderId || '').trim(),
    groupKey: String(payload.groupKey || '').trim(),
    baseName: String(payload.baseName || parsedFile.baseName || '').trim(),
    folderSegments: [],
    targetFileName: sourceFileName
  };

  if (mode === 'file') {
    var fileStage = context.stageId
      ? ensureArray_(state.Config_Stages).find(function(stage) { return String(stage.Stage_ID || '') === context.stageId; })
      : ensureArray_(state.Config_Stages).find(function(stage) { return stage.Is_Active === true; });
    var fileTeam = ensureArray_(state.Teams).find(function(team) { return String(team.Team_ID || '') === context.teamId; });
    if (!fileStage || !fileTeam || fileTeam.Team_ID === 'T00') {
      throw new Error('找不到一般檔案收件的會審或小組資料。');
    }
    if (!context.baseName) {
      throw new Error('檔案主名稱不可為空白。');
    }
    context.stageId = String(fileStage.Stage_ID || '');
    context.groupKey = context.groupKey || makeFileGroupKey_(context.stageId, context.teamId, context.baseName);
    var latestFile = getLatestFileForGroup_(state.Files, context.groupKey);
    if (latestFile && latestFile.Check_Status !== '退件') {
      throw new Error('只有被退件的檔案才能重新繳交。');
    }
    var relatedFiles = ensureArray_(state.Files).filter(function(file) {
      return String(file.File_Group_Key || '') === context.groupKey;
    });
    var highestVersion = relatedFiles.reduce(function(max, file) {
      return Math.max(max, Number(file.Version_No || 1));
    }, 0);
    context.targetFileName = buildVersionedFileName_(context.baseName, highestVersion + 1, extension);
    context.folderSegments = [fileStage.Stage_Name, fileTeam.Team_Name];
    return context;
  }

  var assignment = ensureArray_(state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === context.assignmentId;
  });
  if (!assignment) {
    throw new Error('找不到指定的繳交項目。');
  }

  if (mode === 'assignment-asset') {
    if (!isAssignmentVisibleToTeam_(state, assignment, context.teamId)) {
      throw new Error('FORBIDDEN: 這份作業不在你的繳交範圍內。');
    }
    var assignmentStage = ensureArray_(state.Config_Stages).find(function(stage) {
      return String(stage.Stage_ID || '') === String(assignment.Stage_ID || '');
    }) || ensureArray_(state.Config_Stages).find(function(stage) { return stage.Is_Active === true; });
    var assignmentTeam = ensureArray_(state.Teams).find(function(team) { return String(team.Team_ID || '') === context.teamId; });
    if (!assignmentStage || !assignmentTeam || assignmentTeam.Team_ID === 'T00') {
      throw new Error('找不到繳交項目的會審或小組資料。');
    }
    context.stageId = String(assignmentStage.Stage_ID || '');
    var assignmentSubmissions = ensureArray_(state.Assignment_Submissions).filter(function(submission) {
      return String(submission.Assignment_ID || '') === context.assignmentId
        && String(submission.Team_ID || '') === context.teamId;
    });
    var latestSubmission = assignmentSubmissions.slice().sort(function(a, b) {
      return Number(b.Submission_No || 1) - Number(a.Submission_No || 1);
    })[0] || null;
    if (latestSubmission && (assignment.Allow_ReSubmit !== true || !isAssignmentSubmissionRejected_(latestSubmission))) {
      throw new Error('只有被退回修正後，才能重新繳交。');
    }
    context.targetFileName = buildAssignmentSubmissionFileName_(sourceFileName, latestSubmission ? Number(latestSubmission.Submission_No || 1) + 1 : 1);
    context.folderSegments = [assignmentStage.Stage_Name, assignmentTeam.Team_Name, '公告作業', assignment.Title];
    return context;
  }

  if (mode === 'assignment-resource') {
    var resourceStage = ensureArray_(state.Config_Stages).find(function(stage) {
      return String(stage.Stage_ID || '') === String(assignment.Stage_ID || '');
    }) || ensureArray_(state.Config_Stages).find(function(stage) { return stage.Is_Active === true; });
    if (!resourceStage) {
      throw new Error('找不到繳交項目所屬的會審期數。');
    }
    context.stageId = String(resourceStage.Stage_ID || '');
    context.folderSegments = [resourceStage.Stage_Name, '繳交項目附件', assignment.Title];
    context.targetFileName = sourceFileName;
    return context;
  }

  var serviceOrder = getDesignServiceOrderById_(state, context.serviceOrderId);
  if (!serviceOrder) {
    throw new Error('找不到指定的形印代做案件。');
  }
  if (!canUploadDesignServiceOrder_(state, serviceOrder, currentUser)) {
    throw new Error('FORBIDDEN: 只有案件負責人可以使用分段上傳。');
  }
  if (['製作中', '退回修正'].indexOf(String(serviceOrder.Status || '')) === -1) {
    throw new Error('目前案件狀態不開放上傳成果。');
  }
  var serviceStage = ensureArray_(state.Config_Stages).find(function(stage) {
    return String(stage.Stage_ID || '') === String(serviceOrder.Stage_ID || assignment.Stage_ID || '');
  });
  var serviceTeam = ensureArray_(state.Teams).find(function(team) {
    return String(team.Team_ID || '') === String(serviceOrder.Team_ID || '');
  });
  if (!serviceStage || !serviceTeam) {
    throw new Error('找不到形印代做案件的會審或小組資料。');
  }
  context.teamId = String(serviceTeam.Team_ID || '');
  context.stageId = String(serviceStage.Stage_ID || '');
  context.assignmentId = String(serviceOrder.Assignment_ID || context.assignmentId || '');
  context.folderSegments = [serviceStage.Stage_Name, serviceTeam.Team_Name, '形印代做', assignment.Title, context.serviceOrderId];
  return context;
}

function createDriveResumableSession_(fileName, mimeType, fileSize, folderId) {
  var uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,mimeType,size,webViewLink,parents';
  var response = UrlFetchApp.fetch(uploadUrl, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'X-Upload-Content-Type': mimeType,
      'X-Upload-Content-Length': String(fileSize)
    },
    payload: JSON.stringify({
      name: fileName,
      mimeType: mimeType,
      parents: [folderId]
    }),
    muteHttpExceptions: true
  });
  var responseCode = response.getResponseCode();
  if (responseCode < 200 || responseCode >= 300) {
    throw new Error('Google Drive 無法建立大檔上傳工作階段（HTTP ' + responseCode + '）。');
  }
  var location = getHttpHeaderValue_(response.getAllHeaders(), 'Location');
  if (!location) {
    throw new Error('Google Drive 沒有回傳大檔上傳工作階段網址。');
  }
  return location;
}

function uploadDriveResumableChunk_(sessionUrl, mimeType, chunkStart, chunkEnd, totalSize, chunkBytes) {
  var response = UrlFetchApp.fetch(sessionUrl, {
    method: 'put',
    // UrlFetchApp calculates Content-Length from the byte payload; setting it
    // manually is rejected as an invalid request header by Apps Script.
    headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'Content-Range': 'bytes ' + chunkStart + '-' + chunkEnd + '/' + totalSize,
      'Content-Type': mimeType
    },
    payload: chunkBytes,
    muteHttpExceptions: true
  });
  var headers = response.getAllHeaders();
  return {
    responseCode: response.getResponseCode(),
    headers: headers,
    body: response.getContentText()
  };
}

function buildResumableDriveResult_(body, session) {
  var parsed = {};
  try {
    parsed = body ? JSON.parse(body) : {};
  } catch (parseError) {
    parsed = {};
  }
  var fileId = String(parsed.id || '').trim();
  if (!fileId) {
    throw new Error('Google Drive 已完成傳輸，但沒有回傳檔案 ID。');
  }
  var file = DriveApp.getFileById(fileId);
  return {
    fileId: fileId,
    fileUrl: file.getUrl(),
    fileName: file.getName(),
    folderId: session.folderId,
    folderPath: session.folderPath
  };
}

function getHttpHeaderValue_(headers, name) {
  headers = headers || {};
  var target = String(name || '').toLowerCase();
  var key = Object.keys(headers).find(function(headerName) {
    return String(headerName || '').toLowerCase() === target;
  });
  if (!key) return '';
  var value = headers[key];
  return Array.isArray(value) ? String(value[0] || '') : String(value || '');
}

function getResumableNextByte_(headers, fallback) {
  var range = getHttpHeaderValue_(headers, 'Range').trim();
  var match = range.match(/^bytes=0-(\d+)$/i);
  return match ? Number(match[1]) + 1 : Number(fallback || 0);
}

function getResumableUploadCacheKey_(sessionKey) {
  return RESUMABLE_UPLOAD_CACHE_PREFIX + String(sessionKey || '').trim();
}

function saveResumableUploadSession_(session, ttlSeconds) {
  var sessionKey = String(session && session.sessionKey || '').trim();
  if (!sessionKey) throw new Error('大檔上傳工作階段缺少識別碼。');
  CacheService.getScriptCache().put(
    getResumableUploadCacheKey_(sessionKey),
    JSON.stringify(session),
    Math.max(60, Number(ttlSeconds || RESUMABLE_UPLOAD_SESSION_TTL_SECONDS))
  );
}

function loadResumableUploadSession_(sessionKey) {
  if (!sessionKey) return null;
  var raw = CacheService.getScriptCache().get(getResumableUploadCacheKey_(sessionKey));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function verifyResumableUploadSession_(session, payload) {
  var sessionToken = String(payload && payload.sessionToken || '').trim();
  if (!sessionToken || !session.sessionTokenHash || hashSessionToken_(sessionToken) !== session.sessionTokenHash) {
    throw new Error('AUTH_EXPIRED: 大檔上傳登入狀態已過期，請重新登入。');
  }
  if (Number(session.expiresAtMillis || 0) < Date.now()) {
    throw new Error('大檔上傳工作階段已過期，請重新開始上傳。');
  }
}

function pickOptionalConfigValue_(options, key, fallback) {
  if (options && Object.prototype.hasOwnProperty.call(options, key)) {
    return String(options[key] || '').trim();
  }
  return String(fallback || '').trim();
}

function saveScriptConfig_(spreadsheetId, driveRootFolderId, options) {
  if (!spreadsheetId || !driveRootFolderId) {
    throw new Error('Both spreadsheetId and driveRootFolderId are required.');
  }

  options = options && typeof options === 'object' ? options : {};
  var props = PropertiesService.getScriptProperties();
  var existingProps = props.getProperties();
  var nextProps = {
    SPREADSHEET_ID: String(spreadsheetId).trim(),
    DRIVE_ROOT_FOLDER_ID: String(driveRootFolderId).trim(),
    APP_TIME_ZONE: pickOptionalConfigValue_(options, 'timeZone', existingProps.APP_TIME_ZONE || APP_DEFAULTS.timeZone),
    FRONTEND_BASE_URL: pickOptionalConfigValue_(options, 'frontendBaseUrl', existingProps.FRONTEND_BASE_URL || APP_DEFAULTS.frontendBaseUrl),
    MAIL_SENDER_NAME: pickOptionalConfigValue_(options, 'mailSenderName', existingProps.MAIL_SENDER_NAME || APP_DEFAULTS.mailSenderName),
    MAIL_REPLY_TO: pickOptionalConfigValue_(options, 'mailReplyTo', existingProps.MAIL_REPLY_TO || APP_DEFAULTS.mailReplyTo),
    MAIL_FROM_ALIAS: pickOptionalConfigValue_(options, 'mailFromAlias', existingProps.MAIL_FROM_ALIAS || APP_DEFAULTS.mailFromAlias),
    PASSWORD_RESET_EXPIRY_MINUTES: pickOptionalConfigValue_(
      options,
      'passwordResetExpiryMinutes',
      existingProps.PASSWORD_RESET_EXPIRY_MINUTES || APP_DEFAULTS.passwordResetExpiryMinutes
    )
  };

  props.setProperties(nextProps, false);
  executionConfig_ = null;

  return buildHealthPayload_();
}

function configureImageDesignDefaults_() {
  return saveScriptConfig_('1OSkWSzpcgJqGaGIjC-CzeApZoeyBHMpfen29whTvGKY', '1UV356WstvdKJKzURrqYcbiJcsW4Wdx8Q', {
    frontendBaseUrl: 'https://visual-design-tw.github.io/Image-Design/',
    mailSenderName: '畢展形印組管理系統',
    passwordResetExpiryMinutes: 30,
    timeZone: 'Asia/Taipei'
  });
}

function primeImageDesignProperties_() {
  executionConfig_ = null;
  var props = PropertiesService.getScriptProperties();
  props.setProperties({
    SPREADSHEET_ID: '1OSkWSzpcgJqGaGIjC-CzeApZoeyBHMpfen29whTvGKY',
    DRIVE_ROOT_FOLDER_ID: '1UV356WstvdKJKzURrqYcbiJcsW4Wdx8Q',
    APP_TIME_ZONE: 'Asia/Taipei',
    FRONTEND_BASE_URL: 'https://visual-design-tw.github.io/Image-Design/',
    MAIL_SENDER_NAME: '畢展形印組管理系統',
    MAIL_REPLY_TO: '',
    MAIL_FROM_ALIAS: '',
    PASSWORD_RESET_EXPIRY_MINUTES: '30'
  }, false);

  return {
    ok: true,
    spreadsheetId: '1OSkWSzpcgJqGaGIjC-CzeApZoeyBHMpfen29whTvGKY',
    driveRootFolderId: '1UV356WstvdKJKzURrqYcbiJcsW4Wdx8Q'
  };
}

function authorizeMailScope_() {
  return {
    remainingDailyQuota: MailApp.getRemainingDailyQuota()
  };
}

// Run once from the Apps Script editor after adding resumable Drive uploads.
// The request intentionally verifies the external-request scope before the
// web app tries to create a Drive upload session for an anonymous visitor.
function authorizeLargeUploadScope_() {
  var response = UrlFetchApp.fetch(
    'https://www.googleapis.com/drive/v3/about?fields=user',
    {
      method: 'get',
      headers: {
        Authorization: 'Bearer ' + ScriptApp.getOAuthToken()
      },
      muteHttpExceptions: true
    }
  );
  var responseCode = response.getResponseCode();
  if (responseCode < 200 || responseCode >= 300) {
    throw new Error('外部連線授權檢查失敗（HTTP ' + responseCode + '）。');
  }
  return {
    ok: true,
    responseCode: responseCode,
    message: '大檔上傳所需的外部連線授權已完成。'
  };
}

function configureAssignmentReminderSettings_(options) {
  return withLock_(function() {
    var state = loadState_();
    var nextSettings = normalizeAssignmentReminderSettings_(options);
    state.Meta[ASSIGNMENT_REMINDER_SETTINGS_META_KEY] = nextSettings;
    persistState_(state);
    return {
      ok: true,
      settings: nextSettings
    };
  });
}

function enableAssignmentReminderAutomation_(options) {
  var result = configureAssignmentReminderSettings_(Object.assign({
    enabled: true,
    offsetsHours: ASSIGNMENT_REMINDER_DEFAULT_OFFSETS_HOURS,
    sendEmail: true,
    sendSiteNotifications: true
  }, options || {}));
  var triggerInfo = installAssignmentReminderTrigger_();
  return {
    ok: true,
    settings: result.settings,
    trigger: triggerInfo
  };
}

function disableAssignmentReminderAutomation_() {
  var result = configureAssignmentReminderSettings_({
    enabled: false
  });
  var triggerInfo = removeAssignmentReminderTriggers_();
  return {
    ok: true,
    settings: result.settings,
    trigger: triggerInfo
  };
}

function installAssignmentReminderTrigger_() {
  removeAssignmentReminderTriggers_();
  var trigger = ScriptApp.newTrigger(ASSIGNMENT_REMINDER_TRIGGER_HANDLER)
    .timeBased()
    .everyHours(1)
    .create();

  return {
    ok: true,
    createdTriggerId: trigger.getUniqueId(),
    triggers: listAssignmentReminderTriggers_()
  };
}

function removeAssignmentReminderTriggers_() {
  var deleted = [];
  ScriptApp.getProjectTriggers().forEach(function(trigger) {
    if ([ASSIGNMENT_REMINDER_TRIGGER_HANDLER, 'runScheduledAssignmentReminders'].indexOf(String(trigger.getHandlerFunction() || '')) < 0) {
      return;
    }
    deleted.push(trigger.getUniqueId());
    ScriptApp.deleteTrigger(trigger);
  });

  return {
    ok: true,
    deletedTriggerIds: deleted,
    triggers: listAssignmentReminderTriggers_()
  };
}

function listAssignmentReminderTriggers_() {
  return ScriptApp.getProjectTriggers().filter(function(trigger) {
    return String(trigger.getHandlerFunction() || '') === ASSIGNMENT_REMINDER_TRIGGER_HANDLER;
  }).map(function(trigger) {
    return {
      id: trigger.getUniqueId(),
      handler: trigger.getHandlerFunction(),
      eventType: String(trigger.getEventType()),
      source: String(trigger.getTriggerSource())
    };
  });
}

function runScheduledAssignmentReminders_() {
  return withLock_(function() {
    // Drive cleanup is deliberately processed before reminder work, but never
    // inside a user-facing delete request. A slow Drive API call must not make
    // the browser wait with its delete modal stuck on "刪除中…".
    var driveCleanup = processDeferredDriveTrashQueue_();
    var state = loadState_();
    var result = runScheduledAssignmentRemindersInternal_(state);
    var recycleCleanup = purgeExpiredRecycleBinEntries_(state);
    if (recycleCleanup.changed) {
      result.changed = true;
    }
    if (result.changed) {
      persistState_(state, { preserveRecycleBinState: false });
    } else {
      var config = getConfig_();
      var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
      writeMetaSheet_(spreadsheet, state.Meta || {});
    }
    result.driveCleanup = driveCleanup;
    result.recycleCleanup = recycleCleanup;
    return result;
  });
}

function initializeDataSheets_() {
  return setupSheets_();
}

function migrateHealthRelease_() {
  return withLock_(function() {
    var config = getConfig_();
    var response = UrlFetchApp.fetch('https://sheets.googleapis.com/v4/spreadsheets/'
      + encodeURIComponent(config.spreadsheetId) + '?fields=spreadsheetId', {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
      });
    if (response.getResponseCode() !== 200) {
      throw new Error('請先啟用此 Apps Script 所屬 Cloud 專案的 Google Sheets API，並確認部署帳號有試算表編輯權限。尚未遷移觸發器。');
    }
    var hadReminderTrigger = ScriptApp.getProjectTriggers().some(function(trigger) {
      return [ASSIGNMENT_REMINDER_TRIGGER_HANDLER, 'runScheduledAssignmentReminders'].indexOf(trigger.getHandlerFunction()) >= 0;
    });
    setupSheets_();
    getAssetReceiptSecret_();
    CacheService.getScriptCache().remove(getStateCacheKey_());
    if (hadReminderTrigger) installAssignmentReminderTrigger_();
    removeDeferredDriveTrashTriggers_();
    var pendingCleanup = loadDeferredDriveTrashQueue_().length;
    if (pendingCleanup) scheduleDeferredDriveTrashRetry_();
    return { release: APP_RELEASE, sheetsApiReady: true, remindersMigrated: hadReminderTrigger, pendingCleanup: pendingCleanup };
  });
}

function seedDemoData_() {
  return withLock_(function() {
    persistState_(buildDemoState_());
    return loadState_();
  });
}

function parsePayload_(e) {
  var payload = {};
  var raw = e && e.postData && e.postData.contents ? e.postData.contents : '';

  if (raw) {
    try {
      payload = JSON.parse(raw);
    } catch (error) {
      payload = {
        rawBody: raw
      };
    }
  }

  if (payload && typeof payload.payload === 'string') {
    try {
      payload.payload = JSON.parse(payload.payload);
    } catch (ignoreError) {
    }
  }

  if (payload.payload && typeof payload.payload === 'object') {
    payload = Object.assign({}, payload, payload.payload);
    delete payload.payload;
  }

  return payload;
}

function getAction_(e, payload) {
  return String(
    (payload && payload.action) ||
    (e && e.parameter && e.parameter.action) ||
    'bootstrap'
  ).trim();
}

function diagnoseCloudServices_() {
  var config = getConfig_();
  var response = UrlFetchApp.fetch('https://sheets.googleapis.com/v4/spreadsheets/'
    + encodeURIComponent(config.spreadsheetId) + '?fields=spreadsheetId', {
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
    });
  var failure = parseSheetsApiFailure_(response);
  var result = {
    release: APP_RELEASE,
    sheetsApiReady: response.getResponseCode() === 200,
    sheetsHttpStatus: response.getResponseCode(),
    sheetsErrorStatus: failure.status,
    sheetsErrorReason: failure.reason,
    mailQuotaAvailable: MailApp.getRemainingDailyQuota() > 0
  };
  Logger.log(JSON.stringify(result));
  return result;
}

function buildHealthPayload_() {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  return {
    ok: true,
    release: APP_RELEASE,
    spreadsheetId: config.spreadsheetId,
    spreadsheetName: spreadsheet.getName(),
    driveRootFolderId: config.driveRootFolderId,
    timeZone: config.timeZone,
    frontendBaseUrlConfigured: Boolean(config.frontendBaseUrl),
    mailSenderName: config.mailSenderName,
    mailReplyTo: config.mailReplyTo,
    mailFromAliasConfigured: Boolean(config.mailFromAlias),
    passwordResetExpiryMinutes: config.passwordResetExpiryMinutes,
    assignmentReminderTriggerCount: listAssignmentReminderTriggers_().length,
    serverTime: nowString_()
  };
}

function getConfig_() {
  // Execution-local only. Access policy, invite secrets and cleanup queues stay live.
  if (executionConfig_) return executionConfig_;
  var props = PropertiesService.getScriptProperties().getProperties();
  var spreadsheetId = props.SPREADSHEET_ID || APP_DEFAULTS.spreadsheetId;
  var driveRootFolderId = props.DRIVE_ROOT_FOLDER_ID || APP_DEFAULTS.driveRootFolderId;
  var timeZone = props.APP_TIME_ZONE || APP_DEFAULTS.timeZone;
  var frontendBaseUrl = String(props.FRONTEND_BASE_URL || APP_DEFAULTS.frontendBaseUrl || '').trim();
  var mailSenderName = String(props.MAIL_SENDER_NAME || APP_DEFAULTS.mailSenderName || '').trim();
  var mailReplyTo = String(props.MAIL_REPLY_TO || APP_DEFAULTS.mailReplyTo || '').trim();
  var mailFromAlias = String(props.MAIL_FROM_ALIAS || APP_DEFAULTS.mailFromAlias || '').trim();
  var passwordResetExpiryMinutes = Number(
    props.PASSWORD_RESET_EXPIRY_MINUTES || APP_DEFAULTS.passwordResetExpiryMinutes
  );

  if (!spreadsheetId || spreadsheetId === APP_DEFAULTS.spreadsheetId) {
    throw new Error('Missing SPREADSHEET_ID. Run saveScriptConfig_(...) or set Script Properties first.');
  }

  if (!driveRootFolderId || driveRootFolderId === APP_DEFAULTS.driveRootFolderId) {
    throw new Error('Missing DRIVE_ROOT_FOLDER_ID. Run saveScriptConfig_(...) or set Script Properties first.');
  }

  if (isNaN(passwordResetExpiryMinutes) || passwordResetExpiryMinutes <= 0) {
    passwordResetExpiryMinutes = APP_DEFAULTS.passwordResetExpiryMinutes;
  }

  executionConfig_ = {
    spreadsheetId: spreadsheetId,
    driveRootFolderId: driveRootFolderId,
    timeZone: timeZone,
    frontendBaseUrl: frontendBaseUrl,
    mailSenderName: mailSenderName || APP_DEFAULTS.mailSenderName,
    mailReplyTo: mailReplyTo,
    mailFromAlias: mailFromAlias,
    passwordResetExpiryMinutes: passwordResetExpiryMinutes
  };
  return executionConfig_;
}

function setupSheets_() {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  var sheetNames = Object.keys(TABLE_SCHEMAS);

  sheetNames.forEach(function(sheetName) {
    ensureSheet_(spreadsheet, sheetName, TABLE_SCHEMAS[sheetName].headers);
  });

  return spreadsheet.getId();
}

function getStateCacheKey_() {
  return STATE_CACHE_PREFIX + String(getConfig_().spreadsheetId || '').trim();
}

var WORKSPACE_TABLES = ['Config_Stages', 'Users', 'Teams', 'Purchase_Items', 'Assignments',
  'Assignment_Resources', 'Assignment_Submissions', 'Files', 'Notifications',
  'Discussion_Comments', 'Design_Service_Settings', 'Design_Service_Orders',
  'Calendar_Events', 'Work_Items', 'Recycle_Bin', 'Meta'];

function getCachedState_(options) {
  var cached;
  try {
    var raw = CacheService.getScriptCache().get(getStateCacheKey_());
    if (!raw) return null;
    var json = raw.indexOf('gz:') === 0
      ? Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(raw.slice(3)), 'application/gzip')).getDataAsString()
      : raw;
    cached = JSON.parse(json);
    if (!cached || !cached.tables || !Number.isSafeInteger(cached.revision) || cached.revision < 1
        || !WORKSPACE_TABLES.every(function(name) {
          return name === 'Users' || name === 'Meta' || Array.isArray(cached.tables[name]);
        })) return null;
  } catch (error) {
    return null;
  }

  // Never use a cached role, session or revision. A concurrent write can finish
  // while an older reader is populating the cache, so invalidation alone is insufficient.
  var live = readFreshWorkspaceTables_(getConfig_(), options && options.withSession
    ? ['Users', 'Meta', 'Auth_Sessions'] : ['Users', 'Meta']);
  if (getStateRevision_(live) !== cached.revision) return null;
  if (options && options.withSession) options.sessions = live.Auth_Sessions;
  // Preserve the same serialization order as a cold read for conditional responses.
  var state = {};
  WORKSPACE_TABLES.forEach(function(name) {
    state[name] = name === 'Users' || name === 'Meta' ? live[name] : cached.tables[name];
  });
  return normalizeState_(state);
}

function cacheState_(state) {
  try {
    if (!Number.isSafeInteger(state.Meta.State_Revision) || state.Meta.State_Revision < 1) return false;
    var tables = {};
    WORKSPACE_TABLES.forEach(function(name) {
      if (name !== 'Users' && name !== 'Meta') tables[name] = state[name];
    });
    var serialized = JSON.stringify({ revision: getStateRevision_(state), tables: tables });
    if (serialized.length > STATE_CACHE_MAX_BYTES / 3) {
      var blob = Utilities.newBlob(serialized);
      if (blob.getBytes().length > STATE_CACHE_MAX_BYTES) {
        serialized = 'gz:' + Utilities.base64Encode(Utilities.gzip(blob).getBytes());
        if (serialized.length > STATE_CACHE_MAX_BYTES) return false;
      }
    }
    CacheService.getScriptCache().put(getStateCacheKey_(), serialized, STATE_CACHE_TTL_SECONDS);
    return true;
  } catch (error) {
    return false;
  }
}

function loadState_(options) {
  options = options || {};
  if (!options.fresh) {
    if (lockedWorkspace_) {
      if (lockedWorkspace_.snapshot && !options.withSession) return JSON.parse(lockedWorkspace_.snapshot);
    } else {
      var cachedState = getCachedState_(options);
      if (cachedState) return cachedState;
    }
  }

  var state = readFreshStateTables_(getConfig_(), options);
  state = normalizeState_(state);
  backfillPurchaseItemDates_(state);
  if (lockedWorkspace_) lockedWorkspace_.snapshot = JSON.stringify(state);
  else cacheState_(state);
  return state;
}

function readFreshStateTables_(config, options) {
  // A mutation normally authenticates immediately after the first locked read.
  // Save the raw session rows only in this lock; they never enter the workspace.
  var withSession = (options && options.withSession) || (lockedWorkspace_ && !lockedWorkspace_.rows.Auth_Sessions);
  var names = withSession ? WORKSPACE_TABLES.concat('Auth_Sessions') : WORKSPACE_TABLES;
  var state = readFreshWorkspaceTables_(config, names);
  if (withSession) {
    if (options && options.withSession) options.sessions = state.Auth_Sessions;
    delete state.Auth_Sessions;
  }
  return state;
}

function readFreshWorkspaceTables_(config, names) {
  var ranges = names.map(function(name) {
    var schema = TABLE_SCHEMAS[name];
    // Older catalog sheets may not yet have room for the appended columns.
    if (schema.optionalColumns) return 'ranges=' + encodeURIComponent("'" + name + "'");
    var width = schema.headers.length;
    var column = '';
    while (width > 0) {
      width -= 1;
      column = String.fromCharCode(65 + width % 26) + column;
      width = Math.floor(width / 26);
    }
    return 'ranges=' + encodeURIComponent("'" + name + "'!A:" + column);
  });
  // A direct API read avoids both script cache and SpreadsheetApp's read-ahead cache after a REST write.
  var response = UrlFetchApp.fetch('https://sheets.googleapis.com/v4/spreadsheets/'
    + encodeURIComponent(config.spreadsheetId) + '/values:batchGet?'
    + ranges.join('&') + '&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING', {
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
    });
  if (response.getResponseCode() !== 200) {
    var failure = new Error('SYNC_NOT_CONFIRMED: 尚未取得最新雲端資料，請稍後重試。');
    failure.rangeUnavailable = response.getResponseCode() === 400;
    throw failure;
  }
  var result = JSON.parse(response.getContentText());
  if (!result || !Array.isArray(result.valueRanges) || result.valueRanges.length !== names.length) {
    throw new Error('SYNC_NOT_CONFIRMED: 雲端資料不完整，請稍後重試。');
  }
  var state = {};
  names.forEach(function(name, index) {
    var values = result.valueRanges[index] && result.valueRanges[index].values;
    var headers = values && values[0];
    var schema = TABLE_SCHEMAS[name];
    if (!Array.isArray(values) || !Array.isArray(headers) || schema.headers.some(function(header, i) {
      if (headers[i] === header) return false;
      return !(schema.optionalColumns && i >= schema.headers.length - schema.optionalColumns
        && !headers[i] && values.slice(1).every(function(row) { return row[i] == null || row[i] === ''; }));
    })) {
      throw new Error('SYNC_NOT_CONFIRMED: 雲端資料欄位需要確認，請聯絡管理者。');
    }
    var records = tableValuesToRecords_(name, values);
    if (lockedWorkspace_) lockedWorkspace_.rows[name] = values;
    if (name === 'Meta') {
      state.Meta = {};
      records.forEach(function(row) { if (row.Key) state.Meta[row.Key] = row.Value; });
    } else state[name] = records;
  });
  return state;
}

function getStateRevision_(state) {
  var value = Number(state && state.Meta ? state.Meta.State_Revision : 0);
  return isNaN(value) || value < 0 ? 0 : Math.floor(value);
}

function persistState_(inputState, options) {
  options = options || {};

  var state = normalizeState_(cloneObject_(inputState));
  var existingState = options.existingState || loadState_();
  state = mergeSensitiveState_(state, existingState, options);
  state.Meta = state.Meta && typeof state.Meta === 'object' ? state.Meta : {};
  state.Meta.State_Revision = typeof options.nextRevision === 'number'
    ? options.nextRevision
    : getStateRevision_(existingState) + 1;
  var assignmentEmailNotifications;
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);

  var additionalTables = options.additionalTables && typeof options.additionalTables === 'object'
    ? options.additionalTables
    : {};
  writeStateTables_(spreadsheet, state, existingState, additionalTables);

  // Never announce an assignment that has not been committed.
  var committedState = cloneObject_(state);
  try {
    assignmentEmailNotifications = sendPendingAssignmentAnnouncementEmails_(state);
    if (JSON.stringify(committedState) !== JSON.stringify(state)) {
      writeStateTables_(spreadsheet, state, committedState, additionalTables);
    }
  } catch (notificationError) {
    Logger.log('Data committed; announcement confirmation pending: ' + notificationError);
    assignmentEmailNotifications = { pending: true };
  }

  return {
    assignmentEmailNotifications: assignmentEmailNotifications
  };
}

function loadActivityLogs_() {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  return readTable_(spreadsheet, 'Activity_Logs').reverse().sort(function(a, b) {
    return String(b.Created_At || '').localeCompare(String(a.Created_At || ''));
  });
}

function appendActivityLogEntries_(entries) {
  var pendingEntries = ensureArray_(entries).filter(function(entry) {
    return entry && entry.Action && entry.Summary;
  });
  if (pendingEntries.length === 0) return;

  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  var records = readTable_(spreadsheet, 'Activity_Logs');

  pendingEntries.forEach(function(entry) {
    var nextEntry = cloneObject_(entry);
    nextEntry.Log_ID = String(nextEntry.Log_ID || generateSequentialId_('AL', records, 'Log_ID'));
    nextEntry.Created_At = String(nextEntry.Created_At || nowString_());
    nextEntry.Actor_User_ID = String(nextEntry.Actor_User_ID || '');
    nextEntry.Actor_Name = String(nextEntry.Actor_Name || '系統');
    nextEntry.Actor_Role = String(nextEntry.Actor_Role || 'System');
    nextEntry.Action = String(nextEntry.Action || '系統異動');
    nextEntry.Summary = String(nextEntry.Summary || '系統資料已更新。');
    nextEntry.Target_Type = String(nextEntry.Target_Type || 'system');
    nextEntry.Target_ID = String(nextEntry.Target_ID || '');
    nextEntry.Severity = String(nextEntry.Severity || 'normal');
    nextEntry.Metadata = nextEntry.Metadata && typeof nextEntry.Metadata === 'object'
      ? nextEntry.Metadata
      : {};
    records.push(nextEntry);
  });

  // Keep the physical row order stable. Once full, reuse only the oldest slots.
  if (records.length > ACTIVITY_LOG_MAX_RECORDS) {
    var oldest = records.map(function(entry, i) { return i; }).sort(function(a, b) {
      return String(records[a].Created_At || '').localeCompare(String(records[b].Created_At || '')) || a - b;
    });
    var expired = new Set(oldest.slice(0, records.length - ACTIVITY_LOG_MAX_RECORDS));
    var overflow = records.splice(ACTIVITY_LOG_MAX_RECORDS).filter(function(_, i) {
      return !expired.has(i + ACTIVITY_LOG_MAX_RECORDS);
    });
    expired.forEach(function(i) {
      if (i < ACTIVITY_LOG_MAX_RECORDS) records[i] = overflow.pop();
    });
  }
  writeTable_(spreadsheet, 'Activity_Logs', records);
}

function createActivityLogEntry_(actor, action, summary, targetType, targetId, severity, metadata) {
  return {
    Created_At: nowString_(),
    Actor_User_ID: actor ? String(actor.User_ID || '') : '',
    Actor_Name: actor ? String(actor.Name || '未具名使用者') : '系統',
    Actor_Role: actor ? String(actor.Role || '') : 'System',
    Action: String(action || '系統異動'),
    Summary: String(summary || '系統資料已更新。'),
    Target_Type: String(targetType || 'system'),
    Target_ID: String(targetId || ''),
    Severity: String(severity || 'normal'),
    Metadata: metadata && typeof metadata === 'object' ? metadata : {}
  };
}

function resolveAuditActor_(state, userId) {
  var targetId = String(userId || '').trim();
  if (!targetId) return null;
  return ensureArray_(state && state.Users).find(function(user) {
    return String(user.User_ID || '') === targetId;
  }) || null;
}

function isShapePrintUser_(user) {
  return Boolean(user) && ['SuperAdmin', 'Admin'].indexOf(String(user.Role || '')) >= 0;
}

function isShapePrintLeader_(user) {
  return Boolean(user) && user.Role === 'SuperAdmin'
    && String(user.Email || '').trim().toLowerCase() !== SHAPE_PRINT_TEACHER_EMAIL;
}

function getWorkspaceAccessPolicy_() {
  var raw = PropertiesService.getScriptProperties().getProperty(WORKSPACE_ACCESS_POLICY_PROPERTY);
  if (!raw) return { workspaceInternalOnly: false, workspaceModeRevision: 0 };
  var policy;
  try { policy = JSON.parse(raw); } catch (error) {}
  if (!policy || typeof policy.workspaceInternalOnly !== 'boolean' || !Number.isSafeInteger(policy.workspaceModeRevision)
    || policy.workspaceModeRevision < 1) throw new Error('ACCESS_POLICY_UNAVAILABLE: 無法確認工作台開放設定。');
  return { workspaceInternalOnly: policy.workspaceInternalOnly, workspaceModeRevision: policy.workspaceModeRevision };
}

function assertLegacyTeamWorkspaceOpen_() {
  if (getWorkspaceAccessPolicy_().workspaceInternalOnly) {
    throw new Error('WORKSPACE_INTERNAL_ONLY: 工作台僅限形印組登入。其他畢製小組請使用負責組員提供的專屬上傳連結。');
  }
}

function getStudentRoleForUser_(user) {
  if (!user) return '';

  var accountRole = String(user.Role || '');
  if (accountRole === 'Leader' || accountRole === 'Member') {
    return accountRole;
  }

  if (isShapePrintUser_(user) && String(user.Team_ID || '') !== SHAPE_PRINT_TEAM_ID) {
    return String(user.Student_Role || '') === 'Leader' ? 'Leader' : 'Member';
  }

  return '';
}

function hasStudentTeamForUser_(user) {
  return Boolean(getStudentRoleForUser_(user))
    && Boolean(String(user && user.Team_ID || '').trim())
    && String(user.Team_ID || '') !== SHAPE_PRINT_TEAM_ID;
}

function canRegisterAsShapePrintDualRole_(user) {
  return isShapePrintUser_(user)
    && String(user && user.Status || '') === 'Active'
    && String(user && user.Team_ID || '') === SHAPE_PRINT_TEAM_ID;
}

function buildAuditComparableRecord_(record, excludedFields) {
  var copy = cloneObject_(record || {});
  ensureArray_(excludedFields).forEach(function(field) {
    delete copy[field];
  });
  return copy;
}

function buildAuditCollectionDelta_(beforeItems, afterItems, idField, excludedFields) {
  var beforeById = {};
  var afterById = {};
  ensureArray_(beforeItems).forEach(function(item) {
    var id = String(item && item[idField] || '');
    if (id) beforeById[id] = item;
  });
  ensureArray_(afterItems).forEach(function(item) {
    var id = String(item && item[idField] || '');
    if (id) afterById[id] = item;
  });

  var created = Object.keys(afterById).filter(function(id) {
    return !beforeById[id];
  });
  var deleted = Object.keys(beforeById).filter(function(id) {
    return !afterById[id];
  });
  var updated = Object.keys(afterById).filter(function(id) {
    return beforeById[id]
      && JSON.stringify(buildAuditComparableRecord_(beforeById[id], excludedFields))
        !== JSON.stringify(buildAuditComparableRecord_(afterById[id], excludedFields));
  });

  return {
    created: created,
    deleted: deleted,
    updated: updated,
    afterById: afterById,
    beforeById: beforeById
  };
}

function describeAuditTargets_(ids, recordsById, labelField) {
  return ensureArray_(ids).slice(0, 2).map(function(id) {
    var record = recordsById[id] || {};
    return String(record[labelField] || id);
  }).join('、');
}

function buildStateAuditEntries_(beforeState, afterState, actor) {
  if (!actor) return [];

  var collections = [
    { key: 'Config_Stages', idField: 'Stage_ID', label: '會審期數', labelField: 'Stage_Name', targetType: 'stage' },
    { key: 'Purchase_Items', idField: 'Item_ID', label: '印刷品項', labelField: 'Item_Name', targetType: 'purchase' },
    { key: 'Assignments', idField: 'Assignment_ID', label: '繳交項目', labelField: 'Title', targetType: 'assignment' },
    { key: 'Assignment_Submissions', idField: 'Submission_ID', label: '繳交紀錄', labelField: 'File_Name', targetType: 'submission' },
    { key: 'Files', idField: 'File_ID', label: '檔案紀錄', labelField: 'File_Name', targetType: 'file' },
    { key: 'Work_Items', idField: 'Work_Item_ID', label: '工作事項', labelField: 'Title', targetType: 'work-item' },
    { key: 'Users', idField: 'User_ID', label: '帳號與角色', labelField: 'Name', targetType: 'user', excludedFields: ['Password'] },
    { key: 'Teams', idField: 'Team_ID', label: '小組資料', labelField: 'Team_Name', targetType: 'team' }
  ];

  var entries = [];
  collections.forEach(function(config) {
    var delta = buildAuditCollectionDelta_(
      beforeState && beforeState[config.key],
      afterState && afterState[config.key],
      config.idField,
      config.excludedFields
    );
    var total = delta.created.length + delta.deleted.length + delta.updated.length;
    if (total === 0) return;

    var action = '更新' + config.label;
    var sourceIds = delta.updated;
    var sourceRecords = delta.afterById;
    if (delta.created.length > 0 && delta.deleted.length === 0 && delta.updated.length === 0) {
      action = '新增' + config.label;
      sourceIds = delta.created;
    } else if (delta.deleted.length > 0 && delta.created.length === 0 && delta.updated.length === 0) {
      action = '刪除' + config.label;
      sourceIds = delta.deleted;
      sourceRecords = delta.beforeById;
    }

    var parts = [];
    if (delta.created.length) parts.push('新增 ' + delta.created.length + ' 筆');
    if (delta.updated.length) parts.push('更新 ' + delta.updated.length + ' 筆');
    if (delta.deleted.length) parts.push('刪除 ' + delta.deleted.length + ' 筆');
    var targetText = describeAuditTargets_(sourceIds, sourceRecords, config.labelField);
    var summary = config.label + '已異動：' + parts.join('、') + (targetText ? '（' + targetText + '）' : '');

    entries.push(createActivityLogEntry_(
      actor,
      action,
      summary,
      config.targetType,
      sourceIds[0] || '',
      delta.deleted.length > 0 ? 'warning' : 'normal',
      {
        source: 'saveState',
        createdIds: delta.created,
        updatedIds: delta.updated,
        deletedIds: delta.deleted
      }
    ));
  });

  return entries;
}

function getRegistrationOptions_(state) {
  var raw = state && state.Meta && state.Meta.Registration_Options || {};
  var result = {};
  ['leader', 'member', 'activation', 'shapePrint'].forEach(function(key) { result[key] = raw[key] !== false; });
  return result;
}

function getRegistrationOptionsRevision_(state) {
  var revision = Number(state && state.Meta && state.Meta.Registration_Options_Revision || 0);
  return isFinite(revision) && revision >= 0 ? Math.floor(revision) : 0;
}

function getRegistrationOptionsPayload_(state) {
  var policy = getWorkspaceAccessPolicy_();
  var options = getRegistrationOptions_(state);
  if (policy.workspaceInternalOnly) options.leader = options.member = options.activation = false;
  return Object.assign({
    registrationOptions: options,
    registrationOptionsRevision: getRegistrationOptionsRevision_(state),
    release: APP_RELEASE
  }, policy);
}

function handleGetRegistrationOptions_() {
  // The signed-out page needs only these four flags, not the full workbook.
  var spreadsheet = SpreadsheetApp.openById(getConfig_().spreadsheetId);
  return getRegistrationOptionsPayload_({ Meta: readMetaSheet_(spreadsheet) });
}

function assertRegistrationOpen_(state, key) {
  if (key !== 'shapePrint') assertLegacyTeamWorkspaceOpen_();
  var labels = { leader: '組長建組', member: '組員註冊', activation: '信箱開通', shapePrint: '形印組加入' };
  if (getRegistrationOptions_(state)[key] !== true) {
    throw new Error('REGISTRATION_CLOSED: 「' + labels[key] + '」目前暫停開放，請聯絡形印組長或指導老師。已有帳號可直接登入。');
  }
}

function handleUpdateRegistrationOptions_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin']);
  var options = payload.registrationOptions;
  var keys = ['leader', 'member', 'activation', 'shapePrint'];
  if (!options || typeof options !== 'object' || Array.isArray(options)
    || Object.keys(options).length !== keys.length
    || keys.some(function(key) { return typeof options[key] !== 'boolean'; })) {
    throw new Error('請完整設定四種註冊入口的顯示狀態。');
  }
  var expected = payload.registrationOptionsRevision;
  if (typeof expected !== 'number' || !isFinite(expected) || expected < 0 || Math.floor(expected) !== expected) {
    throw new Error('SETTINGS_CONFLICT: 請重新載入註冊設定後再儲存。');
  }
  var currentOptions = getRegistrationOptions_(previousState);
  if (getWorkspaceAccessPolicy_().workspaceInternalOnly) {
    options = Object.assign({}, currentOptions, { shapePrint: options.shapePrint });
  }
  if (keys.every(function(key) { return currentOptions[key] === options[key]; })) {
    return buildClientStateResultForUser_(previousState, actor);
  }
  if (expected !== getRegistrationOptionsRevision_(previousState)) {
    throw new Error('SETTINGS_CONFLICT: 註冊設定已在其他裝置更新。請重新載入設定後再調整。');
  }
  var nextState = cloneObject_(previousState);
  nextState.Meta.Registration_Options = cloneObject_(options);
  nextState.Meta.Registration_Options_Revision = expected + 1;
  persistState_(nextState, { existingState: previousState, nextRevision: getStateRevision_(previousState) + 1 });
  var savedState = loadState_();
  appendActivityLogEntries_([createActivityLogEntry_(actor, '更新註冊入口', '已更新四種註冊方式的開放狀態。',
    'registration-settings', 'registration', 'normal', { options: cloneObject_(options) })]);
  return buildClientStateResultForUser_(savedState, actor);
}

function handleBootstrap_(payload) {
  var fresh = payload && (payload.fresh === true || String(payload.fresh) === 'true');
  var read = { fresh: fresh, withSession: true };
  var state = fresh ? withLock_(function() {
    var latest = loadState_(read);
    // Direct Sheets edits may not have advanced the revision.
    if (!cacheState_(latest)) invalidateWorkspaceCache_();
    return latest;
  }) : loadState_(read);
  var sessionContext = requireSessionContext_(state, payload, null, read.sessions);
  var result = buildClientStateResultForUser_(state, sessionContext.user, {
    sessionExpiresAt: sessionContext.session.Expires_At
  }, {
    includeHeatmap: !(payload && (payload.includeHeatmap === false || String(payload.includeHeatmap) === 'false'))
  });
  // Compare only the authenticated, role-filtered result. Revision alone cannot
  // prove that the browser's snapshot still has the right contents or permissions.
  if (!fresh && payload && payload.knownUserId === result.currentUser.User_ID
      && payload.knownRevision === result.stateRevision && /^[A-Za-z0-9_-]{43}=$/.test(payload.knownDigest || '')) {
    try {
      if (hashSessionToken_(JSON.stringify(result.state)) === payload.knownDigest) {
        result.unchangedDigest = payload.knownDigest;
        delete result.state;
      }
    } catch (ignoreDigestError) {
      // Sending the full state is always safe if comparison is unavailable.
    }
  }
  return result;
}

function handleHeatmap_(payload) {
  var read = { withSession: true };
  var state = loadState_(read);
  var sessionContext = requireSessionContext_(state, payload, null, read.sessions);
  return {
    heatmap: buildHeatmapStats_(buildHeatmapSourceStateForUser_(state, sessionContext.user)),
    stateRevision: getStateRevision_(state)
  };
}

function assertExpectedStateRevision_(payload, state) {
  var expected = Number(payload && payload.stateRevision);
  var current = getStateRevision_(state);
  if (isNaN(expected) || expected !== current) {
    throw new Error('STATE_CONFLICT: 雲端資料已被其他使用者更新，系統已停止本次覆蓋，請重新載入後再操作。');
  }
}

function buildComparableCollection_(items, idField, excludedFields) {
  return ensureArray_(items).map(function(item) {
    return buildAuditComparableRecord_(item, excludedFields);
  }).sort(function(a, b) {
    return String(a[idField] || '').localeCompare(String(b[idField] || ''));
  });
}

function assertCollectionUnchanged_(existing, incoming, key, idField, excludedFields) {
  var before = JSON.stringify(buildComparableCollection_(existing[key], idField, excludedFields));
  var after = JSON.stringify(buildComparableCollection_(incoming[key], idField, excludedFields));
  if (before !== after) {
    throw new Error('FORBIDDEN: 你沒有修改「' + key + '」的權限。');
  }
}

function cloneServerMeta_(state) {
  return cloneObject_(state && state.Meta && typeof state.Meta === 'object' ? state.Meta : {});
}

function preserveDesignServiceState_(nextState, existingState) {
  nextState.Design_Service_Settings = cloneObject_(ensureArray_(existingState && existingState.Design_Service_Settings));
  nextState.Design_Service_Orders = cloneObject_(ensureArray_(existingState && existingState.Design_Service_Orders));
  return nextState;
}

function mergeOwnNotificationReadState_(nextState, incomingState, user) {
  var incomingById = {};
  ensureArray_(incomingState.Notifications).forEach(function(notification) {
    if (String(notification.User_ID || '') === String(user.User_ID || '')) {
      incomingById[String(notification.Notification_ID || '')] = notification;
    }
  });
  nextState.Notifications.forEach(function(notification) {
    var incoming = incomingById[String(notification.Notification_ID || '')];
    if (incoming && String(notification.User_ID || '') === String(user.User_ID || '') && incoming.Read === true) {
      notification.Read = true;
    }
  });
}

function getStudentDiscussionContext_(state, comment, teamId) {
  var refType = String(comment && comment.Ref_Type || '');
  var refId = String(comment && comment.Ref_ID || '');
  if (refType === 'assignment') {
    var assignment = ensureArray_(state.Assignments).find(function(item) {
      return String(item.Assignment_ID || '') === refId;
    });
    return assignment && isAssignmentVisibleToTeam_(state, assignment, teamId) ? assignment : null;
  }
  if (refType === 'file-group') {
    var file = ensureArray_(state.Files).find(function(item) {
      return String(item.File_Group_Key || '') === refId && String(item.Team_ID || '') === teamId;
    });
    return file || null;
  }
  return null;
}

function mergeStudentDiscussionComments_(nextState, incomingState, actor) {
  var existingIds = {};
  ensureArray_(nextState.Discussion_Comments).forEach(function(comment) {
    existingIds[String(comment.Comment_ID || '')] = comment;
  });

  ensureArray_(incomingState.Discussion_Comments).forEach(function(comment) {
    if (String(comment && comment.User_ID || '') !== String(actor.User_ID || '')) return;
    var requestedId = String(comment && comment.Comment_ID || '');
    if (requestedId && existingIds[requestedId]
      && String(existingIds[requestedId].User_ID || '') === String(actor.User_ID || '')) return;
    if (String(comment && comment.Kind || 'comment') === 'system') return;
    var message = String(comment && comment.Message || '').trim();
    var context = getStudentDiscussionContext_(nextState, comment, actor.Team_ID);
    if (!message || !context) return;

    var canonical = hydrateDiscussionCommentRecord_({
      Comment_ID: generateSequentialId_('CMT', nextState.Discussion_Comments, 'Comment_ID'),
      Ref_Type: comment.Ref_Type,
      Ref_ID: comment.Ref_ID,
      User_ID: actor.User_ID,
      Team_ID: actor.Team_ID,
      Author_Name: actor.Name,
      Author_Role: actor.Role,
      Kind: 'comment',
      Message: message.slice(0, 5000),
      Created_At: nowString_()
    });
    nextState.Discussion_Comments.push(canonical);
    if (requestedId) existingIds[requestedId] = canonical;
    createNotifications_(nextState, {
      type: 'discussion-comment',
      title: '小組留言回覆',
      message: '「' + (context.Title || context.File_Name || '繳交項目') + '」有新的小組留言。',
      tab: 'files',
      refType: canonical.Ref_Type,
      refId: canonical.Ref_ID,
      audience: { roles: ['SuperAdmin', 'Admin'], excludeUserIds: [actor.User_ID] },
      createdAt: canonical.Created_At,
      priority: 'normal'
    });
  });
}

// Append against an authoritative snapshot under the dispatcher lock, not a client workbook copy.
function handlePostDiscussionComment_(payload) {
  payload = payload || {};
  var previousState = loadState_({ fresh: true });
  var actor = requireSessionUser_(previousState, payload);
  var requestId = String(payload.requestId || '');
  var refType = String(payload.refType || '');
  var refId = String(payload.refId || '').trim();
  var message = String(payload.message || '').trim();
  if (!/^[A-Za-z0-9_-]{16,100}$/.test(requestId) || !refId) throw new Error('請重新開啟留言區後再試。');
  if (!message || message.length > 5000) throw new Error('留言需為 1 至 5000 字。');
  var reviewer = isShapePrintUser_(actor) && payload.workspace !== 'team';
  if (!reviewer && !hasStudentTeamForUser_(actor)) throw new Error('FORBIDDEN: 請使用有權限的形印組或小組身分留言。');
  var context;
  var teamIds;
  if (refType === 'assignment') {
    context = previousState.Assignments.find(function(item) { return item.Assignment_ID === refId; });
    if (!context || (!reviewer && !isAssignmentVisibleToTeam_(previousState, context, actor.Team_ID))) {
      throw new Error('FORBIDDEN: 找不到可留言的繳交項目，請重新整理後確認。');
    }
    teamIds = getAssignmentTargetTeamIds_(previousState, context);
  } else if (refType === 'file-group') {
    context = getLatestFileForGroup_(previousState.Files, refId);
    if (!context || (!reviewer && context.Team_ID !== actor.Team_ID)) throw new Error('FORBIDDEN: 無法在此檔案留言。');
    teamIds = [context.Team_ID];
  } else {
    throw new Error('不支援這個留言位置。');
  }
  var authorRole = reviewer ? actor.Role : getStudentRoleForUser_(actor);
  var commentId = 'CMT_' + String(actor.User_ID).length + '_' + actor.User_ID + '_' + requestId;
  var existing = previousState.Discussion_Comments.find(function(item) { return item.Comment_ID === commentId; });
  if (existing) {
    if (existing.User_ID !== actor.User_ID || existing.Ref_Type !== refType || existing.Ref_ID !== refId
      || existing.Message !== message || existing.Author_Role !== authorRole || existing.Kind !== 'comment') {
      throw new Error('COMMENT_ALREADY_SENT: 前次留言已送出，請重新整理確認後再新增不同內容。');
    }
    return buildClientStateResultForUser_(previousState, actor, { requestId: requestId, comment: existing, alreadyPosted: true });
  }
  var nextState = cloneObject_(previousState);
  var comment = hydrateDiscussionCommentRecord_({
    Comment_ID: commentId, Ref_Type: refType, Ref_ID: refId,
    User_ID: actor.User_ID, Team_ID: reviewer ? (refType === 'file-group' ? context.Team_ID : '') : actor.Team_ID,
    Author_Name: actor.Name, Author_Role: authorRole, Kind: 'comment', Message: message, Created_At: nowString_()
  });
  nextState.Discussion_Comments.push(comment);
  var recipientIds = reviewer ? teamIds.reduce(function(ids, teamId) {
    return ids.concat(getActiveStudentRecipientsForTeam_(nextState, teamId).map(function(user) { return user.User_ID; }));
  }, []) : nextState.Users.filter(function(user) { return user.Status === 'Active' && isShapePrintUser_(user); })
    .map(function(user) { return user.User_ID; });
  createNotifications_(nextState, {
    type: 'discussion-comment', title: reviewer ? '審核註解更新' : '小組留言回覆',
    message: '「' + (context.Title || context.File_Name || '繳交項目') + '」有新的留言。',
    tab: 'files', refType: refType, refId: refId,
    audience: { userIds: recipientIds, excludeUserIds: [actor.User_ID] },
    createdAt: comment.Created_At, priority: reviewer ? 'high' : 'normal'
  });
  persistState_(nextState, { existingState: previousState, nextRevision: getStateRevision_(previousState) + 1 });
  var saved = loadState_({ fresh: true });
  var confirmed = saved.Discussion_Comments.find(function(item) { return item.Comment_ID === commentId; });
  if (!confirmed || confirmed.Message !== message || confirmed.User_ID !== actor.User_ID) {
    throw new Error('COMMENT_NOT_CONFIRMED: 尚未取得留言儲存確認，請保留內容並重試。');
  }
  return buildClientStateResultForUser_(saved, actor, { requestId: requestId, comment: confirmed, alreadyPosted: false });
}

function getAssetReceiptSecret_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('ASSET_RECEIPT_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('ASSET_RECEIPT_SECRET', secret);
  }
  return secret;
}

function issueAssignmentAssetReceipt_(actor, assignment, drive) {
  var encoded = Utilities.base64EncodeWebSafe(JSON.stringify({
    userId: String(actor.User_ID), teamId: String(actor.Team_ID),
    assignmentId: String(assignment.Assignment_ID), fileId: String(drive.fileId),
    folderId: String(drive.folderId), fileName: String(drive.fileName),
    expires: Date.now() + 48 * 60 * 60 * 1000
  }));
  return encoded + '.' + Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(encoded, getAssetReceiptSecret_()));
}

function validateAssignmentAssetReceipt_(record, actor, assignment, ignoreExpiry) {
  try {
    var parts = String(record.Asset_Receipt || '').split('.');
    if (parts.length !== 2) throw new Error('Missing proof');
    var secret = PropertiesService.getScriptProperties().getProperty('ASSET_RECEIPT_SECRET');
    if (!secret) throw new Error('Missing secret');
    var signature = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(parts[0], secret));
    var mismatch = signature.length ^ parts[1].length;
    for (var i = 0; i < signature.length; i++) mismatch |= signature.charCodeAt(i) ^ (parts[1].charCodeAt(i) || 0);
    if (mismatch) throw new Error('Invalid signature');
    var asset = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString());
    if ((!ignoreExpiry && Number(asset.expires) < Date.now())
      || asset.userId !== String(actor.User_ID) || asset.teamId !== String(actor.Team_ID)
      || asset.assignmentId !== String(assignment.Assignment_ID)
      || !asset.fileId || asset.fileId !== String(record.Drive_File_ID)
      || asset.folderId !== String(record.Drive_Folder_ID) || asset.fileName !== String(record.File_Name)) throw new Error('Asset mismatch');
    return asset;
  } catch (error) {
    throw new Error('ASSET_INVALID: 尚未確認附件上傳或附件已過期。文字已保留，請重新選擇檔案上傳後再繳交。');
  }
}

function isVerifiedSubmissionAsset_(record) {
  try {
    validateAssignmentAssetReceipt_(record, record, record, true);
    return true;
  } catch (error) { return false; }
}

function mergeStudentSubmissions_(nextState, incomingState, actor) {
  var existingIds = {};
  ensureArray_(nextState.Assignment_Submissions).forEach(function(submission) {
    existingIds[String(submission.Submission_ID || '')] = submission;
  });

  ensureArray_(incomingState.Assignment_Submissions).forEach(function(candidate) {
    var requestedId = String(candidate && candidate.Submission_ID || '');
    if (requestedId && existingIds[requestedId]
      && String(existingIds[requestedId].Team_ID || '') === String(actor.Team_ID || '')) return;
    if (String(candidate && candidate.Team_ID || '') !== String(actor.Team_ID || '')) return;
    var assignment = ensureArray_(nextState.Assignments).find(function(item) {
      return String(item.Assignment_ID || '') === String(candidate.Assignment_ID || '');
    });
    if (!assignment || !isAssignmentVisibleToTeam_(nextState, assignment, actor.Team_ID)) return;

    var existingForAssignment = ensureArray_(nextState.Assignment_Submissions).filter(function(item) {
      return String(item.Assignment_ID || '') === String(assignment.Assignment_ID || '')
        && String(item.Team_ID || '') === String(actor.Team_ID || '');
    });
    var latestExistingSubmission = existingForAssignment.slice().sort(function(a, b) {
      var numberDiff = Number(b.Submission_No || 1) - Number(a.Submission_No || 1);
      if (numberDiff !== 0) return numberDiff;
      return String(b.Submitted_At || '').localeCompare(String(a.Submitted_At || ''));
    })[0] || null;
    if (latestExistingSubmission && (assignment.Allow_ReSubmit !== true || !isAssignmentSubmissionRejected_(latestExistingSubmission))) {
      throw new Error('FORBIDDEN: 只有被退回修正後，才能重新繳交。');
    }

    var requiresFile = assignment.Submission_Mode === 'file' || assignment.Submission_Mode === 'file-text';
    var requiresText = assignment.Submission_Mode === 'text' || assignment.Submission_Mode === 'file-text';
    var fileName = String(candidate.File_Name || '').trim();
    var textContent = String(candidate.Text_Content || '').trim();
    if ((requiresFile && !fileName) || (requiresText && !textContent)) {
      throw new Error('請完成繳交項目要求的檔案或文字內容。');
    }
    var asset = requiresFile ? validateAssignmentAssetReceipt_(candidate, actor, assignment, false) : null;
    if (asset && ensureArray_(nextState.Assignment_Submissions).some(function(record) {
      return String(record.Drive_File_ID || '') === asset.fileId;
    })) throw new Error('ASSET_ALREADY_USED: 這份附件已用於繳交，請重新上傳修正版。');

    var submissionNo = existingForAssignment.reduce(function(max, item) {
      return Math.max(max, Number(item.Submission_No || 0));
    }, 0) + 1;
    var createdAt = nowString_();
    var submission = hydrateAssignmentSubmissionRecord_({
      Submission_ID: generateSequentialId_('SUB', nextState.Assignment_Submissions, 'Submission_ID'),
      Request_ID: String(candidate.Request_ID || ''),
      Asset_Receipt: asset ? String(candidate.Asset_Receipt) : '',
      Assignment_ID: assignment.Assignment_ID,
      User_ID: actor.User_ID,
      Team_ID: actor.Team_ID,
      Submission_No: submissionNo,
      Submission_Mode: assignment.Submission_Mode,
      File_Name: requiresFile ? fileName : '',
      Google_Drive_URL: asset ? 'https://drive.google.com/file/d/' + encodeURIComponent(asset.fileId) + '/view' : '',
      Text_Content: requiresText ? textContent.slice(0, 10000) : '',
      Submitted_At: createdAt,
      Updated_At: createdAt,
      Status: '已繳交',
      Notes: '',
      Drive_File_ID: requiresFile ? String(candidate.Drive_File_ID || '') : '',
      Drive_Folder_ID: requiresFile ? String(candidate.Drive_Folder_ID || '') : ''
    });
    nextState.Assignment_Submissions.unshift(submission);
    if (requestedId) existingIds[requestedId] = submission;
    createNotifications_(nextState, {
      type: 'assignment-submit',
      title: '小組已繳交作業',
      message: '「' + assignment.Title + '」已有新的繳交紀錄。',
      tab: 'files',
      refType: 'assignment',
      refId: assignment.Assignment_ID,
      audience: { roles: ['SuperAdmin', 'Admin'] },
      createdAt: createdAt,
      priority: 'normal'
    });
    nextState.Discussion_Comments.push(hydrateDiscussionCommentRecord_({
      Comment_ID: generateSequentialId_('CMT', nextState.Discussion_Comments, 'Comment_ID'),
      Ref_Type: 'assignment',
      Ref_ID: assignment.Assignment_ID,
      User_ID: '',
      Team_ID: actor.Team_ID,
      Author_Name: '形印系統',
      Author_Role: 'System',
      Kind: 'system',
      Message: actor.Name + ' 已完成第 ' + submissionNo + ' 次繳交。',
      Created_At: createdAt
    }));
  });
}

function mergeLeaderInvites_(nextState, incomingState, actor) {
  if (String(actor.Role || '') !== 'Leader') return;
  var emails = {};
  nextState.Users.forEach(function(user) {
    emails[normalizeEmail_(user.Email)] = true;
  });
  ensureArray_(incomingState.Users).forEach(function(candidate) {
    var requestedId = String(candidate && candidate.User_ID || '');
    var alreadyExists = nextState.Users.some(function(user) {
      return String(user.User_ID || '') === requestedId;
    });
    if (alreadyExists) return;
    var email = normalizeEmail_(candidate && candidate.Email);
    if (!email || emails[email]) return;
    if (String(candidate && candidate.Team_ID || '') !== String(actor.Team_ID || '')) return;
    var user = {
      User_ID: generateSequentialId_('U', nextState.Users, 'User_ID'),
      Email: email,
      Password: '',
      Name: String(candidate && candidate.Name || '待開通成員').slice(0, 120),
      Team_ID: actor.Team_ID,
      Role: 'Member',
      Status: 'Pending'
    };
    nextState.Users.push(user);
    emails[email] = true;
  });
}

function mergeClientStateForActor_(existingState, incomingState, actor) {
  var existing = normalizeState_(cloneObject_(existingState));
  var incoming = normalizeState_(cloneObject_(incomingState));
  var nextState;

  if (['SuperAdmin', 'Admin'].indexOf(String(actor.Role || '')) >= 0) {
    incoming.Assignments.forEach(function(assignment) {
      var saved = existing.Assignments.find(function(item) { return item.Assignment_ID === assignment.Assignment_ID; });
      // Existing guides use a dedicated action, so older clients cannot erase them.
      if (saved) assignment.Guide_URL = saved.Guide_URL;
      else assignment.Guide_URL = normalizeAssignmentGuideUrl_(assignment.Guide_URL);
    });
  }

  if (String(actor.Role || '') === 'SuperAdmin') {
    var existingUserIds = existing.Users.map(function(user) { return String(user.User_ID); }).sort();
    var incomingUserIds = incoming.Users.map(function(user) { return String(user.User_ID); }).sort();
    if (JSON.stringify(existingUserIds) !== JSON.stringify(incomingUserIds)) {
      throw new Error('ACCOUNT_ROSTER_CHANGED: 請重新同步名冊，並使用專用的帳號新增或移除功能。');
    }
    nextState = incoming;
    nextState.Config_Stages = cloneObject_(existing.Config_Stages);
    preserveDesignServiceState_(nextState, existing);
    nextState.Meta = cloneServerMeta_(existing);
    return nextState;
  }

  if (String(actor.Role || '') === 'Admin') {
    ['Config_Stages', 'Users', 'Teams', 'Files'].forEach(function(key) {
      var idField = key === 'Config_Stages' ? 'Stage_ID'
        : key === 'Users' ? 'User_ID'
        : key === 'Teams' ? 'Team_ID'
        : key === 'Files' ? 'File_ID'
        : 'Submission_ID';
      assertCollectionUnchanged_(existing, incoming, key, idField, key === 'Users' ? ['Password'] : []);
    });
    var existingSubmissionIds = {};
    existing.Assignment_Submissions.forEach(function(item) { existingSubmissionIds[item.Submission_ID] = true; });
    var unchangedSubmissions = { Assignment_Submissions: incoming.Assignment_Submissions.filter(function(item) {
      return existingSubmissionIds[item.Submission_ID];
    }) };
    assertCollectionUnchanged_(existing, unchangedSubmissions, 'Assignment_Submissions', 'Submission_ID');
    var additions = incoming.Assignment_Submissions.filter(function(item) { return !existingSubmissionIds[item.Submission_ID]; });
    if (additions.length && (!hasStudentTeamForUser_(actor) || additions.some(function(item) {
      return String(item.Team_ID || '') !== String(actor.Team_ID || '');
    }))) throw new Error('FORBIDDEN: 只能繳交自己所屬小組的作業。');
    nextState = existing;
    nextState.Purchase_Items = incoming.Purchase_Items;
    nextState.Assignments = incoming.Assignments;
    nextState.Discussion_Comments = incoming.Discussion_Comments;
    mergeStudentSubmissions_(nextState, { Assignment_Submissions: additions }, actor);
    mergeOwnNotificationReadState_(nextState, incoming, actor);
    preserveDesignServiceState_(nextState, existing);
    nextState.Meta = cloneServerMeta_(existing);
    return nextState;
  }

  nextState = existing;
  mergeStudentSubmissions_(nextState, incoming, actor);
  mergeStudentDiscussionComments_(nextState, incoming, actor);
  mergeLeaderInvites_(nextState, incoming, actor);
  mergeOwnNotificationReadState_(nextState, incoming, actor);
  preserveDesignServiceState_(nextState, existing);
  nextState.Meta = cloneServerMeta_(existing);
  return nextState;
}

function handleSaveState_(payload) {
  if (!payload.state || typeof payload.state !== 'object') {
    throw new Error('Missing `state` payload for saveState.');
  }
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload);
  assertExpectedStateRevision_(payload, previousState);
  var mergedState = mergeClientStateForActor_(previousState, payload.state, actor);
  var persistResult = persistState_(mergedState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1
  });
  var nextState = loadState_();
  appendActivityLogEntries_(buildStateAuditEntries_(previousState, nextState, actor));
  return buildClientStateResultForUser_(nextState, actor, {
    assignmentEmailNotifications: persistResult && persistResult.assignmentEmailNotifications
      ? persistResult.assignmentEmailNotifications
      : []
  });
}

function handleRemoveUserAccount_(payload) {
  var previousState = loadState_({ fresh: true });
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin']);
  var userId = String(payload.userId || '').trim();
  if (!userId) throw new Error('找不到要移除的帳號。');
  if (userId === String(actor.User_ID)) throw new Error('不能移除目前登入的帳號。');

  var target = previousState.Users.find(function(user) { return String(user.User_ID) === userId; });
  var receipt = { removedUserId: userId };
  if (!target) return buildClientStateResultForUser_(previousState, actor, receipt, { includeHeatmap: false });

  var config = getConfig_();
  var credentials = readFreshWorkspaceTables_(config, ['Auth_Sessions', 'Password_Reset_Tokens']);
  var nextState = cloneObject_(previousState);
  nextState.Users = nextState.Users.filter(function(user) { return String(user.User_ID) !== userId; });
  nextState.Meta.State_Revision = getStateRevision_(previousState) + 1;
  var tables = {};
  Object.keys(credentials).forEach(function(name) {
    var remaining = credentials[name].filter(function(row) { return String(row.User_ID) !== userId; });
    if (remaining.length !== credentials[name].length) tables[name] = remaining;
  });
  // Remove credentials with the account in the same Sheets batch, leaving project records intact.
  writeStateTables_(SpreadsheetApp.openById(config.spreadsheetId), nextState, previousState, tables);

  var saved = loadState_({ fresh: true });
  if (getStateRevision_(saved) < nextState.Meta.State_Revision || saved.Users.some(function(user) {
    return String(user.User_ID) === userId;
  })) throw new Error('ACCOUNT_REMOVE_NOT_CONFIRMED: 雲端尚未確認移除，請重試確認。');

  try {
    appendActivityLogEntries_(buildStateAuditEntries_(previousState, saved, actor));
  } catch (error) {
    Logger.log('ACCOUNT_REMOVE_ACTIVITY_LOG_FAILED: ' + error);
  }
  return buildClientStateResultForUser_(saved, actor, receipt, { includeHeatmap: false });
}

// A retry identifies the same submission, independently of workbook revisions.
function handleSubmitAssignment_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload);
  assertLegacyTeamWorkspaceOpen_();
  if (!hasStudentTeamForUser_(actor)) throw new Error('FORBIDDEN: 請使用畢製小組身分繳交。');
  var requestId = String(payload.requestId || '');
  if (!/^[A-Za-z0-9_-]{16,100}$/.test(requestId)) throw new Error('請重新開啟繳交視窗後再試。');
  var input = payload.submission || {};
  if (String(input.Team_ID || '') !== String(actor.Team_ID || '')) throw new Error('FORBIDDEN: 只能繳交自己所屬小組的作業。');
  var existing = previousState.Assignment_Submissions.find(function(item) {
    return item.Request_ID === requestId && item.User_ID === actor.User_ID;
  });
  if (existing) {
    if (String(existing.Team_ID || '') !== String(actor.Team_ID || '')) throw new Error('FORBIDDEN: 前次繳交屬於不同小組，請重新開啟繳交視窗。');
    if (String(existing.Assignment_ID) !== String(input.Assignment_ID)
      || String(existing.Text_Content || '') !== String(input.Text_Content || '').trim()
      || String(existing.Drive_File_ID || '') !== String(input.Drive_File_ID || '')) {
      throw new Error('ALREADY_SUBMITTED: 前次送出已完成。請關閉視窗並重新整理，確認繳交紀錄；請勿重複送出。');
    }
    return buildClientStateResultForUser_(previousState, actor, { submission: existing, alreadySubmitted: true });
  }
  var nextState = cloneObject_(previousState);
  var candidate = cloneObject_(input);
  candidate.Submission_ID = '';
  candidate.Request_ID = requestId;
  candidate.User_ID = actor.User_ID;
  mergeStudentSubmissions_(nextState, { Assignment_Submissions: [candidate] }, actor);
  var savedSubmission = nextState.Assignment_Submissions.find(function(item) {
    return item.Request_ID === requestId && item.User_ID === actor.User_ID;
  });
  if (!savedSubmission) throw new Error('找不到可繳交的項目，請重新整理後確認適用小組。');
  persistState_(nextState, { existingState: previousState, nextRevision: getStateRevision_(previousState) + 1 });
  var savedState = loadState_();
  var confirmed = savedState.Assignment_Submissions.find(function(item) { return item.Request_ID === requestId && item.User_ID === actor.User_ID; });
  if (!confirmed) throw new Error('尚未取得儲存確認，請保留此頁並按「重試送出」。');
  return buildClientStateResultForUser_(savedState, actor, { submission: confirmed, alreadySubmitted: false });
}

function handleClearProjectBusinessData_(payload) {
  payload = payload && typeof payload === 'object' ? payload : {};
  var previousState = loadState_({ fresh: true });
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin']);
  if (String(actor.Role || '') !== 'SuperAdmin') {
    throw new Error('FORBIDDEN: 只有系統最高管理者可以執行專案資料清理。');
  }

  var requestId = String(payload.requestId || '').trim();
  if (!/^[A-Za-z0-9_-]{16,100}$/.test(requestId)) {
    throw new Error('請重新載入管理畫面後再執行資料清理。');
  }
  if (String(payload.confirmation || '') !== PROJECT_BUSINESS_DATA_RESET_CONFIRMATION) {
    throw new Error('RESET_CONFIRMATION_REQUIRED: 確認文字不符，資料沒有變更。');
  }

  var priorReset = previousState.Meta && previousState.Meta.ProjectBusinessDataReset;
  if (priorReset && priorReset.Completed_At) {
    return buildClientStateResultForUser_(previousState, actor, {
      projectBusinessDataReset: {
        alreadyCleared: true,
        completedAt: String(priorReset.Completed_At || ''),
        removedRecordCounts: cloneObject_(priorReset.Removed_Record_Counts || {}),
        removedStageRows: Number(priorReset.Removed_Stage_Rows || 0),
        cancelledPendingDriveTrash: Number(priorReset.Cancelled_Pending_Drive_Trash || 0),
        driveFilesDeleted: 0,
        accountsPreserved: true,
        systemSettingsPreserved: true
      }
    });
  }

  assertExpectedStateRevision_(payload, previousState);
  var storedStageRows = loadStoredProjectStageRows_();

  var removedRecordCounts = {};
  PROJECT_BUSINESS_DATA_COLLECTIONS.forEach(function(name) {
    removedRecordCounts[name] = ensureArray_(previousState[name]).length;
  });
  var previousActivityLogs = loadActivityLogs_();
  removedRecordCounts.Activity_Logs = ensureArray_(previousActivityLogs).length;
  var reminderLog = getAssignmentReminderLog_(previousState);
  var removedReminderCount = Object.keys(reminderLog).length;
  var pendingDriveTrash = loadDeferredDriveTrashQueue_();

  // Older deletes could still be queued to trash original Drive files; cancelling the queue honors preservation.
  saveDeferredDriveTrashQueue_([]);

  var currentStage = ensureArray_(previousState.Config_Stages).find(function(stage) {
    return stage && stage.Is_Active === true;
  }) || ensureArray_(previousState.Config_Stages)[0] || {};
  var budget = Number(currentStage.Budget_Allocated);
  var nextState = cloneObject_(previousState);
  nextState.Config_Stages = [{
    Stage_ID: PROJECT_FALLBACK_STAGE_ID,
    Stage_Name: PROJECT_DISPLAY_NAME,
    Budget_Allocated: isFinite(budget) && budget >= 0 ? budget : PROJECT_DEFAULT_BUDGET,
    Is_Active: true
  }];
  PROJECT_BUSINESS_DATA_COLLECTIONS.forEach(function(name) {
    nextState[name] = [];
  });
  nextState.Meta = nextState.Meta && typeof nextState.Meta === 'object' ? nextState.Meta : {};
  delete nextState.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY];

  var completedAt = nowString_();
  var resetSummary = {
    Request_ID: requestId,
    Completed_At: completedAt,
    Removed_Record_Counts: removedRecordCounts,
    Removed_Stage_Rows: ensureArray_(storedStageRows).length,
    Removed_Reminder_Entries: removedReminderCount,
    Cancelled_Pending_Drive_Trash: ensureArray_(pendingDriveTrash).length,
    Drive_Files_Deleted: 0
  };
  nextState.Meta.ProjectBusinessDataReset = resetSummary;

  var auditLog = createActivityLogEntry_(
    actor,
    '清除舊專案業務資料',
    '已清除舊業務紀錄與會審標記；保留帳號、系統設定及 Google Drive 原始檔案。',
    'system',
    'project-business-data-reset',
    'warning',
    {
      removedRecordCounts: removedRecordCounts,
      removedStageRows: resetSummary.Removed_Stage_Rows,
      removedReminderEntries: removedReminderCount,
      cancelledPendingDriveTrash: resetSummary.Cancelled_Pending_Drive_Trash,
      driveFilesDeleted: 0
    }
  );
  auditLog.Log_ID = generateSequentialId_('AL', [], 'Log_ID');

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false,
    preserveAssignmentResourceState: false,
    preserveCalendarEventState: false,
    preserveWorkItemState: false,
    preserveRecycleBinState: false,
    additionalTables: { Activity_Logs: [auditLog] }
  });

  var confirmedState = loadState_({ fresh: true });
  var remainingRecords = {};
  PROJECT_BUSINESS_DATA_COLLECTIONS.forEach(function(name) {
    remainingRecords[name] = ensureArray_(confirmedState[name]).length;
  });
  var remainingActivityLogs = loadActivityLogs_();
  remainingRecords.Activity_Logs = ensureArray_(remainingActivityLogs).length;
  if (Object.keys(remainingRecords).some(function(name) { return remainingRecords[name] !== (name === 'Activity_Logs' ? 1 : 0); })
    || ensureArray_(confirmedState.Config_Stages).length !== 1
    || String(ensureArray_(confirmedState.Config_Stages)[0].Stage_ID || '') !== PROJECT_FALLBACK_STAGE_ID
    || String(ensureArray_(confirmedState.Config_Stages)[0].Stage_Name || '') !== PROJECT_DISPLAY_NAME) {
    throw new Error('RESET_NOT_CONFIRMED: 清理已送出但回讀結果未完全符合；請勿重複操作，先重新同步確認。');
  }

  return buildClientStateResultForUser_(confirmedState, actor, {
    projectBusinessDataReset: {
      alreadyCleared: false,
      completedAt: completedAt,
      removedRecordCounts: removedRecordCounts,
      removedStageRows: resetSummary.Removed_Stage_Rows,
      removedReminderEntries: removedReminderCount,
      cancelledPendingDriveTrash: resetSummary.Cancelled_Pending_Drive_Trash,
      driveFilesDeleted: 0,
      remainingRecordCounts: remainingRecords,
      accountsPreserved: true,
      teamsPreserved: true,
      systemSettingsPreserved: true
    }
  });
}

function loadStoredProjectStageRows_() {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  return readTable_(spreadsheet, 'Config_Stages');
}

// Switch the active review stage in one server-side transaction. This avoids
// relying on the browser's generic state save, which can be stale or rejected
// for a role that is not allowed to replace the entire configuration table.
function handleActivateStage_(payload) {
  throw new Error('SINGLE_PROJECT_MODE: 系統已改為單一專案，不再支援切換會審期數。');
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var stageId = String(payload && payload.stageId || '').trim();
  if (!stageId) {
    throw new Error('activateStage requires `stageId`.');
  }

  var targetStage = ensureArray_(previousState.Config_Stages).find(function(stage) {
    return String(stage && stage.Stage_ID || '') === stageId;
  });
  if (!targetStage) {
    throw new Error('NOT_FOUND: 找不到要設為活躍的會審期數，資料可能已被其他使用者更新。');
  }

  var previousActiveStage = ensureArray_(previousState.Config_Stages).find(function(stage) {
    return stage && stage.Is_Active === true;
  }) || null;
  if (targetStage.Is_Active === true && previousActiveStage && String(previousActiveStage.Stage_ID || '') === stageId) {
    return buildClientStateResultForUser_(previousState, actor, { activeStage: targetStage });
  }

  var nextState = cloneObject_(previousState);
  nextState.Config_Stages = ensureArray_(nextState.Config_Stages).map(function(stage) {
    var nextStage = cloneObject_(stage);
    nextStage.Is_Active = String(nextStage.Stage_ID || '') === stageId;
    return nextStage;
  });

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1
  });

  var savedState = loadState_();
  var savedActiveStage = ensureArray_(savedState.Config_Stages).find(function(stage) {
    return String(stage && stage.Stage_ID || '') === stageId;
  }) || targetStage;
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '切換活躍會審',
      '已將目前作用中的會審切換為「' + String(savedActiveStage.Stage_Name || stageId) + '」。',
      'stage',
      stageId,
      'normal',
      {
        source: 'activateStage',
        previousStageId: previousActiveStage ? String(previousActiveStage.Stage_ID || '') : '',
        previousStageName: previousActiveStage ? String(previousActiveStage.Stage_Name || '') : ''
      }
    )
  ]);
  return buildClientStateResultForUser_(savedState, actor, { activeStage: savedActiveStage });
}

// Delete one purchase record from the latest server state so a stale browser
// snapshot can never restore it after the action has completed.
function handleDeletePurchaseItem_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  var itemId = String(payload && payload.itemId || '').trim();

  if (!itemId) {
    throw new Error('deletePurchaseItem requires `itemId`.');
  }

  var targetItem = ensureArray_(previousState.Purchase_Items).find(function(item) {
    return String(item && item.Item_ID || '') === itemId;
  });

  if (!targetItem) {
    throw new Error('NOT_FOUND: 找不到要刪除的發包品項，資料可能已被其他使用者更新。');
  }

  var nextState = cloneObject_(previousState);
  nextState.Purchase_Items = ensureArray_(nextState.Purchase_Items).filter(function(item) {
    return String(item && item.Item_ID || '') !== itemId;
  });
  var recycleEntry = buildRecycleBinEntry_(
    nextState,
    actor,
    'purchase-item',
    itemId,
    String(targetItem.Item_Name || itemId),
    buildRecycleSnapshot_({ Purchase_Items: [targetItem] }),
    []
  );

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveRecycleBinState: false
  });

  var savedState = loadState_();
  appendActivityLogEntries_(buildStateAuditEntries_(previousState, savedState, actor));

  return buildClientStateResultForUser_(savedState, actor, {
    deletedItem: targetItem,
    recycleBinItem: recycleEntry
  });
}

// Delete one assignment in a locked server transaction. Related submissions,
// notifications, discussion comments, service orders, reminder entries, and
// uploaded Drive files are removed together so the browser cannot restore a
// half-deleted assignment with a later saveState request.
function handleDeleteAssignment_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var assignmentId = String(payload && payload.assignmentId || '').trim();
  if (!assignmentId) {
    throw new Error('deleteAssignment requires `assignmentId`.');
  }

  var targetAssignment = ensureArray_(previousState.Assignments).find(function(assignment) {
    return String(assignment && assignment.Assignment_ID || '') === assignmentId;
  });
  if (!targetAssignment) {
    throw new Error('NOT_FOUND: 找不到要刪除的繳交項目，資料可能已被其他使用者更新。');
  }

  var submissions = ensureArray_(previousState.Assignment_Submissions).filter(function(submission) {
    return String(submission && submission.Assignment_ID || '') === assignmentId;
  });
  var resources = ensureArray_(previousState.Assignment_Resources).filter(function(resource) {
    return String(resource && resource.Assignment_ID || '') === assignmentId;
  });
  var notifications = ensureArray_(previousState.Notifications).filter(function(notification) {
    return String(notification && notification.Ref_Type || '') === 'assignment'
      && String(notification && notification.Ref_ID || '') === assignmentId;
  });
  var discussionComments = ensureArray_(previousState.Discussion_Comments).filter(function(comment) {
    return String(comment && comment.Ref_Type || '') === 'assignment'
      && String(comment && comment.Ref_ID || '') === assignmentId;
  });
  var serviceOrders = ensureArray_(previousState.Design_Service_Orders).filter(function(order) {
    return String(order && order.Assignment_ID || '') === assignmentId;
  });
  var driveFileIds = {};

  submissions.concat(serviceOrders, resources).forEach(function(record) {
    if (Object.prototype.hasOwnProperty.call(record, 'Submission_ID') && !isVerifiedSubmissionAsset_(record)) return;
    var fileId = String(record && record.Drive_File_ID || '').trim();
    if (!fileId) {
      fileId = extractDriveFileId_(record && record.Google_Drive_URL);
    }
    if (fileId) {
      driveFileIds[fileId] = true;
    }
  });

  var nextState = cloneObject_(previousState);
  nextState.Assignments = ensureArray_(nextState.Assignments).filter(function(assignment) {
    return String(assignment && assignment.Assignment_ID || '') !== assignmentId;
  });
  nextState.Assignment_Resources = ensureArray_(nextState.Assignment_Resources).filter(function(resource) {
    return String(resource && resource.Assignment_ID || '') !== assignmentId;
  });
  nextState.Assignment_Submissions = ensureArray_(nextState.Assignment_Submissions).filter(function(submission) {
    return String(submission && submission.Assignment_ID || '') !== assignmentId;
  });
  nextState.Notifications = ensureArray_(nextState.Notifications).filter(function(notification) {
    return !(String(notification && notification.Ref_Type || '') === 'assignment'
      && String(notification && notification.Ref_ID || '') === assignmentId);
  });
  nextState.Discussion_Comments = ensureArray_(nextState.Discussion_Comments).filter(function(comment) {
    return !(String(comment && comment.Ref_Type || '') === 'assignment'
      && String(comment && comment.Ref_ID || '') === assignmentId);
  });
  nextState.Design_Service_Orders = ensureArray_(nextState.Design_Service_Orders).filter(function(order) {
    return String(order && order.Assignment_ID || '') !== assignmentId;
  });

  nextState.Meta = nextState.Meta && typeof nextState.Meta === 'object' ? nextState.Meta : {};
  var reminderLog = getAssignmentReminderLog_(nextState);
  var removedReminderCount = 0;
  var removedReminderLog = {};
  Object.keys(reminderLog).forEach(function(key) {
    var reminderAssignmentId = String(
      reminderLog[key] && reminderLog[key].assignmentId || key.split('|')[0] || ''
    );
    if (reminderAssignmentId === assignmentId) {
      removedReminderLog[key] = cloneObject_(reminderLog[key]);
      delete reminderLog[key];
      removedReminderCount += 1;
    }
  });
  nextState.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY] = reminderLog;
  var recycleEntry = buildRecycleBinEntry_(
    nextState,
    actor,
    'assignment',
    assignmentId,
    String(targetAssignment.Title || assignmentId),
    buildRecycleSnapshot_({
      Assignments: [targetAssignment],
      Assignment_Resources: resources,
      Assignment_Submissions: submissions,
      Notifications: notifications,
      Discussion_Comments: discussionComments,
      Design_Service_Orders: serviceOrders
    }, {
      assignmentReminderLog: removedReminderLog
    }),
    Object.keys(driveFileIds)
  );

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false,
    preserveAssignmentResourceState: false,
    preserveRecycleBinState: false
  });

  var persistedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '刪除繳交項目',
      '已刪除「' + String(targetAssignment.Title || assignmentId) + '」及其相關資料。',
      'assignment',
      assignmentId,
      'warning',
      {
        source: 'deleteAssignment',
        assignmentId: assignmentId,
        resourceCount: resources.length,
        submissionCount: submissions.length,
        notificationCount: notifications.length,
        discussionCommentCount: discussionComments.length,
        serviceOrderCount: serviceOrders.length,
        reminderCount: removedReminderCount,
        driveFileCount: Object.keys(driveFileIds).length
      }
    )
  ]);

  var driveTrashSummary = enqueueDeferredDriveTrash_(Object.keys(driveFileIds));

  return buildClientStateResultForUser_(persistedState, actor, {
    deletedAssignment: targetAssignment,
    deletedAssignmentSummary: {
      retainedLegacyFileCount: submissions.filter(function(record) {
        return !!record.Drive_File_ID && !isVerifiedSubmissionAsset_(record);
      }).length,
      assignmentCount: 1,
      resourceCount: resources.length,
      submissionCount: submissions.length,
      notificationCount: notifications.length,
      discussionCommentCount: discussionComments.length,
      serviceOrderCount: serviceOrders.length,
      reminderCount: removedReminderCount,
      driveFileCount: Object.keys(driveFileIds).length
    },
    recycleBinItem: recycleEntry,
    driveTrashSummary: driveTrashSummary
  });
}

// Persist the display order as one locked server transaction. The client sends
// the complete list so filtered views cannot accidentally drop hidden items.
function handleReorderAssignments_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var requestedIds = payload && payload.assignmentIds;
  if (typeof requestedIds === 'string') {
    try {
      requestedIds = JSON.parse(requestedIds);
    } catch (error) {
      requestedIds = requestedIds.split(',');
    }
  }
  requestedIds = ensureArray_(requestedIds).map(function(assignmentId) {
    return String(assignmentId || '').trim();
  });

  var currentIds = ensureArray_(previousState.Assignments).map(function(assignment) {
    return String(assignment.Assignment_ID || '').trim();
  }).filter(function(assignmentId) {
    return !!assignmentId;
  });
  var idCounts = {};
  requestedIds.forEach(function(assignmentId) {
    idCounts[assignmentId] = (idCounts[assignmentId] || 0) + 1;
  });
  var invalidId = requestedIds.some(function(assignmentId) {
    return currentIds.indexOf(assignmentId) === -1 || idCounts[assignmentId] !== 1;
  });
  var missingId = currentIds.some(function(assignmentId) {
    return idCounts[assignmentId] !== 1;
  });
  if (invalidId || missingId || requestedIds.length !== currentIds.length) {
    throw new Error('STATE_CONFLICT: 繳交項目清單已更新，請重新整理後再排序。');
  }

  var assignmentById = {};
  ensureArray_(previousState.Assignments).forEach(function(assignment) {
    assignmentById[String(assignment.Assignment_ID || '')] = assignment;
  });
  var nextState = cloneObject_(previousState);
  nextState.Assignments = requestedIds.map(function(assignmentId, index) {
    var assignment = cloneObject_(assignmentById[assignmentId]);
    assignment.Display_Order = index + 1;
    return assignment;
  });
  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1
  });

  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '調整繳交項目順序',
      '已更新 ' + requestedIds.length + ' 個繳交項目的顯示順序。',
      'assignment-order',
      requestedIds.join(','),
      'normal',
      { source: 'reorderAssignments', assignmentIds: requestedIds }
    )
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    assignmentOrder: requestedIds
  });
}

function handleUpdateAssignmentGuide_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  var assignmentId = String(payload.assignmentId || '');
  var assignment = previousState.Assignments.find(function(item) { return item.Assignment_ID === assignmentId; });
  if (!assignment) throw new Error('NOT_FOUND: 找不到這份繳交項目，請重新整理後確認。');
  if (typeof payload.guideUrl !== 'string') throw new Error('請提供規範簡報連結；移除時請傳送空白連結。');
  var guideUrl = normalizeAssignmentGuideUrl_(payload.guideUrl);
  if (String(assignment.Guide_URL || '') === guideUrl) {
    return buildClientStateResultForUser_(previousState, actor, { assignmentId: assignmentId, guideUrl: guideUrl });
  }
  assertExpectedStateRevision_(payload, previousState);
  var nextState = cloneObject_(previousState);
  nextState.Assignments.find(function(item) { return item.Assignment_ID === assignmentId; }).Guide_URL = guideUrl;
  persistState_(nextState, { existingState: previousState, nextRevision: getStateRevision_(previousState) + 1 });
  var savedState = loadState_();
  appendActivityLogEntries_([createActivityLogEntry_(actor, '更新規範簡報',
    (guideUrl ? '已更新' : '已移除') + '「' + assignment.Title + '」的規範簡報連結。',
    'assignment', assignmentId, 'normal', { source: 'updateAssignmentGuide' })]);
  return buildClientStateResultForUser_(savedState, actor, { assignmentId: assignmentId, guideUrl: guideUrl });
}

// Calendar events are deliberately handled through dedicated actions. This
// keeps a stale browser-wide saveState request from restoring deleted events.
function assertShapePrintCalendarAccess_(actor) {
  if (!isShapePrintUser_(actor)) {
    throw new Error('FORBIDDEN: 只有形印組可以管理工作行事曆。');
  }
}

function normalizeCalendarEventDateTime_(value, label, required) {
  var raw = String(value || '').trim().replace('T', ' ');
  if (!raw) {
    if (required) {
      throw new Error((label || '時間') + '不可留空。');
    }
    return '';
  }

  var match = raw.match(/^(\d{4})[-/](\d{2})[-/](\d{2})(?:\s+(\d{2}):(\d{2}))?$/);
  if (!match) {
    throw new Error((label || '時間') + '格式不正確，請使用日期與時間。');
  }

  var year = Number(match[1]);
  var month = Number(match[2]);
  var day = Number(match[3]);
  var hour = typeof match[4] === 'undefined' ? 0 : Number(match[4]);
  var minute = typeof match[5] === 'undefined' ? 0 : Number(match[5]);
  var parsed = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day
      || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    throw new Error((label || '時間') + '不是有效日期。');
  }

  return [
    padNumber_(year, 4), '-', padNumber_(month, 2), '-', padNumber_(day, 2), ' ',
    padNumber_(hour, 2), ':', padNumber_(minute, 2)
  ].join('');
}

function calendarEventTimestamp_(value) {
  var normalized = normalizeCalendarEventDateTime_(value, '時間', true);
  var parts = normalized.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);
  return new Date(
    Number(parts[1]),
    Number(parts[2]) - 1,
    Number(parts[3]),
    Number(parts[4]),
    Number(parts[5]),
    0,
    0
  ).getTime();
}

function hydrateCalendarEventRecord_(event) {
  if (!event || typeof event !== 'object') {
    event = {};
  }

  event.Event_ID = String(event.Event_ID || '');
  event.Stage_ID = String(event.Stage_ID || '');
  event.Title = String(event.Title || '').trim();
  event.Description = String(event.Description || '').trim();
  event.Starts_At = String(event.Starts_At || '').trim().replace('T', ' ');
  event.Ends_At = String(event.Ends_At || '').trim().replace('T', ' ');
  event.All_Day = event.All_Day === true || String(event.All_Day || '').toLowerCase() === 'true';
  event.Event_Type = String(event.Event_Type || 'meeting');
  event.Created_At = String(event.Created_At || '');
  event.Updated_At = String(event.Updated_At || event.Created_At || '');
  event.Created_By_User_ID = String(event.Created_By_User_ID || '');
  event.Updated_By_User_ID = String(event.Updated_By_User_ID || event.Created_By_User_ID || '');

  return event;
}

function hydrateWorkItemRecord_(item) {
  if (!item || typeof item !== 'object') {
    item = {};
  }

  item.Work_Item_ID = String(item.Work_Item_ID || '');
  item.Stage_ID = String(item.Stage_ID || '');
  item.Title = String(item.Title || '').trim();
  item.Description = String(item.Description || '').trim();
  item.Due_At = String(item.Due_At || '').trim().replace('T', ' ');
  item.Priority = ['高', '一般', '低'].indexOf(String(item.Priority || '')) >= 0
    ? String(item.Priority)
    : '一般';
  item.Status = ['待認養', '待處理', '進行中', '已完成'].indexOf(String(item.Status || '')) >= 0
    ? String(item.Status)
    : (String(item.Assigned_To_User_ID || '').trim() ? '待處理' : '待認養');
  item.Created_At = String(item.Created_At || '');
  item.Created_By_User_ID = String(item.Created_By_User_ID || '');
  item.Created_By_Name = String(item.Created_By_Name || '');
  item.Assigned_To_User_ID = String(item.Assigned_To_User_ID || '');
  item.Assigned_To_Name = String(item.Assigned_To_Name || '');
  item.Assigned_At = String(item.Assigned_At || '');
  item.Claimed_At = String(item.Claimed_At || '');
  item.Started_At = String(item.Started_At || '');
  item.Completed_At = String(item.Completed_At || '');
  item.Completed_By_User_ID = String(item.Completed_By_User_ID || '');
  item.Updated_At = String(item.Updated_At || item.Created_At || '');
  item.Updated_By_User_ID = String(item.Updated_By_User_ID || item.Created_By_User_ID || '');

  return item;
}

function hydrateRecycleBinRecord_(entry) {
  if (!entry || typeof entry !== 'object') {
    entry = {};
  }

  entry.Recycle_ID = String(entry.Recycle_ID || '');
  entry.Entity_Type = String(entry.Entity_Type || '');
  entry.Entity_ID = String(entry.Entity_ID || '');
  entry.Title = String(entry.Title || '未命名項目');
  entry.Snapshot_JSON = entry.Snapshot_JSON && typeof entry.Snapshot_JSON === 'object'
    ? entry.Snapshot_JSON
    : {};
  entry.Drive_File_IDs = ensureArray_(entry.Drive_File_IDs).map(function(fileId) {
    return String(fileId || '').trim();
  }).filter(function(fileId, index, list) {
    return fileId && list.indexOf(fileId) === index;
  });
  entry.Deleted_At = String(entry.Deleted_At || '');
  entry.Deleted_By_User_ID = String(entry.Deleted_By_User_ID || '');
  entry.Deleted_By_Name = String(entry.Deleted_By_Name || '');
  entry.Expires_At = String(entry.Expires_At || '');
  entry.Status = String(entry.Status || 'deleted');
  entry.Restored_At = String(entry.Restored_At || '');
  entry.Restored_By_User_ID = String(entry.Restored_By_User_ID || '');

  return entry;
}

function buildCalendarEventFromPayload_(payload, actor, existingEvent) {
  var title = String(payload && payload.title || '').trim();
  if (!title) {
    throw new Error('請輸入事件名稱。');
  }
  if (title.length > 120) {
    throw new Error('事件名稱請控制在 120 個字以內。');
  }

  var description = String(payload && payload.description || '').trim();
  if (description.length > 1000) {
    throw new Error('事件說明請控制在 1,000 個字以內。');
  }

  var startsAt = normalizeCalendarEventDateTime_(payload && payload.startsAt, '開始時間', true);
  var endsAt = normalizeCalendarEventDateTime_(payload && payload.endsAt, '結束時間', true);
  if (calendarEventTimestamp_(endsAt) < calendarEventTimestamp_(startsAt)) {
    throw new Error('結束時間不能早於開始時間。');
  }

  var allowedTypes = ['meeting', 'production', 'review', 'print', 'reminder'];
  var eventType = String(payload && payload.eventType || 'meeting');
  if (allowedTypes.indexOf(eventType) < 0) {
    eventType = 'meeting';
  }

  var stageId = String(payload && payload.stageId || '').trim();
  var now = nowString_();
  return hydrateCalendarEventRecord_({
    Event_ID: existingEvent ? existingEvent.Event_ID : '',
    Stage_ID: stageId,
    Title: title,
    Description: description,
    Starts_At: startsAt,
    Ends_At: endsAt,
    All_Day: payload && payload.allDay === true,
    Event_Type: eventType,
    Created_At: existingEvent ? existingEvent.Created_At : now,
    Updated_At: now,
    Created_By_User_ID: existingEvent ? existingEvent.Created_By_User_ID : actor.User_ID,
    Updated_By_User_ID: actor.User_ID
  });
}

function findCalendarEvent_(state, eventId) {
  return state.Calendar_Events.find(function(event) { return event.Event_ID === eventId; }) || null;
}

function calendarEventFingerprint_(record, editableOnly) {
  var event = hydrateCalendarEventRecord_(cloneObject_(record));
  function canonicalTime(value) {
    try { return normalizeCalendarEventDateTime_(value, '', false); }
    catch (error) { return value; }
  }
  var editable = [event.Stage_ID, event.Title, event.Description, canonicalTime(event.Starts_At),
    canonicalTime(event.Ends_At || event.Starts_At), event.All_Day,
    ['meeting', 'production', 'review', 'print', 'reminder'].indexOf(event.Event_Type) >= 0 ? event.Event_Type : 'meeting'];
  return JSON.stringify(editableOnly ? editable : editable.concat([
    event.Event_ID, event.Created_At, event.Updated_At, event.Created_By_User_ID, event.Updated_By_User_ID
  ]));
}

function calendarSaveResult_(state, actor, event) {
  return buildClientStateResultForUser_(state, actor, { calendarEvent: event }, { includeHeatmap: false });
}

function persistCalendarEventSave_(previousState, nextState, actor, event, editing) {
  // Write only the calendar and revision under the dispatcher lock.
  nextState.Meta.State_Revision = getStateRevision_(previousState) + 1;
  writeStateTables_(SpreadsheetApp.openById(getConfig_().spreadsheetId), nextState, previousState);
  var saved;
  try { saved = loadState_({ fresh: true }); }
  catch (error) { throw new Error('CALENDAR_SAVE_NOT_CONFIRMED: 尚未確認儲存，已保留輸入，請重試。'); }
  var confirmed = findCalendarEvent_(saved, event.Event_ID);
  if (!confirmed || getStateRevision_(saved) < nextState.Meta.State_Revision
      || calendarEventFingerprint_(confirmed) !== calendarEventFingerprint_(event)) {
    throw new Error('CALENDAR_SAVE_NOT_CONFIRMED: 尚未確認儲存，已保留輸入，請重試。');
  }
  try {
    appendActivityLogEntries_([createActivityLogEntry_(actor, (editing ? '更新' : '新增') + '工作行事曆事件',
      (editing ? '已更新' : '已新增') + '「' + event.Title + '」。', 'calendar-event', event.Event_ID, 'normal',
      { source: editing ? 'updateCalendarEvent' : 'createCalendarEvent', stageId: event.Stage_ID, eventType: event.Event_Type })]);
  } catch (error) {
    Logger.log('CALENDAR_SAVE_ACTIVITY_LOG_FAILED');
  }
  return calendarSaveResult_(saved, actor, confirmed);
}

function handleCreateCalendarEvent_(payload) {
  var previousState = loadState_({ fresh: true });
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertShapePrintCalendarAccess_(actor);
  var requestId = String(payload.requestId || '');
  if (!requestId) assertExpectedStateRevision_(payload, previousState);
  else if (!/^[a-f0-9]{32}$/.test(requestId)) throw new Error('請重新開啟新增事件視窗後再試。');

  var nextState = cloneObject_(previousState);
  var event = buildCalendarEventFromPayload_(payload, actor, null);
  event.Event_ID = requestId ? 'CE_REQ_' + actor.User_ID + '_' + requestId : generateSequentialId_('CE', nextState.Calendar_Events, 'Event_ID');
  var existing = requestId && findCalendarEvent_(previousState, event.Event_ID);
  if (existing) {
    if (calendarEventFingerprint_(existing, true) !== calendarEventFingerprint_(event, true)) {
      return { calendarConflict: { event: existing, created: true } };
    }
    return calendarSaveResult_(previousState, actor, existing);
  }
  if (requestId && previousState.Recycle_Bin.some(function(entry) {
    return entry.Entity_Type === 'calendar-event' && entry.Entity_ID === event.Event_ID;
  })) return { calendarConflict: { event: null } };

  nextState.Calendar_Events.unshift(event);
  return persistCalendarEventSave_(previousState, nextState, actor, event, false);
}

function handleUpdateCalendarEvent_(payload) {
  var previousState = loadState_({ fresh: true });
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertShapePrintCalendarAccess_(actor);
  var expected = payload.expectedEvent;
  if (!expected) assertExpectedStateRevision_(payload, previousState);
  var eventId = String(payload.eventId || '').trim();
  var existing = findCalendarEvent_(previousState, eventId);
  if (!existing) {
    if (expected) return { calendarConflict: { event: null } };
    throw new Error('NOT_FOUND: 找不到要編輯的行事曆事件，請重新整理後再試。');
  }
  var updated = buildCalendarEventFromPayload_(payload, actor, existing);
  if (expected && calendarEventFingerprint_(expected) !== calendarEventFingerprint_(existing)) {
    if (String(existing.Updated_By_User_ID) === String(actor.User_ID)
        && calendarEventFingerprint_(updated, true) === calendarEventFingerprint_(existing, true)) {
      return calendarSaveResult_(previousState, actor, existing);
    }
    return { calendarConflict: { event: existing } };
  }
  var nextState = cloneObject_(previousState);
  nextState.Calendar_Events = nextState.Calendar_Events.map(function(event) {
    return event.Event_ID === eventId ? updated : event;
  });
  return persistCalendarEventSave_(previousState, nextState, actor, updated, true);
}

function handleDeleteCalendarEvent_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertShapePrintCalendarAccess_(actor);
  assertExpectedStateRevision_(payload, previousState);

  var eventId = String(payload && payload.eventId || '').trim();
  var existingEvent = ensureArray_(previousState.Calendar_Events).find(function(event) {
    return String(event && event.Event_ID || '') === eventId;
  });
  if (!existingEvent) {
    throw new Error('NOT_FOUND: 找不到要刪除的行事曆事件，請重新整理後再試。');
  }

  var nextState = cloneObject_(previousState);
  nextState.Calendar_Events = ensureArray_(nextState.Calendar_Events).filter(function(event) {
    return String(event && event.Event_ID || '') !== eventId;
  });
  var recycleEntry = buildRecycleBinEntry_(
    nextState,
    actor,
    'calendar-event',
    eventId,
    String(existingEvent.Title || eventId),
    buildRecycleSnapshot_({ Calendar_Events: [existingEvent] }),
    []
  );
  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveCalendarEventState: false,
    preserveRecycleBinState: false
  });

  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(actor, '刪除工作行事曆事件', '已刪除「' + existingEvent.Title + '」。', 'calendar-event', eventId, 'warning', {
      source: 'deleteCalendarEvent',
      stageId: existingEvent.Stage_ID,
      eventType: existingEvent.Event_Type
    })
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    deletedCalendarEvent: existingEvent,
    recycleBinItem: recycleEntry
  });
}

function isWorkItemManager_(actor) {
  return Boolean(actor) && String(actor.Role || '') === 'SuperAdmin';
}

function assertWorkItemManager_(actor) {
  if (!isWorkItemManager_(actor)) {
    throw new Error('FORBIDDEN: 只有形印組長或形印指導教師可以建立與分配工作事項。');
  }
}

function getWorkItemById_(state, workItemId) {
  var targetId = String(workItemId || '').trim();
  if (!targetId) return null;
  return ensureArray_(state && state.Work_Items).find(function(item) {
    return String(item && item.Work_Item_ID || '') === targetId;
  }) || null;
}

function getWorkItemAssignee_(state, userId) {
  var targetId = String(userId || '').trim();
  if (!targetId) return null;
  return ensureArray_(state && state.Users).find(function(user) {
    return String(user && user.User_ID || '') === targetId
      && String(user && user.Role || '') === 'Admin'
      && String(user && user.Status || '') === 'Active';
  }) || null;
}

function buildWorkItemFromPayload_(state, payload, actor, existingItem) {
  var title = String(payload && payload.title || '').trim();
  if (!title) {
    throw new Error('請輸入工作事項名稱。');
  }
  if (title.length > 120) {
    throw new Error('工作事項名稱請控制在 120 個字以內。');
  }

  var description = String(payload && payload.description || '').trim();
  if (description.length > 5000) {
    throw new Error('工作說明請控制在 5,000 個字以內。');
  }

  var dueAt = normalizeCalendarEventDateTime_(payload && payload.dueAt, '到期時間', false);
  var stageId = String(payload && payload.stageId || '').trim();
  if (stageId && !ensureArray_(state.Config_Stages).some(function(stage) {
    return String(stage && stage.Stage_ID || '') === stageId;
  })) {
    throw new Error('找不到所選的會審期數，請重新整理後再試。');
  }

  var priority = String(payload && payload.priority || '一般').trim();
  if (['高', '一般', '低'].indexOf(priority) < 0) {
    priority = '一般';
  }

  var assignedToUserId = String(payload && payload.assignedToUserId || '').trim();
  var assignee = assignedToUserId ? getWorkItemAssignee_(state, assignedToUserId) : null;
  if (assignedToUserId && !assignee) {
    throw new Error('只能指派給目前啟用中的形印組員。');
  }

  var now = nowString_();
  var previousAssigneeId = String(existingItem && existingItem.Assigned_To_User_ID || '');
  var assignmentChanged = !existingItem || previousAssigneeId !== assignedToUserId;
  var item = hydrateWorkItemRecord_({
    Work_Item_ID: existingItem ? existingItem.Work_Item_ID : '',
    Stage_ID: stageId,
    Title: title,
    Description: description,
    Due_At: dueAt,
    Priority: priority,
    Status: existingItem ? existingItem.Status : (assignee ? '待處理' : '待認養'),
    Created_At: existingItem ? existingItem.Created_At : now,
    Created_By_User_ID: existingItem ? existingItem.Created_By_User_ID : actor.User_ID,
    Created_By_Name: existingItem ? existingItem.Created_By_Name : actor.Name,
    Assigned_To_User_ID: assignee ? assignee.User_ID : '',
    Assigned_To_Name: assignee ? assignee.Name : '',
    Assigned_At: existingItem ? existingItem.Assigned_At : (assignee ? now : ''),
    Claimed_At: existingItem ? existingItem.Claimed_At : '',
    Started_At: existingItem ? existingItem.Started_At : '',
    Completed_At: existingItem ? existingItem.Completed_At : '',
    Completed_By_User_ID: existingItem ? existingItem.Completed_By_User_ID : '',
    Updated_At: now,
    Updated_By_User_ID: actor.User_ID
  });

  if (existingItem && assignmentChanged) {
    item.Status = assignee ? '待處理' : '待認養';
    item.Assigned_At = assignee ? now : '';
    item.Claimed_At = '';
    item.Started_At = '';
    item.Completed_At = '';
    item.Completed_By_User_ID = '';
  }

  return {
    item: item,
    assignmentChanged: assignmentChanged,
    previousAssigneeId: previousAssigneeId
  };
}

function handleCreateWorkItem_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin']);
  assertWorkItemManager_(actor);
  assertExpectedStateRevision_(payload, previousState);

  var prepared = buildWorkItemFromPayload_(previousState, payload, actor, null);
  var item = prepared.item;
  var nextState = cloneObject_(previousState);
  item.Work_Item_ID = generateSequentialId_('WI', nextState.Work_Items, 'Work_Item_ID');
  nextState.Work_Items.unshift(item);

  if (item.Assigned_To_User_ID) {
    createNotifications_(nextState, {
      type: 'work-item-assigned',
      title: '新的工作已指派給你',
      message: '「' + item.Title + '」已由 ' + actor.Name + ' 指派給你處理。',
      tab: 'work-items',
      refType: 'work-item',
      refId: item.Work_Item_ID,
      audience: { userIds: [item.Assigned_To_User_ID] },
      createdAt: item.Created_At,
      priority: item.Priority === '高' ? 'high' : 'normal'
    });
  } else {
    createNotifications_(nextState, {
      type: 'work-item-open',
      title: '有新的可認養工作',
      message: '「' + item.Title + '」正在開放形印組員認養。',
      tab: 'work-items',
      refType: 'work-item',
      refId: item.Work_Item_ID,
      audience: { roles: ['Admin'] },
      createdAt: item.Created_At,
      priority: item.Priority === '高' ? 'high' : 'normal'
    });
  }

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveWorkItemState: false
  });
  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '新增工作事項',
      '已新增工作「' + item.Title + '」' + (item.Assigned_To_Name ? '，並指派給 ' + item.Assigned_To_Name + '。' : '，開放形印組員認養。'),
      'work-item',
      item.Work_Item_ID,
      item.Priority === '高' ? 'warning' : 'normal',
      { source: 'createWorkItem', stageId: item.Stage_ID, assignedToUserId: item.Assigned_To_User_ID }
    )
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    workItem: getWorkItemById_(savedState, item.Work_Item_ID)
  });
}

function handleUpdateWorkItem_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin']);
  assertWorkItemManager_(actor);
  assertExpectedStateRevision_(payload, previousState);

  var workItemId = String(payload && payload.workItemId || '').trim();
  var existingItem = getWorkItemById_(previousState, workItemId);
  if (!existingItem) {
    throw new Error('NOT_FOUND: 找不到要修改的工作事項，請重新整理後再試。');
  }

  var prepared = buildWorkItemFromPayload_(previousState, payload, actor, existingItem);
  var item = prepared.item;
  var nextState = cloneObject_(previousState);
  nextState.Work_Items = ensureArray_(nextState.Work_Items).map(function(record) {
    return String(record && record.Work_Item_ID || '') === workItemId ? item : record;
  });

  if (prepared.assignmentChanged) {
    if (item.Assigned_To_User_ID) {
      createNotifications_(nextState, {
        type: 'work-item-assigned',
        title: '工作事項已指派給你',
        message: '「' + item.Title + '」已由 ' + actor.Name + ' 指派給你處理。',
        tab: 'work-items',
        refType: 'work-item',
        refId: item.Work_Item_ID,
        audience: { userIds: [item.Assigned_To_User_ID] },
        createdAt: item.Updated_At,
        priority: item.Priority === '高' ? 'high' : 'normal'
      });
    }
    if (prepared.previousAssigneeId) {
      createNotifications_(nextState, {
        type: 'work-item-reassigned',
        title: '工作事項已調整分配',
        message: item.Assigned_To_Name
          ? '「' + item.Title + '」已改由 ' + item.Assigned_To_Name + ' 負責。'
          : '「' + item.Title + '」已改為開放認養。',
        tab: 'work-items',
        refType: 'work-item',
        refId: item.Work_Item_ID,
        audience: { userIds: [prepared.previousAssigneeId], excludeUserIds: [item.Assigned_To_User_ID] },
        createdAt: item.Updated_At,
        priority: 'normal'
      });
    }
  }

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveWorkItemState: false
  });
  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '更新工作事項',
      '已更新工作「' + item.Title + '」。',
      'work-item',
      item.Work_Item_ID,
      'normal',
      { source: 'updateWorkItem', assignmentChanged: prepared.assignmentChanged, assignedToUserId: item.Assigned_To_User_ID }
    )
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    workItem: getWorkItemById_(savedState, item.Work_Item_ID)
  });
}

function handleClaimWorkItem_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var workItemId = String(payload && payload.workItemId || '').trim();
  var existingItem = getWorkItemById_(previousState, workItemId);
  if (!existingItem) {
    throw new Error('NOT_FOUND: 找不到這筆工作事項，請重新整理後再試。');
  }
  if (String(existingItem.Status || '') !== '待認養' || String(existingItem.Assigned_To_User_ID || '')) {
    throw new Error('這項工作已被其他人認養或改為直接分配，請重新整理後再查看。');
  }

  var now = nowString_();
  var item = hydrateWorkItemRecord_(cloneObject_(existingItem));
  item.Assigned_To_User_ID = String(actor.User_ID || '');
  item.Assigned_To_Name = String(actor.Name || '');
  item.Assigned_At = now;
  item.Claimed_At = now;
  item.Started_At = now;
  item.Status = '進行中';
  item.Updated_At = now;
  item.Updated_By_User_ID = String(actor.User_ID || '');

  var nextState = cloneObject_(previousState);
  nextState.Work_Items = ensureArray_(nextState.Work_Items).map(function(record) {
    return String(record && record.Work_Item_ID || '') === workItemId ? item : record;
  });
  createNotifications_(nextState, {
    type: 'work-item-claimed',
    title: '工作事項已被認養',
    message: actor.Name + ' 已認養並開始處理「' + item.Title + '」。',
    tab: 'work-items',
    refType: 'work-item',
    refId: item.Work_Item_ID,
    audience: { roles: ['SuperAdmin'], excludeUserIds: [actor.User_ID] },
    createdAt: now,
    priority: item.Priority === '高' ? 'high' : 'normal'
  });

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveWorkItemState: false
  });
  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '認養工作事項',
      '已認養工作「' + item.Title + '」。',
      'work-item',
      item.Work_Item_ID,
      'normal',
      { source: 'claimWorkItem' }
    )
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    workItem: getWorkItemById_(savedState, item.Work_Item_ID)
  });
}

function handleUpdateWorkItemProgress_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var workItemId = String(payload && payload.workItemId || '').trim();
  var action = String(payload && payload.progressAction || '').trim();
  var existingItem = getWorkItemById_(previousState, workItemId);
  if (!existingItem) {
    throw new Error('NOT_FOUND: 找不到這筆工作事項，請重新整理後再試。');
  }
  if (['start', 'complete', 'reopen'].indexOf(action) < 0) {
    throw new Error('不支援的工作進度操作。');
  }

  var isManager = isWorkItemManager_(actor);
  if (!isManager && String(existingItem.Assigned_To_User_ID || '') !== String(actor.User_ID || '')) {
    throw new Error('FORBIDDEN: 只有目前負責這項工作的形印組員可以更新進度。');
  }
  if (action === 'reopen' && !isManager) {
    throw new Error('FORBIDDEN: 只有形印組長或形印指導教師可以重新開啟工作事項。');
  }
  if (action !== 'reopen' && !String(existingItem.Assigned_To_User_ID || '')) {
    throw new Error('請先指派或認養這項工作，再更新進度。');
  }
  if (action !== 'reopen' && String(existingItem.Status || '') === '已完成') {
    throw new Error('這項工作已完成；如需再次處理，請由組長或指導教師重新開啟。');
  }

  var now = nowString_();
  var item = hydrateWorkItemRecord_(cloneObject_(existingItem));
  if (action === 'start') {
    item.Status = '進行中';
    item.Started_At = item.Started_At || now;
  } else if (action === 'complete') {
    item.Status = '已完成';
    item.Completed_At = now;
    item.Completed_By_User_ID = String(actor.User_ID || '');
  } else {
    item.Status = item.Assigned_To_User_ID ? '待處理' : '待認養';
    item.Claimed_At = '';
    item.Started_At = '';
    item.Completed_At = '';
    item.Completed_By_User_ID = '';
  }
  item.Updated_At = now;
  item.Updated_By_User_ID = String(actor.User_ID || '');

  var nextState = cloneObject_(previousState);
  nextState.Work_Items = ensureArray_(nextState.Work_Items).map(function(record) {
    return String(record && record.Work_Item_ID || '') === workItemId ? item : record;
  });

  if (action === 'complete') {
    createNotifications_(nextState, {
      type: 'work-item-completed',
      title: '工作事項已完成',
      message: actor.Name + ' 已完成「' + item.Title + '」。',
      tab: 'work-items',
      refType: 'work-item',
      refId: item.Work_Item_ID,
      audience: {
        roles: ['SuperAdmin'],
        userIds: item.Assigned_To_User_ID ? [item.Assigned_To_User_ID] : [],
        excludeUserIds: [actor.User_ID]
      },
      createdAt: now,
      priority: 'normal'
    });
  } else if (action === 'reopen' && item.Assigned_To_User_ID) {
    createNotifications_(nextState, {
      type: 'work-item-reopened',
      title: '工作事項已重新開啟',
      message: '「' + item.Title + '」已重新開啟，請繼續處理。',
      tab: 'work-items',
      refType: 'work-item',
      refId: item.Work_Item_ID,
      audience: { userIds: [item.Assigned_To_User_ID], excludeUserIds: [actor.User_ID] },
      createdAt: now,
      priority: item.Priority === '高' ? 'high' : 'normal'
    });
  }

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveWorkItemState: false
  });
  var savedState = loadState_();
  var actionLabel = action === 'start' ? '開始處理工作事項' : action === 'complete' ? '完成工作事項' : '重新開啟工作事項';
  appendActivityLogEntries_([
    createActivityLogEntry_(actor, actionLabel, '已更新「' + item.Title + '」為「' + item.Status + '」。', 'work-item', item.Work_Item_ID, 'normal', {
      source: 'updateWorkItemProgress', progressAction: action
    })
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    workItem: getWorkItemById_(savedState, item.Work_Item_ID)
  });
}

function handleDeleteWorkItem_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin']);
  assertWorkItemManager_(actor);
  assertExpectedStateRevision_(payload, previousState);

  var workItemId = String(payload && payload.workItemId || '').trim();
  var item = getWorkItemById_(previousState, workItemId);
  if (!item) {
    throw new Error('NOT_FOUND: 找不到要刪除的工作事項，請重新整理後再試。');
  }

  var nextState = cloneObject_(previousState);
  nextState.Work_Items = ensureArray_(nextState.Work_Items).filter(function(record) {
    return String(record && record.Work_Item_ID || '') !== workItemId;
  });
  var recycleEntry = buildRecycleBinEntry_(
    nextState,
    actor,
    'work-item',
    workItemId,
    String(item.Title || workItemId),
    buildRecycleSnapshot_({ Work_Items: [item] }),
    []
  );

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveWorkItemState: false,
    preserveRecycleBinState: false
  });
  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(actor, '刪除工作事項', '已刪除工作「' + item.Title + '」，可在 30 天內從回收桶復原。', 'work-item', workItemId, 'warning', {
      source: 'deleteWorkItem'
    })
  ]);
  return buildClientStateResultForUser_(savedState, actor, {
    deletedWorkItem: item,
    recycleBinItem: recycleEntry
  });
}

// Delete a review stage and all records that are scoped to it in one locked
// server transaction. This avoids a stale browser snapshot restoring data
// after the interface has already removed it optimistically.
function handleDeleteStage_(payload) {
  throw new Error('SINGLE_PROJECT_MODE: 系統已改為單一專案，不再支援刪除會審期數。');
  // The caller holds the script lock; never compare a destructive write to a cached revision.
  var previousState = loadState_({ fresh: true });
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var stageId = String(payload && payload.stageId || '').trim();
  if (!stageId) {
    throw new Error('deleteStage requires `stageId`.');
  }

  var targetStage = ensureArray_(previousState.Config_Stages).find(function(stage) {
    return String(stage && stage.Stage_ID || '') === stageId;
  });
  if (!targetStage) {
    throw new Error('NOT_FOUND: 找不到要刪除的會審期數，資料可能已被其他使用者更新。');
  }
  if (ensureArray_(previousState.Config_Stages).length <= 1) {
    throw new Error('FORBIDDEN: 系統至少要保留一個會審期數。');
  }
  if (targetStage.Is_Active === true) {
    throw new Error('FORBIDDEN: 請先設定其他會審為目前活躍期數，再刪除這一期。');
  }

  var assignmentIds = {};
  var fileIds = {};
  var fileGroupKeys = {};
  var workItemIds = {};
  var driveFileIds = {};
  ensureArray_(previousState.Assignments).forEach(function(assignment) {
    if (String(assignment && assignment.Stage_ID || '') === stageId) {
      assignmentIds[String(assignment.Assignment_ID || '')] = true;
    }
  });
  var stageAssignments = ensureArray_(previousState.Assignments).filter(function(assignment) {
    return String(assignment && assignment.Stage_ID || '') === stageId;
  });
  var stageFiles = ensureArray_(previousState.Files).filter(function(file) {
    return String(file && file.Stage_ID || '') === stageId;
  });
  var stageResources = ensureArray_(previousState.Assignment_Resources).filter(function(resource) {
    return assignmentIds[String(resource && resource.Assignment_ID || '')];
  });
  var stageSubmissions = ensureArray_(previousState.Assignment_Submissions).filter(function(submission) {
    return assignmentIds[String(submission && submission.Assignment_ID || '')];
  });
  var stagePurchases = ensureArray_(previousState.Purchase_Items).filter(function(item) {
    return String(item && item.Stage_ID || '') === stageId;
  });
  var stageCalendarEvents = ensureArray_(previousState.Calendar_Events).filter(function(event) {
    return String(event && event.Stage_ID || '') === stageId;
  });
  var stageWorkItems = ensureArray_(previousState.Work_Items).filter(function(item) {
    return String(item && item.Stage_ID || '') === stageId;
  });
  stageWorkItems.forEach(function(item) {
    workItemIds[String(item.Work_Item_ID || '')] = true;
  });
  var stageServiceOrders = ensureArray_(previousState.Design_Service_Orders).filter(function(order) {
    return String(order && order.Stage_ID || '') === stageId
      || assignmentIds[String(order && order.Assignment_ID || '')];
  });
  ensureArray_(previousState.Files).forEach(function(file) {
    if (String(file && file.Stage_ID || '') === stageId) {
      fileIds[String(file.File_ID || '')] = true;
      if (String(file.Drive_File_ID || '').trim()) {
        driveFileIds[String(file.Drive_File_ID).trim()] = true;
      }
      if (file.File_Group_Key) {
        fileGroupKeys[String(file.File_Group_Key)] = true;
      }
    }
  });
  ensureArray_(previousState.Assignment_Submissions).forEach(function(submission) {
    if (assignmentIds[String(submission && submission.Assignment_ID || '')]
        && isVerifiedSubmissionAsset_(submission)
        && String(submission.Drive_File_ID || '').trim()) {
      driveFileIds[String(submission.Drive_File_ID).trim()] = true;
    }
  });
  ensureArray_(previousState.Assignment_Resources).forEach(function(resource) {
    if (!assignmentIds[String(resource && resource.Assignment_ID || '')]) return;
    var resourceFileId = String(resource && resource.Drive_File_ID || '').trim()
      || extractDriveFileId_(resource && resource.Google_Drive_URL);
    if (resourceFileId) {
      driveFileIds[resourceFileId] = true;
    }
  });
  collectDriveFileIdsFromRecords_(stageServiceOrders).forEach(function(fileId) {
    driveFileIds[fileId] = true;
  });
  collectDriveFileIdsFromRecords_(stageFiles.concat(stageSubmissions, stageResources)).forEach(function(fileId) {
    driveFileIds[fileId] = true;
  });

  var nextState = cloneObject_(previousState);
  nextState.Config_Stages = ensureArray_(nextState.Config_Stages).filter(function(stage) {
    return String(stage && stage.Stage_ID || '') !== stageId;
  });
  nextState.Assignments = ensureArray_(nextState.Assignments).filter(function(assignment) {
    return String(assignment && assignment.Stage_ID || '') !== stageId;
  });
  nextState.Assignment_Resources = ensureArray_(nextState.Assignment_Resources).filter(function(resource) {
    return !assignmentIds[String(resource && resource.Assignment_ID || '')];
  });
  nextState.Assignment_Submissions = ensureArray_(nextState.Assignment_Submissions).filter(function(submission) {
    return !assignmentIds[String(submission && submission.Assignment_ID || '')];
  });
  nextState.Files = ensureArray_(nextState.Files).filter(function(file) {
    return String(file && file.Stage_ID || '') !== stageId;
  });
  nextState.Purchase_Items = ensureArray_(nextState.Purchase_Items).filter(function(item) {
    return String(item && item.Stage_ID || '') !== stageId;
  });
  nextState.Calendar_Events = ensureArray_(nextState.Calendar_Events).filter(function(event) {
    return String(event && event.Stage_ID || '') !== stageId;
  });
  nextState.Work_Items = ensureArray_(nextState.Work_Items).filter(function(item) {
    return String(item && item.Stage_ID || '') !== stageId;
  });
  nextState.Design_Service_Orders = ensureArray_(nextState.Design_Service_Orders).filter(function(order) {
    return !(String(order && order.Stage_ID || '') === stageId
      || assignmentIds[String(order && order.Assignment_ID || '')]);
  });
  var stageNotifications = ensureArray_(previousState.Notifications).filter(function(notification) {
    var refType = String(notification && notification.Ref_Type || '');
    var refId = String(notification && notification.Ref_ID || '');
    return (refType === 'stage' && refId === stageId)
      || (refType === 'assignment' && assignmentIds[refId])
      || (refType === 'file' && fileIds[refId])
      || (refType === 'file-group' && fileGroupKeys[refId])
      || (refType === 'work-item' && workItemIds[refId]);
  });
  nextState.Notifications = ensureArray_(nextState.Notifications).filter(function(notification) {
    var refType = String(notification && notification.Ref_Type || '');
    var refId = String(notification && notification.Ref_ID || '');
    return !(refType === 'stage' && refId === stageId)
      && !(refType === 'assignment' && assignmentIds[refId])
      && !(refType === 'file' && fileIds[refId])
      && !(refType === 'file-group' && fileGroupKeys[refId])
      && !(refType === 'work-item' && workItemIds[refId]);
  });
  var stageDiscussionComments = ensureArray_(previousState.Discussion_Comments).filter(function(comment) {
    var refType = String(comment && comment.Ref_Type || '');
    var refId = String(comment && comment.Ref_ID || '');
    return (refType === 'stage' && refId === stageId)
      || (refType === 'assignment' && assignmentIds[refId])
      || (refType === 'file' && fileIds[refId])
      || (refType === 'file-group' && fileGroupKeys[refId]);
  });
  nextState.Discussion_Comments = ensureArray_(nextState.Discussion_Comments).filter(function(comment) {
    var refType = String(comment && comment.Ref_Type || '');
    var refId = String(comment && comment.Ref_ID || '');
    return !(refType === 'stage' && refId === stageId)
      && !(refType === 'assignment' && assignmentIds[refId])
      && !(refType === 'file' && fileIds[refId])
      && !(refType === 'file-group' && fileGroupKeys[refId]);
  });

  // Remove reminder-log entries now, rather than leaving stale references
  // until the next background reminder pass cleans them up.
  nextState.Meta = nextState.Meta && typeof nextState.Meta === 'object' ? nextState.Meta : {};
  var reminderLog = getAssignmentReminderLog_(nextState);
  var removedReminderLog = {};
  Object.keys(reminderLog).forEach(function(key) {
    var assignmentId = String(reminderLog[key] && reminderLog[key].assignmentId || key.split('|')[0] || '');
    if (assignmentIds[assignmentId]) {
      removedReminderLog[key] = cloneObject_(reminderLog[key]);
      delete reminderLog[key];
    }
  });
  nextState.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY] = reminderLog;
  var recycleEntry = buildRecycleBinEntry_(
    nextState,
    actor,
    'stage',
    stageId,
    String(targetStage.Stage_Name || stageId),
    buildRecycleSnapshot_({
      Config_Stages: [targetStage],
      Assignments: stageAssignments,
      Assignment_Resources: stageResources,
      Assignment_Submissions: stageSubmissions,
      Files: stageFiles,
      Purchase_Items: stagePurchases,
      Work_Items: stageWorkItems,
      Notifications: stageNotifications,
      Discussion_Comments: stageDiscussionComments,
      Design_Service_Orders: stageServiceOrders,
      Calendar_Events: stageCalendarEvents
    }, {
      assignmentReminderLog: removedReminderLog
    }),
    Object.keys(driveFileIds)
  );

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false,
    preserveAssignmentResourceState: false,
    preserveCalendarEventState: false,
    preserveWorkItemState: false,
    preserveRecycleBinState: false
  });
  var persistedState = loadState_({ fresh: true });
  appendActivityLogEntries_(buildStateAuditEntries_(previousState, persistedState, actor));
  var driveTrashSummary = enqueueDeferredDriveTrash_(Object.keys(driveFileIds));
  return buildClientStateResultForUser_(persistedState, actor, {
    deletedStage: targetStage,
    recycleBinItem: recycleEntry,
    driveTrashSummary: driveTrashSummary
  });
}

function collectDriveFileIdsFromRecords_(records) {
  var seen = {};
  ensureArray_(records).forEach(function(record) {
    if (!record || typeof record !== 'object') return;
    if (Object.prototype.hasOwnProperty.call(record, 'Submission_ID') && !isVerifiedSubmissionAsset_(record)) return;
    var fileId = String(record.Drive_File_ID || '').trim()
      || extractDriveFileId_(record.Google_Drive_URL);
    if (fileId) {
      seen[fileId] = true;
    }
  });
  return Object.keys(seen);
}

function buildRecycleBinEntry_(state, actor, entityType, entityId, title, snapshot, driveFileIds) {
  var safeSnapshot = cloneObject_(snapshot || {});
  var serializedSnapshot = JSON.stringify(safeSnapshot);
  if (serializedSnapshot.length > RECYCLE_BIN_MAX_SNAPSHOT_CHARACTERS) {
    throw new Error('這筆資料的關聯內容過多，無法安全放入回收桶。請先分批刪除，或聯絡形印組管理員協助處理。');
  }

  var deletedAt = nowString_();
  var expiresAtDate = new Date();
  expiresAtDate.setDate(expiresAtDate.getDate() + RECYCLE_BIN_RETENTION_DAYS);
  var entry = hydrateRecycleBinRecord_({
    Recycle_ID: generateSequentialId_('RB', state.Recycle_Bin, 'Recycle_ID'),
    Entity_Type: String(entityType || ''),
    Entity_ID: String(entityId || ''),
    Title: String(title || '未命名項目'),
    Snapshot_JSON: safeSnapshot,
    Drive_File_IDs: ensureArray_(driveFileIds),
    Deleted_At: deletedAt,
    Deleted_By_User_ID: String(actor && actor.User_ID || ''),
    Deleted_By_Name: String(actor && actor.Name || ''),
    Expires_At: formatDateTime_(expiresAtDate),
    Status: 'deleted',
    Restored_At: '',
    Restored_By_User_ID: ''
  });

  state.Recycle_Bin = ensureArray_(state.Recycle_Bin);
  state.Recycle_Bin.unshift(entry);
  return entry;
}

function buildRecycleSnapshot_(collections, meta) {
  return {
    collections: collections && typeof collections === 'object' ? collections : {},
    meta: meta && typeof meta === 'object' ? meta : {}
  };
}

function prependRestoredRecords_(state, collectionName, records, idField) {
  var existing = ensureArray_(state[collectionName]);
  var existingIds = {};
  existing.forEach(function(record) {
    var id = String(record && record[idField] || '').trim();
    if (id) existingIds[id] = true;
  });

  var restored = ensureArray_(records).filter(function(record) {
    var id = String(record && record[idField] || '').trim();
    return id && !existingIds[id];
  });
  state[collectionName] = restored.concat(existing);
  return restored.length;
}

function restoreRecycleBinSnapshot_(state, entry) {
  var snapshot = entry && entry.Snapshot_JSON && typeof entry.Snapshot_JSON === 'object'
    ? entry.Snapshot_JSON
    : {};
  var collections = snapshot.collections && typeof snapshot.collections === 'object'
    ? snapshot.collections
    : {};
  var idFields = {
    Config_Stages: 'Stage_ID',
    Purchase_Items: 'Item_ID',
    Assignments: 'Assignment_ID',
    Assignment_Resources: 'Resource_ID',
    Assignment_Submissions: 'Submission_ID',
    Files: 'File_ID',
    Notifications: 'Notification_ID',
    Discussion_Comments: 'Comment_ID',
    Design_Service_Orders: 'Service_Order_ID',
    Calendar_Events: 'Event_ID',
    Work_Items: 'Work_Item_ID'
  };
  var summary = {
    restoredRecords: 0,
    collections: {}
  };

  // Validate every collection before changing any: never attach old children to a new parent.
  var availableStages = ensureArray_(state.Config_Stages).concat(ensureArray_(collections.Config_Stages));
  var availableAssignments = ensureArray_(state.Assignments).concat(ensureArray_(collections.Assignments));
  Object.keys(collections).forEach(function(name) {
    ensureArray_(collections[name]).forEach(function(record) {
      if (name !== 'Config_Stages' && record.Stage_ID && !availableStages.some(function(stage) {
        return String(stage.Stage_ID) === String(record.Stage_ID);
      })) throw new Error('RESTORE_PARENT_MISSING: 請先復原所屬會期，目前尚未變更任何資料。');
      if (name !== 'Assignments' && record.Assignment_ID && !availableAssignments.some(function(item) {
        return String(item.Assignment_ID) === String(record.Assignment_ID);
      })) throw new Error('RESTORE_PARENT_MISSING: 請先復原所屬繳交項目，再復原這份附件或紀錄。');
    });
  });
  Object.keys(idFields).forEach(function(collectionName) {
    var idField = idFields[collectionName];
    var ids = {};
    ensureArray_(state[collectionName]).forEach(function(record) { ids[String(record[idField] || '')] = true; });
    ensureArray_(collections[collectionName]).forEach(function(record) {
      var id = String(record && record[idField] || '');
      if (!id || ids[id]) throw new Error('RESTORE_CONFLICT: 復原資料與現有項目編號重複，尚未復原任何內容。請聯絡形印組長確認，避免混入錯誤紀錄。');
      ids[id] = true;
    });
  });

  Object.keys(idFields).forEach(function(collectionName) {
    var count = prependRestoredRecords_(state, collectionName, collections[collectionName], idFields[collectionName]);
    if (count > 0) {
      summary.collections[collectionName] = count;
      summary.restoredRecords += count;
    }
  });

  var snapshotMeta = snapshot.meta && typeof snapshot.meta === 'object' ? snapshot.meta : {};
  if (snapshotMeta.assignmentReminderLog && typeof snapshotMeta.assignmentReminderLog === 'object') {
    state.Meta = state.Meta && typeof state.Meta === 'object' ? state.Meta : {};
    var reminderLog = getAssignmentReminderLog_(state);
    Object.keys(snapshotMeta.assignmentReminderLog).forEach(function(key) {
      if (!reminderLog[key]) {
        reminderLog[key] = snapshotMeta.assignmentReminderLog[key];
      }
    });
    state.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY] = reminderLog;
  }

  return summary;
}

function removeDeferredDriveTrashItems_(driveFileIds) {
  var ids = ensureArray_(driveFileIds).map(function(fileId) {
    return String(fileId || '').trim();
  }).filter(function(fileId, index, list) {
    return fileId && list.indexOf(fileId) === index;
  });
  if (ids.length === 0) {
    return { removed: 0, pending: loadDeferredDriveTrashQueue_().length };
  }

  var idSet = {};
  ids.forEach(function(fileId) { idSet[fileId] = true; });
  var queue = loadDeferredDriveTrashQueue_();
  var remaining = queue.filter(function(item) {
    return !idSet[String(item && item.fileId || '').trim()];
  });
  saveDeferredDriveTrashQueue_(remaining);
  if (remaining.length === 0) {
    removeDeferredDriveTrashTriggers_();
  }
  return {
    removed: queue.length - remaining.length,
    pending: remaining.length
  };
}

function getManagedDriveFile_(fileId, restoring) {
  var state = loadState_();
  var authorized = ensureArray_(state.Recycle_Bin).some(function(entry) {
    if (restoring ? entry.Status !== 'restore_pending' : entry.Status !== 'deleted') return false;
    var collections = entry.Snapshot_JSON && entry.Snapshot_JSON.collections || {};
    return ['Files', 'Assignment_Submissions', 'Assignment_Resources', 'Design_Service_Orders'].some(function(name) {
      return collectDriveFileIdsFromRecords_(collections[name]).indexOf(fileId) >= 0;
    });
  });
  if (!authorized) throw new Error('附件歸屬未通過驗證，已保留檔案供管理者確認。');
  return getDriveFileInRoot_(fileId);
}

function getDriveFileInRoot_(fileId) {
  var file = DriveApp.getFileById(fileId);
  var rootId = String(getConfig_().driveRootFolderId || '');
  var pending = [file], visited = {}, budget = 100;
  while (pending.length && budget-- > 0) {
    var node = pending.pop();
    var parents = node.getParents();
    while (parents.hasNext()) {
      var folder = parents.next(), id = folder.getId();
      if (id === rootId) return file;
      if (!visited[id]) { visited[id] = true; pending.push(folder); }
    }
  }
  throw new Error('附件已移出系統資料夾，未自動更動。請管理者確認。');
}

function trashNewUploadAfterFailure_(driveResult) {
  // Only server-created upload results reach this compensating cleanup path.
  try {
    getDriveFileInRoot_(String(driveResult.fileId || '')).setTrashed(true);
  } catch (error) {
    Logger.log('New upload retained after failed cleanup: ' + error);
  }
}

function restoreDriveFiles_(driveFileIds) {
  var ids = ensureArray_(driveFileIds).map(function(fileId) {
    return String(fileId || '').trim();
  }).filter(function(fileId, index, list) {
    return fileId && list.indexOf(fileId) === index;
  });
  var summary = { requested: ids.length, restored: 0, failed: 0, failedIds: [] };
  ids.forEach(function(fileId) {
    try {
      getManagedDriveFile_(fileId, true).setTrashed(false);
      summary.restored += 1;
    } catch (error) {
      summary.failed += 1;
      summary.failedIds.push(fileId);
      console.warn('Unable to restore Drive file from trash: ' + fileId + ' / ' + String(error && error.message || error));
    }
  });
  return summary;
}

function purgeExpiredRecycleBinEntries_(state) {
  var now = new Date().getTime();
  var removed = 0;
  state.Recycle_Bin = ensureArray_(state.Recycle_Bin).filter(function(entry) {
    var expiresAt = parseConfiguredDateTime_(entry && entry.Expires_At);
    var isExpired = entry.Status !== 'restore_pending' && expiresAt && expiresAt.getTime() < now;
    if (isExpired) removed += 1;
    return !isExpired;
  });
  return { removed: removed, changed: removed > 0 };
}

function handleRestoreRecycleBinItem_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);
  var recycleId = String(payload && payload.recycleId || '').trim();
  if (!recycleId) {
    throw new Error('restoreRecycleBinItem requires `recycleId`.');
  }

  var recycleEntry = ensureArray_(previousState.Recycle_Bin).find(function(entry) {
    return String(entry && entry.Recycle_ID || '') === recycleId;
  });
  if (!recycleEntry) {
    throw new Error('NOT_FOUND: 找不到這筆回收桶資料。');
  }
  if (['deleted', 'restore_pending'].indexOf(String(recycleEntry.Status || '')) < 0) {
    throw new Error('這筆資料已經復原，或不再可復原。');
  }

  var expiryDate = parseConfiguredDateTime_(recycleEntry.Expires_At);
  if (recycleEntry.Status === 'deleted' && expiryDate && expiryDate.getTime() < new Date().getTime()) {
    throw new Error('這筆回收桶資料已超過 30 天保留期限，無法復原。');
  }

  var nextState = cloneObject_(previousState);
  var nextEntry = ensureArray_(nextState.Recycle_Bin).find(function(entry) {
    return String(entry && entry.Recycle_ID || '') === recycleId;
  });
  var restoreSummary = nextEntry.Status === 'restore_pending' ? { restoredRecords: 0, collections: {} }
    : restoreRecycleBinSnapshot_(nextState, nextEntry);
  nextEntry.Status = 'restore_pending';
  nextEntry.Restored_At = nowString_();
  nextEntry.Restored_By_User_ID = String(actor.User_ID || '');

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false,
    preserveAssignmentResourceState: false,
    preserveCalendarEventState: false,
    preserveWorkItemState: false,
    preserveRecycleBinState: false
  });

  var queueSummary = removeDeferredDriveTrashItems_(nextEntry.Drive_File_IDs);
  var pendingIds = nextEntry.Snapshot_JSON.pendingRestoreIds || nextEntry.Drive_File_IDs;
  var driveRestoreSummary = restoreDriveFiles_(pendingIds);
  nextEntry.Snapshot_JSON.pendingRestoreIds = driveRestoreSummary.failed
    ? (driveRestoreSummary.failedIds || pendingIds) : [];
  nextEntry.Status = driveRestoreSummary.failed ? 'restore_pending' : 'restored';
  persistState_(nextState, {
    existingState: loadState_(), preserveDesignServiceState: false,
    preserveAssignmentResourceState: false, preserveCalendarEventState: false,
    preserveWorkItemState: false, preserveRecycleBinState: false
  });
  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(actor, '從回收桶復原資料', '已復原「' + String(nextEntry.Title || recycleId) + '」。', 'recycle-bin', recycleId, 'normal', {
      source: 'restoreRecycleBinItem',
      entityType: nextEntry.Entity_Type,
      entityId: nextEntry.Entity_ID,
      restoredRecords: restoreSummary.restoredRecords,
      driveFileCount: ensureArray_(nextEntry.Drive_File_IDs).length,
      driveFilesRestored: driveRestoreSummary.restored,
      driveFilesFailed: driveRestoreSummary.failed,
      deferredTrashCancelled: queueSummary.removed
    })
  ]);

  return buildClientStateResultForUser_(savedState, actor, {
    restoredRecycleBinItem: nextEntry,
    restoreSummary: restoreSummary,
    driveRestoreSummary: driveRestoreSummary
  });
}

// Move only the original files recorded for the deleted stage into Drive trash.
// A missing file or insufficient Drive permission must not undo the spreadsheet
// deletion, so failures are reported in the response instead of being thrown.
function trashDriveFiles_(driveFileIds) {
  var ids = ensureArray_(driveFileIds).map(function(fileId) {
    return String(fileId || '').trim();
  }).filter(function(fileId, index, list) {
    return fileId && list.indexOf(fileId) === index;
  });
  var summary = {
    requested: ids.length,
    trashed: 0,
    failed: 0
  };

  ids.forEach(function(fileId) {
    try {
      getManagedDriveFile_(fileId, false).setTrashed(true);
      summary.trashed += 1;
    } catch (error) {
      summary.failed += 1;
      console.warn('Unable to move Drive file to trash: ' + fileId + ' / ' + String(error && error.message || error));
    }
  });

  return summary;
}

// Queue Drive cleanup outside the user-facing spreadsheet transaction. The
// Apps Script Drive service can occasionally take much longer than the sheet
// write, especially for large uploaded files or files with inherited sharing.
function enqueueDeferredDriveTrash_(driveFileIds) {
  var ids = ensureArray_(driveFileIds).map(function(fileId) {
    return String(fileId || '').trim();
  }).filter(function(fileId, index, list) {
    return fileId && list.indexOf(fileId) === index;
  });

  if (ids.length === 0) {
    return {
      requested: 0,
      trashed: 0,
      failed: 0,
      pending: 0,
      queued: 0,
      status: 'completed'
    };
  }

  var queue = loadDeferredDriveTrashQueue_();
  var queuedIds = {};
  queue.forEach(function(item) {
    queuedIds[String(item.fileId || '').trim()] = true;
  });

  var addedCount = 0;
  ids.forEach(function(fileId) {
    if (queuedIds[fileId]) return;
    queue.push({
      fileId: fileId,
      attempts: 0,
      nextAttemptAtMillis: 0,
      queuedAt: Date.now()
    });
    queuedIds[fileId] = true;
    addedCount += 1;
  });

  try {
    saveDeferredDriveTrashQueue_(queue);
  } catch (error) {
    console.warn('Unable to persist deferred Drive trash queue: ' + String(error && error.message || error));
    return {
      requested: ids.length,
      trashed: 0,
      failed: ids.length,
      pending: 0,
      queued: 0,
      status: 'failed',
      triggerScheduled: false,
      triggerError: String(error && error.message || error)
    };
  }
  var triggerInfo = ensureDeferredDriveTrashTrigger_();
  return {
    requested: ids.length,
    trashed: 0,
    failed: 0,
    pending: ids.length,
    queued: addedCount,
    status: 'queued',
    triggerScheduled: triggerInfo.scheduled === true,
    triggerError: triggerInfo.error || ''
  };
}

function loadDeferredDriveTrashQueue_() {
  var raw = PropertiesService.getScriptProperties().getProperty(DEFERRED_DRIVE_TRASH_QUEUE_PROPERTY);
  if (!raw) return [];

  try {
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(function(item) {
      return {
        fileId: String(item && item.fileId || '').trim(),
        attempts: Math.max(0, Number(item && item.attempts || 0)),
        nextAttemptAtMillis: Math.max(0, Number(item && item.nextAttemptAtMillis || 0)),
        queuedAt: Math.max(0, Number(item && item.queuedAt || 0)),
        lastError: String(item && item.lastError || '').slice(0, 500)
      };
    }).filter(function(item, index, list) {
      return item.fileId && list.findIndex(function(candidate) {
        return candidate.fileId === item.fileId;
      }) === index;
    });
  } catch (error) {
    console.warn('Unable to parse deferred Drive trash queue: ' + String(error && error.message || error));
    return [];
  }
}

function saveDeferredDriveTrashQueue_(queue) {
  var props = PropertiesService.getScriptProperties();
  var normalizedQueue = ensureArray_(queue).filter(function(item) {
    return item && String(item.fileId || '').trim();
  });

  if (normalizedQueue.length === 0) {
    props.deleteProperty(DEFERRED_DRIVE_TRASH_QUEUE_PROPERTY);
    return;
  }

  props.setProperty(DEFERRED_DRIVE_TRASH_QUEUE_PROPERTY, JSON.stringify(normalizedQueue));
}

function ensureDeferredDriveTrashTrigger_() {
  var existing = listDeferredDriveTrashTriggers_();
  if (existing.length > 0) {
    return {
      scheduled: true,
      created: false,
      triggers: existing
    };
  }

  try {
    var trigger = ScriptApp.newTrigger(DEFERRED_DRIVE_TRASH_TRIGGER_HANDLER)
      .timeBased()
      .after(1000)
      .create();
    return {
      scheduled: true,
      created: true,
      triggerId: trigger.getUniqueId(),
      triggers: listDeferredDriveTrashTriggers_()
    };
  } catch (error) {
    console.warn('Unable to schedule deferred Drive trash cleanup: ' + String(error && error.message || error));
    return {
      scheduled: false,
      created: false,
      triggers: [],
      error: String(error && error.message || error)
    };
  }
}

function listDeferredDriveTrashTriggers_() {
  return ScriptApp.getProjectTriggers().filter(function(trigger) {
    return [DEFERRED_DRIVE_TRASH_TRIGGER_HANDLER, 'runDeferredDriveTrashQueue'].indexOf(String(trigger.getHandlerFunction() || '')) >= 0;
  });
}

function removeDeferredDriveTrashTriggers_() {
  listDeferredDriveTrashTriggers_().forEach(function(trigger) {
    try {
      ScriptApp.deleteTrigger(trigger);
    } catch (error) {
      console.warn('Unable to remove deferred Drive trash trigger: ' + String(error && error.message || error));
    }
  });
}

function scheduleDeferredDriveTrashRetry_() {
  try {
    var trigger = ScriptApp.newTrigger(DEFERRED_DRIVE_TRASH_TRIGGER_HANDLER)
      .timeBased()
      .after(DEFERRED_DRIVE_TRASH_RETRY_DELAY_MILLIS)
      .create();
    return {
      scheduled: true,
      triggerId: trigger.getUniqueId()
    };
  } catch (error) {
    console.warn('Unable to schedule deferred Drive trash retry: ' + String(error && error.message || error));
    return {
      scheduled: false,
      error: String(error && error.message || error)
    };
  }
}

function runDeferredDriveTrashQueue_() {
  return withLock_(function() {
    return processDeferredDriveTrashQueue_();
  });
}

function processDeferredDriveTrashQueue_() {
  var queue = loadDeferredDriveTrashQueue_();
  var summary = {
    ok: true,
    attempted: 0,
    trashed: 0,
    failed: 0,
    retrying: 0,
    pending: queue.length
  };

  if (queue.length === 0) {
    removeDeferredDriveTrashTriggers_();
    return summary;
  }

  var now = Date.now();
  var processed = 0;
  var remaining = [];
  queue.forEach(function(item) {
    if (processed >= DEFERRED_DRIVE_TRASH_MAX_ITEMS_PER_RUN
        || Number(item.nextAttemptAtMillis || 0) > now) {
      remaining.push(item);
      return;
    }

    processed += 1;
    summary.attempted += 1;
    var result = trashDriveFiles_([item.fileId]);
    if (result.trashed > 0) {
      summary.trashed += result.trashed;
      return;
    }

    item.attempts = Number(item.attempts || 0) + 1;
    item.lastError = 'Drive 檔案移入垃圾桶失敗。';
    if (item.attempts >= DEFERRED_DRIVE_TRASH_MAX_ATTEMPTS) {
      summary.failed += 1;
      return;
    }

    item.nextAttemptAtMillis = now + DEFERRED_DRIVE_TRASH_RETRY_DELAY_MILLIS;
    summary.retrying += 1;
    remaining.push(item);
  });

  saveDeferredDriveTrashQueue_(remaining);
  summary.pending = remaining.length;
  if (remaining.length === 0) {
    removeDeferredDriveTrashTriggers_();
  } else if (listAssignmentReminderTriggers_().length === 0
      && listDeferredDriveTrashTriggers_().length <= 1) {
    // The one-shot trigger that invoked this run will disappear after it
    // completes, so create a delayed retry when no hourly reminder trigger is
    // available to pick up the queue.
    scheduleDeferredDriveTrashRetry_();
  }
  return summary;
}

function handleGetActivityLogs_(payload) {
  var viewer = requireCatalogStaff_(payload).actor;
  if (!isShapePrintUser_(viewer)) {
    throw new Error('FORBIDDEN: 操作紀錄僅限形印組查看。');
  }
  var requestedLimit = Number(payload && payload.limit || 100);
  var limit = Math.max(1, Math.min(200, isNaN(requestedLimit) ? 100 : requestedLimit));
  return { logs: loadActivityLogs_().slice(0, limit) };
}

function loadPasswordResetTokens_() {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  return readTable_(spreadsheet, 'Password_Reset_Tokens').map(function(record) {
    return normalizePasswordResetTokenRecord_(record);
  });
}

function persistPasswordResetTokens_(records) {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  var normalizedRecords = ensureArray_(records).map(function(record) {
    return normalizePasswordResetTokenRecord_(record);
  }).sort(function(a, b) {
    return Number(b.Requested_At_Millis || 0) - Number(a.Requested_At_Millis || 0);
  });

  writeTable_(spreadsheet, 'Password_Reset_Tokens', normalizedRecords);
}

function normalizeShapePrintInviteRecord_(record) {
  var next = cloneObject_(record || {});
  next.Invite_ID = String(next.Invite_ID || '');
  next.Token_Hash = String(next.Token_Hash || '');
  next.Invitee_Email = normalizeEmail_(next.Invitee_Email);
  next.Invitee_Name = String(next.Invitee_Name || '').trim();
  next.Created_By_User_ID = String(next.Created_By_User_ID || '');
  next.Created_By_Name = String(next.Created_By_Name || '');
  next.Created_At = String(next.Created_At || '');
  next.Expires_At = String(next.Expires_At || '');
  next.Status = String(next.Status || 'active').toLowerCase();
  next.Consumed_At = String(next.Consumed_At || '');
  next.Consumed_By_User_ID = String(next.Consumed_By_User_ID || '');
  next.Revoked_At = String(next.Revoked_At || '');
  next.Created_At_Millis = Number(next.Created_At_Millis || 0);
  next.Expires_At_Millis = Number(next.Expires_At_Millis || 0);

  if (!Number.isFinite(next.Created_At_Millis) || next.Created_At_Millis < 0) {
    next.Created_At_Millis = 0;
  }
  if (!Number.isFinite(next.Expires_At_Millis) || next.Expires_At_Millis < 0) {
    next.Expires_At_Millis = 0;
  }

  return next;
}

function loadShapePrintInvites_() {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  return readTable_(spreadsheet, 'Shape_Print_Invites').map(function(record) {
    return normalizeShapePrintInviteRecord_(record);
  });
}

function persistShapePrintInvites_(records) {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  var normalizedRecords = ensureArray_(records).map(function(record) {
    return normalizeShapePrintInviteRecord_(record);
  }).sort(function(a, b) {
    return Number(b.Created_At_Millis || 0) - Number(a.Created_At_Millis || 0);
  });
  writeTable_(spreadsheet, 'Shape_Print_Invites', normalizedRecords);
}

function cleanupShapePrintInvites_(records) {
  var now = Date.now();
  var changed = false;

  ensureArray_(records).forEach(function(record) {
    normalizeShapePrintInviteRecord_(record);
    if (record.Status === 'active'
      && Number(record.Expires_At_Millis || 0) > 0
      && Number(record.Expires_At_Millis || 0) <= now) {
      record.Status = 'expired';
      changed = true;
    }
  });

  return changed;
}

function getActiveShapePrintInvite_(records, rawToken) {
  var tokenHash = hashShapePrintInviteToken_(rawToken);
  return ensureArray_(records).find(function(record) {
    return String(record.Token_Hash || '') === tokenHash
      && String(record.Status || '') === 'active';
  }) || null;
}

function hashShapePrintInviteToken_(token) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(token || ''),
    Utilities.Charset.UTF_8
  );
  return Utilities.base64EncodeWebSafe(digest);
}

function generateShapePrintInviteToken_() {
  var raw = [
    Utilities.getUuid(),
    Utilities.getUuid(),
    String(new Date().getTime())
  ].join('|');
  return Utilities.base64EncodeWebSafe(raw).replace(/=+$/g, '');
}

function buildShapePrintInviteUrl_(rawToken) {
  var baseUrl = String(getConfig_().frontendBaseUrl || '').trim();
  if (!baseUrl) {
    throw new Error('尚未設定前端網址，暫時無法建立形印組邀請連結。');
  }

  var hashIndex = baseUrl.indexOf('#');
  var hashPart = hashIndex >= 0 ? baseUrl.slice(hashIndex) : '';
  var resolvedBaseUrl = hashIndex >= 0 ? baseUrl.slice(0, hashIndex) : baseUrl;
  var separator = resolvedBaseUrl.indexOf('?') >= 0 ? '&' : '?';
  return resolvedBaseUrl + separator + 'shapePrintInvite=' + encodeURIComponent(rawToken) + hashPart;
}

function maskInviteEmail_(email) {
  var normalized = normalizeEmail_(email);
  var parts = normalized.split('@');
  if (parts.length !== 2) return normalized;
  var local = parts[0];
  var safeLocal = local.length <= 2
    ? local.charAt(0) + '*'
    : local.slice(0, 2) + '***';
  return safeLocal + '@' + parts[1];
}

function buildShapePrintInviteSummary_(record, options) {
  options = options || {};
  var normalized = normalizeShapePrintInviteRecord_(record);
  return {
    inviteId: normalized.Invite_ID,
    inviteeName: normalized.Invitee_Name,
    inviteeEmail: options.includeEmail === true ? normalized.Invitee_Email : '',
    inviteeEmailHint: maskInviteEmail_(normalized.Invitee_Email),
    createdByName: normalized.Created_By_Name,
    createdAt: normalized.Created_At,
    expiresAt: normalized.Expires_At,
    status: normalized.Status,
    consumedAt: normalized.Consumed_At,
    revokedAt: normalized.Revoked_At
  };
}

function ensureShapePrintTeam_(state) {
  var team = ensureArray_(state.Teams).find(function(item) {
    return String(item.Team_ID || '') === SHAPE_PRINT_TEAM_ID;
  }) || null;
  if (team) return team;

  team = {
    Team_ID: SHAPE_PRINT_TEAM_ID,
    Team_Name: '形印籌備組',
    Invite_Code: 'ADMINONLY'
  };
  state.Teams.unshift(team);
  return team;
}

function writeStateTables_(spreadsheet, state, previousState, additionalTables) {
  var tables = {};
  WORKSPACE_TABLES.forEach(function(name) {
    if (name !== 'Meta' && (!previousState || JSON.stringify(state[name]) !== JSON.stringify(previousState[name]))) {
      tables[name] = state[name];
    }
  });
  if (!previousState || JSON.stringify(state.Meta) !== JSON.stringify(previousState.Meta)) {
    tables.Meta = Object.keys(state.Meta || {}).sort().map(function(key) {
      return { Key: key, Value: state.Meta[key] };
    });
  }
  Object.keys(additionalTables || {}).forEach(function(name) {
    if (!TABLE_SCHEMAS[name]) throw new Error('Unknown data table: ' + name);
    tables[name] = additionalTables[name];
  });
  commitTablesAtomically_(spreadsheet, tables);
  if (lockedWorkspace_) lockedWorkspace_.snapshot = JSON.stringify(state);
  cacheState_(state);
}

function buildClientStateResult_(state, extraData) {
  var result = cloneObject_(extraData || {});
  var safeState = sanitizeStateForClient_(state);
  result.state = safeState;
  result.heatmap = buildHeatmapStats_(safeState);
  return result;
}

function sanitizeStateForClient_(state) {
  var safeState = cloneObject_(state);
  safeState = normalizeState_(safeState);
  safeState.Users = safeState.Users.map(function(user) {
    return sanitizeUserRecord_(user);
  });
  return safeState;
}

function sanitizeUserRecord_(user) {
  var safeUser = cloneObject_(user);
  safeUser.Password = '';
  return safeUser;
}

function loadAuthSessions_() {
  var rows = lockedWorkspace_ && lockedWorkspace_.rows.Auth_Sessions;
  var records = rows ? tableValuesToRecords_('Auth_Sessions', rows)
    : readTable_(SpreadsheetApp.openById(getConfig_().spreadsheetId), 'Auth_Sessions');
  return records.map(normalizeAuthSessionRecord_);
}

function persistAuthSessions_(records) {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  var normalized = ensureArray_(records).map(function(record) {
    return normalizeAuthSessionRecord_(record);
  }).filter(function(record) {
    return record.Session_ID && record.Token_Hash;
  });
  writeTable_(spreadsheet, 'Auth_Sessions', normalized);
}

function loadLoginUser_(email, includeSessions) {
  var accounts = loadLiveAccounts_(includeSessions);
  return findUserByEmail_(accounts.Users, email);
}

function upgradeLegacyLoginPassword_(user, password) {
  var config = getConfig_();
  var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
  var users = lockedWorkspace_ && lockedWorkspace_.rows.Users
    ? tableValuesToRecords_('Users', lockedWorkspace_.rows.Users) : readTable_(spreadsheet, 'Users');
  var storedUser = findUserByEmail_(users, user && user.Email);

  if (!storedUser) {
    throw new Error('無效的帳號或密碼。');
  }

  if (!isPasswordHash_(storedUser.Password)) {
    storedUser.Password = hashPassword_(password);
    writeTable_(spreadsheet, 'Users', users);
  }

  return storedUser;
}

function normalizeAuthSessionRecord_(record) {
  if (!record || typeof record !== 'object') {
    record = {};
  }
  record.Session_ID = String(record.Session_ID || '');
  record.User_ID = String(record.User_ID || '');
  record.Token_Hash = String(record.Token_Hash || '');
  record.Created_At = String(record.Created_At || '');
  record.Expires_At = String(record.Expires_At || '');
  record.Last_Seen_At = String(record.Last_Seen_At || '');
  record.Revoked_At = String(record.Revoked_At || '');
  record.Expires_At_Millis = Number(record.Expires_At_Millis || 0);
  return record;
}

function hashSessionToken_(token) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(token || ''),
    Utilities.Charset.UTF_8
  );
  return Utilities.base64EncodeWebSafe(digest);
}

function cleanupAuthSessions_(records) {
  var cutoff = Date.now() - (7 * 24 * 60 * 60 * 1000);
  return ensureArray_(records).filter(function(record) {
    var expiresAt = Number(record.Expires_At_Millis || 0);
    return expiresAt === 0 || expiresAt >= cutoff;
  });
}

function issueSession_(user) {
  if (!isShapePrintUser_(user)) assertLegacyTeamWorkspaceOpen_();
  var sessions = cleanupAuthSessions_(loadAuthSessions_());
  var now = new Date();
  var expiresAt = new Date(now.getTime() + (AUTH_SESSION_TTL_HOURS * 60 * 60 * 1000));
  var rawToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  var activeSessions = sessions.filter(function(session) {
    return session.User_ID === String(user.User_ID || '')
      && !session.Revoked_At
      && Number(session.Expires_At_Millis || 0) > now.getTime();
  }).sort(function(a, b) {
    return Number(a.Expires_At_Millis || 0) - Number(b.Expires_At_Millis || 0);
  });

  while (activeSessions.length >= AUTH_SESSION_MAX_PER_USER) {
    var oldest = activeSessions.shift();
    oldest.Revoked_At = formatDateTime_(now);
  }

  sessions.push(normalizeAuthSessionRecord_({
    Session_ID: generateSequentialId_('SES', sessions, 'Session_ID'),
    User_ID: String(user.User_ID || ''),
    Token_Hash: hashSessionToken_(rawToken),
    Created_At: formatDateTime_(now),
    Expires_At: formatDateTime_(expiresAt),
    Last_Seen_At: formatDateTime_(now),
    Revoked_At: '',
    Expires_At_Millis: expiresAt.getTime()
  }));
  persistAuthSessions_(sessions);

  return {
    token: rawToken,
    expiresAt: formatDateTime_(expiresAt)
  };
}

function requireSessionContext_(state, payload, allowedRoles, liveSessions) {
  var rawToken = String(payload && payload.sessionToken || '').trim();
  if (!rawToken) {
    throw new Error('AUTH_REQUIRED: 請重新登入後再繼續。');
  }

  var tokenHash = hashSessionToken_(rawToken);
  var now = Date.now();
  var sessions = cleanupAuthSessions_(liveSessions === undefined ? loadAuthSessions_() : liveSessions);
  var session = sessions.find(function(item) {
    return item.Token_Hash === tokenHash
      && !item.Revoked_At
      && Number(item.Expires_At_Millis || 0) > now;
  }) || null;
  if (!session) {
    throw new Error('AUTH_EXPIRED: 登入狀態已過期，請重新登入。');
  }

  var user = ensureArray_(state && state.Users).find(function(item) {
    return String(item.User_ID || '') === session.User_ID;
  }) || null;
  if (!user || String(user.Status || '') !== 'Active') {
    throw new Error('AUTH_EXPIRED: 帳號目前無法使用，請重新登入。');
  }
  if (!isShapePrintUser_(user)) assertLegacyTeamWorkspaceOpen_();
  if (ensureArray_(allowedRoles).length > 0 && ensureArray_(allowedRoles).indexOf(String(user.Role || '')) === -1) {
    throw new Error('FORBIDDEN: 你沒有執行這項操作的權限。');
  }

  return { user: user, session: session };
}

function requireSessionUser_(state, payload, allowedRoles, liveSessions) {
  return requireSessionContext_(state, payload, allowedRoles, liveSessions).user;
}

function handleLogoutSession_(payload) {
  var rawToken = String(payload && payload.sessionToken || '').trim();
  if (!rawToken) return { revoked: false };
  var tokenHash = hashSessionToken_(rawToken);
  var sessions = loadAuthSessions_();
  var changed = false;
  sessions.forEach(function(session) {
    if (session.Token_Hash === tokenHash && !session.Revoked_At) {
      session.Revoked_At = nowString_();
      changed = true;
    }
  });
  if (changed) persistAuthSessions_(sessions);
  return { revoked: changed };
}

function revokeAllSessionsForUser_(userId) {
  var targetUserId = String(userId || '').trim();
  if (!targetUserId) return;
  var sessions = loadAuthSessions_();
  var changed = false;
  sessions.forEach(function(session) {
    if (session.User_ID === targetUserId && !session.Revoked_At) {
      session.Revoked_At = nowString_();
      changed = true;
    }
  });
  if (changed) persistAuthSessions_(sessions);
}

function requireStudentUploadActor_(state, payload) {
  var actor = requireSessionUser_(state, payload);
  assertLegacyTeamWorkspaceOpen_();
  if (!hasStudentTeamForUser_(actor)) {
    throw new Error('FORBIDDEN: 只有已加入正式小組的帳號可以上傳檔案。');
  }
  var requestedTeamId = String(payload && payload.teamId || '').trim();
  if (requestedTeamId && requestedTeamId !== String(actor.Team_ID || '')) {
    throw new Error('FORBIDDEN: 不可替其他小組上傳檔案。');
  }
  return actor;
}

function isAssignmentVisibleToTeam_(state, assignment, teamId) {
  return getAssignmentTargetTeamIds_(state, assignment).indexOf(String(teamId || '')) >= 0;
}

function filterStateForUser_(state, user) {
  var safeState = sanitizeStateForClient_(state);
  if (isShapePrintUser_(user)) {
    safeState.Meta = { State_Revision: getStateRevision_(state) };
    if (String(user.Role || '') === 'SuperAdmin' && state.Meta && state.Meta.ProjectBusinessDataReset && state.Meta.ProjectBusinessDataReset.Completed_At) {
      safeState.Meta.ProjectBusinessDataReset = {
        Completed_At: String(state.Meta.ProjectBusinessDataReset.Completed_At || '')
      };
    }
    return safeState;
  }

  var teamId = String(user.Team_ID || '');
  var visibleAssignments = safeState.Assignments.filter(function(assignment) {
    return isAssignmentVisibleToTeam_(state, assignment, teamId);
  });
  var visibleAssignmentIds = {};
  visibleAssignments.forEach(function(assignment) {
    visibleAssignmentIds[String(assignment.Assignment_ID || '')] = true;
    if (String(assignment.Target_Mode || '') === 'selected') {
      assignment.Target_Team_IDs = [teamId];
    }
  });

  safeState.Users = safeState.Users.filter(function(item) {
    return String(item.Team_ID || '') === teamId;
  });
  safeState.Teams = safeState.Teams.filter(function(item) {
    return String(item.Team_ID || '') === teamId;
  });
  safeState.Config_Stages = safeState.Config_Stages.map(function(stage) {
    stage.Budget_Allocated = 0;
    return stage;
  });
  // 發包品項屬形印組內部管理資料，不回傳給一般畢製小組帳號。
  safeState.Purchase_Items = [];
  safeState.Assignments = visibleAssignments;
  safeState.Assignment_Resources = safeState.Assignment_Resources.filter(function(resource) {
    return visibleAssignmentIds[String(resource.Assignment_ID || '')];
  });
  safeState.Assignment_Submissions = safeState.Assignment_Submissions.filter(function(item) {
    return String(item.Team_ID || '') === teamId;
  });
  safeState.Files = safeState.Files.filter(function(item) {
    return String(item.Team_ID || '') === teamId;
  });
  safeState.Notifications = safeState.Notifications.filter(function(item) {
    return String(item.User_ID || '') === String(user.User_ID || '');
  });
  safeState.Discussion_Comments = safeState.Discussion_Comments.filter(function(comment) {
    return String(comment.Team_ID || '') === teamId
      || (String(comment.Ref_Type || '') === 'assignment' && visibleAssignmentIds[String(comment.Ref_ID || '')]);
  });
  safeState.Design_Service_Settings = safeState.Design_Service_Settings.map(function(settings) {
    return {
      Settings_ID: settings.Settings_ID,
      Enabled: settings.Enabled === true,
      Updated_At: settings.Updated_At
    };
  });
  safeState.Design_Service_Orders = safeState.Design_Service_Orders.filter(function(order) {
    return String(order.Team_ID || '') === teamId;
  });
  // 工作事項是形印組內部協作資料，不提供給畢製小組帳號。
  safeState.Work_Items = [];
  // 工作行事曆是形印組內部排程，小組帳號不取得任何事件資料。
  safeState.Calendar_Events = [];
  // 回收桶內含其他小組與管理端的刪除快照，僅限形印組查看與復原。
  safeState.Recycle_Bin = [];
  safeState.Meta = { State_Revision: getStateRevision_(state) };
  return safeState;
}

function buildHeatmapSourceStateForUser_(state, user) {
  var sourceState = {
    Files: ensureArray_(state && state.Files),
    Purchase_Items: ensureArray_(state && state.Purchase_Items),
    Assignment_Submissions: ensureArray_(state && state.Assignment_Submissions)
  };

  if (isShapePrintUser_(user)) {
    return sourceState;
  }

  var teamId = String(user && user.Team_ID || '');
  sourceState.Files = sourceState.Files.filter(function(file) {
    return String(file && file.Team_ID || '') === teamId;
  });
  sourceState.Assignment_Submissions = sourceState.Assignment_Submissions.filter(function(submission) {
    return String(submission && submission.Team_ID || '') === teamId;
  });
  sourceState.Purchase_Items = [];
  return sourceState;
}

function buildClientStateResultForUser_(state, user, extraData, options) {
  options = options || {};
  var result = cloneObject_(extraData || {});
  var safeState = filterStateForUser_(state, user);
  result.state = safeState;
  result.currentUser = sanitizeUserRecord_(user);
  result.stateRevision = getStateRevision_(state);
  result.release = APP_RELEASE;
  Object.assign(result, getRegistrationOptionsPayload_(state));
  if (!clientBuildsHeatmap_ && options.includeHeatmap !== false) {
    result.heatmap = buildHeatmapStats_(buildHeatmapSourceStateForUser_(state, user));
  }
  return result;
}

function mergeSensitiveState_(nextState, existingState, options) {
  options = options || {};
  var usersById = {};
  var usersByEmail = {};
  var assignmentsById = {};

  ensureArray_(existingState && existingState.Users).forEach(function(user) {
    var normalizedEmail = normalizeEmail_(user.Email);
    if (user.User_ID) {
      usersById[String(user.User_ID)] = cloneObject_(user);
    }
    if (normalizedEmail) {
      usersByEmail[normalizedEmail] = cloneObject_(user);
    }
  });

  ensureArray_(existingState && existingState.Assignments).forEach(function(assignment) {
    if (!assignment || !assignment.Assignment_ID) return;
    assignmentsById[String(assignment.Assignment_ID)] = cloneObject_(assignment);
  });

  nextState.Users = ensureArray_(nextState.Users).map(function(user) {
    var nextUser = cloneObject_(user);
    var existingUser = usersById[String(nextUser.User_ID || '')] || usersByEmail[normalizeEmail_(nextUser.Email)] || null;
    var rawPassword = String(nextUser.Password || '');

    if (rawPassword) {
      nextUser.Password = isPasswordHash_(rawPassword) ? rawPassword : hashPassword_(rawPassword);
    } else if (existingUser && existingUser.Password) {
      nextUser.Password = String(existingUser.Password);
    } else {
      nextUser.Password = '';
    }

    if (!Object.prototype.hasOwnProperty.call(nextUser, 'Student_Role') && existingUser) {
      nextUser.Student_Role = String(existingUser.Student_Role || '');
    }

    return nextUser;
  });

  nextState.Assignments = ensureArray_(nextState.Assignments).map(function(assignment) {
    var nextAssignment = cloneObject_(assignment);
    var existingAssignment = assignmentsById[String(nextAssignment.Assignment_ID || '')] || null;

    nextAssignment.Notify_By_Email = nextAssignment.Notify_By_Email === true;
    nextAssignment.Email_Notification_Sent = nextAssignment.Email_Notification_Sent === true
      || Boolean(existingAssignment && existingAssignment.Email_Notification_Sent === true);
    nextAssignment.Email_Notification_Status = String(
      nextAssignment.Email_Notification_Status
        || (existingAssignment && existingAssignment.Email_Notification_Status)
        || (nextAssignment.Email_Notification_Sent ? '已寄送' : nextAssignment.Notify_By_Email ? '待寄送' : '未啟用')
    );
    nextAssignment.Email_Notification_Recipient_Count = Number(
      nextAssignment.Email_Notification_Recipient_Count
        || (existingAssignment && existingAssignment.Email_Notification_Recipient_Count)
        || 0
    );
    nextAssignment.Email_Notification_Sent_At = String(
      nextAssignment.Email_Notification_Sent_At
        || (existingAssignment && existingAssignment.Email_Notification_Sent_At)
        || ''
    );
    nextAssignment.Email_Notification_Last_Error = String(
      nextAssignment.Email_Notification_Last_Error
        || (existingAssignment && existingAssignment.Email_Notification_Last_Error)
        || ''
    );

    return nextAssignment;
  });

  // 代做案件只能透過專用 action 修改，避免舊版前端 saveState 把最新派案覆蓋掉。
  if (options.preserveDesignServiceState !== false) {
    nextState.Design_Service_Settings = cloneObject_(ensureArray_(existingState && existingState.Design_Service_Settings));
    nextState.Design_Service_Orders = cloneObject_(ensureArray_(existingState && existingState.Design_Service_Orders));
  } else {
    nextState.Design_Service_Settings = ensureArray_(nextState.Design_Service_Settings).map(function(settings) {
      return hydrateDesignServiceSettingsRecord_(settings);
    });
    nextState.Design_Service_Orders = ensureArray_(nextState.Design_Service_Orders).map(function(order) {
      return hydrateDesignServiceOrderRecord_(order);
    });
  }

  // 項目附件必須透過專用上傳／刪除 action 異動，避免其他頁面的舊快照
  // 在一般 saveState 時意外覆蓋掉已歸檔到 Google Drive 的資源紀錄。
  if (options.preserveAssignmentResourceState !== false) {
    nextState.Assignment_Resources = cloneObject_(ensureArray_(existingState && existingState.Assignment_Resources));
  } else {
    nextState.Assignment_Resources = ensureArray_(nextState.Assignment_Resources).map(function(resource) {
      return hydrateAssignmentResourceRecord_(resource);
    });
  }

  // 工作行事曆僅由專用 action 異動，避免一般 saveState 的舊快照覆蓋排程。
  if (options.preserveCalendarEventState !== false) {
    nextState.Calendar_Events = cloneObject_(ensureArray_(existingState && existingState.Calendar_Events));
  } else {
    nextState.Calendar_Events = ensureArray_(nextState.Calendar_Events).map(function(event) {
      return hydrateCalendarEventRecord_(event);
    });
  }

  // 工作事項只能由專用 action 異動，避免舊畫面快照覆蓋認養或指派結果。
  if (options.preserveWorkItemState !== false) {
    nextState.Work_Items = cloneObject_(ensureArray_(existingState && existingState.Work_Items));
  } else {
    nextState.Work_Items = ensureArray_(nextState.Work_Items).map(function(item) {
      return hydrateWorkItemRecord_(item);
    });
  }

  // 回收桶只能由專用刪除／復原 action 異動，避免舊版網頁快照覆蓋掉待復原資料。
  if (options.preserveRecycleBinState !== false) {
    nextState.Recycle_Bin = cloneObject_(ensureArray_(existingState && existingState.Recycle_Bin));
  } else {
    nextState.Recycle_Bin = ensureArray_(nextState.Recycle_Bin).map(function(entry) {
      return hydrateRecycleBinRecord_(entry);
    });
  }

  return nextState;
}

function ensureSheet_(spreadsheet, sheetName, headers) {
  var sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  var optionalColumns = TABLE_SCHEMAS[sheetName].optionalColumns || 0;
  if (optionalColumns && sheet.getMaxColumns() < headers.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  }
  var usedColumns = sheet.getLastColumn();
  var currentLastColumn = Math.max(usedColumns, headers.length);
  var currentHeaders = currentLastColumn > 0
    ? sheet.getRange(1, 1, 1, currentLastColumn).getValues()[0]
    : [];
  var shouldRewriteHeader = headers.some(function(header, index) {
    return String(currentHeaders[index] || '') !== header;
  });

  if (optionalColumns && shouldRewriteHeader) {
    var dataRows = Math.max(0, sheet.getLastRow() - 1);
    for (var i = headers.length - optionalColumns; i < Math.min(usedColumns, headers.length); i++) {
      if (currentHeaders[i] !== headers[i] && (currentHeaders[i] !== '' ||
        (dataRows && sheet.getRange(2, i + 1, dataRows, 1).getValues().some(function(row) { return row[0] !== ''; })))) {
        throw new Error('SYNC_NOT_CONFIRMED: 專刊資料表的新欄位位置已有資料，請聯絡管理者確認。');
      }
    }
  }
  if (shouldRewriteHeader) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }

  return sheet;
}

function readTable_(spreadsheet, sheetName) {
  var schema = TABLE_SCHEMAS[sheetName];
  var sheet = spreadsheet.getSheetByName(sheetName);
  var height = sheet && sheet.getLastRow();
  if (!height) {
    ensureSheet_(spreadsheet, sheetName, schema.headers);
    return [];
  }
  var values = sheet.getRange(1, 1, height, schema.headers.length).getValues();
  if (!values[0] || schema.headers.some(function(header, i) { return values[0][i] !== header; })) {
    throw new Error('SYNC_NOT_CONFIRMED: 雲端資料欄位需要確認，請聯絡管理者。');
  }
  if (lockedWorkspace_) lockedWorkspace_.rows[sheetName] = values;
  return tableValuesToRecords_(sheetName, values);
}

function tableValuesToRecords_(sheetName, values) {
  var schema = TABLE_SCHEMAS[sheetName];
  var headerRow = values[0].map(function(value) {
    return String(value || '').trim();
  });
  var rows = values.slice(1);
  var columns = schema.headers.map(function(header) { return headerRow.indexOf(header); });

  return rows.filter(function(row) {
    return row.some(function(cell) {
      return String(cell || '').trim() !== '';
    });
  }).map(function(row) {
    var record = {};
    schema.headers.forEach(function(header, i) {
      var index = columns[i];
      var rawValue = index >= 0 ? row[index] : '';
      record[header] = coerceValue_(rawValue, schema.types[header] || 'string');
    });
    return record;
  });
}

function writeTable_(spreadsheet, sheetName, records) {
  var tables = {};
  tables[sheetName] = records;
  commitTablesAtomically_(spreadsheet, tables);
}

// Sheets omits trailing empty cells. Group adjacent edits and bound fragmentation
// on bulk changes. Explicit empty rows clear the tail when records are removed.
function changedRowRanges_(existing, rows) {
  var ranges = [];
  var height = Math.max(existing.length, rows.length);
  for (var i = 0; i < height; i++) {
    var before = existing[i];
    if (before && rows[i] && rows[i].every(function(value, col) {
      return value === (before[col] == null ? '' : before[col]);
    })) continue;
    var last = ranges[ranges.length - 1];
    if (last && (last.end === i || ranges.length >= 32)) last.end = i + 1;
    else ranges.push({ start: i, end: i + 1 });
  }
  return ranges;
}

function invalidateWorkspaceCache_() {
  // A cache outage must not prevent an authoritative revision-checked write.
  try { CacheService.getScriptCache().remove(getStateCacheKey_()); } catch (ignoreCacheError) {}
}

function commitTablesAtomically_(spreadsheet, tables) {
  var requests = [];
  var changed = {};
  Object.keys(tables).forEach(function(name) {
    var schema = TABLE_SCHEMAS[name];
    if (!schema) throw new Error('Unknown data table: ' + name);
    var sheet = spreadsheet.getSheetByName(name);
    if (!sheet) throw new Error('請管理者先執行資料表初始化：' + name);
    var rows = [schema.headers].concat(ensureArray_(tables[name]).map(function(record) {
      return schema.headers.map(function(header) {
        return serializeValue_(record[header], schema.types[header] || 'string');
      });
    }));
    var width = schema.headers.length;
    var existing = lockedWorkspace_ && lockedWorkspace_.rows[name];
    var maxColumns;
    if (!existing) {
      maxColumns = sheet.getMaxColumns();
      existing = sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 1), Math.min(width, maxColumns)).getValues();
    }
    var ranges = changedRowRanges_(existing, rows);
    if (!ranges.length) return;
    changed[name] = rows;
    maxColumns = maxColumns || sheet.getMaxColumns();
    var maxRows = sheet.getMaxRows();
    var id = sheet.getSheetId();
    if (rows.length > maxRows) requests.push({ appendDimension: {
      sheetId: id, dimension: 'ROWS', length: rows.length - maxRows
    } });
    if (width > maxColumns) requests.push({ appendDimension: {
      sheetId: id, dimension: 'COLUMNS', length: width - maxColumns
    } });
    ranges.forEach(function(range) {
      var updates = [];
      for (var i = range.start; i < range.end; i++) {
        updates.push({ values: (rows[i] || new Array(width).fill('')).map(function(value) {
          if (value === '' || value === null || value === undefined) return {};
          var typed = {};
          typed[typeof value === 'boolean' ? 'boolValue' : typeof value === 'number' ? 'numberValue' : 'stringValue'] = value;
          return { userEnteredValue: typed };
        }) });
      }
      requests.push({ updateCells: {
        range: { sheetId: id, startRowIndex: range.start, endRowIndex: range.end,
          startColumnIndex: 0, endColumnIndex: width },
        fields: 'userEnteredValue', rows: updates
      } });
    });
  });
  if (!requests.length) return;
  SpreadsheetApp.flush();
  // On an ambiguous network result, the next read must consult Sheets, not old cache.
  if (Object.keys(changed).some(function(name) { return WORKSPACE_TABLES.indexOf(name) >= 0; })) {
    if (lockedWorkspace_) lockedWorkspace_.snapshot = null;
    invalidateWorkspaceCache_();
  }
  if (lockedWorkspace_) Object.keys(changed).forEach(function(name) { delete lockedWorkspace_.rows[name]; });
  var response = UrlFetchApp.fetch('https://sheets.googleapis.com/v4/spreadsheets/'
    + encodeURIComponent(spreadsheet.getId()) + ':batchUpdate', {
      method: 'post', contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      payload: JSON.stringify({ requests: requests }), muteHttpExceptions: true
    });
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) {
    throw buildSheetsSaveError_(response);
  }
  if (lockedWorkspace_) Object.assign(lockedWorkspace_.rows, changed);
}

function parseSheetsApiFailure_(response) {
  var error = {};
  try {
    error = JSON.parse(response.getContentText()).error || {};
  } catch (ignoreError) {}
  var reasons = ensureArray_(error.details).concat(ensureArray_(error.errors)).map(function(detail) {
    return String(detail && detail.reason || '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 80);
  }).filter(Boolean);
  return {
    status: String(error.status || '').replace(/[^A-Z_]/g, '').slice(0, 80),
    reason: reasons.join(',').slice(0, 160)
  };
}

function buildSheetsSaveError_(response) {
  var code = response.getResponseCode();
  var failure = parseSheetsApiFailure_(response);
  // Never log the request body: it may contain password hashes or reset records.
  Logger.log('SHEETS_WRITE_FAILED http=' + code + ' status=' + failure.status + ' reason=' + failure.reason);
  if (/SERVICE_DISABLED|accessNotConfigured/.test(failure.reason)) {
    return new Error('SAVE_SETUP_REQUIRED: 雲端儲存服務尚未完成設定，請聯絡形印組管理者。您的輸入仍保留。');
  }
  if (code === 429 || failure.status === 'RESOURCE_EXHAUSTED') {
    return new Error('SAVE_RATE_LIMITED: 雲端服務目前繁忙，請稍候再試。您的輸入仍保留。');
  }
  if (code === 401 || code === 403) {
    return new Error('SAVE_PERMISSION_DENIED: 雲端儲存權限需要管理者確認。您的輸入仍保留。');
  }
  return new Error('SAVE_NOT_CONFIRMED: 雲端未確認這次儲存，請保留頁面並重試。');
}

function readMetaSheet_(spreadsheet) {
  var rows = readTable_(spreadsheet, 'Meta');
  var meta = {};

  rows.forEach(function(row) {
    if (!row.Key) return;
    meta[row.Key] = row.Value;
  });

  return meta;
}

function writeMetaSheet_(spreadsheet, metaObject) {
  var rows = Object.keys(metaObject || {}).sort().map(function(key) {
    return {
      Key: key,
      Value: metaObject[key]
    };
  });

  writeTable_(spreadsheet, 'Meta', rows);
}

function coerceValue_(value, type) {
  if (type === 'number') {
    var numberValue = Number(value);
    return isNaN(numberValue) ? 0 : numberValue;
  }

  if (type === 'boolean') {
    if (value === true || value === false) return value;
    return String(value).toLowerCase() === 'true';
  }

  if (type === 'json') {
    if (value === '' || value === null || typeof value === 'undefined') {
      return null;
    }
    if (typeof value === 'object') {
      return value;
    }
    try {
      return JSON.parse(value);
    } catch (error) {
      return value;
    }
  }

  return value === null || typeof value === 'undefined' ? '' : String(value);
}

function serializeValue_(value, type) {
  if (type === 'number') {
    var numberValue = Number(value);
    return isNaN(numberValue) ? 0 : numberValue;
  }

  if (type === 'boolean') {
    return value === true;
  }

  if (type === 'json') {
    return JSON.stringify(value === undefined ? null : value);
  }

  return value === null || typeof value === 'undefined' ? '' : String(value);
}

function normalizeProjectStages_(stages) {
  var stageList = ensureArray_(stages);
  var sourceStage = stageList.find(function(stage) {
    return stage && stage.Is_Active === true;
  }) || stageList[0] || {};
  var budget = Number(sourceStage.Budget_Allocated);
  return [{
    Stage_ID: String(sourceStage.Stage_ID || PROJECT_FALLBACK_STAGE_ID),
    Stage_Name: PROJECT_DISPLAY_NAME,
    Budget_Allocated: isFinite(budget) && budget >= 0 ? budget : PROJECT_DEFAULT_BUDGET,
    Is_Active: true
  }];
}

function normalizeState_(state) {
  if (!state || typeof state !== 'object') {
    state = {};
  }

  state.Config_Stages = normalizeProjectStages_(state.Config_Stages);
  state.Users = ensureArray_(state.Users).map(function(user) {
    var nextUser = user && typeof user === 'object' ? user : {};
    var studentRole = String(nextUser.Student_Role || '');
    nextUser.Student_Role = studentRole === 'Leader' || studentRole === 'Member' ? studentRole : '';
    return nextUser;
  });
  state.Teams = ensureArray_(state.Teams);
  state.Purchase_Items = ensureArray_(state.Purchase_Items).map(function(item) {
    return hydratePurchaseItemRecord_(item);
  });
  state.Assignments = ensureArray_(state.Assignments).map(function(assignment) {
    return hydrateAssignmentRecord_(assignment);
  });
  state.Assignment_Resources = ensureArray_(state.Assignment_Resources).map(function(resource) {
    return hydrateAssignmentResourceRecord_(resource);
  });
  state.Assignment_Submissions = ensureArray_(state.Assignment_Submissions).map(function(submission) {
    return hydrateAssignmentSubmissionRecord_(submission);
  });
  state.Files = ensureArray_(state.Files);
  state.Notifications = ensureArray_(state.Notifications);
  state.Discussion_Comments = ensureArray_(state.Discussion_Comments);
  state.Design_Service_Settings = ensureArray_(state.Design_Service_Settings).map(function(settings) {
    return hydrateDesignServiceSettingsRecord_(settings);
  });
  state.Design_Service_Orders = ensureArray_(state.Design_Service_Orders).map(function(order) {
    return hydrateDesignServiceOrderRecord_(order);
  });
  state.Calendar_Events = ensureArray_(state.Calendar_Events).map(function(event) {
    return hydrateCalendarEventRecord_(event);
  });
  state.Work_Items = ensureArray_(state.Work_Items).map(function(item) {
    return hydrateWorkItemRecord_(item);
  });
  state.Recycle_Bin = ensureArray_(state.Recycle_Bin).map(function(entry) {
    return hydrateRecycleBinRecord_(entry);
  });
  state.Meta = state.Meta && typeof state.Meta === 'object' ? state.Meta : {};

  state.Files = state.Files.map(function(file) {
    return hydrateFileRecord_(file);
  });
  refreshFileVersionMetadata_(state.Files);

  state.Notifications = state.Notifications.map(function(notification) {
    return hydrateNotificationRecord_(notification);
  });
  state.Discussion_Comments = state.Discussion_Comments.map(function(comment) {
    return hydrateDiscussionCommentRecord_(comment);
  });

  if (state.Notifications.length > 0 && typeof state.Meta.NotificationSeeded === 'undefined') {
    state.Meta.NotificationSeeded = true;
  }

  return state;
}

function hydrateDesignServiceSettingsRecord_(settings) {
  if (!settings || typeof settings !== 'object') {
    settings = {};
  }

  settings.Settings_ID = String(settings.Settings_ID || 'SERVICE_DEFAULT');
  settings.Enabled = settings.Enabled === true;
  settings.Eligible_User_IDs = ensureArray_(settings.Eligible_User_IDs).map(function(userId) {
    return String(userId || '').trim();
  }).filter(function(userId, index, list) {
    return userId && list.indexOf(userId) === index;
  });
  settings.Updated_At = String(settings.Updated_At || '');
  settings.Updated_By_User_ID = String(settings.Updated_By_User_ID || '');

  return settings;
}

function hydrateDesignServiceOrderRecord_(order) {
  if (!order || typeof order !== 'object') {
    order = {};
  }

  order.Service_Order_ID = String(order.Service_Order_ID || '');
  order.Assignment_ID = String(order.Assignment_ID || '');
  order.Stage_ID = String(order.Stage_ID || '');
  order.Team_ID = String(order.Team_ID || '');
  order.Requested_By_User_ID = String(order.Requested_By_User_ID || '');
  order.Requested_At = String(order.Requested_At || '');
  order.Responsible_User_ID = String(order.Responsible_User_ID || '');
  order.Responsible_Name = String(order.Responsible_Name || '');
  order.Claimed_At = String(order.Claimed_At || '');
  order.Status = String(order.Status || '待接案');
  order.File_Name = String(order.File_Name || '');
  order.Google_Drive_URL = String(order.Google_Drive_URL || '');
  order.Drive_File_ID = String(order.Drive_File_ID || '');
  order.Drive_Folder_ID = String(order.Drive_Folder_ID || '');
  order.Submitted_At = String(order.Submitted_At || '');
  order.Reviewed_By_User_ID = String(order.Reviewed_By_User_ID || '');
  order.Reviewed_At = String(order.Reviewed_At || '');
  order.Review_Note = String(order.Review_Note || '');
  order.Updated_At = String(order.Updated_At || order.Requested_At || '');

  return order;
}

function hydratePurchaseItemRecord_(item) {
  if (!item || typeof item !== 'object') {
    item = {};
  }

  item.Item_ID = String(item.Item_ID || '');
  item.Stage_ID = String(item.Stage_ID || '');
  item.Item_Name = String(item.Item_Name || '');
  item.Vendor_Price = Number(item.Vendor_Price || 0);
  item.Quantity = Number(item.Quantity || 0);
  item.Created_At = String(item.Created_At || '');
  item.Subtotal = Number(item.Subtotal || item.Vendor_Price * item.Quantity || 0);

  return item;
}

function hydrateAssignmentRecord_(assignment) {
  if (!assignment || typeof assignment !== 'object') {
    assignment = {};
  }

  assignment.Assignment_ID = String(assignment.Assignment_ID || '');
  assignment.Stage_ID = String(assignment.Stage_ID || '');
  assignment.Title = String(assignment.Title || '');
  assignment.Body = String(assignment.Body || '');
  assignment.Guide_URL = String(assignment.Guide_URL || '').trim();
  assignment.Submission_Mode = String(assignment.Submission_Mode || 'file-text');
  assignment.Requirement_Text = String(assignment.Requirement_Text || '');
  assignment.Target_Mode = String(assignment.Target_Mode || (ensureArray_(assignment.Target_Team_IDs).length > 0 ? 'selected' : 'all'));
  assignment.Target_Team_IDs = ensureArray_(assignment.Target_Team_IDs).map(function(teamId) {
    return String(teamId || '').trim();
  }).filter(function(teamId) {
    return !!teamId;
  });
  assignment.Due_At = String(assignment.Due_At || '');
  assignment.Created_At = String(assignment.Created_At || nowString_());
  assignment.Created_By_User_ID = String(assignment.Created_By_User_ID || '');
  assignment.Status = String(assignment.Status || '進行中');
  assignment.Allow_ReSubmit = assignment.Allow_ReSubmit !== false;
  assignment.Notify_By_Email = assignment.Notify_By_Email === true;
  assignment.Email_Notification_Sent = assignment.Email_Notification_Sent === true;
  assignment.Email_Notification_Status = String(
    assignment.Email_Notification_Status
      || (assignment.Email_Notification_Sent ? '已寄送' : assignment.Notify_By_Email ? '待寄送' : '未啟用')
  );
  assignment.Email_Notification_Recipient_Count = Number(assignment.Email_Notification_Recipient_Count || 0);
  assignment.Email_Notification_Sent_At = String(assignment.Email_Notification_Sent_At || '');
  assignment.Email_Notification_Last_Error = String(assignment.Email_Notification_Last_Error || '');
  assignment.Display_Order = Number(assignment.Display_Order || 0);
  if (!isFinite(assignment.Display_Order) || assignment.Display_Order < 0) assignment.Display_Order = 0;

  return assignment;
}

// Keep equivalent to the browser parser; never accept arbitrary iframe HTML or hosts.
function getGoogleSlidesLink_(value) {
  var raw = String(value || '').trim();
  if (!raw || raw.length > 2048 || /[\s\\<>"']/.test(raw)) return null;
  var match = raw.match(/^https:\/\/docs\.google\.com\/presentation\/d\/(e\/)?([A-Za-z0-9_-]{10,200})(?:\/(pub|embed|edit|view|preview|present))?\/?(?:\?([^#]*))?(?:#(.*))?$/i);
  if (!match) return null;
  var published = Boolean(match[1]);
  var action = String(match[3] || '').toLowerCase();
  if (published ? !/^(pub|embed)$/.test(action) : action === 'pub') return null;
  var params = {};
  try {
    [match[4], match[5]].filter(Boolean).join('&').split('&').forEach(function(part) {
      var split = part.indexOf('=');
      if (split < 0) return;
      var key = decodeURIComponent(part.slice(0, split));
      if (key === 'slide' || key === 'resourcekey') params[key] = decodeURIComponent(part.slice(split + 1));
    });
  } catch (error) { return null; }
  var query = 'start=false&loop=false&delayms=3000';
  if (/^id\.[A-Za-z0-9_-]{1,160}$/.test(params.slide || '')) query += '&slide=' + encodeURIComponent(params.slide);
  if (/^[A-Za-z0-9_-]{1,200}$/.test(params.resourcekey || '')) query += '&resourcekey=' + encodeURIComponent(params.resourcekey);
  var base = 'https://docs.google.com/presentation/d/' + (published ? 'e/' : '') + match[2];
  return { url: base + (published ? '/pub?' : '/view?') + query, embedUrl: base + '/embed?' + query, published: published };
}

function normalizeAssignmentGuideUrl_(value) {
  var raw = String(value || '').trim();
  if (!raw) return '';
  var link = getGoogleSlidesLink_(raw);
  if (!link) throw new Error('請貼上有效的 Google 簡報分享或「發布到網路」連結，不要貼嵌入程式碼。');
  return link.url;
}

function hydrateAssignmentResourceRecord_(resource) {
  if (!resource || typeof resource !== 'object') {
    resource = {};
  }

  resource.Resource_ID = String(resource.Resource_ID || '');
  resource.Assignment_ID = String(resource.Assignment_ID || '');
  resource.File_Name = String(resource.File_Name || '');
  resource.Google_Drive_URL = String(resource.Google_Drive_URL || '');
  resource.Drive_File_ID = String(resource.Drive_File_ID || '');
  resource.Drive_Folder_ID = String(resource.Drive_Folder_ID || '');
  resource.Mime_Type = String(resource.Mime_Type || 'application/octet-stream');
  resource.File_Size = Number(resource.File_Size || 0);
  resource.Created_At = String(resource.Created_At || nowString_());
  resource.Created_By_User_ID = String(resource.Created_By_User_ID || '');

  return resource;
}

function getAssignmentSubmissionModeLabel_(mode) {
  var resolved = String(mode || 'file-text').trim();
  if (resolved === 'file') return '檔案';
  if (resolved === 'text') return '文字';
  return '檔案 + 文字';
}

function getAssignmentTargetTeamIds_(state, assignment) {
  var targetMode = String(assignment && assignment.Target_Mode || 'all');
  if (targetMode !== 'selected') {
    return ensureArray_(state && state.Teams).filter(function(team) {
      return String(team.Team_ID || '') !== 'T00';
    }).map(function(team) {
      return String(team.Team_ID || '').trim();
    }).filter(function(teamId) {
      return !!teamId;
    });
  }

  return ensureArray_(assignment && assignment.Target_Team_IDs).map(function(teamId) {
    return String(teamId || '').trim();
  }).filter(function(teamId) {
    return !!teamId;
  });
}

function getAssignmentTargetTeamLabels_(state, assignment) {
  var targetIds = getAssignmentTargetTeamIds_(state, assignment);
  if (targetIds.length === 0) {
    return '全體小組';
  }

  return targetIds.map(function(teamId) {
    var team = ensureArray_(state && state.Teams).find(function(item) {
      return String(item.Team_ID || '') === teamId;
    });
    return team ? String(team.Team_Name || teamId) : teamId;
  }).join('、');
}

function getAssignmentAnnouncementRecipients_(state, assignment) {
  var targetIds = getAssignmentTargetTeamIds_(state, assignment);
  var recipientsByEmail = {};

  ensureArray_(state && state.Users).forEach(function(user) {
    var email = normalizeEmail_(user.Email);
    if (!email) return;
    if (String(user.Status || '') !== 'Active') return;
    if (['Leader', 'Member'].indexOf(getStudentRoleForUser_(user)) === -1) return;
    if (targetIds.indexOf(String(user.Team_ID || '').trim()) === -1) return;
    recipientsByEmail[email] = user;
  });

  return Object.keys(recipientsByEmail).map(function(email) {
    return recipientsByEmail[email];
  });
}

function buildAssignmentAnnouncementEmailText_(user, assignment, stageName, targetLabel, frontendUrl) {
  var displayName = String(user && user.Name ? user.Name : '同學').trim() || '同學';
  var dueLabel = formatCompactDateTimeLabel_(assignment.Due_At || '') || '未設定';
  return [
    displayName + ' 您好，',
    '',
    '您所屬小組有一則新的繳交項目通知。',
    '',
    '項目標題：' + String(assignment.Title || ''),
    '會期：' + String(stageName || '未設定'),
    '適用對象：' + String(targetLabel || '全體小組'),
    '截止時間：' + dueLabel,
    '繳交形式：' + getAssignmentSubmissionModeLabel_(assignment.Submission_Mode),
    '允許重新繳交：' + (assignment.Allow_ReSubmit ? '是' : '否'),
    '',
    '項目說明：',
    String(assignment.Body || '（無）'),
    '',
    '繳交需求補充：',
    String(assignment.Requirement_Text || '（無）'),
    '',
    frontendUrl ? '請登入系統查看完整內容：' + frontendUrl : '請登入系統查看完整內容。',
    '',
    '畢展形印組管理系統'
  ].join('\n');
}

function buildAssignmentAnnouncementEmailHtml_(user, assignment, stageName, targetLabel, frontendUrl) {
  var displayName = String(user && user.Name ? user.Name : '同學').trim() || '同學';
  var dueLabel = formatCompactDateTimeLabel_(assignment.Due_At || '') || '未設定';
  var ctaHtml = frontendUrl
    ? '<p><a href="' + escapeHtml_(frontendUrl) + '" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#0066CC;color:#FFFFFF;text-decoration:none;font-weight:700;">前往系統查看</a></p>'
    : '';

  return [
    '<div style="font-family:Arial,\'PingFang TC\',\'Microsoft JhengHei\',sans-serif;line-height:1.7;color:#1D1D1F;">',
    '<p>' + escapeHtml_(displayName) + ' 您好，</p>',
    '<p>您所屬小組有一則新的繳交項目通知。</p>',
    '<div style="background:#F5F5F7;border:1px solid #E5E5EA;border-radius:16px;padding:16px;">',
    '<p style="margin:0 0 6px;"><strong>項目標題</strong>：' + escapeHtml_(assignment.Title || '') + '</p>',
    '<p style="margin:0 0 6px;"><strong>會期</strong>：' + escapeHtml_(stageName || '未設定') + '</p>',
    '<p style="margin:0 0 6px;"><strong>適用對象</strong>：' + escapeHtml_(targetLabel || '全體小組') + '</p>',
    '<p style="margin:0 0 6px;"><strong>截止時間</strong>：' + escapeHtml_(dueLabel) + '</p>',
    '<p style="margin:0 0 6px;"><strong>繳交形式</strong>：' + escapeHtml_(getAssignmentSubmissionModeLabel_(assignment.Submission_Mode)) + '</p>',
    '<p style="margin:0;"><strong>允許重新繳交</strong>：' + (assignment.Allow_ReSubmit ? '是' : '否') + '</p>',
    '</div>',
    '<div style="margin-top:16px;">',
    '<p style="margin:0 0 6px;font-weight:700;">項目說明</p>',
    '<p style="margin:0;color:#3A3A3C;white-space:pre-line;">' + escapeHtml_(assignment.Body || '（無）') + '</p>',
    '</div>',
    '<div style="margin-top:16px;">',
    '<p style="margin:0 0 6px;font-weight:700;">繳交需求補充</p>',
    '<p style="margin:0;color:#3A3A3C;white-space:pre-line;">' + escapeHtml_(assignment.Requirement_Text || '（無）') + '</p>',
    '</div>',
    '<div style="margin-top:20px;">' + ctaHtml + '</div>',
    '<p style="font-size:12px;color:#6E6E73;">若您無法使用按鈕，也可以直接前往系統查看完整內容。</p>',
    '<p style="margin-top:24px;">畢展形印組管理系統</p>',
    '</div>'
  ].join('');
}

function sendAssignmentAnnouncementEmail_(state, assignment) {
  if (!assignment || assignment.Notify_By_Email !== true || assignment.Email_Notification_Sent === true) {
    return false;
  }

  var recipients = getAssignmentAnnouncementRecipients_(state, assignment);
  assignment.Email_Notification_Status = '寄送中';
  assignment.Email_Notification_Recipient_Count = recipients.length;
  assignment.Email_Notification_Sent_At = '';
  assignment.Email_Notification_Last_Error = '';

  if (recipients.length === 0) {
    assignment.Email_Notification_Sent = false;
    assignment.Email_Notification_Status = '無收件人';
    assignment.Email_Notification_Last_Error = '找不到符合條件且已啟用的組長或組員信箱。';
    Logger.log('No active recipients for assignment announcement ' + String(assignment.Assignment_ID || ''));
    return {
      assignmentId: String(assignment.Assignment_ID || ''),
      status: assignment.Email_Notification_Status,
      recipientCount: 0,
      sentCount: 0
    };
  }

  var stage = ensureArray_(state && state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
  }) || null;
  var stageName = stage ? String(stage.Stage_Name || '') : '';
  var targetLabel = getAssignmentTargetTeamLabels_(state, assignment);
  var frontendUrl = String(getConfig_().frontendBaseUrl || APP_DEFAULTS.frontendBaseUrl || '').trim();
  var subject = '【畢展形印組管理系統】新繳交項目：' + String(assignment.Title || '未命名項目');
  var sentCount = 0;
  var failures = [];

  state.Meta = state.Meta || {};
  var announcementLog = state.Meta.AssignmentAnnouncementDelivery || {};
  var delivery = announcementLog[assignment.Assignment_ID] || {};
  announcementLog[assignment.Assignment_ID] = delivery;
  state.Meta.AssignmentAnnouncementDelivery = announcementLog;
  recipients.forEach(function(user) {
    var email = normalizeEmail_(user.Email);
    if (!email) return;
    if (delivery[email] && delivery[email].status === 'sent') { sentCount += 1; return; }
    if (!shouldAttemptReminderEmail_(delivery, email)) {
      failures.push(email + ': 已達 3 次嘗試，請管理者確認信箱與寄信配額。');
      return;
    }
    var attempt = delivery[email] = { status: 'pending', attempts: Number(delivery[email] && delivery[email].attempts || 0) + 1, attemptedAt: nowString_() };

    var plainText = buildAssignmentAnnouncementEmailText_(user, assignment, stageName, targetLabel, frontendUrl);
    var htmlBody = buildAssignmentAnnouncementEmailHtml_(user, assignment, stageName, targetLabel, frontendUrl);

    try {
      sendSystemEmail_(email, subject, plainText, htmlBody);
      attempt.status = 'sent';
      sentCount += 1;
    } catch (error) {
      attempt.status = 'failed';
      attempt.error = String(error && error.message || error).slice(0, 300);
      failures.push(email + ': ' + String(error && error.message || error));
      Logger.log('Failed to send assignment announcement email to ' + email + ': ' + error);
    }
  });

  assignment.Email_Notification_Sent = sentCount === recipients.length;
  assignment.Email_Notification_Status = assignment.Email_Notification_Sent ? '已寄送' : '寄送失敗';
  assignment.Email_Notification_Sent_At = assignment.Email_Notification_Sent ? nowString_() : '';
  assignment.Email_Notification_Last_Error = failures.slice(0, 3).join('；');

  return {
    assignmentId: String(assignment.Assignment_ID || ''),
    status: assignment.Email_Notification_Status,
    recipientCount: recipients.length,
    sentCount: sentCount,
    error: assignment.Email_Notification_Last_Error
  };
}

function sendPendingAssignmentAnnouncementEmails_(state) {
  var results = [];
  if (getWorkspaceAccessPolicy_().workspaceInternalOnly) return results;
  ensureArray_(state && state.Assignments).forEach(function(assignment) {
    if (!assignment || assignment.Notify_By_Email !== true || assignment.Email_Notification_Sent === true) {
      return;
    }

    var result = sendAssignmentAnnouncementEmail_(state, assignment);
    if (result && typeof result === 'object') {
      results.push(result);
    }
  });
  return results;
}

function normalizeAssignmentReminderSettings_(rawSettings) {
  var settings = rawSettings && typeof rawSettings === 'object' ? cloneObject_(rawSettings) : {};
  var offsets = ensureArray_(settings.offsetsHours).map(function(value) {
    return Number(value);
  }).filter(function(value) {
    return !isNaN(value) && value > 0;
  }).sort(function(a, b) {
    return a - b;
  });

  if (offsets.length === 0) {
    offsets = ASSIGNMENT_REMINDER_DEFAULT_OFFSETS_HOURS.slice().sort(function(a, b) {
      return a - b;
    });
  }

  var leaderEscalationHours = Number(settings.leaderEscalationHours);
  if (isNaN(leaderEscalationHours) || leaderEscalationHours <= 0) {
    leaderEscalationHours = 24;
  }
  var shapePrintEscalationHours = Number(settings.shapePrintEscalationHours);
  if (isNaN(shapePrintEscalationHours) || shapePrintEscalationHours < 0) {
    shapePrintEscalationHours = 6;
  }

  return {
    enabled: settings.enabled !== false,
    offsetsHours: offsets,
    sendEmail: settings.sendEmail !== false,
    sendSiteNotifications: settings.sendSiteNotifications !== false,
    escalationEnabled: settings.escalationEnabled !== false,
    leaderEscalationHours: leaderEscalationHours,
    shapePrintEscalationHours: shapePrintEscalationHours
  };
}

function getAssignmentReminderSettings_(state) {
  var metaSettings = state && state.Meta ? state.Meta[ASSIGNMENT_REMINDER_SETTINGS_META_KEY] : null;
  return normalizeAssignmentReminderSettings_(metaSettings);
}

function getAssignmentReminderLog_(state) {
  var rawLog = state && state.Meta ? state.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY] : null;
  if (!rawLog || typeof rawLog !== 'object' || Array.isArray(rawLog)) {
    rawLog = {};
  }
  return rawLog;
}

function buildAssignmentReminderKey_(assignmentId, teamId, reminderCode) {
  return [
    String(assignmentId || '').trim(),
    String(teamId || '').trim(),
    String(reminderCode || '').trim()
  ].join('|');
}

function hasAssignmentSubmissionForTeam_(state, assignmentId, teamId) {
  var latest = ensureArray_(state && state.Assignment_Submissions).filter(function(submission) {
    return String(submission.Assignment_ID || '') === String(assignmentId || '')
      && String(submission.Team_ID || '') === String(teamId || '');
  }).sort(function(a, b) {
    return Number(b.Submission_No || 1) - Number(a.Submission_No || 1)
      || String(b.Submitted_At || '').localeCompare(String(a.Submitted_At || ''));
  })[0];
  return !!latest && !isAssignmentSubmissionRejected_(latest);
}

function getActiveStudentRecipientsForTeam_(state, teamId) {
  return ensureArray_(state && state.Users).filter(function(user) {
    return String(user.Team_ID || '') === String(teamId || '')
      && String(user.Status || '') === 'Active'
      && ['Leader', 'Member'].indexOf(getStudentRoleForUser_(user)) >= 0
      && normalizeEmail_(user.Email);
  });
}

function getActiveLeaderRecipientsForTeam_(state, teamId) {
  return ensureArray_(state && state.Users).filter(function(user) {
    return String(user.Team_ID || '') === String(teamId || '')
      && String(user.Status || '') === 'Active'
      && getStudentRoleForUser_(user) === 'Leader'
      && normalizeEmail_(user.Email);
  });
}

function getActiveShapePrintRecipients_(state) {
  return ensureArray_(state && state.Users).filter(function(user) {
    return String(user.Status || '') === 'Active'
      && ['SuperAdmin', 'Admin'].indexOf(String(user.Role || '')) >= 0
      && normalizeEmail_(user.Email);
  });
}

function getAssignmentReminderBucket_(hoursUntilDue, offsetsHours) {
  if (isNaN(hoursUntilDue)) {
    return null;
  }

  if (hoursUntilDue <= 0) {
    return {
      code: 'overdue',
      label: '已逾期',
      priority: 'high'
    };
  }

  var matchedOffset = ensureArray_(offsetsHours).find(function(offset) {
    return hoursUntilDue <= Number(offset);
  });

  if (!matchedOffset) {
    return null;
  }

  return {
    code: 'before_' + String(matchedOffset).replace(/\./g, '_') + 'h',
    label: formatReminderOffsetLabel_(matchedOffset),
    priority: Number(matchedOffset) <= 6 ? 'high' : 'normal',
    offsetHours: Number(matchedOffset)
  };
}

function getAssignmentEscalationBucket_(hoursUntilDue, settings) {
  if (isNaN(hoursUntilDue) || !settings || settings.escalationEnabled === false) {
    return null;
  }

  var leaderHours = Number(settings.leaderEscalationHours || 24);
  var shapePrintHours = Number(settings.shapePrintEscalationHours || 6);
  if (hoursUntilDue > 0 && hoursUntilDue <= leaderHours) {
    return {
      code: 'leader_before_' + String(leaderHours).replace(/\./g, '_') + 'h',
      label: '截止前 ' + formatReminderOffsetLabel_(leaderHours) + '通知組長',
      audience: 'leader',
      priority: 'high'
    };
  }
  if (hoursUntilDue <= -shapePrintHours) {
    return {
      code: 'shapeprint_overdue_' + String(shapePrintHours).replace(/\./g, '_') + 'h',
      label: '逾期 ' + (shapePrintHours > 0 ? String(shapePrintHours) + ' 小時' : '後') + '通知形印組',
      audience: 'shapeprint',
      priority: 'high'
    };
  }
  return null;
}

function formatReminderOffsetLabel_(hours) {
  var numericHours = Number(hours || 0);
  if (numericHours >= 24 && numericHours % 24 === 0) {
    return String(numericHours / 24) + ' 天內';
  }
  return String(numericHours) + ' 小時內';
}

function buildAssignmentReminderNotificationMessage_(assignment, dueAtText, bucket) {
  var dueLabel = formatCompactDateTimeLabel_(dueAtText || assignment.Due_At || '') || '指定時間';

  if (bucket && bucket.code === 'overdue') {
    return '「' + String(assignment.Title || '未命名作業') + '」已於 ' + dueLabel + ' 截止，目前系統仍未收到你的小組繳交。';
  }

  return '「' + String(assignment.Title || '未命名作業') + '」將於 ' + dueLabel + ' 截止，目前系統仍未收到你的小組繳交。';
}

function buildAssignmentReminderEmailText_(user, assignment, stageName, teamName, dueAtText, bucket, frontendUrl) {
  var displayName = String(user && user.Name ? user.Name : '同學').trim() || '同學';
  var dueLabel = formatCompactDateTimeLabel_(dueAtText || assignment.Due_At || '') || '未設定';
  var intro = bucket && bucket.code === 'overdue'
    ? '系統偵測到你的小組目前仍未完成以下作業繳交，且已超過截止時間。'
    : '系統提醒你的小組目前仍未完成以下作業繳交。';

  return [
    displayName + ' 您好，',
    '',
    intro,
    '',
    '項目標題：' + String(assignment.Title || ''),
    '會期：' + String(stageName || '未設定'),
    '所屬小組：' + String(teamName || '未設定'),
    '提醒節點：' + String(bucket && bucket.label ? bucket.label : '截止提醒'),
    '截止時間：' + dueLabel,
    '繳交形式：' + getAssignmentSubmissionModeLabel_(assignment.Submission_Mode),
    '',
    '項目說明：',
    String(assignment.Body || '（無）'),
    '',
    '繳交需求補充：',
    String(assignment.Requirement_Text || '（無）'),
    '',
    frontendUrl ? '請盡快登入系統完成繳交：' + frontendUrl : '請盡快登入系統完成繳交。',
    '',
    '畢展形印組管理系統'
  ].join('\n');
}

function buildAssignmentReminderEmailHtml_(user, assignment, stageName, teamName, dueAtText, bucket, frontendUrl) {
  var displayName = String(user && user.Name ? user.Name : '同學').trim() || '同學';
  var dueLabel = formatCompactDateTimeLabel_(dueAtText || assignment.Due_At || '') || '未設定';
  var intro = bucket && bucket.code === 'overdue'
    ? '系統偵測到你的小組目前仍未完成以下作業繳交，且已超過截止時間。'
    : '系統提醒你的小組目前仍未完成以下作業繳交。';
  var ctaHtml = frontendUrl
    ? '<p><a href="' + escapeHtml_(frontendUrl) + '" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#0066CC;color:#FFFFFF;text-decoration:none;font-weight:700;">前往系統完成繳交</a></p>'
    : '';

  return [
    '<div style="font-family:Arial,\'PingFang TC\',\'Microsoft JhengHei\',sans-serif;line-height:1.7;color:#1D1D1F;">',
    '<p>' + escapeHtml_(displayName) + ' 您好，</p>',
    '<p>' + escapeHtml_(intro) + '</p>',
    '<div style="background:#F5F5F7;border:1px solid #E5E5EA;border-radius:16px;padding:16px;">',
    '<p style="margin:0 0 6px;"><strong>項目標題</strong>：' + escapeHtml_(assignment.Title || '') + '</p>',
    '<p style="margin:0 0 6px;"><strong>會期</strong>：' + escapeHtml_(stageName || '未設定') + '</p>',
    '<p style="margin:0 0 6px;"><strong>所屬小組</strong>：' + escapeHtml_(teamName || '未設定') + '</p>',
    '<p style="margin:0 0 6px;"><strong>提醒節點</strong>：' + escapeHtml_(bucket && bucket.label ? bucket.label : '截止提醒') + '</p>',
    '<p style="margin:0 0 6px;"><strong>截止時間</strong>：' + escapeHtml_(dueLabel) + '</p>',
    '<p style="margin:0;"><strong>繳交形式</strong>：' + escapeHtml_(getAssignmentSubmissionModeLabel_(assignment.Submission_Mode)) + '</p>',
    '</div>',
    '<div style="margin-top:16px;">',
    '<p style="margin:0 0 6px;font-weight:700;">項目說明</p>',
    '<p style="margin:0;color:#3A3A3C;white-space:pre-line;">' + escapeHtml_(assignment.Body || '（無）') + '</p>',
    '</div>',
    '<div style="margin-top:16px;">',
    '<p style="margin:0 0 6px;font-weight:700;">繳交需求補充</p>',
    '<p style="margin:0;color:#3A3A3C;white-space:pre-line;">' + escapeHtml_(assignment.Requirement_Text || '（無）') + '</p>',
    '</div>',
    '<div style="margin-top:20px;">' + ctaHtml + '</div>',
    '<p style="font-size:12px;color:#6E6E73;">此信件由 GAS 背景排程自動發送，即使沒有人開啟網站，系統也會依時提醒。</p>',
    '<p style="margin-top:24px;">畢展形印組管理系統</p>',
    '</div>'
  ].join('');
}

function shouldAttemptReminderEmail_(delivery, email) {
  var item = delivery[email] || {};
  return item.status !== 'sent' && Number(item.attempts || 0) < 3;
}

function getReminderDeliveryEntry_(log, key, legacyKey, recipients, dueAt, useLegacy) {
  if (log[key]) return log[key];
  var entry = { delivery: {} };
  var legacy = useLegacy && log[legacyKey];
  if (!legacy || String(legacy.dueAt || '') !== String(dueAt || '')) return entry;
  entry.siteDone = Number(legacy.notificationCount || 0) > 0;
  entry.notificationCount = Number(legacy.notificationCount || 0);
  entry.emailCount = Number(legacy.emailCount || 0);
  if (entry.emailCount > 0) {
    entry.needsReview = entry.emailCount < recipients.length;
    recipients.forEach(function(user) {
      entry.delivery[normalizeEmail_(user.Email)] = {
        status: entry.needsReview ? 'unknown_legacy' : 'sent', attempts: 3
      };
    });
  }
  return entry;
}

function sendAssignmentReminderEmails_(state, recipients, assignment, team, bucket, delivery) {
  delivery = delivery || {};
  if (!assignment || assignment.Notify_By_Email !== true) {
    return 0;
  }

  var stage = ensureArray_(state && state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
  }) || null;
  var stageName = stage ? String(stage.Stage_Name || '') : '';
  var teamName = team ? String(team.Team_Name || '') : '';
  var frontendUrl = String(getConfig_().frontendBaseUrl || APP_DEFAULTS.frontendBaseUrl || '').trim();
  var dueAtText = String(assignment.Due_At || '未設定');
  var subject = bucket && bucket.code === 'overdue'
    ? '【畢展形印組管理系統】逾期提醒：' + String(assignment.Title || '未命名作業')
    : '【畢展形印組管理系統】繳交提醒：' + String(assignment.Title || '未命名作業');
  var sentCount = 0;

  ensureArray_(recipients).forEach(function(user) {
    var email = normalizeEmail_(user.Email);
    if (!email || !shouldAttemptReminderEmail_(delivery, email)) return;
    var attempt = delivery[email] = { status: 'pending', attempts: Number(delivery[email] && delivery[email].attempts || 0) + 1, attemptedAt: nowString_() };
    try {
      sendSystemEmail_(
        email,
        subject,
        buildAssignmentReminderEmailText_(user, assignment, stageName, teamName, dueAtText, bucket, frontendUrl),
        buildAssignmentReminderEmailHtml_(user, assignment, stageName, teamName, dueAtText, bucket, frontendUrl)
      );
      attempt.status = 'sent';
      sentCount += 1;
    } catch (error) {
      attempt.status = 'failed';
      attempt.error = String(error && error.message || error).slice(0, 300);
      Logger.log('Failed to send assignment reminder email to ' + email + ': ' + error);
    }
  });

  return sentCount;
}

function buildAssignmentEscalationMessage_(assignment, team, bucket) {
  var dueLabel = formatCompactDateTimeLabel_(assignment && assignment.Due_At || '') || '指定時間';
  var teamName = String(team && team.Team_Name || '指定小組');
  if (bucket && bucket.audience === 'shapeprint') {
    return '「' + teamName + '」尚未繳交「' + String(assignment.Title || '未命名作業') + '」，已超過截止時間 ' + dueLabel + '，請協助追蹤。';
  }
  return '你的小組尚未繳交「' + String(assignment.Title || '未命名作業') + '」，截止時間為 ' + dueLabel + '。請優先確認並完成繳交。';
}

function sendAssignmentEscalationEmails_(state, recipients, assignment, team, bucket, delivery) {
  delivery = delivery || {};
  if (!assignment || assignment.Notify_By_Email !== true) {
    return 0;
  }

  var stage = ensureArray_(state && state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
  }) || null;
  var stageName = String(stage && stage.Stage_Name || '未設定');
  var teamName = String(team && team.Team_Name || '指定小組');
  var frontendUrl = String(getConfig_().frontendBaseUrl || APP_DEFAULTS.frontendBaseUrl || '').trim();
  var dueLabel = formatCompactDateTimeLabel_(assignment.Due_At || '') || '未設定';
  var isShapePrint = bucket && bucket.audience === 'shapeprint';
  var subject = isShapePrint
    ? '【畢展形印組管理系統】逾期追蹤：' + teamName + ' · ' + String(assignment.Title || '未命名作業')
    : '【畢展形印組管理系統】請優先處理：' + String(assignment.Title || '未命名作業');
  var sentCount = 0;

  ensureArray_(recipients).forEach(function(user) {
    var email = normalizeEmail_(user.Email);
    if (!email || !shouldAttemptReminderEmail_(delivery, email)) return;
    var attempt = delivery[email] = { status: 'pending', attempts: Number(delivery[email] && delivery[email].attempts || 0) + 1, attemptedAt: nowString_() };
    var displayName = String(user.Name || '使用者');
    var intro = isShapePrint
      ? '系統偵測到以下小組的繳交項目已逾期，請協助追蹤。'
      : '系統偵測到你負責的小組仍未完成以下繳交，請優先提醒組員。';
    var text = [
      displayName + ' 您好，',
      '',
      intro,
      '',
      '小組：' + teamName,
      '會期：' + stageName,
      '項目：' + String(assignment.Title || ''),
      '截止時間：' + dueLabel,
      '提醒層級：' + String(bucket && bucket.label || '升級提醒'),
      '',
      frontendUrl ? '請登入系統查看與處理：' + frontendUrl : '請登入系統查看與處理。',
      '',
      '畢展形印組管理系統'
    ].join('\n');
    var html = [
      '<div style="font-family:Arial,\'PingFang TC\',\'Microsoft JhengHei\',sans-serif;line-height:1.7;color:#1D1D1F;">',
      '<p>' + escapeHtml_(displayName) + ' 您好，</p>',
      '<p>' + escapeHtml_(intro) + '</p>',
      '<div style="background:#F5F5F7;border:1px solid #E5E5EA;border-radius:16px;padding:16px;">',
      '<p style="margin:0 0 6px;"><strong>小組</strong>：' + escapeHtml_(teamName) + '</p>',
      '<p style="margin:0 0 6px;"><strong>會期</strong>：' + escapeHtml_(stageName) + '</p>',
      '<p style="margin:0 0 6px;"><strong>項目</strong>：' + escapeHtml_(assignment.Title || '') + '</p>',
      '<p style="margin:0 0 6px;"><strong>截止時間</strong>：' + escapeHtml_(dueLabel) + '</p>',
      '<p style="margin:0;"><strong>提醒層級</strong>：' + escapeHtml_(bucket && bucket.label || '升級提醒') + '</p>',
      '</div>',
      frontendUrl ? '<p style="margin-top:20px;"><a href="' + escapeHtml_(frontendUrl) + '" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#1D1D1F;color:#FFFFFF;text-decoration:none;font-weight:700;">前往系統處理</a></p>' : '',
      '<p style="font-size:12px;color:#6E6E73;">此信件由 GAS 背景排程自動發送。</p>',
      '</div>'
    ].join('');
    try {
      sendSystemEmail_(email, subject, text, html);
      attempt.status = 'sent';
      sentCount += 1;
    } catch (error) {
      attempt.status = 'failed';
      attempt.error = String(error && error.message || error).slice(0, 300);
      Logger.log('Failed to send assignment escalation email to ' + email + ': ' + error);
    }
  });

  return sentCount;
}

function pruneAssignmentReminderLog_(state) {
  var reminderLog = getAssignmentReminderLog_(state);
  var activeAssignmentIds = {};
  var changed = false;

  ensureArray_(state && state.Assignments).forEach(function(assignment) {
    activeAssignmentIds[String(assignment.Assignment_ID || '')] = true;
  });

  Object.keys(reminderLog).forEach(function(key) {
    var entry = reminderLog[key];
    var assignmentId = String(entry && entry.assignmentId || key.split('|')[0] || '').trim();
    if (!activeAssignmentIds[assignmentId]) {
      delete reminderLog[key];
      changed = true;
      return;
    }

    var dueDate = parseConfiguredDateTime_(entry && entry.dueAt);
    if (dueDate && ((new Date().getTime() - dueDate.getTime()) > (45 * 24 * 60 * 60 * 1000))) {
      delete reminderLog[key];
      changed = true;
    }
  });

  state.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY] = reminderLog;
  return changed;
}

function runScheduledAssignmentRemindersInternal_(state) {
  state = normalizeState_(state);
  state.Meta = state.Meta && typeof state.Meta === 'object' ? state.Meta : {};

  var now = new Date();
  var settings = getAssignmentReminderSettings_(state);
  var reminderLog = getAssignmentReminderLog_(state);
  var sweepAt = formatDateTime_(now);
  var summary = {
    ok: true,
    changed: false,
    enabled: settings.enabled,
    checkedAssignments: 0,
    remindedTeams: 0,
    notificationsCreated: 0,
    emailsSent: 0,
    leaderEscalations: 0,
    shapePrintEscalations: 0,
    sweepAt: sweepAt
  };

  if (!settings.enabled || getWorkspaceAccessPolicy_().workspaceInternalOnly) {
    state.Meta.LastReminderSweepAt = sweepAt;
    state.Meta.LastReminderSweepSummary = summary;
    summary.changed = true;
    return summary;
  }

  ensureArray_(state.Assignments).forEach(function(assignment) {
    if (!assignment || String(assignment.Status || '') !== '進行中') {
      return;
    }

    var dueDate = parseConfiguredDateTime_(assignment.Due_At);
    if (!dueDate) {
      return;
    }

    var hoursUntilDue = (dueDate.getTime() - now.getTime()) / 3600000;
    var bucket = getAssignmentReminderBucket_(hoursUntilDue, settings.offsetsHours);
    var escalationBucket = getAssignmentEscalationBucket_(hoursUntilDue, settings);
    if (!bucket && !escalationBucket) {
      return;
    }

    var targetTeamIds = getAssignmentTargetTeamIds_(state, assignment);
    if (targetTeamIds.length === 0) {
      return;
    }

    summary.checkedAssignments += 1;

    targetTeamIds.forEach(function(teamId) {
      if (hasAssignmentSubmissionForTeam_(state, assignment.Assignment_ID, teamId)) {
        return;
      }

      var team = ensureArray_(state.Teams).find(function(item) {
        return String(item.Team_ID || '') === String(teamId || '');
      }) || null;
      var rejectedCycle = ensureArray_(state.Assignment_Submissions).filter(function(item) {
        return item.Assignment_ID === assignment.Assignment_ID && item.Team_ID === teamId && isAssignmentSubmissionRejected_(item);
      }).map(function(item) { return String(item.Submission_ID || ''); }).sort().join(',');
      var cycle = '|' + String(assignment.Due_At || '') + '|' + rejectedCycle;
      var reminderKey = bucket ? buildAssignmentReminderKey_(assignment.Assignment_ID, teamId, bucket.code) + cycle : '';
      if (bucket && (!reminderLog[reminderKey] || reminderLog[reminderKey].delivery)) {
        var recipients = getActiveStudentRecipientsForTeam_(state, teamId);
        var reminderEntry = getReminderDeliveryEntry_(reminderLog, reminderKey,
          buildAssignmentReminderKey_(assignment.Assignment_ID, teamId, bucket.code),
          recipients, assignment.Due_At, !rejectedCycle);
        var createdNotifications = [];
        var sentEmailCount = 0;

        if (!reminderEntry.siteDone && settings.sendSiteNotifications && recipients.length > 0) {
          createdNotifications = createNotifications_(state, {
            type: 'assignment-reminder',
            title: bucket.code === 'overdue'
              ? '作業逾期提醒：' + String(assignment.Title || '未命名作業')
              : '作業繳交提醒：' + String(assignment.Title || '未命名作業'),
            message: buildAssignmentReminderNotificationMessage_(assignment, assignment.Due_At, bucket),
            tab: 'files',
            refType: 'assignment',
            refId: assignment.Assignment_ID,
            audience: {
              userIds: recipients.map(function(user) {
                return String(user.User_ID || '');
              })
            },
            createdAt: sweepAt,
            priority: bucket.priority || 'normal'
          });
        }

        if (settings.sendEmail && recipients.length > 0) {
          sentEmailCount = sendAssignmentReminderEmails_(state, recipients, assignment, team, bucket, reminderEntry.delivery);
        }

        reminderLog[reminderKey] = {
          delivery: reminderEntry.delivery,
          needsReview: !!reminderEntry.needsReview,
          siteDone: reminderEntry.siteDone || settings.sendSiteNotifications,
          assignmentId: String(assignment.Assignment_ID || ''),
          teamId: String(teamId || ''),
          reminderCode: bucket.code,
          dueAt: String(assignment.Due_At || ''),
          sentAt: sweepAt,
          notificationCount: Number(reminderEntry.notificationCount || 0) + createdNotifications.length,
          emailCount: Number(reminderEntry.emailCount || 0) + sentEmailCount
        };

        summary.remindedTeams += 1;
        summary.notificationsCreated += createdNotifications.length;
        summary.emailsSent += sentEmailCount;
        summary.changed = true;
      }

      if (!escalationBucket) {
        return;
      }
      var escalationKey = buildAssignmentReminderKey_(assignment.Assignment_ID, teamId, escalationBucket.code) + cycle;
      if (reminderLog[escalationKey] && !reminderLog[escalationKey].delivery) {
        return;
      }
      var escalationRecipients = escalationBucket.audience === 'shapeprint'
        ? getActiveShapePrintRecipients_(state)
        : getActiveLeaderRecipientsForTeam_(state, teamId);
      var escalationEntry = getReminderDeliveryEntry_(reminderLog, escalationKey,
        buildAssignmentReminderKey_(assignment.Assignment_ID, teamId, escalationBucket.code),
        escalationRecipients, assignment.Due_At, !rejectedCycle);
      var escalationNotifications = [];
      var escalationEmails = 0;
      if (!escalationEntry.siteDone && settings.sendSiteNotifications && escalationRecipients.length > 0) {
        escalationNotifications = createNotifications_(state, {
          type: 'assignment-escalation',
          title: escalationBucket.audience === 'shapeprint'
            ? '逾期追蹤：' + String(team && team.Team_Name || '指定小組')
            : '組長提醒：' + String(assignment.Title || '未命名作業'),
          message: buildAssignmentEscalationMessage_(assignment, team, escalationBucket),
          tab: 'files',
          refType: 'assignment',
          refId: assignment.Assignment_ID,
          audience: {
            userIds: escalationRecipients.map(function(user) {
              return String(user.User_ID || '');
            })
          },
          createdAt: sweepAt,
          priority: escalationBucket.priority || 'high'
        });
      }
      if (settings.sendEmail && escalationRecipients.length > 0) {
        escalationEmails = sendAssignmentEscalationEmails_(state, escalationRecipients, assignment, team, escalationBucket, escalationEntry.delivery);
      }
      reminderLog[escalationKey] = {
        delivery: escalationEntry.delivery,
        needsReview: !!escalationEntry.needsReview,
        siteDone: escalationEntry.siteDone || settings.sendSiteNotifications,
        assignmentId: String(assignment.Assignment_ID || ''),
        teamId: String(teamId || ''),
        reminderCode: escalationBucket.code,
        dueAt: String(assignment.Due_At || ''),
        sentAt: sweepAt,
        notificationCount: Number(escalationEntry.notificationCount || 0) + escalationNotifications.length,
        emailCount: Number(escalationEntry.emailCount || 0) + escalationEmails,
        audience: escalationBucket.audience
      };
      summary.notificationsCreated += escalationNotifications.length;
      summary.emailsSent += escalationEmails;
      if (escalationBucket.audience === 'shapeprint') {
        summary.shapePrintEscalations += 1;
      } else {
        summary.leaderEscalations += 1;
      }
      summary.changed = true;
    });
  });

  state.Meta[ASSIGNMENT_REMINDER_LOG_META_KEY] = reminderLog;
  if (pruneAssignmentReminderLog_(state)) {
    summary.changed = true;
  }
  state.Meta.LastReminderSweepAt = sweepAt;
  state.Meta.LastReminderSweepSummary = summary;
  return summary;
}

function hydrateAssignmentSubmissionRecord_(submission) {
  if (!submission || typeof submission !== 'object') {
    submission = {};
  }

  submission.Submission_ID = String(submission.Submission_ID || '');
  submission.Request_ID = String(submission.Request_ID || '');
  submission.Assignment_ID = String(submission.Assignment_ID || '');
  submission.User_ID = String(submission.User_ID || '');
  submission.Team_ID = String(submission.Team_ID || '');
  submission.Submission_No = Number(submission.Submission_No || 1);
  submission.Submission_Mode = String(submission.Submission_Mode || 'file-text');
  submission.File_Name = String(submission.File_Name || '');
  submission.Google_Drive_URL = String(submission.Google_Drive_URL || '');
  submission.Text_Content = String(submission.Text_Content || '');
  submission.Submitted_At = String(submission.Submitted_At || nowString_());
  submission.Updated_At = String(submission.Updated_At || submission.Submitted_At);
  submission.Status = String(submission.Status || '已繳交');
  submission.Notes = String(submission.Notes || '');
  submission.Drive_File_ID = String(submission.Drive_File_ID || '');
  submission.Drive_Folder_ID = String(submission.Drive_Folder_ID || '');
  submission.Reviewed_By_User_ID = String(submission.Reviewed_By_User_ID || '');
  submission.Reviewed_At = String(submission.Reviewed_At || '');
  submission.Review_Note = String(submission.Review_Note || '');

  return submission;
}

function isAssignmentSubmissionRejected_(submission) {
  return /退件|退回|修正/.test(String(submission && submission.Status || ''));
}

function backfillPurchaseItemDates_(state) {
  var changed = false;
  var config = getConfig_();
  var purchaseGroups = {};
  var fileDatesByStage = {};

  ensureArray_(state && state.Files).forEach(function(file) {
    var stageId = String(file.Stage_ID || '').trim();
    var dateKey = extractHeatmapDateKey_(file && file.Upload_Time);
    if (!stageId || !dateKey) return;
    if (!fileDatesByStage[stageId]) {
      fileDatesByStage[stageId] = [];
    }
    fileDatesByStage[stageId].push(dateKey);
  });

  ensureArray_(state && state.Purchase_Items).forEach(function(item, index) {
    var stageId = String(item.Stage_ID || '').trim();
    if (!stageId) {
      stageId = '_ungrouped';
    }

    if (!purchaseGroups[stageId]) {
      purchaseGroups[stageId] = {
        stageId: stageId,
        items: [],
        anchorKeys: []
      };
    }

    purchaseGroups[stageId].items.push({
      item: item,
      index: index
    });

    var itemDateKey = extractHeatmapDateKey_(item && item.Created_At);
    if (itemDateKey) {
      purchaseGroups[stageId].anchorKeys.push(itemDateKey);
    }
  });

  Object.keys(fileDatesByStage).forEach(function(stageId) {
    if (!purchaseGroups[stageId]) {
      purchaseGroups[stageId] = {
        stageId: stageId,
        items: [],
        anchorKeys: []
      };
    }
    purchaseGroups[stageId].anchorKeys = purchaseGroups[stageId].anchorKeys.concat(fileDatesByStage[stageId]);
  });

  Object.keys(purchaseGroups).forEach(function(stageId) {
    var group = purchaseGroups[stageId];
    var missingItems = group.items.filter(function(entry) {
      return !extractHeatmapDateKey_(entry.item && entry.item.Created_At);
    }).sort(function(a, b) {
      var aId = extractSequentialNumber_(a.item && a.item.Item_ID, 'P');
      var bId = extractSequentialNumber_(b.item && b.item.Item_ID, 'P');
      if (aId !== bId) return aId - bId;
      return a.index - b.index;
    });

    if (missingItems.length === 0) {
      return;
    }

    var anchorDateKey = group.anchorKeys.length > 0
      ? group.anchorKeys.slice().sort().pop()
      : Utilities.formatDate(new Date(), config.timeZone, 'yyyy-MM-dd');
    var anchorDate = buildDateFromDateKey_(anchorDateKey);
    var spanDays = missingItems.length > 1
      ? Math.max(7, Math.min(42, (missingItems.length - 1) * 7))
      : 0;
    var gapDays = missingItems.length > 1
      ? Math.max(1, Math.floor(spanDays / (missingItems.length - 1)))
      : 0;

    missingItems.forEach(function(entry, index) {
      var daysBefore = gapDays * (missingItems.length - 1 - index);
      var assignedDate = new Date(anchorDate.getTime());
      assignedDate.setDate(assignedDate.getDate() - daysBefore);
      entry.item.Created_At = formatDateTime_(assignedDate);
      changed = true;
    });
  });

  return changed;
}

function hydrateFileRecord_(file) {
  if (!file || typeof file !== 'object') {
    file = {};
  }

  var parsed = parseFileMeta_(file.File_Name || '');
  file.File_ID = String(file.File_ID || '');
  file.Stage_ID = String(file.Stage_ID || '');
  file.Team_ID = String(file.Team_ID || '');
  file.File_Name = String(file.File_Name || '');
  file.Google_Drive_URL = String(file.Google_Drive_URL || '');
  file.Upload_Time = String(file.Upload_Time || nowString_());
  file.Check_Status = String(file.Check_Status || '未審');
  file.Comment = String(file.Comment || '');
  file.Base_File_Name = String(file.Base_File_Name || parsed.baseName);
  file.File_Extension = String(file.File_Extension || parsed.extension);
  file.Version_No = Number(file.Version_No || parsed.parsedVersion || 1);
  file.File_Group_Key = String(file.File_Group_Key || makeFileGroupKey_(file.Stage_ID, file.Team_ID, file.Base_File_Name));
  file.Revision_Notes = String(file.Revision_Notes || '');
  file.Drive_File_ID = String(file.Drive_File_ID || '');
  file.Drive_Folder_ID = String(file.Drive_Folder_ID || '');
  file.Version_Label = formatVersionLabel_(file.Version_No);
  file.Version_Sequence = Number(file.Version_Sequence || file.Version_No || 1);
  file.Is_Latest = file.Is_Latest === true;

  return file;
}

function hydrateNotificationRecord_(notification) {
  if (!notification || typeof notification !== 'object') {
    notification = {};
  }

  notification.Notification_ID = String(notification.Notification_ID || '');
  notification.User_ID = String(notification.User_ID || '');
  notification.Type = String(notification.Type || 'system');
  if (notification.Type === 'assignment-overdue') {
    notification.Type = 'assignment-reminder';
  }
  notification.Title = normalizeEmbeddedDateTimes_(String(notification.Title || '系統通知'));
  notification.Message = normalizeEmbeddedDateTimes_(String(notification.Message || ''));
  notification.Created_At = normalizeDateTimeStorageValue_(notification.Created_At || nowString_());
  notification.Read = notification.Read === true;
  notification.Tab = String(notification.Tab || 'overview');
  notification.Ref_Type = String(notification.Ref_Type || '');
  notification.Ref_ID = String(notification.Ref_ID || '');
  notification.Priority = String(notification.Priority || 'normal');

  return notification;
}

function hydrateDiscussionCommentRecord_(comment) {
  if (!comment || typeof comment !== 'object') {
    comment = {};
  }

  comment.Comment_ID = String(comment.Comment_ID || '');
  comment.Ref_Type = String(comment.Ref_Type || '');
  comment.Ref_ID = String(comment.Ref_ID || '');
  comment.User_ID = String(comment.User_ID || '');
  comment.Team_ID = String(comment.Team_ID || '');
  comment.Author_Name = String(comment.Author_Name || '未具名');
  comment.Author_Role = String(comment.Author_Role || '');
  comment.Kind = String(comment.Kind || 'comment');
  comment.Message = String(comment.Message || '');
  comment.Created_At = normalizeDateTimeStorageValue_(comment.Created_At || nowString_());

  return comment;
}

function normalizePasswordResetTokenRecord_(record) {
  if (!record || typeof record !== 'object') {
    record = {};
  }

  record.Reset_ID = String(record.Reset_ID || '');
  record.User_ID = String(record.User_ID || '');
  record.Email = normalizeEmail_(record.Email);
  record.Token_Hash = String(record.Token_Hash || '');
  record.Requested_At = String(record.Requested_At || '');
  record.Expires_At = String(record.Expires_At || '');
  record.Consumed_At = String(record.Consumed_At || '');
  record.Status = String(record.Status || 'active').trim().toLowerCase();
  record.Requested_At_Millis = Number(record.Requested_At_Millis || 0);
  record.Expires_At_Millis = Number(record.Expires_At_Millis || 0);
  record.Consumed_At_Millis = Number(record.Consumed_At_Millis || 0);

  if (!record.Requested_At && record.Requested_At_Millis > 0) {
    record.Requested_At = formatDateTime_(new Date(record.Requested_At_Millis));
  }

  if (!record.Expires_At && record.Expires_At_Millis > 0) {
    record.Expires_At = formatDateTime_(new Date(record.Expires_At_Millis));
  }

  if (!record.Consumed_At && record.Consumed_At_Millis > 0) {
    record.Consumed_At = formatDateTime_(new Date(record.Consumed_At_Millis));
  }

  return record;
}

function refreshFileVersionMetadata_(files) {
  var grouped = {};

  ensureArray_(files).forEach(function(file) {
    hydrateFileRecord_(file);
    if (!grouped[file.File_Group_Key]) {
      grouped[file.File_Group_Key] = [];
    }
    grouped[file.File_Group_Key].push(file);
  });

  Object.keys(grouped).forEach(function(groupKey) {
    var groupFiles = grouped[groupKey].slice().sort(function(a, b) {
      var versionDiff = Number(a.Version_No || 1) - Number(b.Version_No || 1);
      if (versionDiff !== 0) return versionDiff;
      return new Date(a.Upload_Time).getTime() - new Date(b.Upload_Time).getTime();
    });

    groupFiles.forEach(function(file, index) {
      file.Version_Sequence = index + 1;
      file.Is_Latest = false;
      file.Version_Label = formatVersionLabel_(file.Version_No);
    });

    var latestFile = groupFiles[groupFiles.length - 1];
    if (latestFile) {
      latestFile.Is_Latest = true;
    }
  });
}

function getAcademicYearRange_() {
  var config = getConfig_();
  var now = new Date();
  var currentYear = Number(Utilities.formatDate(now, config.timeZone, 'yyyy'));
  var currentMonth = Number(Utilities.formatDate(now, config.timeZone, 'M'));
  var startYear = currentMonth >= 8 ? currentYear : currentYear - 1;
  var startDate = new Date(startYear, 7, 1);
  var endDate = new Date(startYear + 1, 6, 31);

  return {
    startDate: startDate,
    endDate: endDate,
    startKey: Utilities.formatDate(startDate, config.timeZone, 'yyyy-MM-dd'),
    endKey: Utilities.formatDate(endDate, config.timeZone, 'yyyy-MM-dd'),
    academicYearLabel: String(startYear) + '-' + String(startYear + 1)
  };
}

function extractHeatmapDateKey_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, getConfig_().timeZone, 'yyyy-MM-dd');
  }

  var raw = String(value || '').trim();
  if (!raw) {
    return '';
  }

  var match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

function buildDateFromDateKey_(dateKey) {
  var match = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return new Date();
  }

  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 0, 0, 0));
}

function extractSequentialNumber_(value, prefix) {
  var raw = String(value || '');
  var match = raw.match(new RegExp('^' + String(prefix || '') + '(\\d+)$'));
  return match ? parseInt(match[1], 10) : 0;
}

function ensureHeatmapBucket_(bucketMap, dateKey) {
  if (!bucketMap[dateKey]) {
    bucketMap[dateKey] = {
      date: dateKey,
      files: 0,
      purchases: 0,
      assignments: 0,
      total: 0
    };
  }

  return bucketMap[dateKey];
}

function ensureHourlyHeatmapBucket_(bucketMap, dateKey, hour) {
  var normalizedHour = Math.max(0, Math.min(23, Number(hour) || 0));
  var hourKey = dateKey + ' ' + ('0' + normalizedHour).slice(-2);

  if (!bucketMap[hourKey]) {
    bucketMap[hourKey] = {
      date: dateKey,
      hour: normalizedHour,
      files: 0,
      purchases: 0,
      assignments: 0,
      total: 0
    };
  }

  return bucketMap[hourKey];
}

function extractHeatmapDateTimeParts_(value) {
  var config = getConfig_();
  if (Object.prototype.toString.call(value) === '[object Date]' && !isNaN(value.getTime())) {
    return {
      dateKey: Utilities.formatDate(value, config.timeZone, 'yyyy-MM-dd'),
      hour: parseInt(Utilities.formatDate(value, config.timeZone, 'H'), 10)
    };
  }

  var raw = String(value || '').trim();
  var match = raw.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s]+(\d{1,2})(?::\d{2})?)?/);
  if (!match) {
    return { dateKey: '', hour: 12 };
  }

  return {
    dateKey: match[1],
    // Historical records without a timestamp retain the neutral noon bucket.
    hour: typeof match[2] === 'string' ? Math.max(0, Math.min(23, Number(match[2]))) : 12
  };
}

function buildHeatmapStats_(state) {
  var config = getConfig_();
  var range = getAcademicYearRange_();
  var buckets = {};
  var hourlyBuckets = {};
  var summary = {
    files: 0,
    purchases: 0,
    assignments: 0,
    total: 0,
    activeDays: 0,
    peakDate: '',
    peakValue: 0
  };

  function registerHeatmapActivity(value, bucketField) {
    var parts = extractHeatmapDateTimeParts_(value);
    if (!parts.dateKey || parts.dateKey < range.startKey || parts.dateKey > range.endKey) {
      return false;
    }

    ensureHeatmapBucket_(buckets, parts.dateKey)[bucketField] += 1;
    ensureHourlyHeatmapBucket_(hourlyBuckets, parts.dateKey, parts.hour)[bucketField] += 1;
    return true;
  }

  ensureArray_(state && state.Files).forEach(function(file) {
    if (registerHeatmapActivity(file && file.Upload_Time, 'files')) {
      summary.files += 1;
    }
  });

  ensureArray_(state && state.Purchase_Items).forEach(function(item) {
    if (registerHeatmapActivity(item && item.Created_At, 'purchases')) {
      summary.purchases += 1;
    }
  });

  ensureArray_(state && state.Assignment_Submissions).forEach(function(submission) {
    if (registerHeatmapActivity(submission && (submission.Submitted_At || submission.Updated_At), 'assignments')) {
      summary.assignments += 1;
    }
  });

  var timeline = [];
  var cursor = new Date(range.startDate.getTime());

  while (cursor <= range.endDate) {
    var dateKey = Utilities.formatDate(cursor, config.timeZone, 'yyyy-MM-dd');
    var bucket = ensureHeatmapBucket_(buckets, dateKey);
    bucket.total = Number(bucket.files || 0) + Number(bucket.purchases || 0) + Number(bucket.assignments || 0);
    timeline.push(cloneObject_(bucket));
    if (bucket.total > 0) {
      summary.activeDays += 1;
    }
    if (bucket.total > summary.peakValue) {
      summary.peakValue = bucket.total;
      summary.peakDate = dateKey;
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  Object.keys(hourlyBuckets).forEach(function(hourKey) {
    var hourlyBucket = hourlyBuckets[hourKey];
    hourlyBucket.total = Number(hourlyBucket.files || 0) + Number(hourlyBucket.purchases || 0) + Number(hourlyBucket.assignments || 0);
  });

  summary.total = summary.files + summary.purchases + summary.assignments;

  return {
    range: {
      startDate: range.startKey,
      endDate: range.endKey,
      academicYearLabel: range.academicYearLabel
    },
    timeline: timeline,
    hourlyBuckets: hourlyBuckets,
    summary: summary
  };
}

function parseFileMeta_(fileName) {
  var rawName = String(fileName || '').trim();
  var dotIndex = rawName.lastIndexOf('.');
  var extension = dotIndex >= 0 ? rawName.slice(dotIndex) : '';
  var nameOnly = dotIndex >= 0 ? rawName.slice(0, dotIndex) : rawName;
  var versionMatch = nameOnly.match(/^(.*?)(?:[ _-]*[Vv](\d+))$/);
  var baseName = versionMatch ? String(versionMatch[1] || '').trim() : nameOnly;
  var parsedVersion = versionMatch ? parseInt(versionMatch[2], 10) : 1;

  return {
    baseName: baseName || nameOnly,
    extension: extension,
    parsedVersion: isNaN(parsedVersion) ? 1 : parsedVersion
  };
}

function makeFileGroupKey_(stageId, teamId, baseName) {
  return [
    String(stageId || '').trim(),
    String(teamId || '').trim(),
    normalizeSearchText_(baseName).replace(/[\s_-]+/g, '')
  ].join('|');
}

function formatVersionLabel_(versionNo) {
  return 'V' + String(versionNo || 1);
}

function buildVersionedFileName_(baseName, versionNo, extension) {
  var cleanBase = String(baseName || '').trim();
  var cleanExtension = String(extension || '');

  if (!cleanBase) {
    return cleanExtension;
  }

  if (!versionNo || Number(versionNo) <= 1) {
    return cleanBase + cleanExtension;
  }

  return cleanBase + 'V' + String(versionNo) + cleanExtension;
}

function buildAssignmentSubmissionFileName_(originalFileName, submissionNo) {
  var rawFileName = String(originalFileName || '').trim();
  var resolvedSubmissionNo = Number(submissionNo || 1);
  var parsed = parseFileMeta_(rawFileName);
  var cleanBase = String(parsed.baseName || '').trim() || rawFileName;
  var cleanExtension = String(parsed.extension || '');

  if (!rawFileName) {
    return cleanExtension || 'submission';
  }

  if (!resolvedSubmissionNo || resolvedSubmissionNo <= 1) {
    return rawFileName;
  }

  return cleanBase + '_第' + String(resolvedSubmissionNo) + '次繳交' + cleanExtension;
}

function isSupportedUploadExtension_(extension) {
  return SUPPORTED_UPLOAD_EXTENSIONS.indexOf(String(extension || '').toLowerCase()) !== -1;
}

function isSupportedAssignmentResourceExtension_(extension) {
  return ASSIGNMENT_RESOURCE_EXTENSIONS.indexOf(String(extension || '').toLowerCase()) !== -1;
}

function sanitizeDriveEntryName_(value, fallbackValue) {
  var cleaned = String(value || '')
    .replace(/[\\\/]+/g, '・')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned) {
    return cleaned;
  }

  return String(fallbackValue || '').trim();
}

function getLatestFileForGroup_(files, groupKey) {
  var history = ensureArray_(files).filter(function(file) {
    return String(file.File_Group_Key || '') === String(groupKey || '');
  }).sort(function(a, b) {
    var versionDiff = Number(b.Version_No || 1) - Number(a.Version_No || 1);
    if (versionDiff !== 0) return versionDiff;
    return new Date(b.Upload_Time).getTime() - new Date(a.Upload_Time).getTime();
  });

  return history.length > 0 ? history[0] : null;
}

function generateSequentialId_(prefix, collection, field) {
  return String(prefix) + '_' + Utilities.getUuid();
}

function handleLogin_(payload) {
  var email = normalizeEmail_(payload.email);
  var password = String(payload.password || '');

  if (!email || !password) {
    throw new Error('登入需要電子郵件與密碼。');
  }

  assertLoginAttemptAllowed_(email);

  // Login only needs the account and session tables. Loading every workspace
  // table here made a valid sign-in wait for unrelated files and submissions.
  var user = loadLoginUser_(email, true);
  if (!user) {
    throwLoginFailure_(email);
  }

  if (String(user.Status || '') === 'Pending') {
    if (!isShapePrintUser_(user)) assertLegacyTeamWorkspaceOpen_();
    recordFailedLoginAttempt_(email);
    throw new Error('此帳號尚未啟用，請改用信箱開通流程。');
  }

  if (String(user.Status || '') !== 'Active' || !verifyPassword_(password, user.Password)) {
    throwLoginFailure_(email);
  }
  if (!isShapePrintUser_(user)) assertLegacyTeamWorkspaceOpen_();

  clearFailedLoginAttempts_(email);

  if (!isPasswordHash_(user.Password)) {
    user = upgradeLegacyLoginPassword_(user, password);
  }

  // Workspace data is fetched immediately after authentication, but outside
  // the login critical path so the user can enter the dashboard right away.
  return buildAuthenticatedIdentityResult_(user);
}

function getLoginAttemptCacheKey_(email) {
  return 'login-attempt:' + hashSessionToken_(normalizeEmail_(email));
}

function getLoginAttemptState_(email) {
  var raw = CacheService.getScriptCache().get(getLoginAttemptCacheKey_(email));
  if (!raw) return { count: 0, lockedUntil: 0 };
  try {
    var parsed = JSON.parse(raw);
    return {
      count: Number(parsed.count || 0),
      lockedUntil: Number(parsed.lockedUntil || 0)
    };
  } catch (error) {
    return { count: 0, lockedUntil: 0 };
  }
}

function assertLoginAttemptAllowed_(email) {
  var attempt = getLoginAttemptState_(email);
  if (attempt.lockedUntil > Date.now()) {
    throw new Error('登入嘗試過多，請 10 分鐘後再試。');
  }
}

function recordFailedLoginAttempt_(email) {
  var cache = CacheService.getScriptCache();
  var attempt = getLoginAttemptState_(email);
  var count = Number(attempt.count || 0) + 1;
  var lockedUntil = count >= AUTH_LOGIN_MAX_ATTEMPTS
    ? Date.now() + (AUTH_LOGIN_LOCKOUT_SECONDS * 1000)
    : 0;
  cache.put(
    getLoginAttemptCacheKey_(email),
    JSON.stringify({ count: count, lockedUntil: lockedUntil }),
    AUTH_LOGIN_LOCKOUT_SECONDS
  );
}

function clearFailedLoginAttempts_(email) {
  CacheService.getScriptCache().remove(getLoginAttemptCacheKey_(email));
}

function throwLoginFailure_(email) {
  recordFailedLoginAttempt_(email);
  throw new Error('無效的帳號或密碼。');
}

function buildAuthenticatedIdentityResult_(user) {
  var session = issueSession_(user);
  return Object.assign({
    sessionToken: session.token,
    sessionExpiresAt: session.expiresAt,
    currentUser: sanitizeUserRecord_(user)
  }, getWorkspaceAccessPolicy_());
}

function buildAuthenticatedClientResult_(state, user, extraData, options) {
  var session = issueSession_(user);
  var data = cloneObject_(extraData || {});
  data.sessionToken = session.token;
  data.sessionExpiresAt = session.expiresAt;
  return buildClientStateResultForUser_(state, user, data, options);
}

function handleRegisterLeader_(payload) {
  var state = loadState_();
  assertRegistrationOpen_(state, 'leader');
  var teamName = String(payload.teamName || '').trim();
  var name = String(payload.name || '').trim();
  var email = normalizeEmail_(payload.email);
  var password = String(payload.password || payload.pwd || '');

  validateRegistrationPayload_(teamName, name, email, password);

  var existingUser = findUserByEmail_(state.Users, email);
  if (existingUser) {
    if (!canRegisterAsShapePrintDualRole_(existingUser)) {
      throw new Error('該信箱已被註冊。若要以既有形印組帳號建立畢製小組，請確認該帳號尚未加入其他正式小組。');
    }
    if (!verifyPassword_(password, existingUser.Password)) {
      throw new Error('既有形印組帳號的密碼不正確。請使用原本的登入密碼。');
    }

    var dualRoleTeamId = generateSequentialId_('T', state.Teams, 'Team_ID');
    var dualRoleInviteCode = generateInviteCode_(state.Teams);
    var dualRoleTeam = {
      Team_ID: dualRoleTeamId,
      Team_Name: teamName,
      Invite_Code: dualRoleInviteCode
    };
    existingUser.Team_ID = dualRoleTeamId;
    existingUser.Student_Role = 'Leader';
    existingUser.Name = name || existingUser.Name;
    if (!isPasswordHash_(existingUser.Password)) {
      existingUser.Password = hashPassword_(password);
    }
    state.Teams.push(dualRoleTeam);
    persistState_(state);
    state = loadState_();

    var savedDualRoleUser = findUserByEmail_(state.Users, email);
    appendActivityLogEntries_([
      createActivityLogEntry_(savedDualRoleUser, '建立畢製小組', '已保留形印組身分並建立畢製小組「' + dualRoleTeam.Team_Name + '」。', 'team', dualRoleTeam.Team_ID, 'normal', {
        source: 'registerLeader',
        dualRole: true
      })
    ]);

    return buildAuthenticatedClientResult_(state, savedDualRoleUser, {
      team: dualRoleTeam,
      retainedShapePrintRole: true
    });
  }

  var teamId = generateSequentialId_('T', state.Teams, 'Team_ID');
  var inviteCode = generateInviteCode_(state.Teams);
  var userId = generateSequentialId_('U', state.Users, 'User_ID');
  var newTeam = {
    Team_ID: teamId,
    Team_Name: teamName,
    Invite_Code: inviteCode
  };
  var newUser = {
    User_ID: userId,
    Email: email,
    Password: hashPassword_(password),
    Name: name,
    Team_ID: teamId,
    Role: 'Leader',
    Status: 'Active',
    Student_Role: ''
  };

  state.Teams.push(newTeam);
  state.Users.push(newUser);
  persistState_(state);
  state = loadState_();

  appendActivityLogEntries_([
    createActivityLogEntry_(newUser, '建立小組帳號', '已建立小組「' + newTeam.Team_Name + '」與組長帳號。', 'team', newTeam.Team_ID, 'normal', {
      source: 'registerLeader'
    })
  ]);

  return buildAuthenticatedClientResult_(state, findUserByEmail_(state.Users, email), {
    team: newTeam
  });
}

function handleRegisterMember_(payload) {
  var state = loadState_();
  assertRegistrationOpen_(state, 'member');
  var inviteCode = String(payload.inviteCode || '').trim();
  var name = String(payload.name || '').trim();
  var email = normalizeEmail_(payload.email);
  var password = String(payload.password || payload.pwd || '');
  var targetTeam = state.Teams.find(function(team) {
    return String(team.Invite_Code || '').trim() === inviteCode;
  });

  validateRegistrationPayload_('member', name, email, password);

  if (!inviteCode || !targetTeam) {
    throw new Error('查無此邀請代碼。');
  }

  var existingUser = findUserByEmail_(state.Users, email);
  if (existingUser) {
    if (!canRegisterAsShapePrintDualRole_(existingUser)) {
      throw new Error('該信箱已被註冊。若這是形印組帳號，請確認它尚未加入其他正式小組。');
    }
    if (!verifyPassword_(password, existingUser.Password)) {
      throw new Error('既有形印組帳號的密碼不正確。請使用原本的登入密碼。');
    }

    existingUser.Team_ID = targetTeam.Team_ID;
    existingUser.Student_Role = 'Member';
    existingUser.Name = name || existingUser.Name;
    if (!isPasswordHash_(existingUser.Password)) {
      existingUser.Password = hashPassword_(password);
    }
    persistState_(state);
    state = loadState_();

    var savedDualRoleUser = findUserByEmail_(state.Users, email);
    appendActivityLogEntries_([
      createActivityLogEntry_(savedDualRoleUser, '加入畢製小組', '已保留形印組身分並加入「' + targetTeam.Team_Name + '」。', 'team', targetTeam.Team_ID, 'normal', {
        source: 'registerMember',
        dualRole: true
      })
    ]);

    return buildAuthenticatedClientResult_(state, savedDualRoleUser, {
      team: targetTeam,
      retainedShapePrintRole: true
    });
  }

  var userId = generateSequentialId_('U', state.Users, 'User_ID');
  var newUser = {
    User_ID: userId,
    Email: email,
    Password: hashPassword_(password),
    Name: name,
    Team_ID: targetTeam.Team_ID,
    Role: 'Member',
    Status: 'Active',
    Student_Role: ''
  };

  state.Users.push(newUser);
  persistState_(state);
  state = loadState_();

  appendActivityLogEntries_([
    createActivityLogEntry_(newUser, '加入小組', '已使用邀請碼加入「' + targetTeam.Team_Name + '」。', 'team', targetTeam.Team_ID, 'normal', {
      source: 'registerMember'
    })
  ]);

  return buildAuthenticatedClientResult_(state, findUserByEmail_(state.Users, email), {
    team: targetTeam
  });
}

function handleGetShapePrintInvite_(payload) {
  var rawToken = String(payload && (payload.token || payload.inviteToken) || '').trim();
  if (!rawToken) {
    throw new Error('缺少形印組邀請連結。');
  }

  var invites = loadShapePrintInvites_();
  if (cleanupShapePrintInvites_(invites)) {
    persistShapePrintInvites_(invites);
  }
  var invite = getActiveShapePrintInvite_(invites, rawToken);
  if (!invite) {
    throw new Error('這個形印組邀請連結已失效、已使用或已過期。');
  }

  var summary = buildShapePrintInviteSummary_(invite, { includeEmail: true });
  summary.teamName = '形印籌備組';
  summary.roleName = '形印組員';
  return { invite: summary };
}

function handleCreateShapePrintInvite_(payload, sendEmail) {
  var state = loadLiveAccounts_(true, sendEmail);
  var actor = requireSessionUser_(state, payload, ['SuperAdmin'], state.Auth_Sessions);
  if (sendEmail) assertRegistrationOpen_(state, 'shapePrint');
  var inviteeEmail = normalizeEmail_(payload && payload.email);
  var inviteeName = String(payload && payload.name || '').trim();
  var requestedDays = Number(payload && payload.expiresInDays);
  var expiresInDays = isNaN(requestedDays) || requestedDays <= 0
    ? SHAPE_PRINT_INVITE_DEFAULT_EXPIRY_DAYS
    : Math.min(SHAPE_PRINT_INVITE_MAX_EXPIRY_DAYS, Math.max(1, Math.floor(requestedDays)));

  if (inviteeEmail.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(inviteeEmail)) {
    throw new Error('請輸入一個有效的受邀電子郵件地址。');
  }
  if (findUserByEmail_(state.Users, inviteeEmail)) {
    throw new Error('此信箱已經有系統帳號，無法再建立形印組註冊邀請。');
  }

  var invites = loadShapePrintInvites_();
  cleanupShapePrintInvites_(invites);
  var now = new Date();
  var didReplaceActiveInvite = false;
  invites.forEach(function(record) {
    if (String(record.Status || '') === 'active'
      && normalizeEmail_(record.Invitee_Email) === inviteeEmail) {
      if (sendEmail) {
        throw new Error('INVITE_ALREADY_ACTIVE: 此信箱已有有效邀請。請先確認對方是否收到；要換發時，請先撤銷舊邀請。');
      }
      record.Status = 'revoked';
      record.Revoked_At = nowString_();
      didReplaceActiveInvite = true;
    }
  });

  var rawToken = generateShapePrintInviteToken_();
  var inviteUrl = buildShapePrintInviteUrl_(rawToken);
  if (sendEmail && !/^https:\/\/[^\s/?#]+/i.test(inviteUrl)) {
    throw new Error('寄送邀請需要設定 HTTPS 正式網站網址；這次未建立邀請。');
  }
  var expiresAt = new Date(now.getTime() + expiresInDays * 24 * 60 * 60 * 1000);
  var invite = normalizeShapePrintInviteRecord_({
    Invite_ID: generateSequentialId_('SPI', invites, 'Invite_ID'),
    Token_Hash: hashShapePrintInviteToken_(rawToken),
    Invitee_Email: inviteeEmail,
    Invitee_Name: inviteeName,
    Created_By_User_ID: String(actor.User_ID || ''),
    Created_By_Name: String(actor.Name || ''),
    Created_At: formatDateTime_(now),
    Expires_At: formatDateTime_(expiresAt),
    Status: 'active',
    Created_At_Millis: now.getTime(),
    Expires_At_Millis: expiresAt.getTime()
  });
  invites.unshift(invite);
  persistShapePrintInvites_(invites);

  try {
    appendActivityLogEntries_([
      createActivityLogEntry_(actor, '建立形印組邀請', '已為 ' + (inviteeName || inviteeEmail) + ' 建立一組形印組註冊連結。', 'shape-print-invite', invite.Invite_ID, 'normal', {
        source: sendEmail ? 'createAndSendShapePrintInvite' : 'createShapePrintInvite',
        inviteeEmail: inviteeEmail,
        expiresInDays: expiresInDays,
        replacedActiveInvite: didReplaceActiveInvite
      })
    ]);
  } catch (error) {
    Logger.log('SHAPE_PRINT_INVITE_ACTIVITY_LOG_FAILED');
  }

  return {
    invite: buildShapePrintInviteSummary_(invite, { includeEmail: true }),
    inviteUrl: inviteUrl
  };
}

function handleCreateAndSendShapePrintInvite_(payload) {
  // A confirmed invite survives mail errors; do not hold the workbook lock while sending.
  var result = withLock_(function() { return handleCreateShapePrintInvite_(payload, true); });
  try {
    sendShapePrintInviteEmail_(result.invite, result.inviteUrl);
    result.deliveryStatus = 'sent';
  } catch (error) {
    Logger.log('SHAPE_PRINT_INVITE_DELIVERY_NOT_CONFIRMED');
    result.deliveryStatus = 'unconfirmed';
  }
  return result;
}

function sendShapePrintInviteEmail_(invite, url) {
  var name = invite.inviteeName || '同學';
  var intro = '你受邀加入「116級 畢業製作」形印組。請使用這封信的收件信箱，在專屬連結完成註冊。';
  var expiry = '有效至 ' + invite.expiresAt + '（台灣時間）。連結限本人使用，請勿轉傳。';
  var text = [name + ' 您好，', '', intro, url, '', expiry].join('\n');
  var html = '<p>' + escapeHtml_(name) + ' 您好，</p><p>' + intro
    + '</p><p><a href="' + escapeHtml_(url) + '">加入形印組</a></p><p>' + escapeHtml_(expiry) + '</p>';
  sendSystemEmail_(invite.inviteeEmail, '【116級 畢業製作】形印組專屬邀請', text, html);
}

function handleListShapePrintInvites_(payload) {
  requireCatalogStaff_(payload, true);
  var invites = loadShapePrintInvites_();
  if (cleanupShapePrintInvites_(invites)) {
    persistShapePrintInvites_(invites);
  }

  return {
    invites: invites.map(function(record) {
      return buildShapePrintInviteSummary_(record, { includeEmail: true });
    })
  };
}

function handleRevokeShapePrintInvite_(payload) {
  var actor = requireCatalogStaff_(payload, true).actor;
  var inviteId = String(payload && payload.inviteId || '').trim();
  if (!inviteId) {
    throw new Error('找不到要撤銷的形印組邀請。');
  }

  var invites = loadShapePrintInvites_();
  cleanupShapePrintInvites_(invites);
  var invite = invites.find(function(record) {
    return String(record.Invite_ID || '') === inviteId;
  }) || null;
  if (!invite) {
    throw new Error('找不到這個形印組邀請。');
  }
  if (String(invite.Status || '') !== 'active') {
    throw new Error('這個形印組邀請目前無法撤銷。');
  }

  invite.Status = 'revoked';
  invite.Revoked_At = nowString_();
  persistShapePrintInvites_(invites);

  appendActivityLogEntries_([
    createActivityLogEntry_(actor, '撤銷形印組邀請', '已撤銷 ' + (invite.Invitee_Name || invite.Invitee_Email) + ' 的形印組註冊連結。', 'shape-print-invite', invite.Invite_ID, 'normal', {
      source: 'revokeShapePrintInvite'
    })
  ]);

  return {
    invite: buildShapePrintInviteSummary_(invite, { includeEmail: true })
  };
}

function handleRegisterShapePrintMember_(payload) {
  var state = loadState_();
  assertRegistrationOpen_(state, 'shapePrint');
  var rawToken = String(payload && (payload.token || payload.inviteToken) || '').trim();
  var name = String(payload && payload.name || '').trim();
  var email = normalizeEmail_(payload && payload.email);
  var password = String(payload && (payload.password || payload.pwd) || '');

  if (!rawToken) {
    throw new Error('缺少形印組邀請連結。');
  }
  validateRegistrationPayload_('shape-print', name, email, password);

  var invites = loadShapePrintInvites_();
  if (cleanupShapePrintInvites_(invites)) {
    persistShapePrintInvites_(invites);
  }
  var invite = getActiveShapePrintInvite_(invites, rawToken);
  if (!invite) {
    throw new Error('這個形印組邀請連結已失效、已使用或已過期。');
  }
  if (normalizeEmail_(invite.Invitee_Email) !== email) {
    throw new Error('請使用受邀信箱完成形印組註冊。');
  }

  if (findUserByEmail_(state.Users, email)) {
    throw new Error('該信箱已被註冊。');
  }

  var shapePrintTeam = ensureShapePrintTeam_(state);
  var newUser = {
    User_ID: generateSequentialId_('U', state.Users, 'User_ID'),
    Email: email,
    Password: hashPassword_(password),
    Name: name,
    Team_ID: shapePrintTeam.Team_ID,
    Role: 'Admin',
    Status: 'Active',
    Student_Role: ''
  };
  state.Users.push(newUser);
  persistState_(state);
  state = loadState_();

  var savedUser = findUserByEmail_(state.Users, email);
  invite.Status = 'used';
  invite.Consumed_At = nowString_();
  invite.Consumed_By_User_ID = String(savedUser.User_ID || '');
  persistShapePrintInvites_(invites);

  appendActivityLogEntries_([
    createActivityLogEntry_(savedUser, '加入形印組', '已透過專屬邀請連結加入形印籌備組。', 'user', savedUser.User_ID, 'normal', {
      source: 'registerShapePrintMember',
      inviteId: invite.Invite_ID
    })
  ]);

  return buildAuthenticatedClientResult_(state, savedUser, {
    team: shapePrintTeam,
    shapePrintInvite: buildShapePrintInviteSummary_(invite, { includeEmail: true })
  });
}

function handleJoinStudentTeam_(payload) {
  var state = loadState_();
  var actor = requireSessionUser_(state, payload, ['SuperAdmin', 'Admin']);
  assertLegacyTeamWorkspaceOpen_();
  var inviteCode = String(payload && payload.inviteCode || '').trim();
  if (!canRegisterAsShapePrintDualRole_(actor)) {
    throw new Error('目前帳號已經綁定正式小組，無法再加入其他畢製小組。');
  }

  var targetTeam = ensureArray_(state.Teams).find(function(team) {
    return String(team.Invite_Code || '').trim() === inviteCode
      && String(team.Team_ID || '') !== SHAPE_PRINT_TEAM_ID;
  }) || null;
  if (!targetTeam) {
    throw new Error('查無此畢製小組邀請碼。');
  }

  actor.Team_ID = targetTeam.Team_ID;
  actor.Student_Role = 'Member';
  persistState_(state);
  state = loadState_();
  var savedUser = ensureArray_(state.Users).find(function(user) {
    return String(user.User_ID || '') === String(actor.User_ID || '');
  });

  appendActivityLogEntries_([
    createActivityLogEntry_(savedUser, '加入畢製小組', '已保留形印組身分並加入「' + targetTeam.Team_Name + '」。', 'team', targetTeam.Team_ID, 'normal', {
      source: 'joinStudentTeam',
      dualRole: true
    })
  ]);

  return buildClientStateResultForUser_(state, savedUser, {
    team: targetTeam,
    retainedShapePrintRole: true
  });
}

function handleCreateStudentTeam_(payload) {
  var state = loadState_();
  var actor = requireSessionUser_(state, payload, ['SuperAdmin', 'Admin']);
  assertLegacyTeamWorkspaceOpen_();
  var teamName = String(payload && payload.teamName || '').trim();
  if (!teamName) {
    throw new Error('請輸入畢製小組名稱。');
  }
  if (!canRegisterAsShapePrintDualRole_(actor)) {
    throw new Error('目前帳號已經綁定正式小組，無法再建立其他畢製小組。');
  }

  var newTeam = {
    Team_ID: generateSequentialId_('T', state.Teams, 'Team_ID'),
    Team_Name: teamName,
    Invite_Code: generateInviteCode_(state.Teams)
  };
  state.Teams.push(newTeam);
  actor.Team_ID = newTeam.Team_ID;
  actor.Student_Role = 'Leader';
  persistState_(state);
  state = loadState_();
  var savedUser = ensureArray_(state.Users).find(function(user) {
    return String(user.User_ID || '') === String(actor.User_ID || '');
  });

  appendActivityLogEntries_([
    createActivityLogEntry_(savedUser, '建立畢製小組', '已保留形印組身分並建立畢製小組「' + newTeam.Team_Name + '」。', 'team', newTeam.Team_ID, 'normal', {
      source: 'createStudentTeam',
      dualRole: true
    })
  ]);

  return buildClientStateResultForUser_(state, savedUser, {
    team: newTeam,
    retainedShapePrintRole: true
  });
}

function handleInviteStudentMember_(payload) {
  var state = loadState_();
  var actor = requireSessionUser_(state, payload);
  assertLegacyTeamWorkspaceOpen_();
  var email = normalizeEmail_(payload && payload.email);
  if (getStudentRoleForUser_(actor) !== 'Leader' || !hasStudentTeamForUser_(actor)) {
    throw new Error('FORBIDDEN: 只有畢製小組組長可以直接邀請組員。');
  }
  if (!email) {
    throw new Error('請輸入組員電子郵件。');
  }
  if (findUserByEmail_(state.Users, email)) {
    throw new Error('此電子郵件已存在於系統中。');
  }

  var pendingUser = {
    User_ID: generateSequentialId_('U', state.Users, 'User_ID'),
    Email: email,
    Password: '',
    Name: '待開通成員',
    Team_ID: String(actor.Team_ID || ''),
    Role: 'Member',
    Status: 'Pending',
    Student_Role: ''
  };
  state.Users.push(pendingUser);
  persistState_(state);
  state = loadState_();

  var savedPendingUser = findUserByEmail_(state.Users, email);
  appendActivityLogEntries_([
    createActivityLogEntry_(actor, '直接邀請組員', '已邀請 ' + email + ' 加入畢製小組。', 'user', savedPendingUser.User_ID, 'normal', {
      source: 'inviteStudentMember',
      teamId: actor.Team_ID
    })
  ]);

  return buildClientStateResultForUser_(state, ensureArray_(state.Users).find(function(user) {
    return String(user.User_ID || '') === String(actor.User_ID || '');
  }) || actor, {
    invitedUser: sanitizeUserRecord_(savedPendingUser)
  });
}

function handleActivatePending_(payload) {
  var state = loadState_();
  assertRegistrationOpen_(state, 'activation');
  var email = normalizeEmail_(payload.email);
  var name = String(payload.name || '').trim();
  var password = String(payload.password || payload.pwd || '');

  validateRegistrationPayload_('pending', name, email, password);

  var targetUser = findUserByEmail_(state.Users, email);
  if (!targetUser || String(targetUser.Status || '') !== 'Pending') {
    throw new Error('無待開通帳號或此帳號已啟用。');
  }

  targetUser.Name = name;
  targetUser.Password = hashPassword_(password);
  targetUser.Status = 'Active';
  persistState_(state);
  state = loadState_();

  appendActivityLogEntries_([
    createActivityLogEntry_(targetUser, '開通帳號', '已完成帳號開通。', 'user', targetUser.User_ID, 'normal', {
      source: 'activatePending'
    })
  ]);

  return buildAuthenticatedClientResult_(state, findUserByEmail_(state.Users, email));
}

function handleRequestPasswordReset_(payload) {
  var config = getConfig_();
  var email = normalizeEmail_(payload.email);
  var genericMessage = '若此信箱存在，我們已寄出重設連結，請前往信箱收信。';

  if (!email) {
    throw new Error('請輸入有效的電子郵件。');
  }

  if (!config.frontendBaseUrl) {
    throw new Error('尚未設定 FRONTEND_BASE_URL，暫時無法寄送重設連結。');
  }

  var user = loadLoginUser_(email);
  if (!user || String(user.Status || '') !== 'Active'
    || (!isShapePrintUser_(user) && getWorkspaceAccessPolicy_().workspaceInternalOnly)) {
    return {
      message: genericMessage
    };
  }

  var tokens = loadPasswordResetTokens_();
  cleanupPasswordResetTokens_(tokens);
  invalidatePasswordResetTokensForUser_(tokens, user.User_ID, 'replaced');

  var requestedAt = new Date();
  var expiresAt = new Date(requestedAt.getTime() + config.passwordResetExpiryMinutes * 60 * 1000);
  var rawToken = generateResetToken_();
  var resetUrl = buildPasswordResetUrl_(rawToken, config.frontendBaseUrl);

  tokens.unshift(normalizePasswordResetTokenRecord_({
    Reset_ID: generateSequentialId_('PR', tokens, 'Reset_ID'),
    User_ID: user.User_ID,
    Email: email,
    Token_Hash: hashResetToken_(rawToken),
    Requested_At: formatDateTime_(requestedAt),
    Expires_At: formatDateTime_(expiresAt),
    Consumed_At: '',
    Status: 'active',
    Requested_At_Millis: requestedAt.getTime(),
    Expires_At_Millis: expiresAt.getTime(),
    Consumed_At_Millis: 0
  }));

  persistPasswordResetTokens_(tokens);

  try {
    sendPasswordResetEmail_(user, resetUrl, formatDateTime_(expiresAt));
  } catch (error) {
    Logger.log('Failed to send password reset email: ' + error);
    throw new Error('重設密碼信寄送失敗，請稍後再試。');
  }

  return {
    message: genericMessage
  };
}

function handlePreviewPasswordReset_(payload) {
  var rawToken = String(payload.token || '').trim();
  if (!rawToken) {
    throw new Error('缺少重設密碼驗證碼。');
  }

  var state = loadLiveAccounts_();
  var tokens = loadPasswordResetTokens_();
  var cleanupChanged = cleanupPasswordResetTokens_(tokens);
  var record = findActivePasswordResetRecord_(tokens, rawToken);

  if (cleanupChanged) {
    persistPasswordResetTokens_(tokens);
  }

  if (!record) {
    throw new Error('此重設連結已失效或已過期。');
  }

  var user = state.Users.find(function(item) {
    return String(item.User_ID || '') === record.User_ID;
  });
  if (!user || String(user.Status || '') !== 'Active') {
    throw new Error('此重設連結已失效或已過期。');
  }
  if (!isShapePrintUser_(user)) assertLegacyTeamWorkspaceOpen_();

  return {
    email: normalizeEmail_(user.Email || record.Email),
    maskedEmail: maskEmail_(user.Email || record.Email),
    expiresAt: record.Expires_At
  };
}

function handleResetPassword_(payload) {
  var rawToken = String(payload.token || '').trim();
  var password = String(payload.password || '');

  if (!rawToken) {
    throw new Error('缺少重設密碼驗證碼。');
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error('密碼至少需要 ' + MIN_PASSWORD_LENGTH + ' 碼。');
  }

  var state = loadState_();
  var tokens = loadPasswordResetTokens_();
  var cleanupChanged = cleanupPasswordResetTokens_(tokens);
  var record = findActivePasswordResetRecord_(tokens, rawToken);

  if (!record) {
    if (cleanupChanged) {
      persistPasswordResetTokens_(tokens);
    }
    throw new Error('此重設連結已失效或已過期。');
  }

  var user = state.Users.find(function(item) {
    return String(item.User_ID || '') === record.User_ID;
  });
  if (!user || String(user.Status || '') !== 'Active') {
    throw new Error('此重設連結已失效或已過期。');
  }
  if (!isShapePrintUser_(user)) assertLegacyTeamWorkspaceOpen_();

  user.Password = hashPassword_(password);
  revokeAllSessionsForUser_(user.User_ID);
  markPasswordResetRecord_(record, 'used');
  invalidatePasswordResetTokensForUser_(tokens, user.User_ID, 'replaced', {
    excludeResetId: record.Reset_ID
  });

  persistState_(state);
  persistPasswordResetTokens_(tokens);

  appendActivityLogEntries_([
    createActivityLogEntry_(user, '更新密碼', '已透過重設流程更新登入密碼。', 'user', user.User_ID, 'warning', {
      source: 'resetPassword'
    })
  ]);

  return {
    message: '密碼已更新，請重新登入。',
    email: normalizeEmail_(user.Email)
  };
}

function handleUploadFile_(payload) {
  var state = loadState_();
  var currentUser = requireStudentUploadActor_(state, payload);
  var fileName = String(payload.fileName || payload.sourceFileName || '').trim();
  var fileContentBase64 = String(payload.fileContentBase64 || payload.base64 || '').trim();
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim();
  var stageId = String(payload.stageId || '').trim();
  var teamId = String(payload.teamId || '').trim();
  var fileSize = Number(payload.fileSize || 0);

  if (!fileName) {
    throw new Error('uploadFile requires `fileName`.');
  }

  if (!fileContentBase64) {
    throw new Error('請直接選擇要上傳的檔案。');
  }

  if (fileSize > MAX_BROWSER_UPLOAD_SIZE_BYTES) {
    throw new Error('檔案超過目前直傳上限 18 MB。');
  }

  var effectiveTeamId = currentUser.Team_ID;

  var activeStage = stageId
    ? state.Config_Stages.find(function(stage) { return stage.Stage_ID === stageId; })
    : state.Config_Stages.find(function(stage) { return stage.Is_Active === true; });
  if (!activeStage) {
    throw new Error('No active stage found for upload.');
  }

  var team = state.Teams.find(function(item) {
    return item.Team_ID === effectiveTeamId;
  });
  if (!team) {
    throw new Error('Team not found: ' + effectiveTeamId);
  }

  var parsedFile = parseFileMeta_(fileName);
  var baseName = String(payload.baseName || parsedFile.baseName || '').trim();
  var extension = String(payload.extension || parsedFile.extension || '').trim();

  if (!extension) {
    throw new Error('檔案名稱需包含副檔名。');
  }

  if (!isSupportedUploadExtension_(extension)) {
    throw new Error('目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }

  var groupKey = String(payload.groupKey || makeFileGroupKey_(activeStage.Stage_ID, effectiveTeamId, baseName)).trim();
  var latestFile = getLatestFileForGroup_(state.Files, groupKey);

  if (latestFile && latestFile.Check_Status !== '退件') {
    throw new Error('Only rejected attachments can be resubmitted.');
  }

  var relatedFiles = state.Files.filter(function(file) {
    return file.File_Group_Key === groupKey;
  });
  var highestVersion = relatedFiles.reduce(function(max, file) {
    return Math.max(max, Number(file.Version_No || 1));
  }, 0);
  var nextVersion = Math.max(highestVersion + 1, Number(payload.nextVersion || parsedFile.parsedVersion || 1));
  var storedFileName = buildVersionedFileName_(baseName, nextVersion, extension);
  var uploadNote = latestFile ? '退件後重新繳交' : '首次繳交';
  var driveResult = createDriveFileFromBase64_(
    fileContentBase64,
    mimeType,
    fileName,
    [activeStage.Stage_Name, team.Team_Name],
    storedFileName
  );
  var uploadTime = nowString_();
  var nextFileId = generateSequentialId_('F', state.Files, 'File_ID');

  var createdFile = hydrateFileRecord_({
    File_ID: nextFileId,
    Stage_ID: activeStage.Stage_ID,
    Team_ID: effectiveTeamId,
    File_Name: storedFileName,
    Google_Drive_URL: driveResult.fileUrl,
    Upload_Time: uploadTime,
    Check_Status: '未審',
    Comment: '',
    Base_File_Name: baseName,
    File_Extension: extension,
    Version_No: nextVersion,
    File_Group_Key: groupKey,
    Revision_Notes: uploadNote,
    Drive_File_ID: driveResult.fileId,
    Drive_Folder_ID: driveResult.folderId
  });

  state.Files.unshift(createdFile);
  refreshFileVersionMetadata_(state.Files);

  createNotifications_(state, {
    type: nextVersion > 1 ? 'file-version' : 'file-upload',
    title: team.Team_Name + ' 已送出附件',
    message: '「' + storedFileName + '」已進入 ' + activeStage.Stage_Name + ' 繳交流程。',
    tab: 'files',
    refType: 'file',
    refId: nextFileId,
    audience: {
      roles: ['SuperAdmin', 'Admin'],
      teamIds: [effectiveTeamId]
    },
    createdAt: uploadTime,
    priority: nextVersion > 1 ? 'high' : 'normal'
  });

  persistState_(state);
  state = loadState_();

  appendActivityLogEntries_([
    createActivityLogEntry_(
      currentUser,
      nextVersion > 1 ? '重新繳交檔案' : '上傳檔案',
      '已將「' + storedFileName + '」送入「' + activeStage.Stage_Name + '」的 ' + team.Team_Name + ' 收件資料夾。',
      'file',
      nextFileId,
      nextVersion > 1 ? 'warning' : 'normal',
      { source: 'uploadFile', teamId: effectiveTeamId, stageId: activeStage.Stage_ID, version: nextVersion }
    )
  ]);

  return buildClientStateResultForUser_(state, currentUser, {
    file: state.Files.find(function(file) {
      return file.File_ID === createdFile.File_ID;
    }) || createdFile,
    drive: driveResult
  });
}

function handleUploadAssignmentAsset_(payload) {
  var state = loadState_();
  var currentUser = requireStudentUploadActor_(state, payload);
  var assignmentId = String(payload.assignmentId || '').trim();
  var fileName = String(payload.fileName || payload.sourceFileName || '').trim();
  var fileContentBase64 = String(payload.fileContentBase64 || payload.base64 || '').trim();
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim();
  var teamId = String(payload.teamId || '').trim();
  var fileSize = Number(payload.fileSize || 0);

  if (!assignmentId) {
    throw new Error('uploadAssignmentAsset requires `assignmentId`.');
  }

  if (!fileName) {
    throw new Error('uploadAssignmentAsset requires `fileName`.');
  }

  if (!fileContentBase64) {
    throw new Error('uploadAssignmentAsset requires `fileContentBase64`.');
  }

  if (fileSize > MAX_BROWSER_UPLOAD_SIZE_BYTES) {
    throw new Error('檔案超過目前直傳上限 18 MB。');
  }

  var assignment = ensureArray_(state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === assignmentId;
  });
  if (!assignment) {
    throw new Error('Assignment not found: ' + assignmentId);
  }

  var effectiveTeamId = currentUser.Team_ID;

  if (getAssignmentTargetTeamIds_(state, assignment).indexOf(effectiveTeamId) === -1) {
    throw new Error('這份作業不在此小組的目標範圍內。');
  }

  var stage = ensureArray_(state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
  }) || ensureArray_(state.Config_Stages).find(function(item) {
    return item.Is_Active === true;
  });
  if (!stage) {
    throw new Error('找不到對應的會審期數。');
  }

  var team = ensureArray_(state.Teams).find(function(item) {
    return String(item.Team_ID || '') === effectiveTeamId;
  });
  if (!team) {
    throw new Error('Team not found: ' + effectiveTeamId);
  }

  var parsedFile = parseFileMeta_(fileName);
  var extension = String(parsedFile.extension || '').trim();
  if (!extension) {
    throw new Error('檔案名稱需包含副檔名。');
  }

  if (!isSupportedUploadExtension_(extension)) {
    throw new Error('目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }

  var existingSubmissions = ensureArray_(state.Assignment_Submissions).filter(function(submission) {
    return String(submission.Assignment_ID || '') === assignment.Assignment_ID
      && String(submission.Team_ID || '') === effectiveTeamId;
  });
  var latestSubmission = existingSubmissions.slice().sort(function(a, b) {
    var numberDiff = Number(b.Submission_No || 1) - Number(a.Submission_No || 1);
    if (numberDiff !== 0) return numberDiff;
    return new Date(b.Submitted_At).getTime() - new Date(a.Submitted_At).getTime();
  })[0] || null;

  if (latestSubmission && (assignment.Allow_ReSubmit !== true || !isAssignmentSubmissionRejected_(latestSubmission))) {
    throw new Error('只有被退回修正後，才能重新繳交。');
  }

  var nextSubmissionNo = latestSubmission ? Number(latestSubmission.Submission_No || 1) + 1 : 1;
  var storedFileName = buildAssignmentSubmissionFileName_(fileName, nextSubmissionNo);
  var driveResult = createDriveFileFromBase64_(
    fileContentBase64,
    mimeType,
    fileName,
    [stage.Stage_Name, team.Team_Name, '公告作業', assignment.Title],
    storedFileName
  );

  return {
    assignmentId: assignment.Assignment_ID,
    assetReceipt: issueAssignmentAssetReceipt_(currentUser, assignment, driveResult),
    fileName: driveResult.fileName,
    fileUrl: driveResult.fileUrl,
    driveFileId: driveResult.fileId,
    driveFolderId: driveResult.folderId,
    drive: driveResult
  };
}

function getAssignmentResourceFolderSegments_(state, assignment) {
  var stage = ensureArray_(state && state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment && assignment.Stage_ID || '');
  }) || ensureArray_(state && state.Config_Stages).find(function(item) {
    return item.Is_Active === true;
  });

  if (!stage) {
    throw new Error('找不到繳交項目對應的會審期數。');
  }

  return [
    String(stage.Stage_Name || '未分類會期'),
    '繳交項目附件',
    String(assignment && assignment.Title || '未命名項目')
  ];
}

function addAssignmentResourceRecord_(state, assignment, actor, driveResult, sourceFileName, mimeType, fileSize) {
  var resource = hydrateAssignmentResourceRecord_({
    Resource_ID: generateSequentialId_('AR', state.Assignment_Resources, 'Resource_ID'),
    Assignment_ID: String(assignment.Assignment_ID || ''),
    File_Name: String(driveResult && driveResult.fileName || sourceFileName || ''),
    Google_Drive_URL: String(driveResult && driveResult.fileUrl || ''),
    Drive_File_ID: String(driveResult && driveResult.fileId || ''),
    Drive_Folder_ID: String(driveResult && driveResult.folderId || ''),
    Mime_Type: String(mimeType || 'application/octet-stream'),
    File_Size: Number(fileSize || 0),
    Created_At: nowString_(),
    Created_By_User_ID: String(actor && actor.User_ID || '')
  });

  state.Assignment_Resources.unshift(resource);
  return resource;
}

function handleUploadAssignmentResource_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  var assignmentId = String(payload && payload.assignmentId || '').trim();
  var sourceFileName = String(payload && (payload.fileName || payload.sourceFileName) || '').trim();
  var fileContentBase64 = String(payload && (payload.fileContentBase64 || payload.base64) || '').trim();
  var mimeType = String(payload && payload.mimeType || 'application/octet-stream').trim() || 'application/octet-stream';
  var fileSize = Number(payload && payload.fileSize || 0);

  if (!assignmentId) {
    throw new Error('uploadAssignmentResource requires `assignmentId`.');
  }
  if (!sourceFileName || !fileContentBase64) {
    throw new Error('請先選擇要提供給小組的附件。');
  }
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    throw new Error('附件大小無效，請重新選擇檔案。');
  }
  if (fileSize > MAX_BROWSER_UPLOAD_SIZE_BYTES) {
    throw new Error('附件超過 18 MB，請改用穩定上傳方式。');
  }

  var assignment = ensureArray_(previousState.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === assignmentId;
  });
  if (!assignment) {
    throw new Error('NOT_FOUND: 找不到指定的繳交項目。');
  }

  var parsedFile = parseFileMeta_(sourceFileName);
  var extension = String(parsedFile.extension || '').trim();
  if (!extension || !isSupportedAssignmentResourceExtension_(extension)) {
    throw new Error('項目附件支援 ai、pdf、psd、indd、圖片、zip、Office 與文字檔。');
  }

  var driveResult = createDriveFileFromBase64_(
    fileContentBase64,
    mimeType,
    sourceFileName,
    getAssignmentResourceFolderSegments_(previousState, assignment),
    sourceFileName
  );
  var nextState = cloneObject_(previousState);
  var resource = addAssignmentResourceRecord_(
    nextState,
    assignment,
    actor,
    driveResult,
    sourceFileName,
    mimeType,
    fileSize
  );

  try {
    persistState_(nextState, {
      existingState: previousState,
      nextRevision: getStateRevision_(previousState) + 1,
      preserveAssignmentResourceState: false
    });
  } catch (error) {
    trashNewUploadAfterFailure_(driveResult);
    throw error;
  }

  var persistedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '新增繳交項目附件',
      '已將「' + String(resource.File_Name || sourceFileName) + '」附加至「' + String(assignment.Title || assignmentId) + '」。',
      'assignment',
      assignmentId,
      'normal',
      { source: 'uploadAssignmentResource', resourceId: resource.Resource_ID, fileSize: resource.File_Size }
    )
  ]);

  return buildClientStateResultForUser_(persistedState, actor, {
    assignmentResource: resource,
    drive: driveResult
  });
}

function handleDeleteAssignmentResource_(payload) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);
  var resourceId = String(payload && payload.resourceId || '').trim();

  if (!resourceId) {
    throw new Error('deleteAssignmentResource requires `resourceId`.');
  }

  var resource = ensureArray_(previousState.Assignment_Resources).find(function(item) {
    return String(item && item.Resource_ID || '') === resourceId;
  });
  if (!resource) {
    throw new Error('NOT_FOUND: 找不到要刪除的項目附件。');
  }

  var nextState = cloneObject_(previousState);
  nextState.Assignment_Resources = ensureArray_(nextState.Assignment_Resources).filter(function(item) {
    return String(item && item.Resource_ID || '') !== resourceId;
  });
  var driveFileId = String(resource.Drive_File_ID || '').trim()
    || extractDriveFileId_(resource.Google_Drive_URL);
  var recycleEntry = buildRecycleBinEntry_(
    nextState,
    actor,
    'assignment-resource',
    resourceId,
    String(resource.File_Name || resourceId),
    buildRecycleSnapshot_({ Assignment_Resources: [resource] }),
    driveFileId ? [driveFileId] : []
  );
  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveAssignmentResourceState: false,
    preserveRecycleBinState: false
  });

  var persistedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '刪除繳交項目附件',
      '已從繳交項目移除附件「' + String(resource.File_Name || resourceId) + '」。',
      'assignment',
      String(resource.Assignment_ID || ''),
      'warning',
      { source: 'deleteAssignmentResource', resourceId: resourceId }
    )
  ]);

  var driveTrashSummary = enqueueDeferredDriveTrash_(driveFileId ? [driveFileId] : []);
  return buildClientStateResultForUser_(persistedState, actor, {
    deletedAssignmentResource: resource,
    recycleBinItem: recycleEntry,
    driveTrashSummary: driveTrashSummary
  });
}

function getDesignServiceSettings_(state) {
  var settings = ensureArray_(state && state.Design_Service_Settings)[0] || {};
  return hydrateDesignServiceSettingsRecord_(settings);
}

function getDesignServiceOrderById_(state, serviceOrderId) {
  var targetId = String(serviceOrderId || '').trim();
  return ensureArray_(state && state.Design_Service_Orders).find(function(order) {
    return String(order.Service_Order_ID || '') === targetId;
  }) || null;
}

function getDesignServiceEligibleUserIds_(state, settings) {
  var requestedIds = ensureArray_(settings && settings.Eligible_User_IDs).map(function(userId) {
    return String(userId || '').trim();
  });
  return ensureArray_(state && state.Users).filter(function(user) {
    return requestedIds.indexOf(String(user.User_ID || '')) >= 0
      && canProduceDesignService_(user);
  }).map(function(user) {
    return String(user.User_ID || '');
  });
}

function canProduceDesignService_(user) {
  return Boolean(user && user.User_ID && user.Status === 'Active'
    && (user.Role === 'Admin' || isShapePrintLeader_(user)));
}

function designServiceLeaderOwner_(state, order) {
  var owner = resolveAuditActor_(state, order.Responsible_User_ID);
  return isShapePrintLeader_(owner) ? owner : null;
}

function canUploadDesignServiceOrder_(state, order, actor) {
  if (order.Responsible_User_ID === actor.User_ID) return canProduceDesignService_(actor);
  return actor.Role === 'SuperAdmin' && !designServiceLeaderOwner_(state, order);
}

function getDesignServiceAssignmentContext_(state, assignmentId, teamId) {
  var targetAssignmentId = String(assignmentId || '').trim();
  var targetTeamId = String(teamId || '').trim();
  var assignment = ensureArray_(state && state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === targetAssignmentId;
  }) || null;
  if (!assignment) {
    throw new Error('找不到指定的繳交項目。');
  }
  if (!targetTeamId || targetTeamId === 'T00' || !isAssignmentVisibleToTeam_(state, assignment, targetTeamId)) {
    throw new Error('FORBIDDEN: 這份繳交項目不在你的作業範圍內。');
  }

  var team = ensureArray_(state && state.Teams).find(function(item) {
    return String(item.Team_ID || '') === targetTeamId;
  }) || null;
  if (!team) {
    throw new Error('找不到申請小組。');
  }

  var stage = ensureArray_(state && state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
  }) || null;
  if (!stage) {
    throw new Error('找不到這份作業所屬的會審期數。');
  }

  return {
    assignment: assignment,
    team: team,
    stage: stage
  };
}

function getDesignServiceRequestStatusLabel_(status) {
  var labels = {
    '待接案': '待形印組接案',
    '製作中': '製作中',
    '待審核': '待形印組長審核',
    '退回修正': '退回修正',
    '已完成': '已完成'
  };
  return labels[String(status || '')] || String(status || '處理中');
}

function updateDesignServiceSettings_(state, settings) {
  state.Design_Service_Settings = [hydrateDesignServiceSettingsRecord_(settings)];
}

function handleConfigureDesignService_(payload) {
  var state = loadState_({ fresh: true });
  var actor = requireSessionUser_(state, payload, ['SuperAdmin']);
  var requestedIds = payload && payload.eligibleUserIds;
  if (typeof requestedIds === 'string') {
    try {
      requestedIds = JSON.parse(requestedIds);
    } catch (ignoreError) {
      requestedIds = requestedIds.split(',');
    }
  }

  var eligibleIds = ensureArray_(requestedIds).map(function(userId) {
    return String(userId || '').trim();
  }).filter(function(userId, index, list) {
    return userId && list.indexOf(userId) === index;
  });
  var invalidIds = eligibleIds.filter(function(userId) {
    return !ensureArray_(state.Users).some(function(user) {
      return String(user.User_ID || '') === userId && canProduceDesignService_(user);
    });
  });
  if (invalidIds.length > 0) {
    throw new Error('只能指定啟用中的形印組長或組員接案。');
  }

  var settings = getDesignServiceSettings_(state);
  var enabled = payload.enabled === true || String(payload.enabled || '').toLowerCase() === 'true';
  if (settings.Enabled === enabled
    && JSON.stringify(ensureArray_(settings.Eligible_User_IDs)) === JSON.stringify(eligibleIds)) {
    return buildClientStateResultForUser_(state, actor, { designServiceSettings: settings });
  }

  var previousState = cloneObject_(state);
  settings.Enabled = enabled;
  settings.Eligible_User_IDs = eligibleIds;
  settings.Updated_At = nowString_();
  settings.Updated_By_User_ID = String(actor.User_ID || '');
  updateDesignServiceSettings_(state, settings);

  persistState_(state, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false
  });
  try {
    state = loadState_({ fresh: true });
  } catch (readError) {
    Logger.log('DESIGN_SERVICE_SETTINGS_READBACK_FAILED: ' + readError);
    throw new Error('SERVICE_SETTINGS_NOT_CONFIRMED: 設定已送出，但目前無法確認雲端結果；請重新開啟設定檢查後再操作。');
  }
  var confirmed = getDesignServiceSettings_(state);
  if (confirmed.Enabled !== settings.Enabled
    || JSON.stringify(ensureArray_(confirmed.Eligible_User_IDs)) !== JSON.stringify(eligibleIds)) {
    throw new Error('SERVICE_SETTINGS_NOT_CONFIRMED: 雲端設定與送出的內容不一致，請重新載入後再儲存。');
  }
  try {
    appendActivityLogEntries_([
      createActivityLogEntry_(
        actor,
        '設定形印代做',
        '已' + (settings.Enabled ? '開啟' : '關閉') + '形印代做，指定 ' + eligibleIds.length + ' 位形印組員可接案。',
        'design-service',
        settings.Settings_ID,
        'normal',
        { source: 'configureDesignService', enabled: settings.Enabled, eligibleUserIds: eligibleIds }
      )
    ]);
  } catch (activityLogError) {
    Logger.log('DESIGN_SERVICE_SETTINGS_ACTIVITY_LOG_FAILED: ' + activityLogError);
  }

  return buildClientStateResultForUser_(state, actor, {
    designServiceSettings: confirmed
  });
}

function handleRequestDesignService_(payload) {
  var state = loadState_();
  var previousState = cloneObject_(state);
  var actor = requireSessionUser_(state, payload);
  if (!hasStudentTeamForUser_(actor)) {
    throw new Error('只有正式小組可以申請形印代做。');
  }
  var settings = getDesignServiceSettings_(state);
  if (settings.Enabled !== true) {
    throw new Error('目前尚未開放形印代做申請。');
  }

  var context = getDesignServiceAssignmentContext_(state, payload.assignmentId, actor.Team_ID);
  var existingOrder = ensureArray_(state.Design_Service_Orders).find(function(order) {
    return String(order.Assignment_ID || '') === String(context.assignment.Assignment_ID || '')
      && String(order.Team_ID || '') === String(actor.Team_ID || '')
      && String(order.Status || '') !== '取消';
  }) || null;
  if (existingOrder) {
    throw new Error('這份作業已經有形印代做案件，請直接查看目前案件狀態。');
  }

  var requestedAt = nowString_();
  var order = hydrateDesignServiceOrderRecord_({
    Service_Order_ID: generateSequentialId_('DS', state.Design_Service_Orders, 'Service_Order_ID'),
    Assignment_ID: context.assignment.Assignment_ID,
    Stage_ID: context.stage.Stage_ID,
    Team_ID: actor.Team_ID,
    Requested_By_User_ID: actor.User_ID,
    Requested_At: requestedAt,
    Status: '待接案',
    Updated_At: requestedAt
  });
  state.Design_Service_Orders.unshift(order);

  var adminIds = getDesignServiceEligibleUserIds_(state, settings);
  var leaderIds = ensureArray_(state.Users).filter(function(user) {
    return String(user.Role || '') === 'SuperAdmin' && String(user.Status || '') === 'Active';
  }).map(function(user) {
    return String(user.User_ID || '');
  });
  createNotifications_(state, {
    type: 'design-service-request',
    title: '收到形印代做申請',
    message: context.team.Team_Name + ' 申請「' + context.assignment.Title + '」由形印組協助製作，等待接案。',
    tab: 'design-service',
    refType: 'design-service-order',
    refId: order.Service_Order_ID,
    audience: { userIds: adminIds.concat(leaderIds) },
    createdAt: requestedAt,
    priority: 'high'
  });

  persistState_(state, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false
  });
  state = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '申請形印代做',
      context.team.Team_Name + ' 已申請「' + context.assignment.Title + '」由形印組協助製作。',
      'design-service',
      order.Service_Order_ID,
      'normal',
      { source: 'requestDesignService', assignmentId: context.assignment.Assignment_ID, teamId: actor.Team_ID }
    )
  ]);

  return buildClientStateResultForUser_(state, actor, {
    designServiceOrder: getDesignServiceOrderById_(state, order.Service_Order_ID)
  });
}

function loadDesignServiceClaimState_() {
  try {
    return loadState_({ fresh: true });
  } catch (error) {
    throw new Error('CLAIM_NOT_CONFIRMED: 尚未取得最新接案資料，請重試確認接案結果。');
  }
}

function handleClaimDesignServiceOrder_(payload) {
  // doPost holds the script lock through the fresh read, commit and confirmation.
  var state = loadDesignServiceClaimState_();
  var actor = requireSessionUser_(state, payload, ['SuperAdmin', 'Admin']);
  if (!canProduceDesignService_(actor)) {
    throw new Error('CLAIM_FORBIDDEN: 只有具接案資格的形印組長或組員可以接案。');
  }
  var order = getDesignServiceOrderById_(state, payload.serviceOrderId);
  if (!order) {
    throw new Error('CLAIM_UNAVAILABLE: 找不到這筆案件，可能已移除，請更新清單後再確認。');
  }
  var ownerId = String(order.Responsible_User_ID || '');
  if (ownerId === String(actor.User_ID || '') && ['製作中', '待審核', '退回修正', '已完成'].indexOf(order.Status) >= 0) {
    return buildClientStateResultForUser_(state, actor, {
      designServiceOrder: order, claimConfirmed: true, alreadyClaimed: true
    }, { includeHeatmap: false });
  }
  if (ownerId || order.Status !== '待接案') {
    throw new Error('CLAIM_TAKEN: 這筆案件已被接下或已進入下一個流程，請查看最新負責人。');
  }
  var settings = getDesignServiceSettings_(state);
  if (settings.Enabled !== true) {
    throw new Error('CLAIM_CLOSED: 目前暫停新的形印代做接案，已接下的案件不受影響。');
  }
  if (getDesignServiceEligibleUserIds_(state, settings).indexOf(String(actor.User_ID || '')) === -1) {
    throw new Error('CLAIM_FORBIDDEN: 你目前未被指定為可接案成員，請聯絡組長確認資格。');
  }
  try {
    getDesignServiceAssignmentContext_(state, order.Assignment_ID, order.Team_ID);
  } catch (contextError) {
    throw new Error('CLAIM_UNAVAILABLE: 案件對應的作業、小組或會期需要確認，請聯絡組長後再接案。');
  }
  var previousState = cloneObject_(state);

  var claimedAt = nowString_();
  order.Responsible_User_ID = String(actor.User_ID || '');
  order.Responsible_Name = String(actor.Name || '');
  order.Claimed_At = claimedAt;
  order.Status = '製作中';
  order.Updated_At = claimedAt;

  createNotifications_(state, {
    type: 'design-service-claimed',
    title: '形印代做已接案',
    message: '「' + order.Service_Order_ID + '」已由 ' + actor.Name + ' 接案製作。',
    tab: 'design-service',
    refType: 'design-service-order',
    refId: order.Service_Order_ID,
    audience: { teamIds: [order.Team_ID] },
    createdAt: claimedAt,
    priority: 'normal'
  });

  persistState_(state, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false
  });
  state = loadDesignServiceClaimState_();
  var confirmed = getDesignServiceOrderById_(state, order.Service_Order_ID);
  if (!confirmed || String(confirmed.Responsible_User_ID || '') !== String(actor.User_ID || '')
      || confirmed.Status !== '製作中' || confirmed.Claimed_At !== claimedAt) {
    throw new Error('CLAIM_NOT_CONFIRMED: 雲端尚未確認負責人，請重試確認；系統不會覆蓋其他人的接案。');
  }
  try {
    appendActivityLogEntries_([
      createActivityLogEntry_(
        actor,
        '接案形印代做',
        '已接下形印代做案件「' + order.Service_Order_ID + '」。',
        'design-service',
        order.Service_Order_ID,
        'normal',
        { source: 'claimDesignServiceOrder', teamId: order.Team_ID }
      )
    ]);
  } catch (logError) {
    Logger.log('Claim committed; activity log confirmation pending.');
  }

  return buildClientStateResultForUser_(state, actor, {
    designServiceOrder: confirmed, claimConfirmed: true, alreadyClaimed: false
  }, { includeHeatmap: false });
}

function updateDesignServiceOrderWithDrive_(state, actor, order, driveResult) {
  var submittedAt = nowString_();
  var leaderOwner = designServiceLeaderOwner_(state, order);
  order.File_Name = String(driveResult.fileName || '');
  order.Google_Drive_URL = String(driveResult.fileUrl || '');
  order.Drive_File_ID = String(driveResult.fileId || '');
  order.Drive_Folder_ID = String(driveResult.folderId || '');
  order.Submitted_At = submittedAt;
  order.Reviewed_By_User_ID = '';
  order.Reviewed_At = '';
  order.Review_Note = '';
  order.Status = '待審核';
  order.Updated_At = submittedAt;

  createNotifications_(state, {
    type: 'design-service-deliverable',
    title: '形印代做成果已送審',
    message: '「' + order.Service_Order_ID + '」已由 ' + String(actor.Name || '形印組員') + ' 上傳成果，'
      + (leaderOwner ? '等待製作的組長本人審核。' : '等待組長審核。'),
    tab: 'design-service',
    refType: 'design-service-order',
    refId: order.Service_Order_ID,
    audience: leaderOwner ? { userIds: [leaderOwner.User_ID], teamIds: [order.Team_ID] } : {
      roles: ['SuperAdmin'],
      teamIds: [order.Team_ID]
    },
    createdAt: submittedAt,
    priority: 'high'
  });

  return submittedAt;
}

function handleUploadDesignServiceDeliverable_(payload) {
  var state = loadState_();
  var previousState = cloneObject_(state);
  var actor = requireSessionUser_(state, payload, ['SuperAdmin', 'Admin']);
  var order = getDesignServiceOrderById_(state, payload.serviceOrderId);
  if (!order) {
    throw new Error('找不到指定的形印代做案件。');
  }
  if (!canUploadDesignServiceOrder_(state, order, actor)) {
    throw new Error('FORBIDDEN: 只有案件負責人可以上傳形印代做成果。');
  }
  if (['製作中', '退回修正'].indexOf(String(order.Status || '')) === -1) {
    throw new Error('目前案件狀態不開放上傳成果。');
  }

  var fileName = String(payload.fileName || payload.sourceFileName || '').trim();
  var fileContentBase64 = String(payload.fileContentBase64 || payload.base64 || '').trim();
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim();
  var fileSize = Number(payload.fileSize || 0);
  if (!fileName || !fileContentBase64) {
    throw new Error('請直接選擇要上傳的成果檔案。');
  }
  if (fileSize > MAX_BROWSER_UPLOAD_SIZE_BYTES) {
    throw new Error('成果檔案超過目前直傳上限 18 MB，請改用穩定上傳頁。');
  }

  var parsedFile = parseFileMeta_(fileName);
  if (!parsedFile.extension || !isSupportedUploadExtension_(parsedFile.extension)) {
    throw new Error('目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }
  var assignment = ensureArray_(state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === String(order.Assignment_ID || '');
  }) || null;
  var stage = ensureArray_(state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(order.Stage_ID || '');
  }) || null;
  var team = ensureArray_(state.Teams).find(function(item) {
    return String(item.Team_ID || '') === String(order.Team_ID || '');
  }) || null;
  if (!assignment || !stage || !team) {
    throw new Error('找不到形印代做案件的作業、會審或小組資料。');
  }

  var driveResult = createDriveFileFromBase64_(
    fileContentBase64,
    mimeType,
    fileName,
    [stage.Stage_Name, team.Team_Name, '形印代做', assignment.Title, order.Service_Order_ID],
    fileName
  );
  updateDesignServiceOrderWithDrive_(state, actor, order, driveResult);

  persistState_(state, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false
  });
  state = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '上傳形印代做成果',
      '已將「' + driveResult.fileName + '」送入形印代做案件「' + order.Service_Order_ID + '」等待審核。',
      'design-service',
      order.Service_Order_ID,
      'normal',
      { source: 'uploadDesignServiceDeliverable', driveFileId: driveResult.fileId }
    )
  ]);

  return buildClientStateResultForUser_(state, actor, {
    designServiceOrder: getDesignServiceOrderById_(state, order.Service_Order_ID),
    drive: driveResult
  });
}

function loadDesignServiceReviewState_() {
  try {
    return loadState_({ fresh: true });
  } catch (error) {
    throw new Error('REVIEW_NOT_CONFIRMED: 尚未取得最新審核資料，請保留意見並重試確認。');
  }
}

function handleReviewDesignServiceOrder_(payload) {
  // doPost holds the lock through the fresh read, write and confirmation.
  var state = loadDesignServiceReviewState_();
  var reviewer = requireSessionUser_(state, payload, ['SuperAdmin']);
  var order = getDesignServiceOrderById_(state, payload.serviceOrderId);
  var decision = String(payload.status || '').trim();
  var reviewNote = String(payload.reviewNote || payload.comment || '').trim();
  if (!order) {
    throw new Error('REVIEW_UNAVAILABLE: 找不到這筆案件，請保留意見並更新清單後確認。');
  }
  var leaderOwner = designServiceLeaderOwner_(state, order);
  if (leaderOwner && leaderOwner.User_ID !== reviewer.User_ID) {
    throw new Error('FORBIDDEN: 這份成果只能由製作的形印組長本人審核。');
  }
  if (['通過', '退件'].indexOf(decision) === -1) {
    throw new Error('請選擇通過或退回修正。');
  }
  if (decision === '退件' && !reviewNote) {
    throw new Error('REVIEW_NOTE_REQUIRED: 退回修正前請先填寫審核意見。');
  }
  if (!order.Drive_File_ID || !order.Submitted_At) {
    throw new Error('REVIEW_UNAVAILABLE: 尚未取得完整成果檔案，請更新清單後確認。');
  }
  if ((typeof payload.expectedDriveFileId !== 'undefined' && String(payload.expectedDriveFileId) !== order.Drive_File_ID)
      || (typeof payload.expectedSubmittedAt !== 'undefined' && String(payload.expectedSubmittedAt) !== order.Submitted_At)) {
    throw new Error('REVIEW_CHANGED: 成果檔案已更新，這次沒有審核；請重新開啟最新成果後確認。');
  }
  var nextStatus = decision === '通過' ? '已完成' : '退回修正';
  if (order.Status === nextStatus && order.Reviewed_By_User_ID === String(reviewer.User_ID || '')
      && order.Reviewed_At && order.Review_Note === reviewNote) {
    return buildClientStateResultForUser_(state, reviewer, {
      designServiceOrder: order, reviewConfirmed: true, alreadyReviewed: true
    }, { includeHeatmap: false });
  }
  if (order.Status !== '待審核') {
    throw new Error('REVIEW_CHANGED: 案件已由其他操作更新，這次沒有覆蓋結果；請重新確認最新狀態。');
  }
  var previousState = cloneObject_(state);

  var reviewedAt = nowString_();
  order.Status = nextStatus;
  order.Reviewed_By_User_ID = String(reviewer.User_ID || '');
  order.Reviewed_At = reviewedAt;
  order.Review_Note = reviewNote;
  order.Updated_At = reviewedAt;

  createNotifications_(state, {
    type: decision === '通過' ? 'design-service-approved' : 'design-service-rejected',
    title: decision === '通過' ? '形印代做成果已完成' : '形印代做成果需要修正',
    message: decision === '通過'
      ? '案件「' + order.Service_Order_ID + '」已通過形印組長審核。'
      : '案件「' + order.Service_Order_ID + '」已退回修正。' + (order.Review_Note ? ' 審核意見：' + order.Review_Note : ''),
    tab: 'design-service',
    refType: 'design-service-order',
    refId: order.Service_Order_ID,
    audience: {
      teamIds: [order.Team_ID],
      userIds: order.Responsible_User_ID ? [order.Responsible_User_ID] : []
    },
    createdAt: reviewedAt,
    priority: decision === '通過' ? 'normal' : 'high'
  });

  persistState_(state, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false
  });
  state = loadDesignServiceReviewState_();
  var confirmed = getDesignServiceOrderById_(state, order.Service_Order_ID);
  if (!confirmed || confirmed.Status !== nextStatus || confirmed.Drive_File_ID !== order.Drive_File_ID
      || confirmed.Submitted_At !== order.Submitted_At || confirmed.Reviewed_By_User_ID !== reviewer.User_ID
      || confirmed.Reviewed_At !== reviewedAt || confirmed.Review_Note !== reviewNote) {
    throw new Error('REVIEW_NOT_CONFIRMED: 雲端尚未確認審核結果，請保留此頁並重試確認。');
  }
  try {
    appendActivityLogEntries_([
      createActivityLogEntry_(
        reviewer,
        decision === '通過' ? '通過形印代做審核' : '退回形印代做成果',
        '已將形印代做案件「' + order.Service_Order_ID + '」標記為「' + order.Status + '」。',
        'design-service',
        order.Service_Order_ID,
        decision === '通過' ? 'normal' : 'warning',
        { source: 'reviewDesignServiceOrder', decision: decision, reviewNote: order.Review_Note }
      )
    ]);
  } catch (logError) {
    Logger.log('Review committed; activity log confirmation pending.');
  }

  return buildClientStateResultForUser_(state, reviewer, {
    designServiceOrder: confirmed, reviewConfirmed: true, alreadyReviewed: false
  }, { includeHeatmap: false });
}

function handleLargeFileFormUpload_(payload, resumableDriveResult) {
  var state = loadState_();
  var currentUser = requireStudentUploadActor_(state, payload);
  var isResumable = Boolean(resumableDriveResult && resumableDriveResult.fileId);
  var userId = String(payload.userId || '').trim();
  var stageId = String(payload.stageId || '').trim();
  var teamId = String(payload.teamId || '').trim();
  var groupKey = String(payload.groupKey || '').trim();
  var baseName = String(payload.baseName || '').trim();
  var sourceFileName = String(payload.sourceFileName || '').trim();
  var extension = String(payload.extension || '').trim();
  var sessionKey = String(payload.sessionKey || '').trim();
  var blob = isResumable ? null : resolveUploadBlob_(payload.uploadFile);
  var fileSize = isResumable ? Number(payload.fileSize || 0) : getBlobSizeBytes_(blob);
  var actualFileName = sanitizeDriveEntryName_(
    isResumable ? sourceFileName : (blob.getName && blob.getName()),
    sourceFileName || 'upload.bin'
  );
  var parsedActualFile = parseFileMeta_(actualFileName);

  if (userId && userId !== String(currentUser.User_ID || '')) {
    throw new Error('FORBIDDEN: 穩定上傳的使用者資訊不符。');
  }

  if (fileSize > (isResumable ? MAX_RESUMABLE_UPLOAD_SIZE_BYTES : MAX_STABLE_WEBAPP_UPLOAD_SIZE_BYTES)) {
    throw new Error(isResumable
      ? '檔案超過目前分段上傳上限。'
      : '檔案超過穩定上傳頁 50 MB 上限。');
  }

  var effectiveTeamId = currentUser.Team_ID;

  var activeStage = stageId
    ? state.Config_Stages.find(function(stage) { return stage.Stage_ID === stageId; })
    : state.Config_Stages.find(function(stage) { return stage.Is_Active === true; });
  if (!activeStage) {
    throw new Error('No active stage found for upload.');
  }

  var team = state.Teams.find(function(item) {
    return item.Team_ID === effectiveTeamId;
  });
  if (!team) {
    throw new Error('Team not found: ' + effectiveTeamId);
  }

  var resolvedBaseName = String(baseName || parsedActualFile.baseName || '').trim();
  var resolvedExtension = String(extension || parsedActualFile.extension || '').trim();
  if (!resolvedBaseName) {
    throw new Error('檔案主名稱不可為空白。');
  }
  if (!resolvedExtension) {
    throw new Error('檔案名稱需包含副檔名。');
  }
  if (!isSupportedUploadExtension_(resolvedExtension)) {
    throw new Error('目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }

  var resolvedGroupKey = String(groupKey || makeFileGroupKey_(activeStage.Stage_ID, effectiveTeamId, resolvedBaseName)).trim();
  var latestFile = getLatestFileForGroup_(state.Files, resolvedGroupKey);
  if (latestFile && latestFile.Check_Status !== '退件') {
    throw new Error('Only rejected attachments can be resubmitted.');
  }

  var relatedFiles = state.Files.filter(function(file) {
    return file.File_Group_Key === resolvedGroupKey;
  });
  var highestVersion = relatedFiles.reduce(function(max, file) {
    return Math.max(max, Number(file.Version_No || 1));
  }, 0);
  var nextVersion = highestVersion + 1;
  var storedFileName = buildVersionedFileName_(resolvedBaseName, nextVersion, resolvedExtension);
  var uploadNote = latestFile ? '退件後重新繳交' : '首次繳交';
  var driveResult = resumableDriveResult || createDriveFileFromBlob_(blob, [activeStage.Stage_Name, team.Team_Name], storedFileName);
  if (isResumable) {
    renameDriveResultIfNeeded_(driveResult, storedFileName);
  }
  var uploadTime = nowString_();
  var nextFileId = generateSequentialId_('F', state.Files, 'File_ID');

  var createdFile = hydrateFileRecord_({
    File_ID: nextFileId,
    Stage_ID: activeStage.Stage_ID,
    Team_ID: effectiveTeamId,
    File_Name: storedFileName,
    Google_Drive_URL: driveResult.fileUrl,
    Upload_Time: uploadTime,
    Check_Status: '未審',
    Comment: '',
    Base_File_Name: resolvedBaseName,
    File_Extension: resolvedExtension,
    Version_No: nextVersion,
    File_Group_Key: resolvedGroupKey,
    Revision_Notes: uploadNote,
    Drive_File_ID: driveResult.fileId,
    Drive_Folder_ID: driveResult.folderId
  });

  state.Files.unshift(createdFile);
  refreshFileVersionMetadata_(state.Files);

  createNotifications_(state, {
    type: nextVersion > 1 ? 'file-version' : 'file-upload',
    title: team.Team_Name + ' 已送出附件',
    message: '「' + storedFileName + '」已進入 ' + activeStage.Stage_Name + ' 繳交流程。',
    tab: 'files',
    refType: 'file',
    refId: nextFileId,
    audience: {
      roles: ['SuperAdmin', 'Admin'],
      teamIds: [effectiveTeamId]
    },
    createdAt: uploadTime,
    priority: nextVersion > 1 ? 'high' : 'normal'
  });

  persistState_(state);

  appendActivityLogEntries_([
    createActivityLogEntry_(
      currentUser,
      nextVersion > 1 ? '重新繳交檔案' : '上傳檔案',
      '已透過大檔上傳流程將「' + storedFileName + '」送入「' + activeStage.Stage_Name + '」的 ' + team.Team_Name + ' 收件資料夾。',
      'file',
      nextFileId,
      nextVersion > 1 ? 'warning' : 'normal',
      { source: 'largeFileUpload', teamId: effectiveTeamId, stageId: activeStage.Stage_ID, version: nextVersion }
    )
  ]);

  return {
    status: 'success',
    mode: 'file',
    sessionKey: sessionKey,
    fileId: createdFile.File_ID,
    fileName: createdFile.File_Name,
    fileUrl: createdFile.Google_Drive_URL,
    driveFileId: driveResult.fileId,
    driveFolderId: driveResult.folderId,
    folderPath: driveResult.folderPath,
    uploadedAt: uploadTime
  };
}

function handleLargeAssignmentAssetFormUpload_(payload, resumableDriveResult) {
  var state = loadState_();
  var currentUser = requireStudentUploadActor_(state, payload);
  var isResumable = Boolean(resumableDriveResult && resumableDriveResult.fileId);
  var userId = String(payload.userId || '').trim();
  var assignmentId = String(payload.assignmentId || '').trim();
  var teamId = String(payload.teamId || '').trim();
  var sessionKey = String(payload.sessionKey || '').trim();
  var sourceFileName = String(payload.sourceFileName || '').trim();
  var blob = isResumable ? null : resolveUploadBlob_(payload.uploadFile);
  var fileSize = isResumable ? Number(payload.fileSize || 0) : getBlobSizeBytes_(blob);
  var actualFileName = sanitizeDriveEntryName_(
    isResumable ? sourceFileName : (blob.getName && blob.getName()),
    sourceFileName || 'upload.bin'
  );
  var parsedFile = parseFileMeta_(actualFileName);
  var extension = String(parsedFile.extension || '').trim();

  if (userId && userId !== String(currentUser.User_ID || '')) {
    throw new Error('FORBIDDEN: 穩定上傳的使用者資訊不符。');
  }
  if (!assignmentId) {
    throw new Error('穩定上傳缺少 assignmentId。');
  }
  if (fileSize > (isResumable ? MAX_RESUMABLE_UPLOAD_SIZE_BYTES : MAX_STABLE_WEBAPP_UPLOAD_SIZE_BYTES)) {
    throw new Error(isResumable
      ? '檔案超過目前分段上傳上限。'
      : '檔案超過穩定上傳頁 50 MB 上限。');
  }
  if (!extension) {
    throw new Error('檔案名稱需包含副檔名。');
  }
  if (!isSupportedUploadExtension_(extension)) {
    throw new Error('目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }

  var assignment = ensureArray_(state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === assignmentId;
  });
  if (!assignment) {
    throw new Error('Assignment not found: ' + assignmentId);
  }

  var effectiveTeamId = currentUser.Team_ID;
  if (getAssignmentTargetTeamIds_(state, assignment).indexOf(effectiveTeamId) === -1) {
    throw new Error('這份作業不在此小組的目標範圍內。');
  }

  var stage = ensureArray_(state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(assignment.Stage_ID || '');
  }) || ensureArray_(state.Config_Stages).find(function(item) {
    return item.Is_Active === true;
  });
  if (!stage) {
    throw new Error('找不到對應的會審期數。');
  }

  var team = ensureArray_(state.Teams).find(function(item) {
    return String(item.Team_ID || '') === effectiveTeamId;
  });
  if (!team) {
    throw new Error('Team not found: ' + effectiveTeamId);
  }

  var existingSubmissions = ensureArray_(state.Assignment_Submissions).filter(function(submission) {
    return String(submission.Assignment_ID || '') === assignment.Assignment_ID
      && String(submission.Team_ID || '') === effectiveTeamId;
  });
  var latestSubmission = existingSubmissions.slice().sort(function(a, b) {
    var numberDiff = Number(b.Submission_No || 1) - Number(a.Submission_No || 1);
    if (numberDiff !== 0) return numberDiff;
    return new Date(b.Submitted_At).getTime() - new Date(a.Submitted_At).getTime();
  })[0] || null;

  if (latestSubmission && (assignment.Allow_ReSubmit !== true || !isAssignmentSubmissionRejected_(latestSubmission))) {
    throw new Error('只有被退回修正後，才能重新繳交。');
  }

  var nextSubmissionNo = latestSubmission ? Number(latestSubmission.Submission_No || 1) + 1 : 1;
  var storedFileName = buildAssignmentSubmissionFileName_(actualFileName, nextSubmissionNo);
  var driveResult = resumableDriveResult || createDriveFileFromBlob_(
      blob,
      [stage.Stage_Name, team.Team_Name, '公告作業', assignment.Title],
      storedFileName
    );
  if (isResumable) {
    renameDriveResultIfNeeded_(driveResult, storedFileName);
  }

  return {
    status: 'success',
    mode: 'assignment-asset',
    sessionKey: sessionKey,
    assignmentId: assignment.Assignment_ID,
    assetReceipt: issueAssignmentAssetReceipt_(currentUser, assignment, driveResult),
    fileName: driveResult.fileName,
    sourceFileName: actualFileName,
    fileUrl: driveResult.fileUrl,
    driveFileId: driveResult.fileId,
    driveFolderId: driveResult.folderId,
    folderPath: driveResult.folderPath,
    uploadedAt: nowString_()
  };
}

function handleLargeAssignmentResourceFormUpload_(payload, resumableDriveResult) {
  var previousState = loadState_();
  var actor = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  var isResumable = Boolean(resumableDriveResult && resumableDriveResult.fileId);
  var userId = String(payload && payload.userId || '').trim();
  var assignmentId = String(payload && payload.assignmentId || '').trim();
  var sessionKey = String(payload && payload.sessionKey || '').trim();
  var sourceFileName = String(payload && payload.sourceFileName || '').trim();
  var blob = isResumable ? null : resolveUploadBlob_(payload && payload.uploadFile);
  var fileSize = isResumable ? Number(payload && payload.fileSize || 0) : getBlobSizeBytes_(blob);
  var actualFileName = sanitizeDriveEntryName_(
    isResumable ? sourceFileName : (blob.getName && blob.getName()),
    sourceFileName || 'attachment.bin'
  );
  var parsedFile = parseFileMeta_(actualFileName);
  var extension = String(parsedFile.extension || '').trim();
  var mimeType = isResumable
    ? String(payload && payload.mimeType || 'application/octet-stream').trim() || 'application/octet-stream'
    : String(blob.getContentType && blob.getContentType() || 'application/octet-stream').trim() || 'application/octet-stream';

  if (userId && userId !== String(actor.User_ID || '')) {
    throw new Error('FORBIDDEN: 穩定上傳的使用者資訊不符。');
  }
  if (!assignmentId) {
    throw new Error('穩定上傳缺少 assignmentId。');
  }
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    throw new Error('附件大小無效，請重新選擇檔案。');
  }
  if (fileSize > (isResumable ? MAX_RESUMABLE_UPLOAD_SIZE_BYTES : MAX_STABLE_WEBAPP_UPLOAD_SIZE_BYTES)) {
    throw new Error(isResumable
      ? '附件超過目前分段上傳上限。'
      : '附件超過穩定上傳頁 50 MB 上限。');
  }
  if (!extension || !isSupportedAssignmentResourceExtension_(extension)) {
    throw new Error('項目附件支援 ai、pdf、psd、indd、圖片、zip、Office 與文字檔。');
  }

  var assignment = ensureArray_(previousState.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === assignmentId;
  });
  if (!assignment) {
    throw new Error('NOT_FOUND: 找不到指定的繳交項目。');
  }

  var driveResult = resumableDriveResult || createDriveFileFromBlob_(
    blob,
    getAssignmentResourceFolderSegments_(previousState, assignment),
    actualFileName
  );
  if (isResumable) {
    renameDriveResultIfNeeded_(driveResult, actualFileName);
  }

  var nextState = cloneObject_(previousState);
  var resource = addAssignmentResourceRecord_(
    nextState,
    assignment,
    actor,
    driveResult,
    actualFileName,
    mimeType,
    fileSize
  );

  try {
    persistState_(nextState, {
      existingState: previousState,
      nextRevision: getStateRevision_(previousState) + 1,
      preserveAssignmentResourceState: false
    });
  } catch (error) {
    trashNewUploadAfterFailure_(driveResult);
    throw error;
  }

  appendActivityLogEntries_([
    createActivityLogEntry_(
      actor,
      '新增繳交項目附件',
      '已透過穩定上傳將「' + String(resource.File_Name || actualFileName) + '」附加至「' + String(assignment.Title || assignmentId) + '」。',
      'assignment',
      assignmentId,
      'normal',
      { source: 'largeAssignmentResourceUpload', resourceId: resource.Resource_ID, fileSize: resource.File_Size }
    )
  ]);

  return {
    status: 'success',
    mode: 'assignment-resource',
    sessionKey: sessionKey,
    assignmentId: assignment.Assignment_ID,
    resourceId: resource.Resource_ID,
    fileName: resource.File_Name,
    fileUrl: resource.Google_Drive_URL,
    driveFileId: resource.Drive_File_ID,
    driveFolderId: resource.Drive_Folder_ID,
    folderPath: driveResult.folderPath,
    uploadedAt: resource.Created_At
  };
}

function handleLargeDesignServiceFormUpload_(payload, resumableDriveResult) {
  var state = loadState_();
  var previousState = cloneObject_(state);
  var currentUser = requireSessionUser_(state, payload, ['SuperAdmin', 'Admin']);
  var isResumable = Boolean(resumableDriveResult && resumableDriveResult.fileId);
  var serviceOrderId = String(payload.serviceOrderId || '').trim();
  var order = getDesignServiceOrderById_(state, serviceOrderId);
  if (!order) {
    throw new Error('找不到指定的形印代做案件。');
  }
  if (!canUploadDesignServiceOrder_(state, order, currentUser)) {
    throw new Error('FORBIDDEN: 只有案件負責人可以上傳形印代做成果。');
  }
  if (['製作中', '退回修正'].indexOf(String(order.Status || '')) === -1) {
    throw new Error('目前案件狀態不開放上傳成果。');
  }

  var blob = isResumable ? null : resolveUploadBlob_(payload.uploadFile);
  var fileSize = isResumable ? Number(payload.fileSize || 0) : getBlobSizeBytes_(blob);
  if (fileSize > (isResumable ? MAX_RESUMABLE_UPLOAD_SIZE_BYTES : MAX_STABLE_WEBAPP_UPLOAD_SIZE_BYTES)) {
    throw new Error(isResumable
      ? '檔案超過目前分段上傳上限。'
      : '檔案超過穩定上傳頁 50 MB 上限。');
  }

  var sourceFileName = String(payload.sourceFileName || '').trim();
  var actualFileName = sanitizeDriveEntryName_(
    isResumable ? sourceFileName : (blob.getName && blob.getName()),
    sourceFileName || 'design-service-deliverable.bin'
  );
  var parsedFile = parseFileMeta_(actualFileName);
  if (!parsedFile.extension || !isSupportedUploadExtension_(parsedFile.extension)) {
    throw new Error('目前只支援 ai、pdf、psd、indd、圖像格式與 zip。');
  }

  var assignment = ensureArray_(state.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === String(order.Assignment_ID || '');
  }) || null;
  var stage = ensureArray_(state.Config_Stages).find(function(item) {
    return String(item.Stage_ID || '') === String(order.Stage_ID || '');
  }) || null;
  var team = ensureArray_(state.Teams).find(function(item) {
    return String(item.Team_ID || '') === String(order.Team_ID || '');
  }) || null;
  if (!assignment || !stage || !team) {
    throw new Error('找不到形印代做案件的作業、會審或小組資料。');
  }

  var driveResult = resumableDriveResult || createDriveFileFromBlob_(
      blob,
      [stage.Stage_Name, team.Team_Name, '形印代做', assignment.Title, order.Service_Order_ID],
      actualFileName
    );
  if (isResumable) {
    renameDriveResultIfNeeded_(driveResult, actualFileName);
  }
  updateDesignServiceOrderWithDrive_(state, currentUser, order, driveResult);

  persistState_(state, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1,
    preserveDesignServiceState: false
  });
  state = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      currentUser,
      '上傳形印代做成果',
      '已透過穩定上傳將「' + driveResult.fileName + '」送入案件「' + order.Service_Order_ID + '」等待審核。',
      'design-service',
      order.Service_Order_ID,
      'normal',
      { source: 'largeDesignServiceUpload', driveFileId: driveResult.fileId }
    )
  ]);

  return {
    status: 'success',
    mode: 'design-service',
    sessionKey: String(payload.sessionKey || '').trim(),
    serviceOrderId: order.Service_Order_ID,
    fileName: driveResult.fileName,
    fileUrl: driveResult.fileUrl,
    driveFileId: driveResult.fileId,
    driveFolderId: driveResult.folderId,
    folderPath: driveResult.folderPath,
    uploadedAt: order.Submitted_At
  };
}

function handleReviewFile_(payload) {
  var state = loadState_();
  var reviewer = requireSessionUser_(state, payload, ['SuperAdmin', 'Admin']);
  var fileId = String(payload.fileId || '').trim();
  var status = String(payload.status || '').trim();
  var comment = String(payload.comment || '').trim();

  if (!fileId) {
    throw new Error('reviewFile requires `fileId`.');
  }

  if (!status) {
    throw new Error('reviewFile requires `status`.');
  }

  if (['未審', '通過', '退件'].indexOf(status) === -1) {
    throw new Error('Unsupported review status: ' + status);
  }

  var targetFile = state.Files.find(function(file) {
    return file.File_ID === fileId;
  });
  if (!targetFile) {
    throw new Error('File not found: ' + fileId);
  }

  if (reviewer.Role === 'Admin' && reviewer.Team_ID === targetFile.Team_ID) {
    throw new Error('Conflict of interest: reviewer cannot review their own team file.');
  }

  targetFile.Check_Status = status;
  targetFile.Comment = status === '退件'
    ? (comment || '退件（未填寫詳細理由）')
    : '';

  createNotifications_(state, {
    type: status === '退件' ? 'file-rejected' : 'file-approved',
    title: status === '退件' ? '檔案退件通知' : '檔案審核通過',
    message: status === '退件'
      ? '「' + targetFile.File_Name + '」已退件。' + (targetFile.Comment ? ' 審核意見：' + targetFile.Comment : '')
      : '「' + targetFile.File_Name + '」已通過審核。',
    tab: 'files',
    refType: 'file',
    refId: targetFile.File_ID,
    audience: {
      roles: ['SuperAdmin', 'Admin'],
      teamIds: [targetFile.Team_ID]
    },
    createdAt: nowString_(),
    priority: status === '退件' ? 'high' : 'normal'
  });

  persistState_(state);
  state = loadState_();

  appendActivityLogEntries_([
    createActivityLogEntry_(
      reviewer,
      status === '退件' ? '退件檔案' : status === '通過' ? '通過檔案審核' : '更新檔案審核',
      '已將「' + targetFile.File_Name + '」標記為「' + status + '」' + (status === '退件' && targetFile.Comment ? '，並附上退件意見。' : '。'),
      'file',
      targetFile.File_ID,
      status === '退件' ? 'warning' : 'normal',
      { source: 'reviewFile', teamId: targetFile.Team_ID, status: status }
    )
  ]);

  return buildClientStateResultForUser_(state, reviewer, {
    file: state.Files.find(function(file) {
      return file.File_ID === targetFile.File_ID;
    }) || hydrateFileRecord_(targetFile)
  });
}

function handleReviewAssignmentSubmission_(payload) {
  var previousState = loadState_();
  var reviewer = requireSessionUser_(previousState, payload, ['SuperAdmin', 'Admin']);
  assertExpectedStateRevision_(payload, previousState);

  var submissionId = String(payload && payload.submissionId || '').trim();
  var decision = String(payload && (payload.status || payload.decision) || '').trim();
  var reviewNote = String(payload && (payload.reviewNote || payload.comment) || '').trim();

  if (!submissionId) {
    throw new Error('reviewAssignmentSubmission requires `submissionId`.');
  }

  if (['通過', '退回修正'].indexOf(decision) === -1) {
    throw new Error('Unsupported assignment review decision: ' + decision);
  }

  if (decision === '退回修正' && !reviewNote) {
    throw new Error('退回修正前請先填寫審核意見。');
  }

  var targetSubmission = ensureArray_(previousState.Assignment_Submissions).find(function(submission) {
    return String(submission.Submission_ID || '') === submissionId;
  }) || null;
  if (!targetSubmission) {
    throw new Error('NOT_FOUND: 找不到指定的繳交紀錄，資料可能已被其他使用者更新。');
  }

  var assignment = ensureArray_(previousState.Assignments).find(function(item) {
    return String(item.Assignment_ID || '') === String(targetSubmission.Assignment_ID || '');
  }) || null;
  if (!assignment) {
    throw new Error('NOT_FOUND: 找不到這筆繳交紀錄所屬的繳交項目。');
  }

  var targetTeamId = String(targetSubmission.Team_ID || '').trim();
  if (!targetTeamId || getAssignmentTargetTeamIds_(previousState, assignment).indexOf(targetTeamId) === -1) {
    throw new Error('FORBIDDEN: 這筆繳交紀錄不在該項目的目標組別範圍內。');
  }

  if (reviewer.Role === 'Admin' && String(reviewer.Team_ID || '') === targetTeamId) {
    throw new Error('Conflict of interest: reviewer cannot review their own team submission.');
  }

  var latestSubmission = ensureArray_(previousState.Assignment_Submissions).filter(function(submission) {
    return String(submission.Assignment_ID || '') === String(assignment.Assignment_ID || '')
      && String(submission.Team_ID || '') === targetTeamId;
  }).sort(function(a, b) {
    var numberDiff = Number(b.Submission_No || 1) - Number(a.Submission_No || 1);
    if (numberDiff !== 0) return numberDiff;
    return String(b.Submitted_At || '').localeCompare(String(a.Submitted_At || ''));
  })[0] || null;

  if (!latestSubmission || String(latestSubmission.Submission_ID || '') !== submissionId) {
    throw new Error('STALE_SUBMISSION: 請重新載入後審核該小組最新的繳交紀錄。');
  }

  var now = nowString_();
  var nextState = cloneObject_(previousState);
  var nextSubmission = ensureArray_(nextState.Assignment_Submissions).find(function(submission) {
    return String(submission.Submission_ID || '') === submissionId;
  });
  nextSubmission.Status = decision;
  nextSubmission.Reviewed_By_User_ID = String(reviewer.User_ID || '');
  nextSubmission.Reviewed_At = now;
  nextSubmission.Review_Note = decision === '退回修正'
    ? reviewNote
    : reviewNote;
  nextSubmission.Updated_At = now;

  var team = ensureArray_(nextState.Teams).find(function(item) {
    return String(item.Team_ID || '') === targetTeamId;
  }) || null;
  var teamName = team ? String(team.Team_Name || targetTeamId) : targetTeamId;
  var decisionLabel = decision === '退回修正' ? '退回修正' : '審核通過';
  var notificationMessage = '「' + String(assignment.Title || '繳交項目') + '」的第 '
    + String(nextSubmission.Submission_No || 1) + ' 次繳交已' + decisionLabel + '。'
    + (reviewNote ? ' 審核意見：' + reviewNote : '');

  createNotifications_(nextState, {
    type: 'assignment-review',
    title: decision === '退回修正' ? '繳交項目退回修正' : '繳交項目審核通過',
    message: notificationMessage,
    tab: 'files',
    refType: 'assignment',
    refId: assignment.Assignment_ID,
    audience: {
      teamIds: [targetTeamId],
      excludeUserIds: [reviewer.User_ID]
    },
    createdAt: now,
    priority: decision === '退回修正' ? 'high' : 'normal'
  });

  nextState.Discussion_Comments.push(hydrateDiscussionCommentRecord_({
    Comment_ID: generateSequentialId_('CMT', nextState.Discussion_Comments, 'Comment_ID'),
    Ref_Type: 'assignment',
    Ref_ID: assignment.Assignment_ID,
    User_ID: reviewer.User_ID,
    Team_ID: targetTeamId,
    Author_Name: reviewer.Name,
    Author_Role: reviewer.Role,
    Kind: 'system',
    Message: teamName + ' 第 ' + String(nextSubmission.Submission_No || 1) + ' 次繳交已' + decisionLabel + '。'
      + (reviewNote ? ' 審核意見：' + reviewNote : ''),
    Created_At: now
  }));

  persistState_(nextState, {
    existingState: previousState,
    nextRevision: getStateRevision_(previousState) + 1
  });

  var savedState = loadState_();
  appendActivityLogEntries_([
    createActivityLogEntry_(
      reviewer,
      decision === '退回修正' ? '退回繳交項目' : '通過繳交項目審核',
      '已將「' + String(assignment.Title || '繳交項目') + '」的 ' + teamName + ' 第 '
        + String(nextSubmission.Submission_No || 1) + ' 次繳交標記為「' + decision + '」。',
      'submission',
      submissionId,
      decision === '退回修正' ? 'warning' : 'normal',
      {
        source: 'reviewAssignmentSubmission',
        assignmentId: assignment.Assignment_ID,
        teamId: targetTeamId,
        status: decision,
        reviewNote: reviewNote
      }
    )
  ]);

  return buildClientStateResultForUser_(savedState, reviewer, {
    submission: savedState.Assignment_Submissions.find(function(submission) {
      return String(submission.Submission_ID || '') === submissionId;
    }) || null
  });
}

function handleMarkNotificationsRead_(payload) {
  var state = loadState_();
  var currentUser = requireSessionUser_(state, payload);
  var userId = String(currentUser.User_ID || '');
  var notificationIds = ensureArray_(payload.notificationIds).map(function(notificationId) {
    return String(notificationId);
  });
  var markAll = payload.all === true || notificationIds.length === 0;

  state.Notifications.forEach(function(notification) {
    if (notification.User_ID !== userId) return;
    if (markAll || notificationIds.indexOf(notification.Notification_ID) >= 0) {
      notification.Read = true;
    }
  });

  persistState_(state);
  state = loadState_();

  return buildClientStateResultForUser_(state, currentUser, {
    notifications: state.Notifications.filter(function(notification) {
      return notification.User_ID === userId;
    })
  });
}

function handleClearNotifications_(payload) {
  var state = loadState_();
  var currentUser = requireSessionUser_(state, payload);
  var userId = String(currentUser.User_ID || '');
  var scope = String(payload.scope || 'selected').trim();
  var notificationIds = ensureArray_(payload.notificationIds).map(function(notificationId) {
    return String(notificationId);
  });

  state.Notifications = state.Notifications.filter(function(notification) {
    if (notification.User_ID !== userId) {
      return true;
    }

    if (scope === 'all') {
      return false;
    }

    if (scope === 'read') {
      return notification.Read !== true;
    }

    if (scope === 'selected') {
      return notificationIds.indexOf(notification.Notification_ID) === -1;
    }

    return true;
  });

  persistState_(state);
  state = loadState_();

  return buildClientStateResultForUser_(state, currentUser, {
    notifications: state.Notifications.filter(function(notification) {
      return notification.User_ID === userId;
    })
  });
}

// Fund records are kept outside the general workspace snapshot.
function dispatchCompetitionFundAction_(action, payload) {
  if (action === 'competitionFundBoard' || action === 'competitionFundAnnouncementPhoto') {
    var auth = requireCatalogStaff_(payload);
    var data = readCompetitionFundTables_();
    if (action === 'competitionFundAnnouncementPhoto') return readCompetitionFundAnnouncementPhoto_(data, payload);
    return competitionFundBoard_(auth, data, payload.month);
  }
  if (['competitionFundSave', 'competitionFundSetPaid', 'competitionFundPublishAnnouncement'].indexOf(action) < 0) throw new Error('Unsupported POST action: ' + action);
  return withLock_(function() {
    var auth = requireCatalogStaff_(payload);
    if (action === 'competitionFundSave') return saveCompetitionFund_(auth, payload);
    if (action === 'competitionFundPublishAnnouncement') return publishCompetitionFundAnnouncement_(auth, payload);
    return setCompetitionFundPayment_(auth, payload);
  });
}

function competitionFundCandidates_(users) {
  return users.filter(function(user) {
    return user.Status === 'Active' && user.User_ID && (user.Role === 'Admin' || isShapePrintLeader_(user));
  });
}

function readCompetitionFundTables_() {
  var config = getConfig_();
  var sheet = SpreadsheetApp.openById(config.spreadsheetId);
  var names = ['Competition_Fund', 'Competition_Fund_Events', 'Competition_Fund_Announcements'];
  var present = names.filter(function(name) { return sheet.getSheetByName(name); });
  var tables = present.length ? readFreshWorkspaceTables_(config, present) : {};
  var plans = tables.Competition_Fund || [];
  var events = tables.Competition_Fund_Events || [];
  var announcements = tables.Competition_Fund_Announcements || [];
  if (plans.length > 1 || ((events.length || announcements.length) && !plans.length) || (plans.length && !tables.Competition_Fund_Events)) {
    throw new Error('FUND_DATA_INVALID: 基金資料不完整，請聯絡管理者確認。');
  }
  var plan = plans[0] || null;
  if (plan && (!Array.isArray(plan.Participants) || !plan.Participants.length || !competitionFundMonthValid_(plan.First_Month)
    || !plan.Participants.every(function(member) { return member && typeof member.id === 'string' && member.id && typeof member.name === 'string'; })
    || new Set(plan.Participants.map(function(member) { return member.id; })).size !== plan.Participants.length
    || !competitionFundAmountValid_(plan.Goal_Amount) || !competitionFundAmountValid_(plan.Monthly_Amount)
    || !Number.isSafeInteger(plan.Revision) || plan.Revision < 1
    || !Number.isSafeInteger(plan.Period_Count) || plan.Period_Count < 1 || plan.Period_Count > COMPETITION_FUND_MAX_PERIODS)) {
    throw new Error('FUND_DATA_INVALID: 基金設定不完整，請聯絡管理者確認。');
  }
  return { plan: plan, events: events, announcements: announcements };
}

function writeCompetitionFundTables_(tables) {
  var spreadsheet = SpreadsheetApp.openById(getConfig_().spreadsheetId);
  ['Competition_Fund', 'Competition_Fund_Events', 'Competition_Fund_Announcements'].forEach(function(name) {
    if (!spreadsheet.getSheetByName(name)) ensureSheet_(spreadsheet, name, TABLE_SCHEMAS[name].headers);
  });
  SpreadsheetApp.flush();
  commitTablesAtomically_(spreadsheet, tables);
}

function competitionFundMonthValid_(value) {
  return typeof value === 'string' && /^20[0-9]{2}-(0[1-9]|1[0-2])$/.test(value);
}

function competitionFundAmountValid_(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= COMPETITION_FUND_MAX_AMOUNT;
}

function competitionFundMonths_(plan) {
  var first = plan.First_Month.split('-').map(Number);
  return Array.from({ length: plan.Period_Count }, function(_, index) {
    var month = first[1] - 1 + index;
    return (first[0] + Math.floor(month / 12)) + '-' + String(month % 12 + 1).padStart(2, '0');
  });
}

function competitionFundLatestEvents_(events) {
  var latest = new Map();
  events.forEach(function(event) { latest.set(event.Month + ':' + event.Member_ID, event); });
  return latest;
}

function competitionFundCanConfirm_(actor, plan) {
  return isShapePrintLeader_(actor) || Boolean(plan && actor.Role === 'Admin' && plan.Manager_ID === actor.User_ID);
}

function competitionFundAnnouncementDeadline_(month, day) {
  if (!day) return '';
  var parts = month.split('-').map(Number);
  var lastDay = new Date(Date.UTC(parts[0], parts[1], 0)).getUTCDate();
  return month + '-' + String(Math.min(day, lastDay)).padStart(2, '0');
}

function competitionFundBoard_(auth, data, requestedMonth) {
  var actor = auth.actor;
  var canConfigure = isShapePrintLeader_(actor);
  var canConfirm = competitionFundCanConfirm_(actor, data.plan);
  var board = { canConfigure: canConfigure, canConfirm: canConfirm, plan: null, rows: [], periods: [], selectedMonth: '', announcement: null,
    candidates: canConfigure ? competitionFundCandidates_(auth.users).map(function(user) {
      return { id: user.User_ID, name: user.Name, canManage: user.Role === 'Admin' };
    }) : [] };
  var plan = data.plan;
  if (!plan) return board;
  var months = competitionFundMonths_(plan);
  var today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  var thisMonth = today.slice(0, 7);
  var selectedMonth = months.indexOf(requestedMonth) >= 0 ? requestedMonth :
    (months.indexOf(thisMonth) >= 0 ? thisMonth : thisMonth < months[0] ? months[0] : months[months.length - 1]);
  var latest = competitionFundLatestEvents_(data.events);
  var notices = new Map();
  data.announcements.forEach(function(record) { notices.set(record.Month, record); });
  var manager = auth.users.find(function(user) { return user.User_ID === plan.Manager_ID && user.Role === 'Admin' && user.Status === 'Active'; });
  var collected = 0;
  board.periods = months.map(function(month) {
    var confirmed = plan.Participants.filter(function(member) { return latest.get(month + ':' + member.id)?.Paid === true; }).length;
    collected += confirmed * plan.Monthly_Amount;
    var notice = notices.get(month);
    var deadline = notice ? notice.Due_On : competitionFundAnnouncementDeadline_(month, plan.Announcement_Day);
    return { month: month, confirmed: confirmed, count: plan.Participants.length, deadline: deadline,
      announcementStatus: notice ? 'published' : !deadline ? 'unscheduled' : today > deadline ? 'overdue' : 'pending' };
  });
  board.plan = { goal: plan.Goal_Amount, amount: plan.Monthly_Amount, count: plan.Period_Count, startMonth: plan.First_Month,
    managerId: canConfigure ? plan.Manager_ID : '', managerName: manager ? manager.Name : '', managerInactive: Boolean(plan.Manager_ID && !manager),
    expected: plan.Monthly_Amount * plan.Period_Count * plan.Participants.length, collected: collected,
    locked: data.events.length > 0 || data.announcements.length > 0,
    revision: plan.Revision, announcementDay: plan.Announcement_Day || 0,
    participantCount: plan.Participants.length, participants: canConfigure ? plan.Participants : [] };
  board.selectedMonth = selectedMonth;
  var announcement = notices.get(selectedMonth);
  if (announcement) {
    board.announcement = { id: announcement.Announcement_ID, confirmed: announcement.Confirmed, count: announcement.Participant_Count,
      collected: announcement.Collected, note: announcement.Note, publishedAt: announcement.Published_At, publisher: announcement.Publisher_Name };
  }
  board.rows = plan.Participants.filter(function(member) { return canConfirm || member.id === actor.User_ID; }).map(function(member) {
    var event = latest.get(selectedMonth + ':' + member.id);
    return { id: member.id, name: member.name, paid: event?.Paid === true, eventId: canConfirm && event ? event.Event_ID : '',
      changedAt: event ? event.Recorded_At : '', actorName: canConfirm && event ? event.Actor_Name : '' };
  });
  return board;
}

function saveCompetitionFund_(auth, payload) {
  if (!isShapePrintLeader_(auth.actor)) throw new Error('FORBIDDEN: 只有形印組長可設定競賽基金。');
  var data = readCompetitionFundTables_();
  var old = data.plan;
  var goal = payload.goal, amount = payload.amount, count = payload.count, startMonth = payload.startMonth;
  var announcementDay = payload.announcementDay === undefined ? old?.Announcement_Day || 0 : payload.announcementDay;
  if (![goal, amount].every(competitionFundAmountValid_)
    || !Number.isSafeInteger(count) || count < 1 || count > COMPETITION_FUND_MAX_PERIODS || !competitionFundMonthValid_(startMonth)
    || Number(startMonth.slice(0, 4)) * 12 + Number(startMonth.slice(5)) + count - 1 >= 2100 * 12 + 1) {
    throw new Error('FUND_INPUT_INVALID: 請填有效的金額、起繳月份與期數（1 至 36 期）。');
  }
  if (!Number.isSafeInteger(announcementDay) || announcementDay < 0 || announcementDay > 31) throw new Error('FUND_INPUT_INVALID: 公告日期請選每月 1 至 31 號，或不設定。');
  var managerId = payload.managerId;
  if (typeof managerId !== 'string' || (managerId && !auth.users.some(function(user) {
    return user.User_ID === managerId && user.Role === 'Admin' && user.Status === 'Active';
  }))) throw new Error('FUND_INPUT_INVALID: 請選擇可用的形印組員擔任管理人。');
  var ids = payload.participantIds;
  if (!Array.isArray(ids) || !ids.length || ids.length > 120 || new Set(ids).size !== ids.length
    || !ids.every(function(id) { return typeof id === 'string' && id; })) throw new Error('FUND_INPUT_INVALID: 請選擇 1 至 120 位繳款成員。');
  var sameRoster = old && ids.length === old.Participants.length && old.Participants.every(function(member) { return ids.indexOf(member.id) >= 0; });
  var sameSchedule = old && sameRoster && old.First_Month === startMonth && old.Monthly_Amount === amount && old.Period_Count === count;
  if (sameSchedule && old.Goal_Amount === goal && old.Manager_ID === managerId && (old.Announcement_Day || 0) === announcementDay) return competitionFundBoard_(auth, data, payload.month);
  if (payload.revision !== (old ? old.Revision : 0)) throw new Error('FUND_CHANGED: 另一位使用者已更新基金設定，請重新整理後再操作。');
  if ((data.events.length || data.announcements.length) && !sameSchedule) throw new Error('FUND_LOCKED: 已有繳款或公告紀錄，不能更改原定金額、期數、月份或名單。');
  var candidates = competitionFundCandidates_(auth.users);
  var participants = sameRoster ? old.Participants : candidates.filter(function(user) { return ids.indexOf(user.User_ID) >= 0; })
    .map(function(user) { return { id: user.User_ID, name: String(user.Name || '未命名組員') }; });
  if (participants.length !== ids.length) throw new Error('FUND_INPUT_INVALID: 名單只能選擇啟用中的形印組成員。');
  var next = { Fund_ID: 'COMPETITION_FUND', Goal_Amount: goal, Monthly_Amount: amount, Period_Count: count, First_Month: startMonth,
    Manager_ID: managerId, Participants: participants, Revision: (old ? old.Revision : 0) + 1, Announcement_Day: announcementDay };
  writeCompetitionFundTables_({ Competition_Fund: [next] });
  data.plan = next;
  return competitionFundBoard_(auth, data, payload.month);
}

function setCompetitionFundPayment_(auth, payload) {
  var data = readCompetitionFundTables_();
  var plan = data.plan;
  if (!plan || !competitionFundCanConfirm_(auth.actor, plan)) throw new Error('FORBIDDEN: 只有形印組長與受指派的組員能確認繳款。');
  if (typeof payload.paid !== 'boolean' || !/^[a-f0-9]{32}$/.test(String(payload.requestId || '')) ||
    competitionFundMonths_(plan).indexOf(payload.month) < 0 || !plan.Participants.some(function(member) { return member.id === payload.memberId; })) {
    throw new Error('FUND_INPUT_INVALID: 請選擇有效的月份與繳款成員。');
  }
  var latest = competitionFundLatestEvents_(data.events).get(payload.month + ':' + payload.memberId);
  var seen = data.events.find(function(event) { return event.Event_ID === payload.requestId; });
  if (seen) {
    if (seen !== latest || seen.Actor_ID !== auth.actor.User_ID || seen.Paid !== payload.paid) throw new Error('FUND_CHANGED: 這筆繳款已有更新，請重新整理後再確認。');
    return competitionFundBoard_(auth, data, payload.month);
  }
  if (payload.revision !== plan.Revision || payload.previousEventId !== (latest ? latest.Event_ID : '')) {
    throw new Error('FUND_CHANGED: 資料剛剛更新，請重新整理後再確認繳款。');
  }
  if ((latest?.Paid === true) === payload.paid) return competitionFundBoard_(auth, data, payload.month);
  var events = data.events.concat([{ Event_ID: payload.requestId, Month: payload.month, Member_ID: payload.memberId, Paid: payload.paid,
    Amount: plan.Monthly_Amount, Actor_ID: auth.actor.User_ID, Actor_Name: auth.actor.Name, Recorded_At: new Date().toISOString() }]);
  writeCompetitionFundTables_({ Competition_Fund_Events: events });
  data.events = events;
  return competitionFundBoard_(auth, data, payload.month);
}

function competitionFundLatestAnnouncement_(data, month) {
  return data.announcements.filter(function(record) { return record.Month === month; }).pop() || null;
}

function competitionFundPhotoMatches_(mimeType, bytes) {
  function signature(offset, values) {
    return values.every(function(value, index) { return ((bytes[offset + index] || 0) & 255) === value; });
  }
  if (mimeType === 'image/jpeg') return bytes.length > 4 && signature(0, [255, 216, 255]);
  if (mimeType === 'image/png') return bytes.length > 8 && signature(0, [137, 80, 78, 71, 13, 10, 26, 10]);
  return mimeType === 'image/webp' && bytes.length > 12 && signature(0, [82, 73, 70, 70]) && signature(8, [87, 69, 66, 80]);
}

function parseCompetitionFundPhoto_(photo) {
  var error = 'FUND_PHOTO_INVALID: 請上傳 5 MB 以內的 JPG、PNG 或 WebP 照片。';
  if (!photo || typeof photo.mimeType !== 'string' || !Object.prototype.hasOwnProperty.call(COMPETITION_FUND_PHOTO_TYPES, photo.mimeType)
    || !Number.isSafeInteger(photo.size) || photo.size < 1 || photo.size > COMPETITION_FUND_PHOTO_LIMIT
    || typeof photo.base64 !== 'string' || photo.base64.length !== Math.ceil(photo.size / 3) * 4
    || !/^[A-Za-z0-9+/]+={0,2}$/.test(photo.base64)) throw new Error(error);
  var bytes;
  try { bytes = Utilities.base64Decode(photo.base64); } catch (decodeError) { throw new Error(error); }
  if (bytes.length !== photo.size || !competitionFundPhotoMatches_(photo.mimeType, bytes)) throw new Error(error);
  return { bytes: bytes, mimeType: photo.mimeType, hash: hashSessionToken_(Utilities.base64Encode(bytes)) };
}

function assertCompetitionFundPhotoPrivate_(item, ownerEmail) {
  var owner = item.getOwner();
  var email = owner && owner.getEmail();
  if (!email || (ownerEmail && ownerEmail !== email) || item.isTrashed() || item.getSharingAccess() !== DriveApp.Access.PRIVATE ||
    item.getEditors().concat(item.getViewers()).some(function(user) { return user.getEmail() !== email; })) {
    throw new Error('FUND_PHOTO_UNAVAILABLE: 公告照片的 Drive 資料夾或檔案需為擁有者私人存取，請聯絡管理者。');
  }
  return email;
}

function competitionFundPhotoFolder_(create) {
  // Keep announcement photos outside the general project folders and their inherited sharing.
  var root = DriveApp.getRootFolder();
  var rootOwner = root.getOwner();
  var owner = rootOwner && rootOwner.getEmail();
  if (!owner) throw new Error('FUND_PHOTO_UNAVAILABLE: 無法確認公告照片的私人 Drive 擁有者。');
  var name = '競賽基金公告照片-' + hashSessionToken_(getConfig_().spreadsheetId).slice(0, 12);
  var matches = root.getFoldersByName(name);
  var folder = matches.hasNext() ? matches.next() : create ? root.createFolder(name) : null;
  if (!folder) throw new Error('FUND_PHOTO_UNAVAILABLE: 公告照片目前無法讀取。');
  assertCompetitionFundPhotoPrivate_(folder, owner);
  return { folder: folder, owner: owner };
}

function competitionFundPhotoContents_(file, location) {
  assertCompetitionFundPhotoPrivate_(file, location.owner);
  var parents = file.getParents();
  if (!parents.hasNext() || parents.next().getId() !== location.folder.getId() || parents.hasNext()
    || file.getSize() < 1 || file.getSize() > COMPETITION_FUND_PHOTO_LIMIT) {
    throw new Error('FUND_PHOTO_UNAVAILABLE: 公告照片目前無法讀取。');
  }
  var mimeType = file.getMimeType();
  var bytes = file.getBlob().getBytes();
  if (bytes.length > COMPETITION_FUND_PHOTO_LIMIT || !competitionFundPhotoMatches_(mimeType, bytes)) {
    throw new Error('FUND_PHOTO_UNAVAILABLE: 公告照片格式已變更，請重新選擇照片再發布。');
  }
  return { mimeType: mimeType, contentBase64: Utilities.base64Encode(bytes), size: bytes.length };
}

function saveCompetitionFundPhoto_(requestId, photo) {
  var location = competitionFundPhotoFolder_(true);
  var name = 'fund-' + requestId + '.' + COMPETITION_FUND_PHOTO_TYPES[photo.mimeType];
  var matches = location.folder.getFilesByName(name);
  if (matches.hasNext()) {
    var previous = matches.next();
    var saved = competitionFundPhotoContents_(previous, location);
    if (hashSessionToken_(saved.contentBase64) !== photo.hash) throw new Error('FUND_PHOTO_INVALID: 照片已變更，請重新選取照片後再試。');
    return previous.getId();
  }
  // Keep an unconfirmed upload private and reuse it if Sheets did not acknowledge publication.
  var file = location.folder.createFile(Utilities.newBlob(photo.bytes, photo.mimeType, name));
  assertCompetitionFundPhotoPrivate_(file, location.owner);
  return file.getId();
}

function readCompetitionFundAnnouncementPhoto_(data, payload) {
  var latest = competitionFundLatestAnnouncement_(data, payload.month);
  if (!latest || latest.Announcement_ID !== payload.announcementId) throw new Error('FUND_PHOTO_UNAVAILABLE: 找不到這期最新公告的照片，請重新整理。');
  try {
    var photo = competitionFundPhotoContents_(DriveApp.getFileById(latest.Photo_File_ID), competitionFundPhotoFolder_(false));
    if (hashSessionToken_(photo.contentBase64) !== latest.Photo_Hash) throw new Error('changed');
    return Object.assign({ announcementId: latest.Announcement_ID }, photo);
  } catch (error) {
    if (/^FUND_/.test(String(error.message || ''))) throw error;
    throw new Error('FUND_PHOTO_UNAVAILABLE: 公告照片無法讀取，請聯絡負責人更新公告。');
  }
}

function publishCompetitionFundAnnouncement_(auth, payload) {
  var data = readCompetitionFundTables_();
  if (!data.plan || !competitionFundCanConfirm_(auth.actor, data.plan)) throw new Error('FORBIDDEN: 只有組長與負責組員可以發布基金公告。');
  if (typeof payload.requestId !== 'string' || !/^[a-f0-9]{32}$/.test(payload.requestId) || typeof payload.note !== 'string' || payload.note.length > 500
    || competitionFundMonths_(data.plan).indexOf(payload.month) < 0) throw new Error('FUND_INPUT_INVALID: 請確認公告月份與補充說明（最多 500 字）。');
  var board = competitionFundBoard_(auth, data, payload.month);
  var period = board.periods.find(function(entry) { return entry.month === payload.month; });
  var latest = competitionFundLatestAnnouncement_(data, payload.month);
  var previous = data.announcements.find(function(record) { return record.Announcement_ID === payload.requestId; });
  var note = payload.note.trim();
  var photo = payload.photo == null ? null : parseCompetitionFundPhoto_(payload.photo);
  if (previous) {
    if (previous === latest && previous.Publisher_ID === auth.actor.User_ID && previous.Note === note
      && previous.Confirmed === payload.expectedConfirmed && (!photo || previous.Photo_Hash === photo.hash)) return board;
    throw new Error('FUND_CHANGED: 這期已有更新公告，請重新整理後再操作。');
  }
  if (payload.revision !== data.plan.Revision || payload.previousAnnouncementId !== (latest ? latest.Announcement_ID : '') || payload.expectedConfirmed !== period.confirmed) {
    throw new Error('FUND_CHANGED: 繳款或公告狀態剛剛更新，請先確認最新資料再發布。');
  }
  if (!photo && !latest) throw new Error('FUND_PHOTO_INVALID: 第一次發布請附上照片。');
  if (!photo) readCompetitionFundAnnouncementPhoto_(data, { month: payload.month, announcementId: latest.Announcement_ID });
  var next = { Announcement_ID: payload.requestId, Month: payload.month, Due_On: latest ? latest.Due_On : period.deadline,
    Confirmed: period.confirmed, Participant_Count: period.count, Collected: period.confirmed * data.plan.Monthly_Amount,
    Note: note, Published_At: new Date().toISOString(), Publisher_ID: auth.actor.User_ID, Publisher_Name: auth.actor.Name,
    Photo_File_ID: photo ? saveCompetitionFundPhoto_(payload.requestId, photo) : latest.Photo_File_ID, Photo_Hash: photo ? photo.hash : latest.Photo_Hash };
  data.announcements = data.announcements.concat([next]);
  writeCompetitionFundTables_({ Competition_Fund_Announcements: data.announcements });
  return competitionFundBoard_(auth, data, payload.month);
}

// Catalog records never travel through the general workspace snapshot.
function dispatchCatalogAction_(action, payload) {
  var handlers = {
    catalogBoard: handleCatalogBoard_,
    catalogSaveGroup: handleCatalogSaveGroup_,
    catalogSaveItem: handleCatalogSaveItem_,
    catalogSetItemDeleted: handleCatalogSetItemDeleted_,
    catalogPurgeItem: handleCatalogPurgeItem_,
    catalogRetryPurgeAttachments: handleCatalogRetryPurgeAttachments_,
    catalogAssignReviewer: handleCatalogAssignReviewer_,
    catalogUnassignReviewer: handleCatalogUnassignReviewer_,
    catalogLink: handleCatalogLink_,
    catalogReview: handleCatalogReview_,
    catalogDownload: handleCatalogDownload_,
    catalogServiceCreate: handleCatalogServiceCreate_,
    catalogServiceChange: handleCatalogServiceChange_,
    catalogServiceBegin: handleCatalogServiceBegin_,
    catalogServiceChunk: handleCatalogServiceChunk_,
    catalogServiceDownload: handleCatalogServiceDownload_,
    catalogWorkspaceMode: handleCatalogWorkspaceMode_,
    catalogGuestDescribe: handleCatalogGuestDescribe_,
    catalogGuestSendCode: handleCatalogGuestSendCode_,
    catalogGuestVerify: handleCatalogGuestVerify_,
    catalogGuestDrivePrepare: handleCatalogGuestDrivePrepare_,
    catalogGuestDriveCheck: handleCatalogGuestDriveCheck_,
    catalogGuestDriveSubmit: handleCatalogGuestDriveSubmit_,
    catalogGuestBegin: handleCatalogGuestBegin_,
    catalogGuestChunk: handleCatalogGuestChunk_,
    catalogGuestRequestService: handleCatalogGuestRequestService_
  };
  if (!Object.prototype.hasOwnProperty.call(handlers, action)) throw new Error('Unsupported POST action: ' + action);
  var handler = handlers[action];
  if (['catalogBoard', 'catalogDownload', 'catalogGuestDescribe', 'catalogGuestChunk', 'catalogGuestDriveSubmit', 'catalogServiceDownload', 'catalogServiceChunk'].indexOf(action) >= 0) return handler(payload);
  return withLock_(function() { return handler(payload); });
}

function catalogIdPart_() {
  return Utilities.getUuid().replace(/-/g, '').toLowerCase();
}

function catalogRequestId_(payload) {
  var id = String(payload && payload.requestId || '');
  if (!/^[a-f0-9]{32}$/.test(id)) throw new Error('CATALOG_INPUT_INVALID: 請重新開啟表單後再試。');
  return id;
}

function requireCatalogStaff_(payload, managerOnly) {
  if (!payload || !payload.sessionToken) throw new Error('AUTH_REQUIRED: 請先以形印組帳號登入。');
  var auth = loadLiveAccounts_(true);
  var roles = managerOnly ? ['SuperAdmin'] : ['SuperAdmin', 'Admin'];
  return { actor: requireSessionUser_(auth, payload, roles, auth.Auth_Sessions), users: auth.Users };
}

function readCatalogTables_(names, initialize) {
  var config = getConfig_();
  try {
    return readFreshWorkspaceTables_(config, names);
  } catch (error) {
    // Only create absent catalog tabs. Never rewrite populated headers on a read.
    if (!initialize || !error.rangeUnavailable) throw error;
    var spreadsheet = SpreadsheetApp.openById(config.spreadsheetId);
    var missing = names.filter(function(name) {
      return name.indexOf('Catalog_') === 0 && !spreadsheet.getSheetByName(name);
    });
    if (!missing.length) throw error;
    missing.forEach(function(name) { ensureSheet_(spreadsheet, name, TABLE_SCHEMAS[name].headers); });
    SpreadsheetApp.flush();
    return readFreshWorkspaceTables_(config, names);
  }
}

function writeCatalogTables_(tables) {
  commitTablesAtomically_(SpreadsheetApp.openById(getConfig_().spreadsheetId), tables);
}

function readCatalogBoardData_(includeLegacyTeams) {
  var names = ['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets', 'Catalog_Submissions'];
  if (includeLegacyTeams) names.push('Teams', 'Catalog_Purged_Items');
  return readCatalogTables_(names, true);
}

function catalogFind_(records, key, id) {
  return ensureArray_(records).find(function(row) { return row[key] === String(id || ''); }) || null;
}

function catalogLatest_(records, targetId) {
  return records.filter(function(row) { return row.Target_ID === targetId; })
    .sort(function(a, b) { return Number(b.Version) - Number(a.Version); });
}

function catalogDueAt_(value) {
  var text = String(value || '');
  var date = new Date(text + ':00+08:00');
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text) || !Number.isFinite(date.getTime()) ||
    new Date(date.getTime() + 8 * 3600000).toISOString().slice(0, 16) !== text) {
    throw new Error('請選擇有效的截止日期與時間（台灣時間）。');
  }
  return date.toISOString();
}

function catalogAssertRevision_(row, revision) {
  if (row && (!Number.isSafeInteger(revision) || Number(row.Revision) !== revision)) {
    throw new Error('CATALOG_CHANGED: 資料已在另一個裝置更新，請重新載入後再操作。');
  }
}

function catalogGroupView_(row) {
  var members = [row.Leader_Name, row.Member_Name].map(function(name) { return String(name || '').trim(); }).filter(Boolean);
  return {
    id: row.Group_ID, legacyTeamId: row.Legacy_Team_ID, number: row.Group_Number, project: row.Project_Name,
    displayName: members.join('、') || row.Project_Name || '', memberCount: Number(row.Member_Count) || (members.length > 1 ? 2 : 1),
    leaderName: row.Leader_Name || '', memberName: row.Member_Name || '', advisor: row.Advisor_Name,
    revision: row.Revision
  };
}

function catalogGroupDisplayName_(row) {
  return [row.Leader_Name, row.Member_Name].map(function(name) { return String(name || '').trim(); })
    .filter(Boolean).join('、') || String(row.Project_Name || '').trim();
}

function catalogLegacyTeamIdForNumber_(teams, number) {
  var matches = ensureArray_(teams).filter(function(team) {
    if (!team.Team_ID || team.Team_ID === SHAPE_PRINT_TEAM_ID) return false;
    var match = String(team.Team_Name || '').match(/^(?:第\s*)?(\d{1,4})\s*(?:組)?\s*(.*)$/);
    return match && String(Number(match[1])).padStart(2, '0') === number;
  });
  return matches.length === 1 ? matches[0].Team_ID : '';
}

function catalogItemTextFields_(row) {
  if (row.Format === 'file' || row.Text_Fields == null) return [];
  try {
    return catalogNormalizeTextFields_(row.Text_Fields, row.Format);
  } catch (error) {
    throw new Error('CATALOG_FORM_INVALID: 文字欄位設定有誤，請聯絡形印組。');
  }
}

function catalogNormalizeTextFields_(fields, format) {
  if (format === 'file') {
    if (Array.isArray(fields) && !fields.length) return [];
    throw new Error('只有附件的收件項目不需要文字欄位。');
  }
  if (!Array.isArray(fields) || !fields.length || fields.length > CATALOG_TEXT_FIELD_LIMIT) {
    throw new Error('請設定 1 至 ' + CATALOG_TEXT_FIELD_LIMIT + ' 個文字欄位。');
  }
  var usedNames = new Set();
  var total = 0;
  var normalized = fields.map(function(field, index) {
    var label = field && typeof field.label === 'string' ? field.label.trim() : '';
    if (!label || label.length > CATALOG_TEXT_LABEL_LIMIT || /[\x00-\x1f\x7f]/.test(label)) {
      throw new Error('請填寫第 ' + (index + 1) + ' 個文字欄位的名稱，最多 ' + CATALOG_TEXT_LABEL_LIMIT + ' 字。');
    }
    var normalizedName = label.normalize('NFKC').toLowerCase();
    if (usedNames.has(normalizedName)) throw new Error('文字欄位名稱不可重複：' + label);
    usedNames.add(normalizedName);
    var minChars = field.minChars;
    var maxChars = field.maxChars;
    if (!Number.isSafeInteger(minChars) || !Number.isSafeInteger(maxChars)
      || minChars < 1 || maxChars < minChars || maxChars > CATALOG_TEXT_TOTAL_LIMIT) {
      throw new Error('「' + label + '」請設定有效的最少與最多字數（1 至 ' + CATALOG_TEXT_TOTAL_LIMIT + ' 字）。');
    }
    total += maxChars;
    return { id: 'text-' + (index + 1), label: label, minChars: minChars, maxChars: maxChars };
  });
  if (total > CATALOG_TEXT_TOTAL_LIMIT) throw new Error('各欄位的最多字數加總不得超過 ' + CATALOG_TEXT_TOTAL_LIMIT + ' 字。');
  return normalized;
}

function catalogUploadMode_(row) {
  if (row.Format === 'text') return 'none';
  // A missing column belongs to an existing website-only item.
  return row.Upload_Mode === 'drive' ? 'drive' : 'website';
}

function catalogItemView_(row, fieldsLocked) {
  return { id: row.Item_ID, title: row.Title, requirements: row.Requirements, format: row.Format,
    uploadMode: catalogUploadMode_(row),
    dueAt: row.Due_At, verifyEmail: row.Verify_Email === true, revision: row.Revision,
    textFields: catalogItemTextFields_(row), fieldsLocked: fieldsLocked === true, allowServiceRequest: row.Allow_Service_Request === true };
}

function catalogFiles_(row) {
  if (ensureArray_(row.Drive_Files).length) return row.Drive_Files;
  return row.Drive_File_ID ? [{ id: row.Drive_File_ID, name: row.File_Name, size: row.File_Size }] : [];
}

function catalogFileRecords_(row) {
  return catalogFiles_(row).map(function(file, index) {
    return { id: row.Submission_ID + (index ? ':' + index : ''), fileName: file.name, fileSize: file.size, fileId: file.id };
  });
}

function catalogFileRecord_(row, recordId) {
  var file = row && catalogFind_(catalogFileRecords_(row), 'id', recordId);
  return file ? { Submission_ID: file.id, File_Name: file.fileName, File_Size: file.fileSize, Drive_File_ID: file.fileId } : null;
}

function catalogSubmissionView_(row, users) {
  var reviewer = catalogFind_(users, 'User_ID', row.Reviewed_By);
  var answers = ensureArray_(row.Text_Answers);
  return {
    id: row.Submission_ID, version: row.Version, status: row.Status, textAnswers: answers,
    files: catalogFileRecords_(row),
    text: answers.length ? answers.map(function(answer) { return answer.label + '\n' + answer.value; }).join('\n\n') : row.Text_Content,
    fileName: row.File_Name, fileSize: row.File_Size, fileId: row.Drive_File_ID, submittedAt: row.Submitted_At,
    note: row.Review_Note, reviewedAt: row.Reviewed_At, reviewerName: reviewer ? reviewer.Name : '',
    correctionDueAt: row.Correction_Due_At, mailStatus: row.Mail_Status
  };
}

function catalogIsEligibleReviewer_(user, group) {
  return isShapePrintUser_(user) && user.Status === 'Active' &&
    !(group.Legacy_Team_ID && String(user.Team_ID || '') === group.Legacy_Team_ID);
}

function catalogTargetView_(target, group, item, submissions, users, actor) {
  var reviewer = catalogFind_(users, 'User_ID', target.Reviewer_ID);
  var assigned = actor.User_ID === target.Reviewer_ID && catalogIsEligibleReviewer_(actor, group);
  var eligible = catalogIsEligibleReviewer_(reviewer, group);
  var activeLink = Boolean(target.Link_Key && Number(target.Link_Expires) > Date.now());
  var latest = submissions[0];
  return {
    id: target.Target_ID, group: catalogGroupView_(group), item: catalogItemView_(item, true),
    revision: target.Revision, reviewerId: target.Reviewer_ID, reviewerName: reviewer ? reviewer.Name : '',
    reviewerAvailable: eligible, assignedToMe: assigned,
    canShare: eligible && (assigned || actor.Role === 'SuperAdmin'),
    hasDriveFolder: actor.Role === 'SuperAdmin' && Boolean(target.Drive_Folder_ID),
    driveEmail: assigned || actor.Role === 'SuperAdmin' ? target.Drive_Email || '' : '',
    canReview: assigned && Boolean(latest && latest.Status === 'pending'),
    linkStatus: activeLink ? 'active' : target.Link_Key ? 'expired' : 'inactive',
    status: latest ? latest.Status : 'waiting',
    versions: submissions.map(function(row) { return catalogSubmissionView_(row, users); })
  };
}

function catalogIndex_(records, key) {
  var index = new Map();
  records.forEach(function(row) {
    if (!index.has(row[key])) index.set(row[key], row);
  });
  return index;
}

function catalogVersionIndex_(records, key) {
  var index = new Map();
  records.forEach(function(row) {
    if (!index.has(row[key])) index.set(row[key], []);
    index.get(row[key]).push(row);
  });
  index.forEach(function(versions) { versions.sort(function(a, b) { return b.Version - a.Version; }); });
  return index;
}

function handleCatalogBoard_(payload) {
  var auth = requireCatalogStaff_(payload);
  var manager = auth.actor.Role === 'SuperAdmin';
  var tables = readCatalogServiceData_(manager);
  var groups = tables.Catalog_Roster;
  var items = tables.Catalog_Items.filter(function(item) { return !item.Deleted_At; });
  var lockedItems = new Set(tables.Catalog_Targets.map(function(target) { return target.Item_ID; }));
  var unassigned = [];
  var groupsById = catalogIndex_(groups, 'Group_ID');
  var itemsById = catalogIndex_(items, 'Item_ID');
  var submissionsByTarget = catalogVersionIndex_(tables.Catalog_Submissions, 'Target_ID');
  var contexts = new Map();
  var deletedItems = manager ? tables.Catalog_Items.filter(function(item) { return item.Deleted_At; }) : [];
  var purgeCounts = new Map(deletedItems.map(function(item) { return [item.Item_ID, { targets: 0, submissions: 0, attachments: new Set() }]; }));
  tables.Catalog_Targets.forEach(function(target) {
    var counts = purgeCounts.get(target.Item_ID);
    if (!counts) return;
    counts.targets++;
    var submissions = submissionsByTarget.get(target.Target_ID) || [];
    counts.submissions += submissions.length;
    submissions.forEach(function(row) { catalogFiles_(row).forEach(function(file) { counts.attachments.add(file.id); }); });
  });
  var rows = tables.Catalog_Targets.map(function(target) {
    var group = groupsById.get(target.Group_ID);
    var item = itemsById.get(target.Item_ID);
    if (!group || !item) return null;
    var versions = submissionsByTarget.get(target.Target_ID) || [];
    // A producer can be responsible for an order without being its intake reviewer.
    if (!contexts.has(target.Target_ID)) contexts.set(target.Target_ID, { target: target, group: group, item: item, versions: versions });
    // Keep the original target for submission and service history, but not in anyone's inbox.
    if (!target.Reviewer_ID) {
      if (manager) unassigned.push({ itemId: target.Item_ID, groupId: target.Group_ID, revision: target.Revision,
        hasSubmissions: versions.length > 0 });
      return null;
    }
    if (!manager && (target.Reviewer_ID !== auth.actor.User_ID || !catalogIsEligibleReviewer_(auth.actor, group))) return null;
    return catalogTargetView_(target, group, item, versions, auth.users, auth.actor);
  }).filter(Boolean);
  return Object.assign({
    manager: manager,
    rows: rows,
    unassigned: unassigned,
    service: catalogServiceBoard_(tables, auth, rows, contexts),
    groups: manager ? groups.map(catalogGroupView_) : [],
    items: manager ? items.map(function(item) { return catalogItemView_(item, lockedItems.has(item.Item_ID)); }) : [],
    deletedItems: deletedItems.map(function(item) {
      var counts = purgeCounts.get(item.Item_ID);
      return { id: item.Item_ID, title: item.Title, revision: item.Revision, deletedAt: item.Deleted_At,
        hasServiceHistory: catalogServiceBlocksPurge_(tables, item.Item_ID),
        purgeCounts: { targets: counts.targets, submissions: counts.submissions, attachments: counts.attachments.size } };
    }).sort(function(a, b) { return b.deletedAt.localeCompare(a.deletedAt); }),
    pendingAttachmentTrash: manager ? (tables.Catalog_Purged_Items || []).filter(function(row) {
      return ensureArray_(row.Drive_Cleanup?.pending).length > 0;
    }).map(function(row) { return { itemId: row.Item_ID, revision: row.Deleted_Revision, purgedAt: row.Purged_At, remaining: row.Drive_Cleanup.pending.length }; }) : [],
    textFieldLimits: manager ? { fields: CATALOG_TEXT_FIELD_LIMIT, totalChars: CATALOG_TEXT_TOTAL_LIMIT, labelChars: CATALOG_TEXT_LABEL_LIMIT } : null,
    reviewers: manager ? auth.users.filter(function(user) {
      return isShapePrintUser_(user) && user.Status === 'Active';
    }).map(function(user) { return { id: user.User_ID, name: user.Name, legacyTeamId: user.Team_ID }; }) : [],
    legacyTeams: manager ? ensureArray_(tables.Teams).filter(function(team) { return team.Team_ID && team.Team_ID !== SHAPE_PRINT_TEAM_ID; })
      .map(function(team) { return { id: team.Team_ID, name: team.Team_Name }; }) : []
  }, getWorkspaceAccessPolicy_());
}

function readCatalogServiceData_(managerBoard) {
  var names = catalogServiceContextTables_().concat(['Design_Service_Settings']);
  if (managerBoard) names.push('Teams', 'Catalog_Purged_Items');
  return readCatalogTables_(names, true);
}

function catalogServiceContextTables_() {
  return ['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets', 'Catalog_Submissions', 'Catalog_Service_Orders', 'Catalog_Service_Files'];
}

function catalogServiceActive_(order) {
  return order.Status !== 'completed' && order.Status !== 'cancelled';
}

function catalogServiceOrdersForItem_(tables, itemId) {
  var targetIds = new Set(tables.Catalog_Targets.filter(function(row) { return row.Item_ID === itemId; })
    .map(function(row) { return row.Target_ID; }));
  return tables.Catalog_Service_Orders.filter(function(row) { return targetIds.has(row.Target_ID); });
}

function catalogServiceBlocksPurge_(tables, itemId) {
  var hasResults = new Set(tables.Catalog_Service_Files.map(function(row) { return row.Order_ID; }));
  return catalogServiceOrdersForItem_(tables, itemId).some(function(order) {
    return order.Status !== 'cancelled' || hasResults.has(order.Order_ID);
  });
}

function catalogServiceEligibleUsers_(users, settings, group) {
  var ids = new Set(getDesignServiceEligibleUserIds_({ Users: users }, ensureArray_(settings)[0]));
  return users.filter(function(user) {
    return ids.has(user.User_ID) && (!group || catalogIsEligibleReviewer_(user, group));
  });
}

function catalogServiceContext_(tables, order, index) {
  var context = order && (index ? index.targets.get(order.Target_ID) : catalogTargetContext_(tables, order.Target_ID));
  if (!context) return null;
  var latest = context.versions[0];
  var source = order.Source_ID ? catalogFind_(context.versions, 'Submission_ID', order.Source_ID)
    : order.Status === 'requested' && latest?.Status === 'approved' ? latest : null;
  if (!source && (order.Source_ID || ['requested', 'cancelled'].indexOf(order.Status) < 0)) return null;
  return { target: context.target, item: context.item, group: context.group, source: source, order: order,
    sourceStatus: latest?.Status || 'waiting',
    results: index ? index.results.get(order.Order_ID) || [] : tables.Catalog_Service_Files.filter(function(row) { return row.Order_ID === order.Order_ID; })
      .sort(function(a, b) { return b.Version - a.Version; }) };
}

function catalogServiceIsOwner_(ctx, actor) {
  return ctx.order.Owner_ID === actor.User_ID && canProduceDesignService_(actor) && catalogIsEligibleReviewer_(actor, ctx.group);
}

function catalogServiceIsManager_(ctx, actor) {
  return actor.Role === 'SuperAdmin' && catalogIsEligibleReviewer_(actor, ctx.group);
}

function catalogServiceResultReviewerId_(ctx, users) {
  var author = catalogFind_(users, 'User_ID', ctx.results[0]?.Owner_ID);
  return isShapePrintLeader_(author) ? author.User_ID : '';
}

function catalogServiceBoard_(tables, auth, rows, contexts) {
  var index = { targets: contexts, results: catalogVersionIndex_(tables.Catalog_Service_Files, 'Order_ID') };
  var actor = auth.actor;
  var manager = actor.Role === 'SuperAdmin';
  var orders = tables.Catalog_Service_Orders;
  var candidates = catalogServiceEligibleUsers_(auth.users, tables.Design_Service_Settings);
  var eligible = candidates.some(function(user) { return user.User_ID === actor.User_ID; });
  var byTarget = new Map();
  orders.forEach(function(order) {
    if (!byTarget.has(order.Target_ID)) byTarget.set(order.Target_ID, []);
    byTarget.get(order.Target_ID).push(order);
  });
  rows.forEach(function(row) {
    var cases = byTarget.get(row.id) || [];
    var active = cases.find(catalogServiceActive_);
    var latest = active || cases[cases.length - 1];
    row.serviceStatus = latest?.Status || '';
    row.canUnassign = manager && !active;
    row.canCreateService = manager && !(row.group.legacyTeamId && row.group.legacyTeamId === actor.Team_ID)
      && !active && row.versions[0]?.status === 'approved';
  });
  return {
    fileLimit: CATALOG_FILE_LIMIT,
    candidates: manager ? candidates.map(function(user) { return { id: user.User_ID, name: user.Name, legacyTeamId: user.Team_ID }; }) : [],
    cases: orders.slice().reverse().map(function(order) {
      var ctx = catalogServiceContext_(tables, order, index);
      if (!ctx) return null;
      var manage = catalogServiceIsManager_(ctx, actor);
      var owns = catalogServiceIsOwner_(ctx, actor);
      var canClaim = order.Status === 'open' && !order.Owner_ID && eligible && catalogIsEligibleReviewer_(actor, ctx.group);
      if (!manage && !owns && !canClaim) return null;
      var view = { id: order.Order_ID, targetId: order.Target_ID, status: order.Status, revision: order.Revision,
        groupNumber: ctx.group.Group_Number, title: ctx.item.Title, dueAt: order.Due_At, canClaim: canClaim };
      if (!manage && !owns) return view;
      var owner = catalogFind_(auth.users, 'User_ID', order.Owner_ID);
      var requested = catalogFind_(auth.users, 'User_ID', order.Requested_ID);
      var material = ctx.source ? catalogSubmissionView_(ctx.source, auth.users) : null;
      var reviewerId = catalogServiceResultReviewerId_(ctx, auth.users);
      var pendingReview = order.Status === 'review' && ctx.results[0]?.Status === 'pending';
      return Object.assign(view, {
        brief: order.Brief, published: order.Public === true, ownerId: order.Owner_ID,
        ownerName: owner?.Name || '', requestedId: manage ? order.Requested_ID : '', requestedName: manage ? requested?.Name || '' : '',
        legacyTeamId: ctx.group.Legacy_Team_ID, canManage: manage, sourceStatus: ctx.sourceStatus,
        canAssign: manage && Boolean(ctx.source) && ['requested', 'open', 'making', 'returned'].indexOf(order.Status) >= 0,
        canUpload: owns && ['making', 'returned'].indexOf(order.Status) >= 0,
        canReview: manage && pendingReview && (!reviewerId || reviewerId === actor.User_ID),
        reviewReservedForOwner: manage && pendingReview && Boolean(reviewerId) && reviewerId !== actor.User_ID,
        material: material && { id: material.id, version: material.version, text: material.text, fileName: material.fileName, fileSize: material.fileSize,
          files: material.files.map(function(file) { return { id: file.id, fileName: file.fileName, fileSize: file.fileSize }; }) },
        results: ctx.results.map(function(row) {
          return { id: row.Result_ID, version: row.Version, fileName: row.File_Name, fileSize: row.File_Size, submittedAt: row.Submitted_At,
            status: row.Status, note: row.Review_Note, reviewedAt: row.Reviewed_At };
        })
      });
    }).filter(Boolean)
  };
}

function catalogServiceOrderReceipt_(order) {
  return { orderId: order.Order_ID, targetId: order.Target_ID, status: order.Status, revision: order.Revision };
}

function writeCatalogServiceOrder_(tables, ctx, users, results) {
  var order = ctx.order;
  var person = catalogFind_(users, 'User_ID', order.Owner_ID || order.Requested_ID);
  ctx.target.Service_Public = { status: order.Status,
    visible: order.Public === true, name: order.Public === true && person ? person.Name : '' };
  var writes = { Catalog_Service_Orders: tables.Catalog_Service_Orders, Catalog_Targets: tables.Catalog_Targets };
  if (results) writes.Catalog_Service_Files = tables.Catalog_Service_Files;
  writeCatalogTables_(writes);
}

function catalogServiceSource_(tables, payload) {
  var ctx = catalogTargetContext_(tables, payload.targetId);
  if (!ctx || !ctx.target.Reviewer_ID || ctx.versions[0]?.Status !== 'approved' || ctx.versions[0].Submission_ID !== payload.sourceId) {
    throw new Error('CATALOG_CHANGED: 請重新載入，並確認小組最新素材已通過審核。');
  }
  return ctx;
}

function catalogServiceInstructions_(payload) {
  var brief = String(payload.brief || '').trim();
  var due = catalogDueAt_(payload.dueAt);
  if (!brief || brief.length > 1000 || Date.parse(due) <= Date.now() || Date.parse(due) > Date.now() + 366 * CATALOG_DAY_MS) {
    throw new Error('請填寫製作說明（最多 1,000 字），並選擇一年內的未來交件時間。');
  }
  return { Brief: brief, Due_At: due };
}

function catalogServiceResolveOwner_(tables, auth, group, id) {
  var candidates = catalogServiceEligibleUsers_(auth.users, tables.Design_Service_Settings, group);
  if ((id && !candidates.some(function(user) { return user.User_ID === id; })) || (!id && !candidates.length)) {
    throw new Error('CATALOG_SERVICE_INPUT: 所選人員目前無法接案，請確認最新接案名單。');
  }
  return id;
}

function handleCatalogServiceCreate_(payload) {
  var auth = requireCatalogStaff_(payload, true);
  var tables = readCatalogServiceData_(false);
  var id = 'PCO_' + catalogRequestId_(payload);
  var ctx = catalogServiceSource_(tables, payload);
  if (!catalogServiceIsManager_(ctx, auth.actor)) throw new Error('FORBIDDEN: 不能替自己的畢製小組開案。');
  var existing = catalogFind_(tables.Catalog_Service_Orders, 'Order_ID', id);
  if (existing && existing.Target_ID === ctx.target.Target_ID && existing.Source_ID === payload.sourceId) return catalogServiceOrderReceipt_(existing);
  if (existing || tables.Catalog_Service_Orders.some(function(order) { return order.Target_ID === ctx.target.Target_ID && catalogServiceActive_(order); })) {
    throw new Error('CATALOG_CHANGED: 這個小組已有進行中的代做案件。請重新載入。');
  }
  var owner = catalogServiceResolveOwner_(tables, auth, ctx.group, String(payload.ownerId || ''));
  ctx.order = Object.assign({ Order_ID: id, Target_ID: ctx.target.Target_ID, Source_ID: payload.sourceId,
    Requested_ID: '', Owner_ID: owner, Status: owner ? 'making' : 'open', Public: payload.publishProgress === true,
    Revision: 1, Created_At: new Date().toISOString() }, catalogServiceInstructions_(payload));
  tables.Catalog_Service_Orders.push(ctx.order);
  writeCatalogServiceOrder_(tables, ctx, auth.users);
  return catalogServiceOrderReceipt_(ctx.order);
}

function handleCatalogGuestRequestService_(payload) {
  var identity = catalogCheckLink_(payload);
  var ctx = readCatalogGuestContext_(identity, true);
  requireCatalogGuestGrant_(ctx, payload);
  if (ctx.item.Allow_Service_Request !== true) {
    throw new Error('CATALOG_CLOSED: 此收件目前未開放選擇排版人員。');
  }
  var id = 'PCGSR_' + catalogRequestId_(payload);
  var tables = readCatalogServiceData_(false);
  var orders = tables.Catalog_Service_Orders;
  var existing = catalogFind_(orders, 'Order_ID', id);
  if (existing && existing.Target_ID === identity.targetId) return { intake: catalogGuestView_(ctx, true) };
  if (!catalogGuestCanRequestService_(ctx, catalogGuestWindow_(ctx))) {
    throw new Error('CATALOG_CLOSED: 目前不能選擇排版人員，請聯絡負責人。');
  }
  if (existing || orders.some(function(order) { return order.Target_ID === identity.targetId && order.Status !== 'cancelled'; })) {
    throw new Error('CATALOG_CHANGED: 此收件已有排版案件。請更新狀態後再確認。');
  }
  var users = loadLiveAccounts_().Users;
  var candidate = String(payload.memberId || '');
  if (!candidate) throw new Error('CATALOG_SERVICE_INPUT: 請先選擇一位排版人員。');
  catalogServiceResolveOwner_(tables, { users: users }, ctx.group, candidate);
  ctx.order = { Order_ID: id, Target_ID: identity.targetId, Source_ID: '', Requested_ID: candidate,
    Owner_ID: '', Brief: '', Due_At: '', Status: 'requested', Public: true, Revision: 1, Created_At: new Date().toISOString() };
  orders.push(ctx.order);
  ctx.target = catalogFind_(tables.Catalog_Targets, 'Target_ID', identity.targetId);
  writeCatalogServiceOrder_(tables, ctx, users);
  return { intake: catalogGuestView_(ctx, true) };
}

function handleCatalogServiceChange_(payload) {
  var operation = String(payload.operation || '');
  var auth = requireCatalogStaff_(payload, operation !== 'claim');
  var tables = readCatalogServiceData_(false);
  var order = catalogFind_(tables.Catalog_Service_Orders, 'Order_ID', payload.orderId);
  var ctx = catalogServiceContext_(tables, order);
  var actor = auth.actor;
  if (!ctx || (operation !== 'claim' && !catalogServiceIsManager_(ctx, actor))) {
    throw new Error('FORBIDDEN: 你不能操作這個代做案件。');
  }
  var reviewerId = operation === 'review' ? catalogServiceResultReviewerId_(ctx, auth.users) : '';
  if (reviewerId && reviewerId !== actor.User_ID) {
    throw new Error('FORBIDDEN: 這份成果只能由製作的形印組長本人審核。');
  }
  var requestId = catalogRequestId_(payload);
  if (order.Last_Request_ID === requestId && order.Last_Action === operation && order.Last_Actor_ID === actor.User_ID) {
    return catalogServiceOrderReceipt_(order);
  }
  catalogAssertRevision_(order, payload.revision);
  var resultChanged = false;
  if (operation === 'claim') {
    if (order.Status !== 'open' || order.Owner_ID) throw new Error('CATALOG_CHANGED: 案件不再開放接案，請更新清單。');
    if (!catalogServiceEligibleUsers_(auth.users, tables.Design_Service_Settings, ctx.group).some(function(user) { return user.User_ID === actor.User_ID; })) {
      throw new Error('FORBIDDEN: 你目前不在這個案件的可接案名單。');
    }
    Object.assign(order, { Owner_ID: actor.User_ID, Status: 'making' });
  } else if (operation === 'assign') {
    if (['requested', 'open', 'making', 'returned'].indexOf(order.Status) < 0) {
      throw new Error('CATALOG_CHANGED: 這個案件目前不能指派或改派。');
    }
    if (!ctx.source) throw new Error('CATALOG_SERVICE_MATERIAL_PENDING: 人選已登記，素材通過審核後才能確認分工。');
    var owner = catalogServiceResolveOwner_(tables, auth, ctx.group, String(payload.ownerId || ''));
    Object.assign(order, catalogServiceInstructions_(payload), { Owner_ID: owner, Source_ID: ctx.source.Submission_ID,
      Status: owner ? (order.Status === 'returned' ? 'returned' : 'making') : 'open' });
  } else if (operation === 'cancel') {
    if (!catalogServiceActive_(order) || payload.confirm !== true) throw new Error('請確認要取消未結案的代做案件。');
    order.Status = 'cancelled';
  } else if (operation === 'review') {
    var result = ctx.results[0];
    if (order.Status !== 'review' || !result || result.Status !== 'pending' || result.Result_ID !== payload.resultId) {
      throw new Error('CATALOG_CHANGED: 請重新開啟並確認最新成果。');
    }
    if (result.Owner_ID === actor.User_ID && !reviewerId) throw new Error('FORBIDDEN: 不能審核自己提交的成果。');
    var note = String(payload.note || '').trim();
    var decision = payload.decision;
    if (['approved', 'returned'].indexOf(decision) < 0 || note.length > 1000 || (decision === 'returned' && !note)) {
      throw new Error('退回成果時請填寫修正原因（最多 1,000 字）。');
    }
    Object.assign(result, { Status: decision, Review_Note: note, Reviewed_By: actor.User_ID, Reviewed_At: new Date().toISOString() });
    order.Status = decision === 'approved' ? 'completed' : 'returned';
    resultChanged = true;
  } else throw new Error('不支援此代做操作。');
  Object.assign(order, { Revision: order.Revision + 1, Last_Request_ID: requestId, Last_Actor_ID: actor.User_ID, Last_Action: operation });
  writeCatalogServiceOrder_(tables, ctx, auth.users, resultChanged);
  return catalogServiceOrderReceipt_(order);
}

function handleCatalogSaveGroup_(payload) {
  requireCatalogStaff_(payload, true);
  var tables = readCatalogTables_(['Catalog_Roster', 'Catalog_Targets', 'Teams'], true);
  var groups = tables.Catalog_Roster;
  var id = String(payload.groupId || '') || 'PCG_' + catalogRequestId_(payload);
  var existing = catalogFind_(groups, 'Group_ID', id);
  if (payload.groupId && !existing) throw new Error('找不到這個小組，請重新載入名冊。');
  var number = String(payload.number || '').trim().toUpperCase();
  var project = existing ? String(existing.Project_Name || '').trim() : String(payload.project || '').trim();
  var advisor = String(payload.advisor || '').trim();
  var email = normalizeEmail_(payload.email || (existing ? existing.Contact_Email : ''));
  var memberCount = String(payload.memberCount || (existing && existing.Member_Count) || (existing && existing.Member_Name ? 2 : 1));
  var leaderName = String(payload.leaderName || '').trim();
  var memberName = String(payload.memberName || '').trim();
  var legacyTeamId = existing ? existing.Legacy_Team_ID : String(payload.legacyTeamId || '');
  if (!/^[A-Z0-9][A-Z0-9-]{0,11}$/.test(number)) throw new Error('組別請填 1 至 12 個數字、英文字母或連字號。');
  if (/^\d+$/.test(number)) number = String(Number(number)).padStart(2, '0');
  if (!existing && !legacyTeamId) legacyTeamId = catalogLegacyTeamIdForNumber_(tables.Teams, number);
  if (!advisor || advisor.length > 80) throw new Error('請填寫指導老師姓名。');
  if (['1', '2'].indexOf(memberCount) < 0) throw new Error('請選擇一人一組或兩人一組。');
  if (!leaderName || leaderName.length > 80 || (memberCount === '2' && (!memberName || memberName.length > 80))) {
    throw new Error(memberCount === '2' ? '請填寫組長與組員姓名。' : '請填寫組員姓名。');
  }
  if (project.length > 120) throw new Error('作品名稱長度不可超過 120 字。');
  if (email && (!/^[^\s@,;<>"()]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) || email.length > 254)) throw new Error('請輸入一個有效的聯絡信箱。');
  if (legacyTeamId && (legacyTeamId === SHAPE_PRINT_TEAM_ID || (!existing && !catalogFind_(tables.Teams, 'Team_ID', legacyTeamId)))) {
    throw new Error('無法連結指定的既有畢製小組。');
  }
  if (groups.some(function(group) {
    return group.Group_ID !== id && (group.Group_Number === number || (legacyTeamId && group.Legacy_Team_ID === legacyTeamId));
  })) throw new Error('這個組別或對應的既有小組已在名冊中。');
  var next = { Group_ID: id, Legacy_Team_ID: legacyTeamId, Group_Number: number,
    Project_Name: project, Advisor_Name: advisor, Contact_Email: email, Revision: existing ? existing.Revision + 1 : 1,
    Member_Count: Number(memberCount), Leader_Name: leaderName, Member_Name: memberCount === '2' ? memberName : '' };
  if (existing && ['Group_Number', 'Project_Name', 'Advisor_Name', 'Contact_Email', 'Member_Count', 'Leader_Name', 'Member_Name']
    .every(function(key) { return existing[key] === next[key]; })) return { group: catalogGroupView_(existing), linksRevoked: 0 };
  catalogAssertRevision_(existing, payload.revision);
  var writes = { Catalog_Roster: existing ? groups.map(function(group) { return group.Group_ID === id ? next : group; }) : groups.concat([next]) };
  var linksRevoked = 0;
  if (existing && existing.Contact_Email !== email) {
    writes.Catalog_Targets = tables.Catalog_Targets;
    tables.Catalog_Targets.forEach(function(target) {
      if (target.Group_ID !== id || !target.Link_Key) return;
      linksRevoked++;
      catalogRevokeTargetLink_(target);
    });
  }
  writeCatalogTables_(writes);
  return { group: catalogGroupView_(next), linksRevoked: linksRevoked };
}

function handleCatalogSaveItem_(payload) {
  requireCatalogStaff_(payload, true);
  var id = String(payload.itemId || '') || 'PCI_' + catalogRequestId_(payload);
  var names = ['Catalog_Items', 'Catalog_Targets'];
  if (!payload.itemId) names.push('Catalog_Purged_Items');
  var tables = readCatalogTables_(names, true);
  var items = tables.Catalog_Items;
  if (!payload.itemId && catalogFind_(tables.Catalog_Purged_Items, 'Item_ID', id)) {
    throw new Error('CATALOG_CHANGED: 這筆項目已永久刪除，請開啟新表單建立項目。');
  }
  var existing = catalogFind_(items, 'Item_ID', id);
  if (payload.itemId && !existing) throw new Error('找不到這個收件項目，請重新載入。');
  if (existing && existing.Deleted_At) throw new Error('CATALOG_CHANGED: 此項目已刪除，請先復原。');
  var title = String(payload.title || '').trim();
  var requirements = String(payload.requirements || '').trim();
  var due = catalogDueAt_(payload.dueAt);
  var format = payload.format === undefined && existing ? existing.Format : String(payload.format || '');
  if (!title || title.length > 120 || !requirements || requirements.length > 5000) throw new Error('請填寫收件名稱與繳交規格。');
  if (['text', 'file', 'both'].indexOf(format) === -1) throw new Error('請選擇收件格式。');
  var mode = format === 'text' ? 'none' : payload.uploadMode === undefined
    ? (existing && existing.Format !== 'text' ? catalogUploadMode_(existing) : 'drive') : payload.uploadMode;
  if (format !== 'text' && ['drive', 'website'].indexOf(mode) < 0) throw new Error('請選擇附件上傳方式。');
  var currentFields = existing ? catalogItemTextFields_(existing) : [];
  // Older clients can continue creating single-text items without sending a field schema.
  var textFields = payload.textFields === undefined ? (format === 'file' ? [] : currentFields)
    : catalogNormalizeTextFields_(payload.textFields, format);
  var fieldsLocked = tables.Catalog_Targets.some(function(target) { return target.Item_ID === id; });
  var configChanged = existing && (existing.Format !== format || catalogUploadMode_(existing) !== mode || JSON.stringify(currentFields) !== JSON.stringify(textFields));
  if (fieldsLocked && configChanged) {
    throw new Error('CATALOG_CHANGED: 此項目曾分配給小組，不能更改收件格式、上傳方式或文字欄位。');
  }
  if ((!existing || existing.Due_At !== due) && (Date.parse(due) <= Date.now() || Date.parse(due) > Date.now() + 366 * CATALOG_DAY_MS)) {
    throw new Error('截止時間須晚於現在，且在一年以內。');
  }
  var next = { Item_ID: id, Title: title, Requirements: requirements, Format: format, Due_At: due,
    Verify_Email: existing ? existing.Verify_Email : payload.verifyEmail !== false,
    Revision: existing ? existing.Revision + 1 : 1, Created_At: existing ? existing.Created_At : new Date().toISOString(),
    Text_Fields: textFields.length ? textFields : null, Upload_Mode: mode,
    Allow_Service_Request: payload.allowServiceRequest === undefined ? existing?.Allow_Service_Request === true : payload.allowServiceRequest === true };
  if (existing && !configChanged && ['Title', 'Requirements', 'Due_At'].every(function(key) { return existing[key] === next[key]; })
    && (existing.Allow_Service_Request === true) === next.Allow_Service_Request) {
    return { item: catalogItemView_(existing, fieldsLocked) };
  }
  catalogAssertRevision_(existing, payload.revision);
  writeCatalogTables_({ Catalog_Items: existing ? items.map(function(item) { return item.Item_ID === id ? next : item; }) : items.concat([next]) });
  return { item: catalogItemView_(next, fieldsLocked) };
}

function handleCatalogSetItemDeleted_(payload) {
  requireCatalogStaff_(payload, true);
  if (payload.confirm !== true || typeof payload.deleted !== 'boolean') throw new Error('請先確認刪除或復原。');
  var tables = readCatalogTables_(['Catalog_Items', 'Catalog_Targets', 'Catalog_Service_Orders'], true);
  var item = catalogFind_(tables.Catalog_Items, 'Item_ID', payload.itemId);
  if (!item) throw new Error('CATALOG_CHANGED: 找不到這個收件項目，請重新載入。');
  if (Boolean(item.Deleted_At) === payload.deleted) return { itemId: item.Item_ID, deleted: payload.deleted };

  catalogAssertRevision_(item, payload.revision);
  if (payload.deleted && catalogServiceOrdersForItem_(tables, item.Item_ID).some(catalogServiceActive_)) {
    throw new Error('CATALOG_SERVICE_ACTIVE: 仍有未結案的代做，請先完成或取消案件再刪除收件項目。');
  }
  item.Deleted_At = payload.deleted ? new Date().toISOString() : '';
  item.Revision += 1;
  var writes = { Catalog_Items: tables.Catalog_Items };
  if (payload.deleted) {
    tables.Catalog_Targets.forEach(function(target) {
      if (target.Item_ID !== item.Item_ID || (!target.Link_Key && !target.Link_Expires)) return;
      catalogRevokeTargetLink_(target);
      writes.Catalog_Targets = tables.Catalog_Targets;
    });
  }
  writeCatalogTables_(writes);
  return { itemId: item.Item_ID, deleted: payload.deleted };
}

function handleCatalogPurgeItem_(payload) {
  requireCatalogStaff_(payload, true);
  if (payload.confirmation !== '永久刪除') throw new Error('請輸入「永久刪除」確認操作。');
  var id = payload.itemId;
  var revision = payload.revision;
  if (typeof id !== 'string' || !id || id.length > 120 || !Number.isSafeInteger(revision) || revision < 1) {
    throw new Error('CATALOG_CHANGED: 找不到這筆刪除設定，請重新整理。');
  }
  var names = ['Catalog_Items', 'Catalog_Targets', 'Catalog_Submissions', 'Catalog_Purged_Items', 'Catalog_Service_Orders', 'Catalog_Service_Files'];
  var tables = readCatalogTables_(names, true);
  var item = catalogFind_(tables.Catalog_Items, 'Item_ID', id);
  var previous = catalogFind_(tables.Catalog_Purged_Items, 'Item_ID', id);
  if (!item && previous?.Deleted_Revision === revision && !tables.Catalog_Targets.some(function(target) { return target.Item_ID === id; })) {
    if (Boolean(previous.Drive_Cleanup) !== (payload.trashAttachments === true)) {
      throw new Error('CATALOG_CHANGED: 項目已永久刪除，不能更改原本的附件處理選項。');
    }
    return catalogPurgeReceipt_(tables, previous);
  }
  if (!item || !item.Deleted_At || previous) throw new Error('CATALOG_CHANGED: 只能永久刪除「已刪除項目」中的項目，請重新確認。');
  catalogAssertRevision_(item, revision);
  if (catalogServiceBlocksPurge_(tables, id)) {
    throw new Error('CATALOG_SERVICE_ACTIVE: 此項目保有代做成果或紀錄，不能永久刪除原始素材。');
  }
  var removedTargets = new Map(tables.Catalog_Targets.filter(function(target) { return target.Item_ID === id; })
    .map(function(target) { return [target.Target_ID, target.Group_ID]; }));
  var submissions = tables.Catalog_Submissions.filter(function(row) { return !removedTargets.has(row.Target_ID); });
  var receipt = { Item_ID: id, Deleted_Revision: revision, Purged_At: new Date().toISOString(),
    Drive_Cleanup: payload.trashAttachments === true ? catalogPlanAttachmentTrash_(tables.Catalog_Submissions, removedTargets, submissions) : null };
  // Commit the cleanup request and removal in one batch before touching Drive.
  writeCatalogTables_({
    Catalog_Items: tables.Catalog_Items.filter(function(row) { return row.Item_ID !== id; }),
    Catalog_Targets: tables.Catalog_Targets.filter(function(target) { return target.Item_ID !== id; }),
    Catalog_Submissions: submissions,
    Catalog_Service_Orders: tables.Catalog_Service_Orders.filter(function(order) { return !removedTargets.has(order.Target_ID); }),
    Catalog_Purged_Items: tables.Catalog_Purged_Items.concat([receipt])
  });
  var saved = readCatalogTables_(names, false);
  var savedReceipt = catalogFind_(saved.Catalog_Purged_Items, 'Item_ID', id);
  if (catalogFind_(saved.Catalog_Items, 'Item_ID', id) || savedReceipt?.Deleted_Revision !== revision
    || saved.Catalog_Targets.some(function(target) { return target.Item_ID === id; })
    || saved.Catalog_Submissions.some(function(submission) { return removedTargets.has(submission.Target_ID); })) {
    throw new Error('CATALOG_PURGE_NOT_CONFIRMED: 雲端尚未確認永久刪除。請保留畫面並重試，以查核這筆操作。');
  }
  return catalogPurgeReceipt_(saved, savedReceipt);
}

function catalogReferencedFiles_(rows) {
  return new Set(rows.flatMap(catalogFiles_).map(function(file) { return file.id; }));
}

function catalogPlanAttachmentTrash_(all, targets, retainedSubmissions) {
  var referenced = catalogReferencedFiles_(retainedSubmissions);
  var owners = new Map();
  all.forEach(function(row) {
    if (!targets.has(row.Target_ID)) return;
    var group = targets.get(row.Target_ID);
    catalogFiles_(row).forEach(function(file) {
      owners.set(file.id, owners.has(file.id) && owners.get(file.id) !== group ? '' : group);
    });
  });
  var cleanup = { pending: [], trashed: 0, retained: 0 };
  owners.forEach(function(group, fileId) {
    if (!group || referenced.has(fileId) || !/^[A-Za-z0-9_-]{10,200}$/.test(fileId)) cleanup.retained++;
    else cleanup.pending.push({ fileId: fileId, groupId: group });
  });
  if (JSON.stringify(cleanup).length > 45000) throw new Error('CATALOG_TRASH_TOO_MANY: 附件太多，請取消勾選並改由管理者在 Drive 清理。網站紀錄尚未刪除。');
  return cleanup;
}

function catalogFileMatchesUploadFolder_(file, itemId, groupId) {
  var node = file;
  var names = [groupId, itemId, '專刊收件'];
  for (var i = 0; i <= names.length; i++) {
    var parents = node.getParents();
    if (!parents.hasNext()) return false;
    node = parents.next();
    if (parents.hasNext()) return false;
    if (i < names.length && node.getName() !== names[i]) return false;
  }
  return node.getId() === getConfig_().driveRootFolderId;
}

function catalogPurgeReceipt_(tables, receipt) {
  var result = { itemId: receipt.Item_ID, purged: true };
  var cleanup = receipt.Drive_Cleanup;
  if (!cleanup) return result;
  var referenced = catalogReferencedFiles_(tables.Catalog_Submissions);
  var pending = ensureArray_(cleanup.pending);
  var remaining = pending.slice(12);
  pending.slice(0, 12).forEach(function(entry) {
    try {
      if (referenced.has(entry.fileId)) { cleanup.retained++; return; }
      var file = DriveApp.getFileById(entry.fileId);
      if (!catalogFileMatchesUploadFolder_(file, receipt.Item_ID, entry.groupId)) { cleanup.retained++; return; }
      if (!file.isTrashed()) file.setTrashed(true);
      if (!file.isTrashed()) throw new Error('Drive trash not confirmed');
      cleanup.trashed++;
    } catch (error) { remaining.push(entry); }
  });
  cleanup.pending = remaining;
  if (pending.length > 12 || remaining.length !== pending.length) writeCatalogTables_({ Catalog_Purged_Items: tables.Catalog_Purged_Items });
  result.driveTrash = { trashed: cleanup.trashed, retained: cleanup.retained, pending: remaining.length };
  return result;
}

function handleCatalogRetryPurgeAttachments_(payload) {
  requireCatalogStaff_(payload, true);
  var tables = readCatalogTables_(['Catalog_Items', 'Catalog_Submissions', 'Catalog_Purged_Items'], true);
  var receipt = catalogFind_(tables.Catalog_Purged_Items, 'Item_ID', payload.itemId);
  if (!receipt?.Drive_Cleanup || receipt.Deleted_Revision !== payload.revision || catalogFind_(tables.Catalog_Items, 'Item_ID', payload.itemId)) {
    throw new Error('CATALOG_CHANGED: 找不到待清理的附件，請重新整理。');
  }
  return catalogPurgeReceipt_(tables, receipt);
}

function handleCatalogAssignReviewer_(payload) {
  var auth = requireCatalogStaff_(payload, true);
  var tables = readCatalogTables_(['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets'], true);
  var targets = tables.Catalog_Targets;
  var reviewer = catalogFind_(auth.users, 'User_ID', payload.reviewerId);
  if (!isShapePrintUser_(reviewer) || reviewer.Status !== 'Active') throw new Error('請選擇可使用的形印組帳號。');
  if (payload.targetId) {
    var context = catalogTargetContext_(tables, payload.targetId);
    if (!context || !context.target.Reviewer_ID) throw new Error('CATALOG_CHANGED: 找不到這筆收件分配。');
    var target = context.target;
    if (!catalogIsEligibleReviewer_(reviewer, context.group)) throw new Error('不可將自己的畢製小組交由自己審核。');
    if (target.Reviewer_ID === reviewer.User_ID) return { assignedCount: 1 };
    catalogAssertRevision_(target, payload.revision);
    target.Reviewer_ID = reviewer.User_ID;
    target.Revision += 1;
    writeCatalogTables_({ Catalog_Targets: targets });
    return { assignedCount: 1 };
  }
  var item = catalogFind_(tables.Catalog_Items, 'Item_ID', payload.itemId);
  var ids = ensureArray_(payload.groupIds).map(String);
  if (!item || item.Deleted_At || !ids.length || ids.length > 100 || new Set(ids).size !== ids.length) throw new Error('請選擇收件項目與要分配的小組。');
  ids.forEach(function(groupId) {
    var group = catalogFind_(tables.Catalog_Roster, 'Group_ID', groupId);
    if (!group) throw new Error('有小組已不存在，請重新載入名冊。');
    if (!catalogIsEligibleReviewer_(reviewer, group)) throw new Error('有小組是這位審核人的畢製組別，請改派其他組員。');
    var existing = targets.find(function(row) { return row.Item_ID === item.Item_ID && row.Group_ID === groupId; });
    if (existing && !existing.Reviewer_ID) {
      // Only a fresh selection may reactivate a cancelled assignment, never an old batch retry.
      catalogAssertRevision_(existing, payload.restoreRevisions?.[groupId]);
      existing.Reviewer_ID = reviewer.User_ID;
      existing.Revision += 1;
    }
    if (existing && existing.Reviewer_ID !== reviewer.User_ID) throw new Error('CATALOG_CHANGED: 小組已分配給其他審核人，請從個別小組調整。');
    if (!existing) targets.push({ Target_ID: 'PCT_' + catalogIdPart_(), Item_ID: item.Item_ID, Group_ID: groupId,
      Reviewer_ID: reviewer.User_ID, Link_Key: '', Link_Expires: 0, Revision: 1 });
  });
  writeCatalogTables_({ Catalog_Targets: targets });
  return { assignedCount: ids.length };
}

function handleCatalogUnassignReviewer_(payload) {
  requireCatalogStaff_(payload, true);
  if (payload.confirm !== true) throw new Error('請先確認取消分配。');
  var tables = readCatalogTables_(['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets', 'Catalog_Submissions', 'Catalog_Service_Orders'], true);
  var context = catalogTargetContext_(tables, payload.targetId);
  if (!context) throw new Error('CATALOG_CHANGED: 這筆收件分配已不存在。');
  var target = context.target;
  var receipt = { targetId: target.Target_ID, unassigned: true };
  if (!target.Reviewer_ID && target.Revision === payload.revision + 1) return receipt;
  catalogAssertRevision_(target, payload.revision);
  var latest = context.versions[0];
  if (!target.Reviewer_ID || (latest?.Submission_ID || '') !== payload.submissionId || (latest?.Status || 'waiting') !== payload.status) {
    throw new Error('CATALOG_CHANGED: 收件狀態已更新，請重新確認後再取消分配。');
  }
  if (tables.Catalog_Service_Orders.some(function(order) { return order.Target_ID === target.Target_ID && catalogServiceActive_(order); })) {
    throw new Error('CATALOG_CHANGED: 此組有進行中的代做案件，請先結案或取消代做。');
  }
  catalogRevokeTargetLink_(target);
  target.Reviewer_ID = '';
  writeCatalogTables_({ Catalog_Targets: tables.Catalog_Targets });
  return receipt;
}

function catalogSecret_(create) {
  var properties = PropertiesService.getScriptProperties();
  var secret = properties.getProperty(CATALOG_SIGNING_KEY_PROPERTY);
  if (!secret && create) {
    secret = catalogIdPart_() + catalogIdPart_();
    properties.setProperty(CATALOG_SIGNING_KEY_PROPERTY, secret);
  }
  return secret || '';
}

function catalogSignature_(value, secret) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(value, secret)).replace(/=+$/, '');
}

function catalogSecureMatch_(left, right) {
  var different = left.length ^ right.length;
  for (var i = 0; i < left.length; i++) different |= left.charCodeAt(i) ^ (right.charCodeAt(i) || 0);
  return different === 0;
}

function catalogLinkUrl_(target) {
  var base = String(getConfig_().frontendBaseUrl).split(/[?#]/)[0].replace(/\/index\.html$/i, '').replace(/\/+$/, '');
  if (!/^https:\/\/[^/]+(?:\/|$)/.test(base)) throw new Error('尚未設定安全的正式網站網址。');
  var prefix = target.Target_ID + '.' + target.Link_Key;
  return base + '/catalog-upload.html#' + prefix + '.' + catalogSignature_('link:' + prefix, catalogSecret_(true));
}

function catalogCheckLink_(payload) {
  var token = String(payload && payload.linkToken || '');
  var match = /^(PCT_[a-f0-9]{32})\.([a-f0-9]{32})\.([A-Za-z0-9_-]{43})$/.exec(token);
  var secret = match && catalogSecret_(false);
  if (!secret || !catalogSecureMatch_(catalogSignature_('link:' + match[1] + '.' + match[2], secret), match[3])) {
    throw new Error('CATALOG_LINK_INVALID: 上傳連結無效，請向形印組負責人索取新連結。');
  }
  return { targetId: match[1], linkKey: match[2], secret: secret };
}

function catalogTargetContext_(tables, targetId) {
  var target = catalogFind_(tables.Catalog_Targets, 'Target_ID', targetId);
  var group = target && catalogFind_(tables.Catalog_Roster, 'Group_ID', target.Group_ID);
  var item = target && catalogFind_(tables.Catalog_Items, 'Item_ID', target.Item_ID);
  return group && item && !item.Deleted_At ? { target: target, group: group, item: item,
    versions: catalogLatest_(tables.Catalog_Submissions || [], targetId) } : null;
}

function requireCatalogTargetAccess_(context, actor, onlyAssigned) {
  if (!context || !context.target.Reviewer_ID || (actor.Role !== 'SuperAdmin' || onlyAssigned) &&
    (actor.User_ID !== context.target.Reviewer_ID || !catalogIsEligibleReviewer_(actor, context.group))) {
    throw new Error('FORBIDDEN: 只能操作分配給您的專刊收件。');
  }
}

function catalogRevokeTargetLink_(target) {
  catalogCloseDriveFolder_(target);
  Object.assign(target, { Drive_Email: '', Link_Key: '', Link_Expires: 0, Revision: target.Revision + 1 });
}

function handleCatalogLink_(payload) {
  var auth = requireCatalogStaff_(payload);
  var tables = readCatalogTables_(['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets']);
  var context = catalogTargetContext_(tables, payload.targetId);
  requireCatalogTargetAccess_(context, auth.actor, false);
  var target = context.target;
  if (['copy', 'rotate', 'revoke'].indexOf(payload.operation) < 0) throw new Error('無法處理這項連結操作。');
  if (payload.operation === 'revoke') {
    if (!target.Link_Key) return { linkStatus: 'inactive' };
    catalogAssertRevision_(target, payload.revision);
    catalogRevokeTargetLink_(target);
    writeCatalogTables_({ Catalog_Targets: tables.Catalog_Targets });
    return { linkStatus: 'inactive' };
  }
  if (!catalogIsEligibleReviewer_(catalogFind_(auth.users, 'User_ID', target.Reviewer_ID), context.group)) {
    throw new Error('請組長重新分配有效的審核人後再建立連結。');
  }
  if (!target.Link_Key || target.Link_Expires <= Date.now() || payload.operation === 'rotate') {
    catalogAssertRevision_(target, payload.revision);
    var drive = catalogUploadMode_(context.item) === 'drive' && payload.websiteOnly !== true;
    var email = drive ? String(payload.driveEmail || '').trim().toLowerCase() : '';
    if (drive && !catalogDriveEmailValid_(email)) throw new Error('請填寫該組用來上傳的 Google 帳號，或選擇只用網站上傳。');
    catalogCloseDriveFolder_(target);
    target.Drive_Email = email;
    target.Link_Key = catalogIdPart_();
    target.Link_Expires = Math.max(Date.now(), Date.parse(context.item.Due_At) || 0) + 30 * CATALOG_DAY_MS;
    target.Revision += 1;
    var newUrl = catalogLinkUrl_(target);
    writeCatalogTables_({ Catalog_Targets: tables.Catalog_Targets });
    return { linkStatus: 'active', url: newUrl };
  }
  return { linkStatus: 'active', url: catalogLinkUrl_(target) };
}

function handleCatalogWorkspaceMode_(payload) {
  requireCatalogStaff_(payload, true);
  if (typeof payload.internalOnly !== 'boolean' || payload.confirm !== true) throw new Error('請先確認工作台切換範圍。');
  var current = getWorkspaceAccessPolicy_();
  if (current.workspaceInternalOnly === payload.internalOnly) return current;
  if (payload.revision !== current.workspaceModeRevision) throw new Error('CATALOG_CHANGED: 工作台設定已變更，請先重新載入。');
  var next = { workspaceInternalOnly: payload.internalOnly, workspaceModeRevision: current.workspaceModeRevision + 1 };
  PropertiesService.getScriptProperties().setProperty(WORKSPACE_ACCESS_POLICY_PROPERTY, JSON.stringify(next));
  return next;
}

function catalogSendEmail_(email, subject, lines) {
  sendSystemEmail_(email, '【專刊收件】' + subject, lines.join('\n'),
    '<p>' + lines.map(escapeHtml_).join('<br>') + '</p>');
}

function handleCatalogReview_(payload) {
  var auth = requireCatalogStaff_(payload);
  var tables = readCatalogBoardData_(false);
  var context = catalogTargetContext_(tables, payload.targetId);
  requireCatalogTargetAccess_(context, auth.actor, true);
  var submission = context.versions[0];
  var status = String(payload.decision || '');
  var note = String(payload.note || '').trim();
  var correctionDays = Number(payload.correctionDays || 7);
  if (!submission || submission.Submission_ID !== payload.submissionId) {
    throw new Error('CATALOG_CHANGED: 小組已有更新的繳交版本。請重新載入再審核。');
  }
  if (['approved', 'returned'].indexOf(status) < 0 || note.length > 2000 ||
    (status === 'returned' && (!note || [3, 7, 14].indexOf(correctionDays) < 0))) {
    throw new Error('退回時請填寫補件原因並選擇期限；審核意見最多 2000 字。');
  }
  if (submission.Status === status && submission.Review_Note === note && submission.Reviewed_By === auth.actor.User_ID) {
    return { submission: catalogSubmissionView_(submission, auth.users) };
  }
  if (submission.Status !== 'pending') throw new Error('CATALOG_CHANGED: 這個版本已審核，請重新載入。');
  var now = Date.now();
  Object.assign(submission, {
    Status: status, Review_Note: note, Reviewed_By: auth.actor.User_ID, Reviewed_At: new Date(now).toISOString(),
    Correction_Due_At: status === 'returned' ? new Date(now + correctionDays * CATALOG_DAY_MS).toISOString() : '',
    Mail_Status: 'unconfirmed'
  });
  var writes = { Catalog_Submissions: tables.Catalog_Submissions };
  if (submission.Correction_Due_At && context.target.Link_Key &&
    context.target.Link_Expires > now && context.target.Link_Expires < Date.parse(submission.Correction_Due_At) + CATALOG_DAY_MS) {
    context.target.Link_Expires = Date.parse(submission.Correction_Due_At) + CATALOG_DAY_MS;
    context.target.Revision += 1;
    writes.Catalog_Targets = tables.Catalog_Targets;
  }
  writeCatalogTables_(writes);
  if (!String(context.group.Contact_Email || '').trim()) {
    submission.Mail_Status = 'no-email';
  } else {
    try {
      var link = context.target.Link_Key && context.target.Link_Expires > now ? catalogLinkUrl_(context.target) : '';
      var heading = status === 'approved' ? '資料審核通過' : '請查看補件說明';
      catalogSendEmail_(context.group.Contact_Email, heading, [
        '第 ' + context.group.Group_Number + ' 組｜' + context.item.Title + '：' + heading + '。',
        link ? '請開啟專屬頁面查看結果：' + link : '目前沒有可用的上傳連結，請向形印組負責人索取。'
      ]);
      submission.Mail_Status = 'sent';
    } catch (error) {
      submission.Mail_Status = 'failed';
    }
  }
  try {
    writeCatalogTables_({ Catalog_Submissions: tables.Catalog_Submissions });
  } catch (error) {
    submission.Mail_Status = 'unconfirmed';
  }
  return { submission: catalogSubmissionView_(submission, auth.users) };
}

function getCatalogPreviewRecord_(payload) {
  var auth = requireCatalogStaff_(payload);
  var tables = readCatalogTables_(['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets', 'Catalog_Submissions']);
  var row = catalogFind_(tables.Catalog_Submissions, 'Submission_ID', String(payload.recordId || '').split(':')[0]);
  var context = row && catalogTargetContext_(tables, row.Target_ID);
  requireCatalogTargetAccess_(context, auth.actor, false);
  var file = catalogFileRecord_(row, payload.recordId);
  if (!file) throw new Error('找不到此版本指定的附件。');
  return file;
}

function handleCatalogDownload_(payload) {
  var row = getCatalogPreviewRecord_(payload);
  return readCatalogFileChunk_(row, row.Submission_ID, payload.offset);
}

function readCatalogFileChunk_(row, recordId, start) {
  var total = Number(row.File_Size);
  if (!/^[A-Za-z0-9_-]{10,200}$/.test(row.Drive_File_ID || '') || !Number.isSafeInteger(total) ||
    total < 1 || total > CATALOG_DRIVE_LIMIT || !Number.isSafeInteger(start) || start < 0 || start >= total) {
    throw new Error('找不到可下載的附件，請重新載入。');
  }
  var file = getDriveFileInRoot_(row.Drive_File_ID);
  if (file.isTrashed() || Number(file.getSize()) !== total) throw new Error('附件已移動或更新，請聯絡組長確認。');
  var end = Math.min(start + 4 * 1024 * 1024, total) - 1;
  var response = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(row.Drive_File_ID)
    + '?alt=media&supportsAllDrives=true', {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), Range: 'bytes=' + start + '-' + end },
    muteHttpExceptions: true
  });
  var status = response.getResponseCode();
  if (!(status === 206 && getHttpHeaderValue_(response.getAllHeaders(), 'Content-Range') === 'bytes ' + start + '-' + end + '/' + total)
    && !(status === 200 && start === 0 && end === total - 1)) {
    throw new Error('尚未取得完整附件，請稍後再下載。');
  }
  var bytes = response.getContent();
  if (bytes.length !== end - start + 1) throw new Error('附件下載中斷，請重新下載。');
  return { recordId: recordId, offset: start, nextByte: end + 1, total: total, contentBase64: Utilities.base64Encode(bytes) };
}

function handleCatalogServiceDownload_(payload) {
  var auth = requireCatalogStaff_(payload);
  var tables = readCatalogTables_(catalogServiceContextTables_());
  var ctx = catalogServiceContext_(tables, catalogFind_(tables.Catalog_Service_Orders, 'Order_ID', payload.orderId));
  if (!ctx || (!catalogServiceIsManager_(ctx, auth.actor) && !catalogServiceIsOwner_(ctx, auth.actor))) {
    throw new Error('FORBIDDEN: 只有負責人與管理者可以下載此案附件。');
  }
  var record = payload.kind === 'material' ? catalogFileRecord_(ctx.source, payload.recordId)
    : payload.kind === 'result' ? catalogFind_(ctx.results, 'Result_ID', payload.recordId) : null;
  if (!record) throw new Error('找不到此案指定的素材或成果。');
  return readCatalogFileChunk_(record, payload.recordId, payload.offset);
}

function readCatalogGuestContext_(identity, includeVersions) {
  var names = ['Catalog_Roster', 'Catalog_Items', 'Catalog_Targets'];
  if (includeVersions) names.push('Catalog_Submissions');
  var tables = readCatalogTables_(names);
  var context = catalogTargetContext_(tables, identity.targetId);
  if (!context || context.target.Link_Key !== identity.linkKey || context.target.Link_Expires <= Date.now()) {
    throw new Error('CATALOG_LINK_INVALID: 上傳連結已停用或過期，請向負責人索取新連結。');
  }
  context.tables = tables;
  return context;
}

function catalogGuestScope_(context) {
  return context.target.Target_ID + ':' + context.target.Link_Key + ':' + context.group.Contact_Email;
}

function catalogCacheRead_(key) {
  var raw = CacheService.getScriptCache().get(key);
  try { return raw ? JSON.parse(raw) : null; } catch (error) { return null; }
}

function catalogCacheWrite_(key, value, seconds) {
  CacheService.getScriptCache().put(key, JSON.stringify(value), seconds);
}

function catalogRateLimit_(name, max, seconds) {
  var key = 'CatalogRate:' + name + ':' + Math.floor(Date.now() / (1000 * seconds));
  var count = Number(catalogCacheRead_(key) || 0);
  if (count >= max) throw new Error('CATALOG_WAIT: 操作太頻繁，請稍後再試。');
  catalogCacheWrite_(key, count + 1, seconds);
}

function catalogHasGuestGrant_(context, payload) {
  if (!catalogGuestRequiresVerification_(context)) return true;
  var grant = String(payload.guestGrant || '');
  if (!/^[a-f0-9]{64}$/.test(grant)) return false;
  var record = catalogCacheRead_('CatalogGrant:' + hashSessionToken_(grant));
  return Boolean(record && record.scope === catalogGuestScope_(context) && record.expires > Date.now());
}

function catalogGuestRequiresVerification_(context) {
  return context.item.Verify_Email === true && Boolean(String(context.group.Contact_Email || '').trim());
}

function requireCatalogGuestGrant_(context, payload) {
  if (!catalogHasGuestGrant_(context, payload)) throw new Error('CATALOG_VERIFY_REQUIRED: 請先使用小組的聯絡信箱完成驗證。');
}

function catalogGuestWindow_(context) {
  var latest = context.versions[0];
  var dueAt = latest && latest.Status === 'returned' ? latest.Correction_Due_At : context.item.Due_At;
  var canSubmit = (!latest || latest.Status === 'returned') && Date.parse(dueAt) > Date.now();
  return { dueAt: dueAt, canSubmit: canSubmit, latest: latest || null };
}

function catalogGuestCanRequestService_(context, window) {
  return context.item.Allow_Service_Request === true &&
    (window.canSubmit || ['pending', 'approved'].indexOf(window.latest?.Status) >= 0);
}

function catalogGuestCanChooseService_(context, window) {
  var status = context.target.Service_Public?.status;
  return (!status || status === 'cancelled') && catalogGuestCanRequestService_(context, window);
}

function catalogGuestServiceCandidates_(context) {
  var tables = readCatalogTables_(['Users', 'Design_Service_Settings']);
  return catalogServiceEligibleUsers_(tables.Users, tables.Design_Service_Settings, context.group);
}

function catalogAssertInitialServiceChoice_(context) {
  var window = catalogGuestWindow_(context);
  if (!window.latest && catalogGuestCanChooseService_(context, window) && catalogGuestServiceCandidates_(context).length) {
    throw new Error('CATALOG_SERVICE_SELECTION_REQUIRED: 請先回到收件首頁選擇排版人員，再繼續繳交。');
  }
}

function catalogGuestView_(context, verified) {
  var basic = {
    title: context.item.Title,
    groupNumber: context.group.Group_Number,
    requiresVerification: catalogGuestRequiresVerification_(context),
    verified: verified
  };
  if (!verified) return basic;
  var window = catalogGuestWindow_(context);
  var latest = window.latest;
  var service = context.target.Service_Public;
  var choosing = catalogGuestCanChooseService_(context, window);
  var candidates = choosing ? catalogGuestServiceCandidates_(context).map(function(user) {
    return { id: user.User_ID, name: user.Name };
  }) : [];
  return Object.assign(basic, {
    project: catalogGroupDisplayName_(context.group),
    members: [context.group.Leader_Name, context.group.Member_Name].map(function(name) { return String(name || '').trim(); }).filter(Boolean),
    requirements: context.item.Requirements,
    format: context.item.Format,
    uploadMode: catalogUploadMode_(context.item) === 'drive' && !context.target.Drive_Email ? 'website' : catalogUploadMode_(context.item),
    driveMaxBytes: CATALOG_DRIVE_LIMIT, driveMaxFiles: CATALOG_DRIVE_COUNT,
    textFields: catalogItemTextFields_(context.item),
    dueAt: window.dueAt,
    canSubmit: window.canSubmit,
    maxFileBytes: CATALOG_FILE_LIMIT,
    service: service?.visible === true ? { status: service.status, name: service.name } : null,
    serviceCandidates: candidates,
    serviceSelectionRequired: choosing && !latest && candidates.length > 0,
    serviceSelectionUnavailable: choosing && !latest && candidates.length === 0,
    latest: latest ? { version: latest.Version, status: latest.Status,
      submittedAt: latest.Submitted_At, note: latest.Review_Note } : null
  });
}

function handleCatalogGuestDescribe_(payload) {
  var identity = catalogCheckLink_(payload);
  var context = readCatalogGuestContext_(identity, true);
  return catalogGuestView_(context, catalogHasGuestGrant_(context, payload));
}

function catalogOtpKey_(context) {
  return 'CatalogOtp:' + hashSessionToken_(catalogGuestScope_(context));
}

function handleCatalogGuestSendCode_(payload) {
  var identity = catalogCheckLink_(payload);
  var context = readCatalogGuestContext_(identity, false);
  if (!catalogGuestRequiresVerification_(context)) return { sent: false };
  var key = catalogOtpKey_(context);
  var previous = catalogCacheRead_(key);
  if (previous && Date.now() - previous.issuedAt < 60000) throw new Error('CATALOG_WAIT: 請等候 1 分鐘後再寄送驗證碼。');
  catalogRateLimit_('mail:' + identity.targetId, 5, 3600);
  catalogRateLimit_('mail', 80, 3600);
  var code = String(parseInt(catalogIdPart_().slice(0, 8), 16) % 1000000).padStart(6, '0');
  var issuedAt = Date.now();
  catalogCacheWrite_(key, {
    issuedAt: issuedAt, expires: issuedAt + 10 * 60000, remaining: 5,
    codeProof: catalogSignature_(key + ':' + code, identity.secret)
  }, 600);
  try {
    catalogSendEmail_(context.group.Contact_Email, '專刊上傳驗證碼', [
      '第 ' + context.group.Group_Number + ' 組的上傳驗證碼：' + code,
      '驗證碼 10 分鐘內有效。若非您所申請，請忽略此信。'
    ]);
  } catch (error) {
    CacheService.getScriptCache().remove(key);
    throw new Error('CATALOG_MAIL_UNAVAILABLE: 目前無法寄送驗證碼，請稍後再試或聯絡負責人。');
  }
  return { sent: true };
}

function handleCatalogGuestVerify_(payload) {
  var identity = catalogCheckLink_(payload);
  var context = readCatalogGuestContext_(identity, true);
  var key = catalogOtpKey_(context);
  var entry = catalogCacheRead_(key);
  if (!catalogGuestRequiresVerification_(context) || !entry || entry.expires <= Date.now() || entry.remaining <= 0) {
    throw new Error('CATALOG_CODE_INVALID: 驗證碼已失效，請重新寄送。');
  }
  var code = String(payload.code || '');
  if (!/^\d{6}$/.test(code) || !catalogSecureMatch_(entry.codeProof, catalogSignature_(key + ':' + code, identity.secret))) {
    entry.remaining -= 1;
    catalogCacheWrite_(key, entry, Math.max(1, Math.ceil((entry.expires - Date.now()) / 1000)));
    throw new Error('CATALOG_CODE_INVALID: 驗證碼不符' + (entry.remaining ? '，請確認信中最新的 6 位數字。' : '，請重新寄送。'));
  }
  var grant = catalogIdPart_() + catalogIdPart_();
  catalogCacheWrite_('CatalogGrant:' + hashSessionToken_(grant),
    { scope: catalogGuestScope_(context), expires: Date.now() + 2 * 3600000 }, 7200);
  CacheService.getScriptCache().remove(key);
  return { guestGrant: grant, intake: catalogGuestView_(context, true) };
}

function catalogMIMEType_(name) {
  var types = { '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png',
    '.tif': 'image/tiff', '.tiff': 'image/tiff', '.pdf': 'application/pdf', '.zip': 'application/zip' };
  return types[parseFileMeta_(name).extension] || 'application/octet-stream';
}

function catalogGuestInputs_(context, payload, driveSnapshot) {
  var format = context.item.Format;
  var text = String(payload.text || '').trim();
  var fields = catalogItemTextFields_(context.item);
  var answers = payload.textAnswers;
  var textAnswers = null;
  var fileName = String(payload.fileName || '').trim();
  var fileSize = payload.fileSize === undefined ? 0 : payload.fileSize;
  if (fields.length) {
    if (answers === undefined) {
      throw new Error('CATALOG_FORM_UPDATED: 此項目已使用新版文字欄位，請重新整理後再填寫。');
    }
    if (text || !Array.isArray(answers) || answers.length !== fields.length) {
      throw new Error('CATALOG_INPUT_INVALID: 請依表單填寫所有文字欄位。');
    }
    var values = new Map();
    answers.forEach(function(answer) {
      if (!answer || typeof answer.id !== 'string' || typeof answer.value !== 'string' || values.has(answer.id)) {
        throw new Error('CATALOG_INPUT_INVALID: 文字欄位不完整，請重新確認。');
      }
      values.set(answer.id, answer.value.replace(/\r\n?/g, '\n').trim());
    });
    textAnswers = fields.map(function(field) {
      if (!values.has(field.id)) throw new Error('CATALOG_INPUT_INVALID: 缺少「' + field.label + '」。');
      var value = values.get(field.id);
      var count = Array.from(value).length;
      if (count < field.minChars || count > field.maxChars) {
        throw new Error('CATALOG_INPUT_INVALID: 「' + field.label + '」須填寫 ' + field.minChars + ' 至 ' + field.maxChars + ' 字（目前 ' + count + ' 字）。');
      }
      return { id: field.id, label: field.label, value: value };
    });
  } else if (answers !== undefined || ['text', 'file', 'both'].indexOf(format) < 0
    || (format === 'file' && text) || (format !== 'file' && (!text || text.length > CATALOG_TEXT_TOTAL_LIMIT))) {
    throw new Error('CATALOG_INPUT_INVALID: 請依指定格式填寫內容，文字最多 ' + CATALOG_TEXT_TOTAL_LIMIT + ' 字。');
  }
  if (format !== 'text' && !driveSnapshot) {
    if (!fileName || fileName.length > 180 || /[\x00-\x1f\x7f]/.test(fileName) ||
      !isSupportedUploadExtension_(parseFileMeta_(fileName).extension) ||
      !Number.isSafeInteger(fileSize) || fileSize < 1 || fileSize > CATALOG_FILE_LIMIT) {
      throw new Error('CATALOG_INPUT_INVALID: 附件須為支援的格式，且不可超過 100 MB。多個檔案可打包成 ZIP。');
    }
    fileName = sanitizeDriveEntryName_(fileName, 'upload.bin');
  } else if (fileName || fileSize) {
    throw new Error(driveSnapshot ? 'CATALOG_INPUT_INVALID: 請重新核對雲端附件。' : 'CATALOG_INPUT_INVALID: 此項目只收文字，不需上傳附件。');
  }
  var inputs = { text: text, fileName: fileName, fileSize: fileSize };
  if (textAnswers) inputs.textAnswers = textAnswers;
  return inputs;
}

function catalogUploadKey_(identity, requestId) {
  return 'CatalogUpload:' + identity.targetId + ':' + identity.linkKey + ':' + requestId;
}

function catalogPreviousReceipt_(context, identity, requestId) {
  return context.versions.find(function(row) {
    return row.Request_ID === requestId && row.Link_Key === identity.linkKey;
  });
}

function catalogReceipt_(context, submission) {
  return { status: 'received', receipt: { version: submission.Version, submittedAt: submission.Submitted_At },
    intake: catalogGuestView_(context, true) };
}

function catalogAssertCanSubmit_(context, expectedVersion) {
  var window = catalogGuestWindow_(context);
  if (!window.canSubmit) throw new Error('CATALOG_CLOSED: 目前不開放送出，請先確認最新狀態或聯絡負責人。');
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion !== (window.latest ? window.latest.Version : 0)) {
    throw new Error('CATALOG_CHANGED: 這組已有更新的繳交紀錄，請確認最新狀態再送出。');
  }
}

function commitCatalogGuestSubmission_(context, identity, draft) {
  var prior = catalogPreviousReceipt_(context, identity, draft.requestId);
  if (prior) {
    if (prior.Input_Hash !== draft.inputHash) throw new Error('CATALOG_CHANGED: 已確認前一次繳交，請先查看最新狀態。');
    return catalogReceipt_(context, prior);
  }
  catalogAssertCanSubmit_(context, draft.expectedVersion);
  catalogAssertInitialServiceChoice_(context);
  var submission = {
    Submission_ID: 'PCS_' + catalogIdPart_(), Target_ID: identity.targetId, Request_ID: draft.requestId,
    Link_Key: identity.linkKey, Input_Hash: draft.inputHash, Version: draft.expectedVersion + 1, Text_Content: draft.text,
    File_Name: draft.fileName, File_Size: draft.fileSize, Drive_File_ID: draft.driveFileId || '',
    Submitted_At: new Date().toISOString(), Status: 'pending', Review_Note: '', Reviewed_By: '',
    Reviewed_At: '', Correction_Due_At: '', Mail_Status: '', Text_Answers: draft.textAnswers || null
  };
  if (draft.fileSize && !submission.Drive_File_ID) throw new Error('CATALOG_UPLOAD_RETRY: 附件尚未確認，請重試。');
  if (draft.driveFiles) submission.Drive_Files = draft.driveFiles;
  var writes = { Catalog_Submissions: context.tables.Catalog_Submissions.concat([submission]) };
  if (context.target.Drive_Folder_ID) {
    try {
      catalogCloseDriveFolder_(context.target);
    } catch (error) {
      // The archive is independent. Let the hourly job close the inbox without blocking a website fallback.
      context.target.Drive_Close_Pending = true;
      console.warn('專刊待繳資料夾將由排程重試撤銷權限。');
    }
    writes.Catalog_Targets = context.tables.Catalog_Targets;
  }
  writeCatalogTables_(writes);
  context.versions.unshift(submission);
  return catalogReceipt_(context, submission);
}

function getCatalogUploadFolder_(context) {
  return getPrivateCatalogFolder_(['專刊收件', context.item.Item_ID, context.group.Group_ID]);
}

function getPrivateCatalogFolder_(segments) {
  var folder = DriveApp.getFolderById(getConfig_().driveRootFolderId);
  function assertPrivate(candidate) {
    if (candidate.getSharingAccess() !== DriveApp.Access.PRIVATE) {
      throw new Error('CATALOG_UPLOAD_UNAVAILABLE: 收件資料夾尚未設定為私人，請聯絡形印組。');
    }
  }
  assertPrivate(folder);
  segments.forEach(function(name) {
    folder = getOrCreateFolder_(folder, name);
    assertPrivate(folder);
  });
  return folder;
}

// Drive is a temporary, account-scoped inbox. Only private copies enter the review archive.
function catalogDriveEmailValid_(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@,;<>"()]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email);
}

function catalogDriveRequest_(path, method, body) {
  var options = { method: method || 'get', headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true, followRedirects: false };
  if (body) {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(body);
  }
  var response = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files' + path, options);
  var status = response.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error('CATALOG_DRIVE_UNAVAILABLE: 無法存取 Google Drive。請確認帳號與共用權限，或改用網站上傳。');
  }
  return status === 204 ? {} : JSON.parse(response.getContentText());
}

function catalogDriveId_(value) {
  if (!/^[a-zA-Z0-9_-]{10,200}$/.test(String(value || ''))) throw new Error('CATALOG_DRIVE_INVALID: 無法確認雲端附件，請重新核對。');
  return value;
}

function catalogDriveFolder_(target) {
  var folder = catalogDriveRequest_('/' + catalogDriveId_(target.Drive_Folder_ID)
    + '?fields=id,trashed,mimeType,ownedByMe,writersCanShare,appProperties,permissions(id,type,role,emailAddress)');
  if (folder.id !== target.Drive_Folder_ID || folder.mimeType !== 'application/vnd.google-apps.folder' ||
    !folder.ownedByMe || folder.appProperties?.catalogInbox !== target.Target_ID || !folder.permissions?.some(function(p) { return p.role === 'owner'; })) {
    throw new Error('CATALOG_DRIVE_INVALID: 無法確認小組資料夾，請聯絡形印組。');
  }
  return folder;
}

function catalogDrivePrivateParent_(folder) {
  var owner = folder.getOwner()?.getEmail();
  if (!owner || folder.isTrashed() || folder.getEditors().concat(folder.getViewers()).some(function(user) {
    return user.getEmail() !== owner;
  })) throw new Error('CATALOG_DRIVE_INVALID: 收件資料夾必須由擁有者私人存取，請聯絡形印組。');
  return folder.getId();
}

function catalogCloseDriveFolder_(target) {
  if (!target.Drive_Folder_ID) return;
  var folder = catalogDriveFolder_(target);
  folder.permissions.forEach(function(permission) {
    if (permission.role === 'owner') return;
    catalogDriveRequest_('/' + folder.id + '/permissions/' + encodeURIComponent(permission.id), 'delete');
  });
  target.Drive_Folder_ID = '';
  target.Drive_Close_Pending = false;
}

function expireCatalogDriveFolders_() {
  withLock_(function() {
    var tables = readCatalogBoardData_(false);
    var closed = 0, failed = 0;
    tables.Catalog_Targets.forEach(function(target) {
      if (!target.Drive_Folder_ID || closed + failed >= 10) return;
      var context = catalogTargetContext_(tables, target.Target_ID);
      if (!target.Drive_Close_Pending && context && target.Link_Key && target.Link_Expires > Date.now() && catalogGuestWindow_(context).canSubmit) return;
      try { catalogCloseDriveFolder_(target); closed++; } catch (error) { failed++; }
    });
    if (closed) writeCatalogTables_({ Catalog_Targets: tables.Catalog_Targets });
    if (failed) throw new Error('有 ' + failed + ' 個專刊資料夾未能撤銷權限，下次排程將重試。');
  });
}

function catalogDriveContext_(identity, payload) {
  var context = readCatalogGuestContext_(identity, true);
  requireCatalogGuestGrant_(context, payload);
  if (catalogUploadMode_(context.item) !== 'drive' || !catalogDriveEmailValid_(context.target.Drive_Email)) {
    throw new Error('CATALOG_DRIVE_INVALID: 本連結未設定 Google 帳號，請改用網站上傳。');
  }
  return context;
}

function catalogDriveOpen_(context, payload) {
  catalogAssertCanSubmit_(context, payload.expectedVersion);
  catalogAssertInitialServiceChoice_(context);
}

function catalogDriveAccess_(target, expectedVersion, allowGrant) {
  var folder = catalogDriveFolder_(target);
  var shared = folder.permissions.filter(function(permission) { return permission.role !== 'owner'; });
  if (target.Drive_Close_Pending || folder.appProperties.catalogVersion !== String(expectedVersion + 1) ||
    folder.trashed || folder.writersCanShare !== false || shared.length > 1 || shared.some(function(permission) {
    return permission.type !== 'user' || permission.role !== 'writer' || String(permission.emailAddress).toLowerCase() !== target.Drive_Email;
  })) throw new Error('CATALOG_DRIVE_INVALID: 資料夾權限已變更，請聯絡形印組或改用網站上傳。');
  if (folder.permissions.some(function(permission) {
    return permission.role === 'owner' && String(permission.emailAddress).toLowerCase() === target.Drive_Email;
  })) return folder.id;
  if (!shared.length) {
    if (!allowGrant) throw new Error('CATALOG_DRIVE_CHANGED: 請返回上一步，重新開啟 Google Drive。');
    catalogDriveRequest_('/' + folder.id + '/permissions?sendNotificationEmail=false', 'post',
      { type: 'user', role: 'writer', emailAddress: target.Drive_Email });
    return catalogDriveAccess_(target, expectedVersion, false);
  }
  return folder.id;
}

function handleCatalogGuestDrivePrepare_(payload) {
  var context = catalogDriveContext_(catalogCheckLink_(payload), payload);
  catalogDriveOpen_(context, payload);
  var target = context.target;
  catalogRateLimit_('drive-open:' + target.Target_ID, 20, 600);
  if (target.Drive_Close_Pending) catalogCloseDriveFolder_(target);
  if (!target.Drive_Folder_ID) {
    if (!ScriptApp.getProjectTriggers().some(function(trigger) { return trigger.getHandlerFunction() === 'expireCatalogDriveFolders_'; })) {
      ScriptApp.newTrigger('expireCatalogDriveFolders_').timeBased().everyHours(1).create();
    }
    var parent = getPrivateCatalogFolder_(['專刊待繳', context.item.Item_ID, context.group.Group_ID]);
    var folder = catalogDriveRequest_('?fields=id&ignoreDefaultVisibility=true', 'post', {
      name: '第 ' + context.group.Group_Number + ' 組 - ' + sanitizeDriveEntryName_(context.item.Title, '專刊') + ' - v' + (payload.expectedVersion + 1),
      mimeType: 'application/vnd.google-apps.folder', parents: [catalogDrivePrivateParent_(parent)], writersCanShare: false,
      appProperties: { catalogInbox: target.Target_ID, catalogVersion: String(payload.expectedVersion + 1) }
    });
    target.Drive_Folder_ID = catalogDriveId_(folder.id);
    // Persist the reference before granting access, even if the next request times out.
    writeCatalogTables_({ Catalog_Targets: context.tables.Catalog_Targets });
  }
  var id = catalogDriveAccess_(target, payload.expectedVersion, true);
  return { folderUrl: 'https://drive.google.com/drive/folders/' + id };
}

function catalogDriveSnapshot_(context) {
  var target = context.target;
  if (!target.Drive_Folder_ID) throw new Error('CATALOG_DRIVE_CHANGED: 請先開啟小組的 Google Drive 資料夾。');
  var folderId = catalogDriveAccess_(target, context.versions[0]?.Version || 0, false);
  var listing = catalogDriveRequest_('?q=' + encodeURIComponent("'" + folderId + "' in parents and trashed = false")
    + '&pageSize=' + (CATALOG_DRIVE_COUNT + 1)
    + '&fields=nextPageToken,incompleteSearch,files(id,name,size,mimeType,parents,trashed,version,md5Checksum,owners(emailAddress))');
  var files = ensureArray_(listing.files);
  if (listing.nextPageToken || listing.incompleteSearch || files.length > CATALOG_DRIVE_COUNT) {
    throw new Error('CATALOG_DRIVE_CHANGED: 請確認上傳已完成，最多 10 個檔案，超過請先打包成 ZIP。');
  }
  if (!files.length) throw new Error('CATALOG_DRIVE_CHANGED: 尚未看到附件。請等 Drive 顯示上傳完成後再核對。');
  var total = 0;
  var entries = files.map(function(file) {
    var name = String(file.name || '').trim(), size = Number(file.size);
    if (file.trashed || file.parents?.length !== 1 || file.parents[0] !== folderId ||
      !file.owners?.some(function(owner) { return String(owner.emailAddress).toLowerCase() === target.Drive_Email; }) ||
      !file.md5Checksum || /^application\/vnd\.google-apps\./.test(file.mimeType) || !name || name.length > 180 ||
      /[\x00-\x1f\x7f]/.test(name) || !isSupportedUploadExtension_(parseFileMeta_(name).extension) || !Number.isSafeInteger(size) || size < 1) {
      throw new Error('CATALOG_DRIVE_CHANGED: 請使用指定帳號直接上傳支援的檔案，不可放入資料夾、捷徑或空檔案。');
    }
    total += size;
    return { id: catalogDriveId_(file.id), name: sanitizeDriveEntryName_(name), size: size, version: file.version, checksum: file.md5Checksum };
  }).sort(function(a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
  if (total > CATALOG_DRIVE_LIMIT) throw new Error('CATALOG_DRIVE_CHANGED: 附件合計不可超過 500 MB。');
  return { files: entries, signature: hashSessionToken_(JSON.stringify([catalogGuestScope_(context), folderId, entries])) };
}

function handleCatalogGuestDriveCheck_(payload) {
  var context = catalogDriveContext_(catalogCheckLink_(payload), payload);
  catalogDriveOpen_(context, payload);
  catalogRateLimit_('drive-check:' + context.target.Target_ID, 40, 600);
  var snapshot = catalogDriveSnapshot_(context);
  return { signature: snapshot.signature, files: snapshot.files.map(function(file) { return { name: file.name, size: file.size }; }) };
}

function handleCatalogGuestDriveSubmit_(payload) {
  var identity = catalogCheckLink_(payload);
  var requestId = catalogRequestId_(payload);
  var start = withLock_(function() {
    var context = catalogDriveContext_(identity, payload);
    var values = catalogGuestInputs_(context, payload, true);
    if (typeof payload.signature !== 'string' || payload.signature.length > 100) throw new Error('CATALOG_DRIVE_CHANGED: 請重新核對附件。');
    var draft = Object.assign({}, values, { requestId: requestId, expectedVersion: payload.expectedVersion,
      inputHash: hashSessionToken_(JSON.stringify([values, payload.signature, payload.expectedVersion])) });
    if (catalogPreviousReceipt_(context, identity, requestId)) return { prior: commitCatalogGuestSubmission_(context, identity, draft) };
    catalogDriveOpen_(context, payload);
    catalogRateLimit_('drive-submit:' + identity.targetId, 8, 600);
    var snapshot = catalogDriveSnapshot_(context);
    if (snapshot.signature !== payload.signature) throw new Error('CATALOG_DRIVE_CHANGED: 附件已變更，請返回上一步重新核對。');
    return { draft: draft, files: snapshot.files, archive: catalogDrivePrivateParent_(getCatalogUploadFolder_(context)) };
  });
  if (start.prior) return start.prior;
  var copies = [], committing = false;
  try {
    // Do not hold the shared script lock during server-side transfers.
    start.files.forEach(function(file) {
      var copy = catalogDriveRequest_('/' + file.id + '/copy?ignoreDefaultVisibility=true&fields=id,parents,size,md5Checksum,ownedByMe,shared', 'post', {
        name: 'v' + (payload.expectedVersion + 1) + '-' + file.name, parents: [start.archive]
      });
      if (!copy.ownedByMe || copy.parents?.length !== 1 || copy.parents[0] !== start.archive || copy.id === file.id) {
        throw new Error('CATALOG_DRIVE_INVALID: 尚未確認收件副本，請聯絡形印組。');
      }
      copies.push({ id: catalogDriveId_(copy.id), name: file.name, size: file.size });
      if (copy.shared || Number(copy.size) !== file.size || copy.md5Checksum !== file.checksum) {
        throw new Error('CATALOG_DRIVE_CHANGED: 附件內容已變更，請返回上一步重新核對。');
      }
    });
    return withLock_(function() {
      var context = catalogDriveContext_(identity, payload);
      var draft = start.draft;
      if (catalogPreviousReceipt_(context, identity, requestId)) return commitCatalogGuestSubmission_(context, identity, draft);
      catalogDriveOpen_(context, payload);
      if (catalogDriveSnapshot_(context).signature !== payload.signature) throw new Error('CATALOG_DRIVE_CHANGED: 附件已變更，請返回上一步重新核對。');
      draft.driveFiles = copies;
      draft.driveFileId = copies[0].id;
      draft.fileName = copies[0].name;
      draft.fileSize = copies[0].size;
      committing = true;
      return commitCatalogGuestSubmission_(context, identity, draft);
    });
  } finally {
    // A lost Sheets response may still be a successful commit. Never trash those copies.
    if (!committing) copies.forEach(function(file) {
      try { DriveApp.getFileById(file.id).setTrashed(true); } catch (error) { console.warn('專刊暫存副本未清除'); }
    });
  }
}

function catalogProbeUpload_(draft) {
  var response = UrlFetchApp.fetch(draft.uploadUrl, {
    method: 'put', headers: {
      Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
      'Content-Range': 'bytes */' + draft.fileSize
    }, payload: '', muteHttpExceptions: true
  });
  return { responseCode: response.getResponseCode(), headers: response.getAllHeaders(), body: response.getContentText() };
}

function catalogApplyDriveResponse_(key, draft, result) {
  if (result.responseCode === 200 || result.responseCode === 201) {
    var saved = JSON.parse(result.body || '{}');
    if (!/^[A-Za-z0-9_-]{10,200}$/.test(String(saved.id || '')) || Number(saved.size) !== draft.fileSize
      || ensureArray_(saved.parents).indexOf(draft.folderId) < 0) {
      throw new Error('CATALOG_UPLOAD_RETRY: 已傳輸但尚未確認附件，請保留頁面並重試。');
    }
    draft.driveFileId = saved.id;
    catalogCacheWrite_(key, draft, CATALOG_DRAFT_TTL);
    return draft.fileSize;
  }
  if (result.responseCode === 308) {
    var nextByte = getResumableNextByte_(result.headers, 0);
    if (Number.isSafeInteger(nextByte) && nextByte >= 0 && nextByte < draft.fileSize && nextByte % (256 * 1024) === 0) return nextByte;
  }
  if (result.responseCode === 404 || result.responseCode === 410) {
    CacheService.getScriptCache().remove(key);
    throw new Error('CATALOG_UPLOAD_RESTART: 本次上傳已過期。已保留選檔與文字，再送出即可重新上傳。');
  }
  throw new Error('CATALOG_UPLOAD_RETRY: 暫時無法確認上傳進度，請重試以接續已完成的部分。');
}

function handleCatalogGuestBegin_(payload) {
  var identity = catalogCheckLink_(payload);
  var context = readCatalogGuestContext_(identity, true);
  requireCatalogGuestGrant_(context, payload);
  var requestId = catalogRequestId_(payload);
  var values = catalogGuestInputs_(context, payload);
  var inputHash = hashSessionToken_(JSON.stringify(values));
  var prior = catalogPreviousReceipt_(context, identity, requestId);
  if (prior) {
    if (prior.Input_Hash !== inputHash) throw new Error('CATALOG_CHANGED: 已確認前一次繳交，請先查看最新狀態。');
    return catalogReceipt_(context, prior);
  }
  catalogAssertCanSubmit_(context, payload.expectedVersion);
  var draft = Object.assign({}, values, { requestId: requestId, inputHash: inputHash, expectedVersion: payload.expectedVersion });
  if (!draft.fileSize) return commitCatalogGuestSubmission_(context, identity, draft);
  catalogAssertInitialServiceChoice_(context);
  var key = catalogUploadKey_(identity, requestId);
  var previous = catalogCacheRead_(key);
  var nextByte = 0;
  if (previous) {
    if (previous.inputHash !== inputHash || previous.expectedVersion !== draft.expectedVersion) {
      throw new Error('CATALOG_CHANGED: 此次上傳只供原本的文字及檔案使用，請重新確認。');
    }
    draft = previous;
    if (!draft.driveFileId) nextByte = catalogApplyDriveResponse_(key, draft, catalogProbeUpload_(draft));
    if (draft.driveFileId) return commitCatalogGuestSubmission_(context, identity, draft);
  } else {
    catalogRateLimit_('upload:' + identity.targetId, 8, 600);
    var folder = getCatalogUploadFolder_(context);
    draft.folderId = folder.getId();
    draft.mimeType = catalogMIMEType_(draft.fileName);
    var storedName = 'v' + (draft.expectedVersion + 1) + '-' + draft.fileName;
    draft.uploadUrl = createDriveResumableSession_(storedName, draft.mimeType, draft.fileSize, draft.folderId);
    catalogCacheWrite_(key, draft, CATALOG_DRAFT_TTL);
  }
  return { status: 'uploading', nextByte: nextByte, chunkSize: RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES };
}

function handleCatalogGuestChunk_(payload) {
  var identity = catalogCheckLink_(payload);
  var context = readCatalogGuestContext_(identity, true);
  requireCatalogGuestGrant_(context, payload);
  var requestId = catalogRequestId_(payload);
  var prior = catalogPreviousReceipt_(context, identity, requestId);
  if (prior) return catalogReceipt_(context, prior);
  var key = catalogUploadKey_(identity, requestId);
  var draft = catalogCacheRead_(key);
  if (!draft) throw new Error('CATALOG_UPLOAD_RESTART: 上傳已中斷，請再次送出以重新上傳。');
  catalogAssertCanSubmit_(context, draft.expectedVersion);
  var transfer = receiveCatalogFileChunk_(payload, key, draft);
  if (transfer) return transfer;
  return withLock_(function() {
    var latest = readCatalogGuestContext_(identity, true);
    requireCatalogGuestGrant_(latest, payload);
    return commitCatalogGuestSubmission_(latest, identity, draft);
  });
}

function receiveCatalogFileChunk_(payload, key, draft) {
  if (!draft.driveFileId) {
    var start = payload.start;
    var end = payload.end;
    var content = String(payload.base64 || '');
    var length = end - start + 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < start || end >= draft.fileSize ||
      start % (256 * 1024) || (end !== draft.fileSize - 1 && length % (256 * 1024)) ||
      length > RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES || content.length !== Math.ceil(length / 3) * 4) {
      throw new Error('CATALOG_UPLOAD_RETRY: 上傳分段未通過檢查，請重新送出。');
    }
    var bytes = Utilities.base64Decode(content);
    if (bytes.length !== length) throw new Error('CATALOG_UPLOAD_RETRY: 附件分段不完整，請重試。');
    var result = uploadDriveResumableChunk_(draft.uploadUrl, draft.mimeType, start, end, draft.fileSize, bytes);
    if (result.responseCode >= 400) {
      throw new Error('CATALOG_UPLOAD_RETRY: 暫時無法寫入附件，請重試以確認已上傳的進度。');
    }
    var nextByte = catalogApplyDriveResponse_(key, draft, result);
    if (!draft.driveFileId) {
      if (nextByte <= start || nextByte > end + 1) throw new Error('CATALOG_UPLOAD_RETRY: 此段尚未確認，請重新送出。');
      return { status: 'uploading', nextByte: nextByte };
    }
  }
  return null;
}

function requireCatalogServiceUpload_(payload, initialize) {
  var auth = requireCatalogStaff_(payload);
  var tables = readCatalogTables_(catalogServiceContextTables_(), initialize);
  var ctx = catalogServiceContext_(tables, catalogFind_(tables.Catalog_Service_Orders, 'Order_ID', payload.orderId));
  if (!ctx || !catalogServiceIsOwner_(ctx, auth.actor)) throw new Error('FORBIDDEN: 只有案件負責人可以上傳成果。');
  var requestId = catalogRequestId_(payload);
  var resultId = 'PCR_' + requestId;
  var existing = catalogFind_(tables.Catalog_Service_Files, 'Result_ID', resultId);
  if (existing && (existing.Order_ID !== ctx.order.Order_ID || existing.Owner_ID !== auth.actor.User_ID)) {
    throw new Error('CATALOG_CHANGED: 這個上傳識別碼已使用，請重新選檔。');
  }
  return { ctx: ctx, auth: auth, tables: tables, existing: existing, resultId: resultId,
    key: 'CatalogServiceUpload:' + ctx.order.Order_ID + ':' + auth.actor.User_ID + ':' + requestId };
}

function catalogServiceAssertUpload_(ctx, revision) {
  catalogAssertRevision_(ctx.order, revision);
  if (['making', 'returned'].indexOf(ctx.order.Status) < 0) throw new Error('CATALOG_CHANGED: 這個案件目前不能上傳成果。');
}

function catalogServiceUploadReceipt_(row) {
  return { status: 'received', resultId: row.Result_ID, version: row.Version };
}

function commitCatalogServiceUpload_(state, draft) {
  if (state.existing) return catalogServiceUploadReceipt_(state.existing);
  var ctx = state.ctx;
  catalogServiceAssertUpload_(ctx, draft.revision);
  if (!draft.driveFileId) throw new Error('CATALOG_UPLOAD_RETRY: 成果檔案尚未確認。');
  var result = { Result_ID: state.resultId, Order_ID: ctx.order.Order_ID, Version: (ctx.results[0]?.Version || 0) + 1,
    Owner_ID: state.auth.actor.User_ID, File_Name: draft.fileName, File_Size: draft.fileSize,
    Drive_File_ID: draft.driveFileId, Submitted_At: new Date().toISOString(), Status: 'pending' };
  state.tables.Catalog_Service_Files.push(result);
  Object.assign(ctx.order, { Status: 'review', Revision: ctx.order.Revision + 1, Last_Request_ID: '', Last_Actor_ID: '', Last_Action: '' });
  writeCatalogServiceOrder_(state.tables, ctx, state.auth.users, true);
  CacheService.getScriptCache().remove(state.key);
  return catalogServiceUploadReceipt_(result);
}

function handleCatalogServiceBegin_(payload) {
  var state = requireCatalogServiceUpload_(payload, true);
  var fileName = String(payload.fileName || '').trim();
  var fileSize = payload.fileSize;
  if (!fileName || fileName.length > 180 || /[\x00-\x1f\x7f]/.test(fileName) ||
    !isSupportedUploadExtension_(parseFileMeta_(fileName).extension) ||
    !Number.isSafeInteger(fileSize) || fileSize < 1 || fileSize > CATALOG_FILE_LIMIT) {
    throw new Error('請選擇支援的成果檔案（上限 100 MB），多個檔案可打包成 ZIP。');
  }
  fileName = sanitizeDriveEntryName_(fileName, 'upload.bin');
  if (state.existing) {
    if (state.existing.File_Name !== fileName || state.existing.File_Size !== fileSize) throw new Error('這次上傳已確認為另一個檔案。');
    return catalogServiceUploadReceipt_(state.existing);
  }
  catalogServiceAssertUpload_(state.ctx, payload.revision);
  var draft = catalogCacheRead_(state.key);
  var nextByte = 0;
  if (draft) {
    if (draft.fileName !== fileName || draft.fileSize !== fileSize || draft.revision !== payload.revision) {
      throw new Error('CATALOG_CHANGED: 此次上傳僅供原本選擇的成果使用。');
    }
    if (!draft.driveFileId) nextByte = catalogApplyDriveResponse_(state.key, draft, catalogProbeUpload_(draft));
    if (draft.driveFileId) return commitCatalogServiceUpload_(state, draft);
  } else {
    catalogRateLimit_('service-upload:' + state.ctx.order.Order_ID, 8, 600);
    var folder = getPrivateCatalogFolder_(['專刊代做', state.ctx.order.Order_ID]);
    draft = { fileName: fileName, fileSize: fileSize, revision: payload.revision, folderId: folder.getId(), mimeType: catalogMIMEType_(fileName) };
    draft.uploadUrl = createDriveResumableSession_(state.resultId + '-' + fileName, draft.mimeType, fileSize, draft.folderId);
    catalogCacheWrite_(state.key, draft, CATALOG_DRAFT_TTL);
  }
  return { status: 'uploading', nextByte: nextByte, chunkSize: RESUMABLE_UPLOAD_CHUNK_SIZE_BYTES };
}

function handleCatalogServiceChunk_(payload) {
  var state = requireCatalogServiceUpload_(payload, false);
  if (state.existing) return catalogServiceUploadReceipt_(state.existing);
  var draft = catalogCacheRead_(state.key);
  if (!draft) throw new Error('CATALOG_UPLOAD_RESTART: 上傳已中斷，請再次送審以重新上傳。');
  catalogServiceAssertUpload_(state.ctx, draft.revision);
  var transfer = receiveCatalogFileChunk_(payload, state.key, draft);
  if (transfer) return transfer;
  return withLock_(function() {
    return commitCatalogServiceUpload_(requireCatalogServiceUpload_(payload, false), draft);
  });
}

function handleGetFilePreview_(payload) {
  if (payload && payload.recordType === 'catalog-submission') {
    var catalogRecord = getCatalogPreviewRecord_(payload);
    return buildServerFilePreview_('catalog-submission', catalogRecord.Submission_ID, catalogRecord.Drive_File_ID);
  }
  var read = { withSession: true };
  var state = loadState_(read);
  var actor = requireSessionUser_(state, payload, null, read.sessions);
  var recordType = String(payload.recordType || '');
  var recordId = String(payload.recordId || '').trim();
  if (!isShapePrintUser_(actor) && !hasStudentTeamForUser_(actor)) {
    throw new Error('PREVIEW_NOT_FOUND: 找不到可觀看的檔案，請確認所屬小組後再試。');
  }
  var definitions = {
    file: ['Files', 'File_ID'],
    'assignment-resource': ['Assignment_Resources', 'Resource_ID'],
    'assignment-submission': ['Assignment_Submissions', 'Submission_ID'],
    'design-service': ['Design_Service_Orders', 'Service_Order_ID']
  };
  var definition = Object.prototype.hasOwnProperty.call(definitions, recordType) ? definitions[recordType] : null;
  if (!definition || !recordId || recordId.length > 200) {
    throw new Error('PREVIEW_NOT_FOUND: 找不到可觀看的檔案，請重新整理項目後再試。');
  }
  // Resolve from the server's role-filtered records, never a client-supplied Drive ID or URL.
  var visibleState = filterStateForUser_(state, actor);
  var record = ensureArray_(visibleState[definition[0]]).find(function(item) {
    return String(item[definition[1]] || '') === recordId;
  });
  var fileId = record && (String(record.Drive_File_ID || '').trim() || extractDriveFileId_(record.Google_Drive_URL));
  return buildServerFilePreview_(recordType, recordId, fileId);
}

function buildServerFilePreview_(recordType, recordId, fileId) {
  if (!fileId || !/^[A-Za-z0-9_-]{10,200}$/.test(fileId)) {
    throw new Error('PREVIEW_NOT_FOUND: 找不到可觀看的檔案，請重新整理項目後再試。');
  }
  var file;
  try {
    file = getDriveFileInRoot_(fileId);
    if (file.isTrashed()) throw new Error('trashed');
  } catch (error) {
    throw new Error('PREVIEW_UNAVAILABLE: 檔案目前無法讀取，可能已移動或刪除，請聯絡形印組確認。');
  }
  var originalLimit = 6 * 1024 * 1024;
  var thumbnailLimit = 2 * 1024 * 1024;
  var rasterTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/bmp'];
  var mimeType = String(file.getMimeType() || '').toLowerCase();
  var fileSize = Number(file.getSize());
  var blob = null;
  var mode = 'thumbnail';
  try {
    if (rasterTypes.indexOf(mimeType) >= 0 && fileSize > 0 && fileSize <= originalLimit) {
      blob = file.getBlob();
      mode = 'original';
    } else {
      blob = file.getThumbnail();
    }
  } catch (error) {
    throw new Error('PREVIEW_UNAVAILABLE: 圖片預覽暫時無法讀取，請稍後重試，或在 Drive 開啟。');
  }
  if (!blob) {
    throw new Error('PREVIEW_UNAVAILABLE: Google 尚未提供這份檔案的預覽圖，請在 Drive 開啟原始檔案。');
  }
  mimeType = String(blob.getContentType() || '').toLowerCase();
  var bytes = blob.getBytes();
  if (rasterTypes.indexOf(mimeType) < 0 || !bytes.length
      || bytes.length > (mode === 'original' ? originalLimit : thumbnailLimit)) {
    throw new Error('PREVIEW_UNAVAILABLE: 這份圖片暫時無法在頁面內顯示，請在 Drive 開啟原始檔案。');
  }
  return {
    recordType: recordType,
    recordId: recordId,
    driveFileId: fileId,
    mimeType: mimeType,
    contentBase64: Utilities.base64Encode(bytes),
    byteLength: bytes.length,
    previewMode: mode,
    release: APP_RELEASE
  };
}

function routeDriveFile_(driveUrl, stageName, teamName, targetFileName) {
  var config = getConfig_();
  var fileId = extractDriveFileId_(driveUrl);
  if (!fileId) {
    throw new Error('Unable to parse Google Drive file id from URL.');
  }

  var rootFolder = DriveApp.getFolderById(config.driveRootFolderId);
  var folderContext = getOrCreateNestedFolders_(rootFolder, [stageName, teamName]);
  var teamFolder = folderContext.folder;
  var file = DriveApp.getFileById(fileId);

  try {
    file.setName(sanitizeDriveEntryName_(targetFileName, file.getName()));
    file.moveTo(teamFolder);
  } catch (error) {
    throw new Error('Drive file move failed. Please confirm the script has edit access to the file. Original error: ' + error.message);
  }

  return {
    fileId: file.getId(),
    fileUrl: file.getUrl(),
    folderId: teamFolder.getId(),
    folderName: teamFolder.getName(),
    folderPath: folderContext.path,
    fileName: file.getName()
  };
}

function resolveUploadBlob_(blob) {
  if (!blob || typeof blob.getBytes !== 'function') {
    throw new Error('找不到上傳檔案內容，請重新選擇檔案後再試。');
  }
  return blob;
}

function getBlobSizeBytes_(blob) {
  return resolveUploadBlob_(blob).getBytes().length;
}

function createDriveFileFromBase64_(fileContentBase64, mimeType, sourceFileName, folderSegments, targetFileName) {
  var base64 = String(fileContentBase64 || '').trim();
  if (!base64) {
    throw new Error('Missing `fileContentBase64`.');
  }

  var resolvedSourceFileName = sanitizeDriveEntryName_(sourceFileName, 'upload.bin');
  var resolvedTargetFileName = sanitizeDriveEntryName_(targetFileName, resolvedSourceFileName);
  var resolvedMimeType = String(mimeType || 'application/octet-stream').trim() || 'application/octet-stream';
  var config = getConfig_();
  var rootFolder = DriveApp.getFolderById(config.driveRootFolderId);
  var folderContext = getOrCreateNestedFolders_(rootFolder, folderSegments);
  var blob = Utilities.newBlob(Utilities.base64Decode(base64), resolvedMimeType, resolvedTargetFileName);
  var file = folderContext.folder.createFile(blob);

  return {
    fileId: file.getId(),
    fileUrl: file.getUrl(),
    fileName: file.getName(),
    folderId: folderContext.folder.getId(),
    folderName: folderContext.folder.getName(),
    folderPath: folderContext.path
  };
}

function createDriveFileFromBlob_(blob, folderSegments, targetFileName) {
  var resolvedBlob = resolveUploadBlob_(blob);
  var resolvedTargetFileName = sanitizeDriveEntryName_(targetFileName, resolvedBlob.getName && resolvedBlob.getName());
  var contentType = String(resolvedBlob.getContentType && resolvedBlob.getContentType() || 'application/octet-stream').trim() || 'application/octet-stream';
  var config = getConfig_();
  var rootFolder = DriveApp.getFolderById(config.driveRootFolderId);
  var folderContext = getOrCreateNestedFolders_(rootFolder, folderSegments);
  var driveBlob = Utilities.newBlob(resolvedBlob.getBytes(), contentType, resolvedTargetFileName);
  var file = folderContext.folder.createFile(driveBlob);

  return {
    fileId: file.getId(),
    fileUrl: file.getUrl(),
    fileName: file.getName(),
    folderId: folderContext.folder.getId(),
    folderName: folderContext.folder.getName(),
    folderPath: folderContext.path
  };
}

function renameDriveResultIfNeeded_(driveResult, targetFileName) {
  if (!driveResult || !driveResult.fileId || !targetFileName) return driveResult;
  var file = DriveApp.getFileById(String(driveResult.fileId));
  var resolvedName = sanitizeDriveEntryName_(targetFileName, file.getName());
  if (file.getName() !== resolvedName) {
    file.setName(resolvedName);
  }
  driveResult.fileName = file.getName();
  driveResult.fileUrl = file.getUrl();
  return driveResult;
}

function extractDriveFileId_(driveUrl) {
  var url = String(driveUrl || '').trim();
  if (!url) return '';

  var patterns = [
    /[?&]id=([a-zA-Z0-9_-]+)/,
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /\/d\/([a-zA-Z0-9_-]+)/,
    /^([a-zA-Z0-9_-]{20,})$/
  ];

  for (var i = 0; i < patterns.length; i += 1) {
    var match = url.match(patterns[i]);
    if (match && match[1]) {
      return match[1];
    }
  }

  return '';
}

function getOrCreateFolder_(parentFolder, folderName) {
  var targetName = sanitizeDriveEntryName_(folderName);
  if (!targetName) {
    throw new Error('Folder name is required.');
  }

  var matches = parentFolder.getFoldersByName(targetName);
  if (matches.hasNext()) {
    return matches.next();
  }

  return parentFolder.createFolder(targetName);
}

function getOrCreateNestedFolders_(rootFolder, folderSegments) {
  var currentFolder = rootFolder;
  var pathNames = [rootFolder.getName()];

  ensureArray_(folderSegments).forEach(function(segment) {
    var folderName = sanitizeDriveEntryName_(segment);
    if (!folderName) {
      return;
    }
    currentFolder = getOrCreateFolder_(currentFolder, folderName);
    pathNames.push(currentFolder.getName());
  });

  return {
    folder: currentFolder,
    path: pathNames.join(' / ')
  };
}

function createNotifications_(state, payload) {
  var recipients = resolveNotificationRecipients_(state, payload.audience || {});
  if (recipients.length === 0) {
    return [];
  }

  var currentMax = state.Notifications.reduce(function(max, notification) {
    var raw = String(notification && notification.Notification_ID ? notification.Notification_ID : '');
    var match = raw.match(/^N(\d+)$/);
    if (!match) return max;
    return Math.max(max, parseInt(match[1], 10));
  }, 0);

  var createdAt = String(payload.createdAt || nowString_());
  var createdNotifications = recipients.map(function(userId, index) {
    return hydrateNotificationRecord_({
      Notification_ID: 'N' + padNumber_(currentMax + index + 1, 2),
      User_ID: userId,
      Type: payload.type || 'system',
      Title: payload.title || '系統通知',
      Message: payload.message || '',
      Created_At: createdAt,
      Read: false,
      Tab: payload.tab || 'overview',
      Ref_Type: payload.refType || '',
      Ref_ID: payload.refId || '',
      Priority: payload.priority || 'normal'
    });
  });

  state.Notifications = createdNotifications.concat(state.Notifications);

  if (typeof state.Meta.NotificationSeeded === 'undefined') {
    state.Meta.NotificationSeeded = true;
  }

  return createdNotifications;
}

function resolveNotificationRecipients_(state, audience) {
  var recipientIds = {};
  var userIds = ensureArray_(audience.userIds);
  var roles = ensureArray_(audience.roles);
  var teamIds = ensureArray_(audience.teamIds);
  var excludeUserIds = ensureArray_(audience.excludeUserIds);

  if (audience.allUsers === true) {
    state.Users.forEach(function(user) {
      recipientIds[user.User_ID] = true;
    });
  }

  userIds.forEach(function(userId) {
    recipientIds[String(userId)] = true;
  });

  if (roles.length > 0) {
    state.Users.forEach(function(user) {
      if (roles.indexOf(user.Role) >= 0) {
        recipientIds[user.User_ID] = true;
      }
    });
  }

  if (teamIds.length > 0) {
    state.Users.forEach(function(user) {
      if (teamIds.indexOf(user.Team_ID) >= 0) {
        recipientIds[user.User_ID] = true;
      }
    });
  }

  excludeUserIds.forEach(function(userId) {
    delete recipientIds[String(userId)];
  });

  return Object.keys(recipientIds);
}

function formatDateTime_(dateValue) {
  var config = getConfig_();
  return Utilities.formatDate(new Date(dateValue), config.timeZone, 'yyyy-MM-dd HH:mm');
}

function formatCompactDateTimeLabel_(value) {
  var raw = String(value || '').trim();
  if (!raw) {
    return '';
  }

  var simpleMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (simpleMatch) {
    var year = simpleMatch[1];
    var month = simpleMatch[2];
    var day = simpleMatch[3];
    var hour = simpleMatch[4];
    var minute = simpleMatch[5];
    if (hour && minute) {
      return year + '/' + month + '/' + day + ' ' + hour + ':' + minute;
    }
    return year + '/' + month + '/' + day;
  }

  var parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    var config = getConfig_();
    return Utilities.formatDate(parsed, config.timeZone, 'yyyy/MM/dd HH:mm');
  }

  return raw;
}

function normalizeDateTimeStorageValue_(value) {
  var raw = String(value || '').trim();
  if (!raw) {
    return '';
  }

  var simpleMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (simpleMatch) {
    var year = simpleMatch[1];
    var month = simpleMatch[2];
    var day = simpleMatch[3];
    var hour = simpleMatch[4] || '00';
    var minute = simpleMatch[5] || '00';
    return year + '-' + month + '-' + day + ' ' + hour + ':' + minute;
  }

  var parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    return formatDateTime_(parsed);
  }

  return raw;
}

function normalizeEmbeddedDateTimes_(text) {
  var raw = String(text || '');
  if (!raw) {
    return '';
  }

  return raw.replace(/(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+[A-Za-z]{3}\s+\d{1,2}\s+\d{4}\s+\d{2}:\d{2}:\d{2}\s+GMT[+-]\d{4}(?:\s+\([^)]+\))?|(?:\d{4})-(?:\d{2})-(?:\d{2})(?:[ T]\d{2}:\d{2}(?::\d{2})?)/g, function(match) {
    return formatCompactDateTimeLabel_(match);
  });
}

function getTimeZoneOffsetString_(timeZone) {
  var offsetRaw = Utilities.formatDate(new Date(), timeZone, 'Z');
  if (!offsetRaw || offsetRaw.length !== 5) {
    return '+00:00';
  }
  return offsetRaw.slice(0, 3) + ':' + offsetRaw.slice(3);
}

function parseConfiguredDateTime_(dateTimeText) {
  var raw = String(dateTimeText || '').trim();
  var match = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/);
  if (!match) {
    return null;
  }

  var config = getConfig_();
  var isoText = [
    match[1],
    '-',
    match[2],
    '-',
    match[3],
    'T',
    match[4] || '00',
    ':',
    match[5] || '00',
    ':00',
    getTimeZoneOffsetString_(config.timeZone)
  ].join('');

  var parsed = new Date(isoText);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function nowString_() {
  return formatDateTime_(new Date());
}

function findUserByEmail_(users, email) {
  var normalizedEmail = normalizeEmail_(email);
  return ensureArray_(users).find(function(user) {
    return normalizeEmail_(user.Email) === normalizedEmail;
  }) || null;
}

function normalizeEmail_(email) {
  return String(email || '').trim().toLowerCase();
}

function validateRegistrationPayload_(teamOrMode, name, email, password) {
  if (typeof teamOrMode === 'string' && teamOrMode !== 'member' && teamOrMode !== 'pending' && !String(teamOrMode).trim()) {
    throw new Error('請輸入小組名稱。');
  }

  if (!String(name || '').trim()) {
    throw new Error('請輸入姓名。');
  }

  if (!normalizeEmail_(email)) {
    throw new Error('請輸入有效的電子郵件。');
  }

  if (String(password || '').length < MIN_PASSWORD_LENGTH) {
    throw new Error('密碼至少需要 ' + MIN_PASSWORD_LENGTH + ' 碼。');
  }
}

function generateResetToken_() {
  var raw = [
    Utilities.getUuid(),
    Utilities.getUuid(),
    String(new Date().getTime())
  ].join('|');
  return Utilities.base64EncodeWebSafe(raw).replace(/=+$/g, '');
}

function hashResetToken_(token) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(token || ''),
    Utilities.Charset.UTF_8
  );
  return Utilities.base64EncodeWebSafe(digest);
}

function cleanupPasswordResetTokens_(tokens) {
  var nowMillis = new Date().getTime();
  var changed = false;

  ensureArray_(tokens).forEach(function(record) {
    normalizePasswordResetTokenRecord_(record);
    if (record.Status === 'active' && record.Expires_At_Millis > 0 && record.Expires_At_Millis <= nowMillis) {
      record.Status = 'expired';
      changed = true;
    }
  });

  return changed;
}

function findActivePasswordResetRecord_(tokens, rawToken) {
  var tokenHash = hashResetToken_(rawToken);
  return ensureArray_(tokens).find(function(record) {
    normalizePasswordResetTokenRecord_(record);
    return record.Token_Hash === tokenHash && record.Status === 'active';
  }) || null;
}

function markPasswordResetRecord_(record, status) {
  if (!record) return;

  var consumedAt = new Date();
  record.Status = String(status || 'used').trim().toLowerCase();
  record.Consumed_At_Millis = consumedAt.getTime();
  record.Consumed_At = formatDateTime_(consumedAt);
}

function invalidatePasswordResetTokensForUser_(tokens, userId, status, options) {
  var targetUserId = String(userId || '').trim();
  var resolvedStatus = String(status || 'replaced').trim().toLowerCase();
  var excludeResetId = options && options.excludeResetId ? String(options.excludeResetId) : '';
  var changed = false;

  ensureArray_(tokens).forEach(function(record) {
    normalizePasswordResetTokenRecord_(record);
    if (record.User_ID !== targetUserId) return;
    if (record.Status !== 'active') return;
    if (excludeResetId && record.Reset_ID === excludeResetId) return;
    markPasswordResetRecord_(record, resolvedStatus);
    changed = true;
  });

  return changed;
}

function maskEmail_(email) {
  var normalizedEmail = normalizeEmail_(email);
  var atIndex = normalizedEmail.indexOf('@');
  if (atIndex <= 0) {
    return normalizedEmail;
  }

  var localPart = normalizedEmail.slice(0, atIndex);
  var domainPart = normalizedEmail.slice(atIndex + 1);
  var maskedLocal = localPart.length <= 2
    ? localPart.charAt(0) + '*'
    : localPart.charAt(0) + '*'.repeat(localPart.length - 2) + localPart.charAt(localPart.length - 1);

  return maskedLocal + '@' + domainPart;
}

function buildPasswordResetUrl_(rawToken, baseUrl) {
  var resolvedBaseUrl = String(baseUrl || getConfig_().frontendBaseUrl || '').trim();
  if (!resolvedBaseUrl) {
    throw new Error('Missing FRONTEND_BASE_URL.');
  }

  var hashIndex = resolvedBaseUrl.indexOf('#');
  var hashPart = '';
  if (hashIndex >= 0) {
    hashPart = resolvedBaseUrl.slice(hashIndex);
    resolvedBaseUrl = resolvedBaseUrl.slice(0, hashIndex);
  }

  var separator = resolvedBaseUrl.indexOf('?') >= 0 ? '&' : '?';
  return resolvedBaseUrl + separator + 'mode=reset&token=' + encodeURIComponent(rawToken) + hashPart;
}

function sendPasswordResetEmail_(user, resetUrl, expiresAtText) {
  var subject = '【畢展形印組管理系統】密碼重設連結';
  var recipientName = String(user && user.Name ? user.Name : '同學').trim() || '同學';
  var plainText = [
    recipientName + ' 您好，',
    '',
    '我們收到了重設密碼的請求。請點擊以下連結設定新密碼：',
    resetUrl,
    '',
    '此連結有效至 ' + expiresAtText + '。',
    '若這不是您本人操作，請直接忽略此信。',
    '',
    '畢展形印組管理系統'
  ].join('\n');
  var htmlBody = [
    '<div style="font-family:Arial,\'PingFang TC\',\'Microsoft JhengHei\',sans-serif;line-height:1.7;color:#1D1D1F;">',
    '<p>' + escapeHtml_(recipientName) + ' 您好，</p>',
    '<p>我們收到了重設密碼的請求。請點擊下方按鈕設定新密碼：</p>',
    '<p><a href="' + escapeHtml_(resetUrl) + '" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#0066CC;color:#FFFFFF;text-decoration:none;font-weight:700;">前往重設密碼</a></p>',
    '<p style="font-size:12px;color:#6E6E73;">若按鈕無法點擊，也可以複製這段連結到瀏覽器開啟：</p>',
    '<p style="font-size:12px;word-break:break-all;color:#0066CC;">' + escapeHtml_(resetUrl) + '</p>',
    '<p style="font-size:12px;color:#6E6E73;">此連結有效至 ' + escapeHtml_(expiresAtText) + '。若這不是您本人操作，請直接忽略此信。</p>',
    '<p style="margin-top:24px;">畢展形印組管理系統</p>',
    '</div>'
  ].join('');

  sendSystemEmail_(String(user.Email || '').trim(), subject, plainText, htmlBody);
}

function sendSystemEmail_(to, subject, textBody, htmlBody) {
  var config = getConfig_();
  var mailOptions = {
    name: config.mailSenderName || APP_DEFAULTS.mailSenderName,
    htmlBody: String(htmlBody || '')
  };

  if (config.mailReplyTo) {
    mailOptions.replyTo = config.mailReplyTo;
  }

  if (config.mailFromAlias) {
    throw new Error('目前部署版本未啟用 MAIL_FROM_ALIAS。請先清空 MAIL_FROM_ALIAS，或改用 MAIL_REPLY_TO。');
  }

  MailApp.sendEmail(String(to || '').trim(), String(subject || '').trim(), String(textBody || ''), mailOptions);
}

function escapeHtml_(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateInviteCode_(teams) {
  var existingCodes = {};
  ensureArray_(teams).forEach(function(team) {
    existingCodes[String(team.Invite_Code || '').trim()] = true;
  });

  for (var i = 0; i < 50; i += 1) {
    var code = 'SHW-' + padNumber_(Math.floor(Math.random() * 10000), 4);
    if (!existingCodes[code]) {
      return code;
    }
  }

  throw new Error('無法建立唯一邀請碼，請稍後再試。');
}

function isPasswordHash_(value) {
  return String(value || '').indexOf('sha256$') === 0;
}

function hashPassword_(password, salt) {
  var resolvedSalt = String(salt || Utilities.getUuid().replace(/-/g, ''));
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    resolvedSalt + '|' + String(password || ''),
    Utilities.Charset.UTF_8
  );

  return ['sha256', resolvedSalt, Utilities.base64EncodeWebSafe(digest)].join('$');
}

function verifyPassword_(inputPassword, storedPassword) {
  var rawStored = String(storedPassword || '');
  if (!rawStored) {
    return false;
  }

  if (!isPasswordHash_(rawStored)) {
    return rawStored === String(inputPassword || '');
  }

  var parts = rawStored.split('$');
  if (parts.length !== 3) {
    return false;
  }

  return hashPassword_(inputPassword, parts[1]) === rawStored;
}

function normalizeSearchText_(value) {
  return String(value || '').trim().toLowerCase();
}

function ensureArray_(value) {
  return Array.isArray(value) ? value : [];
}

function padNumber_(value, length) {
  var raw = String(value || 0);
  while (raw.length < length) {
    raw = '0' + raw;
  }
  return raw;
}

function cloneObject_(value) {
  return JSON.parse(JSON.stringify(value || {}));
}

function withLock_(callback) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  // Reuse snapshots only inside this critical section, never across lock boundaries.
  lockedWorkspace_ = { rows: {} };
  try {
    return callback();
  } finally {
    lockedWorkspace_ = null;
    lock.releaseLock();
  }
}

function jsonResponse_(ok, data, error) {
  var payload = {
    ok: ok === true,
    data: ok === true ? data : null,
    error: ok === true ? null : {
      message: error && error.message ? error.message : String(error || 'Unknown error')
    },
    serverTime: Utilities.formatDate(new Date(), APP_DEFAULTS.timeZone, 'yyyy-MM-dd HH:mm:ss')
  };

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function buildDemoState_() {
  return normalizeState_({
    Config_Stages: [
      { Stage_ID: 'S02', Stage_Name: PROJECT_DISPLAY_NAME, Budget_Allocated: PROJECT_DEFAULT_BUDGET, Is_Active: true }
    ],
    Users: [
      { User_ID: 'U01', Email: 'boss@test.com', Password: '123', Name: '許安迪', Team_ID: 'T00', Role: 'SuperAdmin', Status: 'Active' },
      { User_ID: 'U02', Email: 'staff@test.com', Password: '123', Name: '林心美', Team_ID: 'T02', Role: 'Admin', Status: 'Active' },
      { User_ID: 'U03', Email: 'leader_a@test.com', Password: '123', Name: '王大明', Team_ID: 'T01', Role: 'Leader', Status: 'Active' },
      { User_ID: 'U04', Email: 'member_a@test.com', Password: '123', Name: '李小華', Team_ID: 'T01', Role: 'Member', Status: 'Active' },
      { User_ID: 'U05', Email: 'leader_b@test.com', Password: '123', Name: '張小芬', Team_ID: 'T02', Role: 'Leader', Status: 'Active' },
      { User_ID: 'U06', Email: 'invite_pending@test.com', Password: '', Name: '林待認證', Team_ID: 'T01', Role: 'Member', Status: 'Pending' }
    ],
    Teams: [
      { Team_ID: 'T00', Team_Name: '形印籌備組', Invite_Code: 'ADMINONLY' },
      { Team_ID: 'T01', Team_Name: 'A組_視覺傳達', Invite_Code: 'A-VIS-8241' },
      { Team_ID: 'T02', Team_Name: 'B組_數位多媒體', Invite_Code: 'B-DIG-3175' }
    ],
    Purchase_Items: [
      { Item_ID: 'P01', Stage_ID: 'S02', Item_Name: '大圖背板輸出', Vendor_Price: 8500, Quantity: 2, Created_At: '2026-06-18 09:20', Subtotal: 17000 },
      { Item_ID: 'P02', Stage_ID: 'S02', Item_Name: '精裝專刊印刷', Vendor_Price: 450, Quantity: 120, Created_At: '2026-06-24 14:05', Subtotal: 54000 },
      { Item_ID: 'P03', Stage_ID: 'S02', Item_Name: '導覽酷卡摺頁', Vendor_Price: 15, Quantity: 1000, Created_At: '2026-07-03 11:40', Subtotal: 15000 }
    ],
    Assignments: [
      {
        Assignment_ID: 'A01',
        Stage_ID: 'S02',
        Title: '第二次會審繳交項目｜主視覺定稿與文字說明',
        Body: '請各小組依照第二次會審要求，直接上傳主視覺定稿檔案，並附上 100 字內的說明文字。',
        Submission_Mode: 'file-text',
        Requirement_Text: '需直接上傳作業附件，並附上簡短說明文字。',
        Target_Mode: 'all',
        Target_Team_IDs: ['T01', 'T02'],
        Due_At: '2026-07-10 23:59',
        Created_At: '2026-07-02 18:00',
        Created_By_User_ID: 'U01',
        Status: '進行中',
        Allow_ReSubmit: true
      },
      {
        Assignment_ID: 'A02',
        Stage_ID: 'S02',
        Title: '繳交項目｜印刷前自我檢查表',
        Body: '請各組完成 Pre-flight Checklist，確認字體、色彩模式、出血與解析度都已處理完成後再繳交。',
        Submission_Mode: 'text',
        Requirement_Text: '請直接回覆檢查結果與自評說明文字即可。',
        Target_Mode: 'selected',
        Target_Team_IDs: ['T01'],
        Due_At: '2026-07-08 18:00',
        Created_At: '2026-07-03 09:00',
        Created_By_User_ID: 'U02',
        Status: '進行中',
        Allow_ReSubmit: true
      }
    ],
    Assignment_Submissions: [
      {
        Submission_ID: 'SUB01',
        Assignment_ID: 'A01',
        User_ID: 'U03',
        Team_ID: 'T01',
        Submission_No: 1,
        Submission_Mode: 'file-text',
        File_Name: '主視覺海報_定案V2.pdf',
        Google_Drive_URL: 'https://drive.google.com/open?id=mock_submission_001',
        Text_Content: '已完成 CMYK 與出血線修正，等待印刷前檢查。',
        Submitted_At: '2026-07-03 13:20',
        Updated_At: '2026-07-03 13:20',
        Status: '已繳交',
        Notes: ''
      }
    ],
    Files: [
      {
        File_ID: 'F01',
        Stage_ID: 'S02',
        Team_ID: 'T02',
        File_Name: '宣傳酷卡背面V3.ai',
        Google_Drive_URL: 'https://drive.google.com/open?id=mock_file_001',
        Upload_Time: '2026-07-02 10:15',
        Check_Status: '未審',
        Comment: '',
        Base_File_Name: '宣傳酷卡背面',
        File_Extension: '.ai',
        Version_No: 3,
        File_Group_Key: 'S02|T02|宣傳酷卡背面',
        Revision_Notes: '第二次修訂',
        Drive_File_ID: '',
        Drive_Folder_ID: ''
      },
      {
        File_ID: 'F02',
        Stage_ID: 'S02',
        Team_ID: 'T01',
        File_Name: '主視覺海報_定案.pdf',
        Google_Drive_URL: 'https://drive.google.com/open?id=mock_file_002',
        Upload_Time: '2026-07-01 14:30',
        Check_Status: '退件',
        Comment: '色彩模式格式為 RGB，請修改為 CMYK 後重新繳交。',
        Base_File_Name: '主視覺海報_定案',
        File_Extension: '.pdf',
        Version_No: 1,
        File_Group_Key: 'S02|T01|主視覺海報_定案',
        Revision_Notes: '第一次繳交',
        Drive_File_ID: '',
        Drive_Folder_ID: ''
      }
    ],
    Calendar_Events: [],
    Work_Items: [],
    Recycle_Bin: [],
    Notifications: [
      {
        Notification_ID: 'N01',
        User_ID: 'U01',
        Type: 'file-upload',
        Title: 'B組上傳新檔案',
        Message: '「宣傳酷卡背面V3.ai」已送交第二次會審，請前往繳交專區查看。',
        Created_At: '2026-07-02 10:15',
        Read: false,
        Tab: 'files',
        Ref_Type: 'file',
        Ref_ID: 'F01',
        Priority: 'normal'
      },
      {
        Notification_ID: 'N02',
        User_ID: 'U02',
        Type: 'file-upload',
        Title: 'B組上傳新檔案',
        Message: '「宣傳酷卡背面V3.ai」已送交第二次會審，請前往繳交專區查看。',
        Created_At: '2026-07-02 10:15',
        Read: false,
        Tab: 'files',
        Ref_Type: 'file',
        Ref_ID: 'F01',
        Priority: 'normal'
      },
      {
        Notification_ID: 'N03',
        User_ID: 'U03',
        Type: 'file-rejected',
        Title: 'A組檔案退件',
        Message: '「主視覺海報_定案.pdf」已退件，請依審核意見修正為 CMYK 後重新繳交。',
        Created_At: '2026-07-01 14:35',
        Read: false,
        Tab: 'files',
        Ref_Type: 'file',
        Ref_ID: 'F02',
        Priority: 'high'
      },
      {
        Notification_ID: 'N04',
        User_ID: 'U04',
        Type: 'file-rejected',
        Title: 'A組檔案退件',
        Message: '「主視覺海報_定案.pdf」已退件，請依審核意見修正為 CMYK 後重新繳交。',
        Created_At: '2026-07-01 14:35',
        Read: false,
        Tab: 'files',
        Ref_Type: 'file',
        Ref_ID: 'F02',
        Priority: 'high'
      },
      {
        Notification_ID: 'N05',
        User_ID: 'U03',
        Type: 'assignment-post',
        Title: '新繳交項目：主視覺定稿與文字說明',
        Message: '「第二次會審繳交項目｜主視覺定稿與文字說明」已發布，請前往繳交專區查看與繳交。',
        Created_At: '2026-07-02 18:00',
        Read: false,
        Tab: 'files',
        Ref_Type: 'assignment',
        Ref_ID: 'A01',
        Priority: 'normal'
      },
      {
        Notification_ID: 'N06',
        User_ID: 'U04',
        Type: 'assignment-post',
        Title: '新繳交項目：主視覺定稿與文字說明',
        Message: '「第二次會審繳交項目｜主視覺定稿與文字說明」已發布，請前往繳交專區查看與繳交。',
        Created_At: '2026-07-02 18:00',
        Read: false,
        Tab: 'files',
        Ref_Type: 'assignment',
        Ref_ID: 'A01',
        Priority: 'normal'
      }
    ],
    Meta: {
      NotificationSeeded: true,
      AssignmentReminderSettings: {
        enabled: true,
        offsetsHours: [72, 24, 6],
        sendEmail: true,
        sendSiteNotifications: true,
        escalationEnabled: true,
        leaderEscalationHours: 24,
        shapePrintEscalationHours: 6
      },
      AssignmentReminderLog: {}
    }
  });
}
