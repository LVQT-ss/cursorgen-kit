import { Controller, Get } from '@nestjs/common';
import { SyncService } from './sync.service';

@Controller('sync')
export class SyncController {
    constructor(private readonly syncService: SyncService) { }

    @Get('versions')
    async getVersions() {
        const versions = await this.syncService.getVersions();
        return {
            data: versions,
            message: 'Latest data versions retrieved successfully'
        };
    }
    @Get('full-dump')
    async getFullDump() {
        const data = await this.syncService.getFullDump();
        return {
            success: true,
            data,
            message: 'Full database sync retrieved successfully'
        };
    }
}
