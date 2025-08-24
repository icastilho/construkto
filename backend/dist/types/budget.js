"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXPENSE_TYPES = exports.PAYMENT_METHODS = exports.DEFAULT_BUDGET_CATEGORIES = void 0;
// Brazilian construction budget defaults
exports.DEFAULT_BUDGET_CATEGORIES = [
    {
        name: 'Material de Construção',
        categoryType: 'material',
        percentage: 40, // 40% of total budget
        icon: '🏗️',
        color: '#f59e0b',
        description: 'Cimento, tijolo, ferro, areia, brita, etc.'
    },
    {
        name: 'Mão de Obra',
        categoryType: 'labor',
        percentage: 35, // 35% of total budget
        icon: '👷',
        color: '#ef4444',
        description: 'Pedreiro, servente, eletricista, encanador, etc.'
    },
    {
        name: 'Instalações',
        categoryType: 'material',
        percentage: 15, // 15% of total budget
        icon: '⚡',
        color: '#3b82f6',
        description: 'Elétrica, hidráulica, gás, etc.'
    },
    {
        name: 'Acabamentos',
        categoryType: 'material',
        percentage: 8, // 8% of total budget
        icon: '🎨',
        color: '#10b981',
        description: 'Tinta, piso, azulejo, portas, janelas, etc.'
    },
    {
        name: 'Alvarás e Documentação',
        categoryType: 'permit',
        percentage: 2, // 2% of total budget
        icon: '📋',
        color: '#8b5cf6',
        description: 'Licenças, alvarás, taxas, etc.'
    }
];
// Payment method configurations for Brazil
exports.PAYMENT_METHODS = {
    cash: 'Dinheiro',
    card: 'Cartão',
    pix: 'PIX',
    bank_transfer: 'Transferência Bancária',
    check: 'Cheque',
    credit: 'Crediário/Financiamento'
};
// Expense type configurations
exports.EXPENSE_TYPES = {
    material: 'Material',
    labor: 'Mão de Obra',
    equipment: 'Equipamento',
    permit: 'Alvará/Taxa',
    transport: 'Transporte',
    food: 'Alimentação',
    other: 'Outros'
};
//# sourceMappingURL=budget.js.map