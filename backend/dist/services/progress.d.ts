import { ProgressPhoto, ProgressUpdate, ProgressTimeline, ProgressAnalytics, CreateProgressPhotoRequest, CreateProgressUpdateRequest, ProgressPhotoQueryParams } from '../types/progress';
export declare class ProgressService {
    private progressLogger;
    createProgressPhoto(userId: string, request: CreateProgressPhotoRequest): Promise<ProgressPhoto>;
    createProgressUpdate(userId: string, request: CreateProgressUpdateRequest): Promise<ProgressUpdate>;
    getProgressPhotos(userId: string, params: ProgressPhotoQueryParams): Promise<{
        photos: ProgressPhoto[];
        pagination: {
            total: number;
            limit: number;
            offset: number;
            hasMore: boolean;
        };
    }>;
    getProgressTimeline(projectId: string, userId: string): Promise<ProgressTimeline>;
    getProgressAnalytics(projectId: string, userId: string): Promise<ProgressAnalytics>;
    private updateProjectProgress;
    private assessRiskFactors;
    private mapDatabaseRowToProgressPhoto;
    private mapDatabaseRowToProgressUpdate;
}
export declare const progressService: ProgressService;
//# sourceMappingURL=progress.d.ts.map