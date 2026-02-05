import { SetMetadata } from '@nestjs/common';

export const ACTIVITY_LOG_KEY = 'activityLog';

export interface ActivityLogMetadata {
    action: string;
    resourceType: string;
    resourceIdParam?: string; // Param name to get resourceId from, default: 'id'
    description?: string;
}

export const LogActivity = (metadata: ActivityLogMetadata) =>
    SetMetadata(ACTIVITY_LOG_KEY, metadata);
