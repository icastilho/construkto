import { Material, MaterialWithDetails, MaterialStatistics, MaterialCategory, CreateMaterialRequest, UpdateMaterialRequest, MaterialQueryParams, BulkMaterialUpdate, OCRMaterial } from '../types/material';
export declare class MaterialService {
    private pool;
    private materialLogger;
    constructor();
    createMaterial(userId: string, materialData: CreateMaterialRequest): Promise<Material>;
    createMaterialsFromOCR(userId: string, projectId: string, ocrMaterials: OCRMaterial[], receiptPhotoUrl: string, supplier?: string): Promise<Material[]>;
    getMaterialById(materialId: string, userId: string): Promise<Material | null>;
    getMaterialWithDetails(materialId: string, userId: string): Promise<MaterialWithDetails | null>;
    getMaterials(userId: string, queryParams: MaterialQueryParams): Promise<{
        materials: MaterialWithDetails[];
        pagination: any;
    }>;
    updateMaterial(materialId: string, userId: string, updateData: UpdateMaterialRequest): Promise<Material>;
    deleteMaterial(materialId: string, userId: string): Promise<void>;
    bulkUpdateMaterials(userId: string, bulkUpdate: BulkMaterialUpdate): Promise<{
        success: number;
        failed: number;
        errors: string[];
    }>;
    getProjectMaterialStatistics(projectId: string, userId: string): Promise<MaterialStatistics>;
    getMaterialCategories(): Promise<MaterialCategory[]>;
    private categorizeMaterial;
    private createMaterialExpense;
    private mapMaterialFromDb;
    private mapFieldToDb;
}
declare const _default: MaterialService;
export default _default;
//# sourceMappingURL=material.d.ts.map