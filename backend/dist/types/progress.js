"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROGRESS_PHOTO_TAGS = exports.CONSTRUCTION_PHASES_PROGRESS_TEMPLATES = void 0;
// Brazilian construction workflow templates
exports.CONSTRUCTION_PHASES_PROGRESS_TEMPLATES = {
    'Fundação': {
        milestones: [
            { percentage: 25, description: 'Escavação concluída' },
            { percentage: 50, description: 'Armação posicionada' },
            { percentage: 75, description: 'Concretagem realizada' },
            { percentage: 100, description: 'Cura do concreto finalizada' }
        ],
        qualityChecks: [
            { percentage: 50, description: 'Verificar alinhamento da armação' },
            { percentage: 75, description: 'Controlar slump do concreto' },
            { percentage: 100, description: 'Testar resistência do concreto' }
        ],
        estimatedDuration: 7, // days
        criticalMaterials: ['cimento', 'ferro', 'areia', 'brita']
    },
    'Estrutura': {
        milestones: [
            { percentage: 20, description: 'Pilares do térreo concluídos' },
            { percentage: 40, description: 'Vigas do térreo finalizadas' },
            { percentage: 60, description: 'Laje do térreo executada' },
            { percentage: 80, description: 'Estrutura do pavimento superior' },
            { percentage: 100, description: 'Estrutura totalmente concluída' }
        ],
        qualityChecks: [
            { percentage: 20, description: 'Verificar prumo dos pilares' },
            { percentage: 60, description: 'Testar nivelamento da laje' },
            { percentage: 100, description: 'Inspeção estrutural geral' }
        ],
        estimatedDuration: 14,
        criticalMaterials: ['cimento', 'ferro', 'forma', 'escoramento']
    },
    'Alvenaria': {
        milestones: [
            { percentage: 30, description: 'Paredes externas elevadas' },
            { percentage: 60, description: 'Divisórias internas concluídas' },
            { percentage: 90, description: 'Vãos para portas e janelas' },
            { percentage: 100, description: 'Alvenaria finalizada' }
        ],
        qualityChecks: [
            { percentage: 30, description: 'Verificar alinhamento das paredes' },
            { percentage: 60, description: 'Conferir esquadrias dos vãos' },
            { percentage: 90, description: 'Testar prumo e nível' }
        ],
        estimatedDuration: 10,
        criticalMaterials: ['tijolo', 'cimento', 'areia', 'cal']
    }
};
// Photo analysis tags for Brazilian construction
exports.PROGRESS_PHOTO_TAGS = {
    construction: ['fundação', 'estrutura', 'alvenaria', 'telhado', 'acabamento'],
    quality: ['excelente', 'bom', 'regular', 'problema', 'retrabalho'],
    weather: ['sol', 'chuva', 'nublado', 'adequado', 'inadequado'],
    workers: ['equipe-completa', 'poucos-trabalhadores', 'sem-trabalhadores'],
    materials: ['materiais-organizados', 'falta-material', 'desperdício'],
    safety: ['epi-ok', 'falta-epi', 'area-segura', 'risco-segurança'],
    progress: ['no-prazo', 'atrasado', 'adiantado', 'conforme-planejado']
};
//# sourceMappingURL=progress.js.map