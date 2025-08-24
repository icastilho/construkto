"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DELIVERY_METHODS = exports.REPORT_SECTIONS = void 0;
// Brazilian construction reporting standards
exports.REPORT_SECTIONS = {
    summary: {
        name: 'Resumo Executivo',
        description: 'Visão geral do progresso da obra',
        required: true
    },
    phases: {
        name: 'Progresso por Fase',
        description: 'Detalhamento do avanço de cada etapa',
        required: true
    },
    budget: {
        name: 'Controle Orçamentário',
        description: 'Análise financeira e gastos',
        required: true
    },
    quality: {
        name: 'Controle de Qualidade',
        description: 'Inspeções e conformidade',
        required: false
    },
    schedule: {
        name: 'Cronograma',
        description: 'Prazos e marcos importantes',
        required: true
    },
    photos: {
        name: 'Registro Fotográfico',
        description: 'Documentação visual do progresso',
        required: false
    },
    materials: {
        name: 'Controle de Materiais',
        description: 'Entregas e utilização de materiais',
        required: false
    },
    safety: {
        name: 'Segurança no Trabalho',
        description: 'Incidentes e medidas de segurança',
        required: false
    },
    compliance: {
        name: 'Conformidade Legal',
        description: 'Alvarás, licenças e regulamentações',
        required: false
    },
    recommendations: {
        name: 'Recomendações',
        description: 'Sugestões para próximas semanas',
        required: true
    }
};
// Report delivery methods for Brazil
exports.DELIVERY_METHODS = {
    email: {
        name: 'E-mail',
        description: 'Envio automático por e-mail',
        formats: ['pdf', 'html']
    },
    whatsapp: {
        name: 'WhatsApp Business',
        description: 'Resumo via WhatsApp',
        formats: ['summary', 'photos']
    },
    portal: {
        name: 'Portal do Cliente',
        description: 'Disponível no portal web',
        formats: ['interactive', 'pdf']
    },
    print: {
        name: 'Impressão',
        description: 'Relatório formatado para impressão',
        formats: ['pdf']
    }
};
//# sourceMappingURL=report.js.map