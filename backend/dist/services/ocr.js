"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OCRService = void 0;
const vision_1 = require("@google-cloud/vision");
const environment_1 = require("../config/environment");
const logger_1 = require("../utils/logger");
// Brazilian receipt patterns for OCR processing
const BRAZILIAN_RECEIPT_PATTERNS = {
    // Common item patterns in Brazilian receipts
    itemLine: /(\d+)\s+([A-ZÁÊÇ\s\d\/\-\.]+)\s+([\d,]+)\s+(\d+[,\d]*)/g,
    itemLineAlt: /([A-ZÁÊÇ\s\d\/\-\.]+)\s+(\d+[,\d]*)\s+(\d+[,\d]*)\s+(\d+[,\d]*)/g,
    // Price patterns
    price: /R?\$?\s?([\d\.]*,\d{2})/g,
    priceSimple: /([\d,]+)/g,
    // Total patterns
    total: /(?:TOTAL|Total|SUBTOTAL|Subtotal).*?R?\$?\s?([\d\.]*,\d{2})/i,
    totalStrict: /TOTAL.*?R?\$?\s?([\d\.]*,\d{2})/i,
    // Date patterns
    date: /(\d{2}\/\d{2}\/\d{4})/,
    dateAlt: /(\d{2}-\d{2}-\d{4})/,
    // Supplier/store name patterns
    supplier: /^([A-ZÁÊÇ\s]+)(?=\n|CNPJ|CPF|Endereço)/m,
    supplierAlt: /^([A-ZÁÊÇ\s]{5,})$/m,
    // CNPJ pattern for supplier validation
    cnpj: /CNPJ[:\s]*(\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2})/i,
    // Common construction material keywords for better extraction
    constructionMaterials: [
        'cimento', 'cement', 'areia', 'sand', 'brita', 'tijolo', 'brick',
        'bloco', 'block', 'ferro', 'steel', 'aço', 'cal', 'lime',
        'argamassa', 'mortar', 'concreto', 'concrete', 'vergalhao',
        'fio', 'wire', 'cabo', 'cable', 'cano', 'pipe', 'tubo',
        'registro', 'valve', 'torneira', 'faucet', 'tinta', 'paint',
        'piso', 'floor', 'azulejo', 'tile', 'cerâmica', 'ceramic'
    ]
};
// Common Brazilian construction units
const BRAZILIAN_UNITS = {
    weight: ['kg', 'kilo', 'quilos', 'g', 'gramas', 'ton', 'tonelada'],
    volume: ['l', 'litro', 'litros', 'ml', 'mililitros', 'm³', 'm3', 'metro cubico'],
    length: ['m', 'metro', 'metros', 'cm', 'centimetro', 'mm', 'milimetro'],
    area: ['m²', 'm2', 'metro quadrado'],
    piece: ['un', 'unid', 'unidade', 'unidades', 'pc', 'pç', 'peça', 'peças'],
    package: ['saco', 'sacos', 'cx', 'caixa', 'caixas', 'pct', 'pacote', 'pacotes'],
    special: ['milheiro', 'milheiros', 'dúzia', 'dezena']
};
class OCRService {
    constructor() {
        this.isInitialized = false;
        this.initializeClient();
    }
    initializeClient() {
        try {
            const clientConfig = {
                projectId: environment_1.config.googleCloud.projectId,
            };
            // Use key file if provided, otherwise rely on environment credentials
            if (environment_1.config.googleCloud.keyFile) {
                clientConfig.keyFilename = environment_1.config.googleCloud.keyFile;
            }
            this.client = new vision_1.ImageAnnotatorClient(clientConfig);
            this.isInitialized = true;
            logger_1.ocrLogger.info('OCR service initialized successfully', {
                projectId: environment_1.config.googleCloud.projectId,
                hasKeyFile: !!environment_1.config.googleCloud.keyFile
            });
        }
        catch (error) {
            logger_1.ocrLogger.error('Failed to initialize OCR service', {
                error: error.message,
                projectId: environment_1.config.googleCloud.projectId
            });
            throw new Error('Falha ao inicializar serviço de OCR');
        }
    }
    // Process receipt image and extract materials
    async processReceiptImage(imageBuffer, options = {}) {
        if (!this.isInitialized) {
            throw new Error('OCR service not initialized');
        }
        const startTime = Date.now();
        const { enhanceImage = true, confidenceThreshold = environment_1.config.ocr.confidenceThreshold, maxItems = 50, validatePrices = true, language = 'pt' } = options;
        try {
            logger_1.ocrLogger.info('Starting OCR processing', {
                imageSize: imageBuffer.length,
                options,
                operation: 'PROCESS_RECEIPT'
            });
            // Enhance image if requested
            let processedImage = imageBuffer;
            if (enhanceImage) {
                processedImage = await this.enhanceImageForOCR(imageBuffer);
            }
            // Perform OCR using Google Cloud Vision
            const [result] = await this.client.textDetection({
                image: {
                    content: processedImage.toString('base64')
                },
                imageContext: {
                    languageHints: [language, 'pt-BR']
                }
            });
            const detectedText = result.textAnnotations?.[0]?.description || '';
            if (!detectedText || detectedText.trim().length === 0) {
                throw new Error('Nenhum texto detectado na imagem');
            }
            logger_1.ocrLogger.debug('OCR text detection completed', {
                textLength: detectedText.length,
                operation: 'TEXT_DETECTION'
            });
            // Process the extracted text
            const processingResult = await this.processExtractedText(detectedText, confidenceThreshold, maxItems, validatePrices);
            const processingTime = Date.now() - startTime;
            const ocrResult = {
                success: true,
                confidence: processingResult.averageConfidence,
                items: processingResult.items,
                rawText: detectedText,
                supplier: processingResult.supplier,
                date: processingResult.date,
                total: processingResult.total,
                processingTime,
                errors: processingResult.errors
            };
            logger_1.ocrLogger.info('OCR processing completed successfully', {
                itemsFound: processingResult.items.length,
                averageConfidence: processingResult.averageConfidence,
                processingTime,
                supplier: processingResult.supplier,
                operation: 'PROCESS_RECEIPT'
            });
            return ocrResult;
        }
        catch (error) {
            const processingTime = Date.now() - startTime;
            logger_1.ocrLogger.error('OCR processing failed', {
                error: error.message,
                processingTime,
                imageSize: imageBuffer.length,
                operation: 'PROCESS_RECEIPT'
            });
            return {
                success: false,
                confidence: 0,
                items: [],
                rawText: '',
                processingTime,
                errors: [error.message]
            };
        }
    }
    // Process extracted text and identify materials
    async processExtractedText(text, confidenceThreshold, maxItems, validatePrices) {
        const errors = [];
        const items = [];
        try {
            // Extract basic information
            const supplier = this.extractSupplier(text);
            const date = this.extractDate(text);
            const total = this.extractTotal(text);
            // Extract items using multiple patterns
            const extractedItems = this.extractItems(text, maxItems);
            // Process and validate each item
            for (const item of extractedItems) {
                try {
                    const processedItem = await this.processItem(item, validatePrices);
                    if (processedItem.confidence >= confidenceThreshold) {
                        items.push(processedItem);
                    }
                    else {
                        errors.push(`Item com baixa confiança: ${item.name}`);
                    }
                }
                catch (error) {
                    errors.push(`Erro processando item ${item.name}: ${error.message}`);
                }
            }
            // Calculate average confidence
            const averageConfidence = items.length > 0
                ? items.reduce((sum, item) => sum + item.confidence, 0) / items.length
                : 0;
            // Validate total if available
            if (total && validatePrices) {
                const calculatedTotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
                const difference = Math.abs(total - calculatedTotal);
                const tolerance = total * 0.1; // 10% tolerance
                if (difference > tolerance) {
                    errors.push(`Total da nota (R$ ${total.toFixed(2)}) difere do calculado (R$ ${calculatedTotal.toFixed(2)})`);
                }
            }
            return {
                items: items.slice(0, maxItems),
                averageConfidence,
                supplier,
                date,
                total,
                errors
            };
        }
        catch (error) {
            errors.push(`Erro no processamento do texto: ${error.message}`);
            return {
                items: [],
                averageConfidence: 0,
                errors
            };
        }
    }
    // Extract items from text using various patterns
    extractItems(text, maxItems) {
        const items = [];
        const lines = text.split('\n').filter(line => line.trim().length > 0);
        // Try different extraction patterns
        for (const line of lines) {
            // Skip header/footer lines
            if (this.isHeaderFooterLine(line)) {
                continue;
            }
            // Pattern 1: Quantity Name UnitPrice TotalPrice
            const pattern1 = /(\d+(?:[,\.]\d+)?)\s+([A-ZÁÊÇ\s\d\/\-\.]{3,}?)\s+([\d,\.]+)\s+([\d,\.]+)$/;
            let match = line.match(pattern1);
            if (match) {
                const item = this.parseItemMatch(match, 'pattern1');
                if (item && this.isLikelyConstructionMaterial(item.name)) {
                    items.push(item);
                    continue;
                }
            }
            // Pattern 2: Name Quantity UnitPrice TotalPrice
            const pattern2 = /([A-ZÁÊÇ\s\d\/\-\.]{3,}?)\s+(\d+(?:[,\.]\d+)?)\s+([\d,\.]+)\s+([\d,\.]+)$/;
            match = line.match(pattern2);
            if (match) {
                const item = this.parseItemMatch(match, 'pattern2');
                if (item && this.isLikelyConstructionMaterial(item.name)) {
                    items.push(item);
                    continue;
                }
            }
            // Pattern 3: Simple name and price (for single-line items)
            const pattern3 = /([A-ZÁÊÇ\s\d\/\-\.]{5,}?)\s+([\d,\.]+)$/;
            match = line.match(pattern3);
            if (match && this.isLikelyConstructionMaterial(match[1])) {
                const item = {
                    name: this.cleanItemName(match[1]),
                    quantity: 1,
                    unit: this.inferUnit(match[1]),
                    unitPrice: this.parsePrice(match[2]),
                    totalPrice: this.parsePrice(match[2]),
                    confidence: 0.6 // Lower confidence for simple pattern
                };
                items.push(item);
            }
        }
        return items.slice(0, maxItems);
    }
    // Parse item match based on pattern type
    parseItemMatch(match, patternType) {
        try {
            let name, quantity, unitPrice, totalPrice;
            if (patternType === 'pattern1') {
                // Quantity Name UnitPrice TotalPrice
                quantity = this.parseQuantity(match[1]);
                name = this.cleanItemName(match[2]);
                unitPrice = this.parsePrice(match[3]);
                totalPrice = this.parsePrice(match[4]);
            }
            else if (patternType === 'pattern2') {
                // Name Quantity UnitPrice TotalPrice
                name = this.cleanItemName(match[1]);
                quantity = this.parseQuantity(match[2]);
                unitPrice = this.parsePrice(match[3]);
                totalPrice = this.parsePrice(match[4]);
            }
            if (!name || quantity <= 0 || unitPrice < 0 || totalPrice < 0) {
                return null;
            }
            const unit = this.inferUnit(name);
            const confidence = this.calculateItemConfidence(name, quantity, unitPrice, totalPrice, unit);
            return {
                name,
                quantity,
                unit,
                unitPrice,
                totalPrice,
                confidence
            };
        }
        catch (error) {
            return null;
        }
    }
    // Process individual item and enhance information
    async processItem(item, validatePrices) {
        // Clean and enhance item name
        const cleanName = this.enhanceItemName(item.name);
        // Infer better unit if possible
        const inferredUnit = this.inferUnit(cleanName) || item.unit;
        // Auto-categorize material
        const category = this.categorizeMaterial(cleanName);
        // Validate prices if requested
        if (validatePrices) {
            const expectedTotal = item.quantity * item.unitPrice;
            const priceDifference = Math.abs(expectedTotal - item.totalPrice);
            const tolerance = expectedTotal * 0.05; // 5% tolerance
            if (priceDifference > tolerance && expectedTotal > 1) {
                // Adjust confidence if prices don't match
                item.confidence *= 0.8;
            }
        }
        return {
            name: cleanName,
            quantity: item.quantity,
            unit: inferredUnit,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
            confidence: Math.min(item.confidence, 1.0),
            category
        };
    }
    // Helper methods for text processing
    extractSupplier(text) {
        const lines = text.split('\n').slice(0, 5); // Check first 5 lines
        for (const line of lines) {
            const cleaned = line.trim();
            if (cleaned.length >= 5 && cleaned.length <= 50) {
                // Check if it looks like a company name
                if (/^[A-ZÁÊÇ\s]+$/.test(cleaned) && !this.isCommonReceiptKeyword(cleaned)) {
                    return cleaned;
                }
            }
        }
        return undefined;
    }
    extractDate(text) {
        const dateMatch = text.match(BRAZILIAN_RECEIPT_PATTERNS.date) ||
            text.match(BRAZILIAN_RECEIPT_PATTERNS.dateAlt);
        if (dateMatch) {
            const dateStr = dateMatch[1].replace(/-/g, '/');
            const [day, month, year] = dateStr.split('/');
            return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
        return undefined;
    }
    extractTotal(text) {
        const totalMatch = text.match(BRAZILIAN_RECEIPT_PATTERNS.total) ||
            text.match(BRAZILIAN_RECEIPT_PATTERNS.totalStrict);
        if (totalMatch) {
            return this.parsePrice(totalMatch[1]);
        }
        return undefined;
    }
    parsePrice(priceStr) {
        // Handle Brazilian price format (1.234,56)
        const cleaned = priceStr.replace(/[^\d,]/g, '');
        if (cleaned.includes(',')) {
            const parts = cleaned.split(',');
            if (parts.length === 2 && parts[1].length <= 2) {
                // Format: 1234,56
                return parseFloat(parts[0].replace(/\./g, '') + '.' + parts[1]);
            }
        }
        // Fallback to regular parsing
        return parseFloat(cleaned.replace(',', '.')) || 0;
    }
    parseQuantity(quantityStr) {
        const cleaned = quantityStr.replace(/[^\d,\.]/g, '');
        return parseFloat(cleaned.replace(',', '.')) || 0;
    }
    cleanItemName(name) {
        return name
            .trim()
            .replace(/\s+/g, ' ')
            .replace(/^\d+\s*/, '') // Remove leading numbers
            .replace(/\s*[\d,\.]+\s*$/, '') // Remove trailing prices
            .trim();
    }
    enhanceItemName(name) {
        // Add common construction material specifications
        const enhancements = {
            'cimento': 'Cimento CP2 50kg',
            'cement': 'Cimento CP2 50kg',
            'areia': 'Areia média',
            'sand': 'Areia média',
            'brita': 'Brita 1',
            'tijolo': 'Tijolo comum',
            'brick': 'Tijolo comum',
            'ferro': 'Ferro CA-50',
            'steel': 'Ferro CA-50'
        };
        const lowerName = name.toLowerCase();
        for (const [key, enhancement] of Object.entries(enhancements)) {
            if (lowerName.includes(key)) {
                return enhancement;
            }
        }
        return name;
    }
    inferUnit(itemName) {
        const lowerName = itemName.toLowerCase();
        // Check for explicit units in the name
        for (const [category, units] of Object.entries(BRAZILIAN_UNITS)) {
            for (const unit of units) {
                if (lowerName.includes(unit)) {
                    return unit;
                }
            }
        }
        // Infer by material type
        if (lowerName.includes('cimento') || lowerName.includes('cement'))
            return 'saco';
        if (lowerName.includes('areia') || lowerName.includes('sand'))
            return 'm³';
        if (lowerName.includes('brita'))
            return 'm³';
        if (lowerName.includes('tijolo') || lowerName.includes('brick'))
            return 'milheiro';
        if (lowerName.includes('ferro') || lowerName.includes('steel'))
            return 'kg';
        if (lowerName.includes('fio') || lowerName.includes('wire'))
            return 'metro';
        if (lowerName.includes('cano') || lowerName.includes('pipe'))
            return 'metro';
        if (lowerName.includes('tinta') || lowerName.includes('paint'))
            return 'galão';
        return 'unidade'; // Default unit
    }
    categorizeMaterial(itemName) {
        const lowerName = itemName.toLowerCase();
        // Material de Construção
        if (lowerName.match(/cimento|cement|areia|sand|brita|tijolo|brick|bloco|block|ferro|steel|cal|lime|argamassa|mortar/)) {
            return 'Material de Construção';
        }
        // Instalações
        if (lowerName.match(/fio|wire|cabo|cable|cano|pipe|tubo|registro|valve|torneira|faucet|chuveiro|shower/)) {
            return 'Instalações';
        }
        // Acabamentos
        if (lowerName.match(/tinta|paint|piso|floor|azulejo|tile|cerâmica|ceramic|porta|door|janela|window/)) {
            return 'Acabamentos';
        }
        // Ferramentas
        if (lowerName.match(/furadeira|drill|martelo|hammer|parafuso|screw|prego|nail|serra|saw/)) {
            return 'Ferramentas';
        }
        return 'Outros';
    }
    calculateItemConfidence(name, quantity, unitPrice, totalPrice, unit) {
        let confidence = 0.5; // Base confidence
        // Name quality
        if (name.length >= 5 && name.length <= 50)
            confidence += 0.2;
        if (this.isLikelyConstructionMaterial(name))
            confidence += 0.2;
        // Quantity reasonableness
        if (quantity > 0 && quantity <= 10000)
            confidence += 0.1;
        // Price reasonableness
        if (unitPrice > 0 && unitPrice <= 10000)
            confidence += 0.1;
        if (totalPrice > 0 && totalPrice <= 100000)
            confidence += 0.1;
        // Price consistency
        const calculatedTotal = quantity * unitPrice;
        const priceDifference = Math.abs(calculatedTotal - totalPrice);
        const tolerance = Math.max(calculatedTotal * 0.05, 0.01);
        if (priceDifference <= tolerance)
            confidence += 0.2;
        // Unit appropriateness
        if (unit && unit !== 'unidade')
            confidence += 0.1;
        return Math.min(confidence, 1.0);
    }
    isLikelyConstructionMaterial(name) {
        const lowerName = name.toLowerCase();
        return BRAZILIAN_RECEIPT_PATTERNS.constructionMaterials.some(keyword => lowerName.includes(keyword));
    }
    isHeaderFooterLine(line) {
        const lower = line.toLowerCase().trim();
        const headerFooterKeywords = [
            'cnpj', 'cpf', 'endereco', 'endereço', 'telefone', 'fone',
            'total', 'subtotal', 'desconto', 'acrescimo', 'cupom',
            'operador', 'caixa', 'data', 'hora', 'obrigado', 'volte sempre'
        ];
        return headerFooterKeywords.some(keyword => lower.includes(keyword));
    }
    isCommonReceiptKeyword(text) {
        const lower = text.toLowerCase();
        const keywords = [
            'nota fiscal', 'cupom fiscal', 'recibo', 'comprovante',
            'total', 'subtotal', 'desconto', 'tributos'
        ];
        return keywords.some(keyword => lower.includes(keyword));
    }
    // Image enhancement for better OCR
    async enhanceImageForOCR(imageBuffer) {
        // For now, return the original image
        // TODO: Implement image enhancement using Sharp
        return imageBuffer;
    }
    // Health check
    async healthCheck() {
        try {
            if (!this.isInitialized) {
                return false;
            }
            // Test with a simple operation
            await this.client.productSearch.createProductSet({
                parent: `projects/${environment_1.config.googleCloud.projectId}/locations/us-west1`,
                productSet: {
                    displayName: 'test'
                }
            }).catch(() => {
                // This is expected to fail, we just want to test connectivity
            });
            return true;
        }
        catch (error) {
            logger_1.ocrLogger.error('OCR health check failed', error);
            return false;
        }
    }
}
exports.OCRService = OCRService;
exports.default = new OCRService();
//# sourceMappingURL=ocr.js.map