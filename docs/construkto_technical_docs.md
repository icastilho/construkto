# Construkto - Technical Architecture & User Flows (Single User Simplified)

**Version:** 2.0 - Single User Architecture  
**Date:** 19/08/2025  
**Target User:** Property Owner (Non-Technical)

---

## 1. Simplified System Architecture

### 1.1 Mobile-First Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   USER DEVICE                               │
│             (Smartphone/Tablet)                             │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Camera API    │   PWA App       │   Offline Storage       │
│   (Photo/OCR)   │   (React)       │   (Local Cache)         │
└─────────────────┴─────────────────┴─────────────────────────┘
                           │
                    📶 Internet
                           │
┌─────────────────────────────────────────────────────────────┐
│                 CLOUD BACKEND                               │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Smart OCR     │   Auto Reports  │   Photo Storage         │
│   Processing    │   Generator     │   (Google Cloud)        │
├─────────────────┼─────────────────┼─────────────────────────┤
│   Budget AI     │   Timeline AI   │   Email/WhatsApp        │
│   Assistant     │   Predictor     │   Notifications         │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### 1.2 Single User Data Flow

```
📱 User Phone Camera
        │
        ▼ (Take Photo)
📸 Receipt/Progress Photo
        │
        ▼ (Auto Upload)
☁️ Cloud OCR Processing
        │
        ▼ (Extract Data)
🧠 Smart Categorization
        │
        ▼ (Update Records)
📊 Auto Budget Update
        │
        ▼ (Generate Insights)
📱 User Dashboard Update
        │
        ▼ (Weekly Trigger)
📧 Auto Report Generation
```

---

## 2. Simplified User Flows

### 2.1 First-Time User Onboarding Flow

```
📱 Download/Open App
        │
        ▼
👋 Welcome Screen
"Vamos controlar sua obra juntos!"
        │
        ▼
📝 Basic Info
• Nome da obra: "Minha Casa"
• Tipo: [Casa] [Apartamento] [Comércio]
• Orçamento total: R$ ______
        │
        ▼
📸 Tutorial Interativo
"Vamos tirar sua primeira foto!"
        │
        ▼ (Guided Photo)
🎯 Sample Receipt Scan
"Perfeito! Encontrei 3 materiais"
        │
        ▼
📊 Dashboard Preview
"Aqui você acompanha tudo!"
        │
        ▼
✅ Setup Complete
"Sua obra está sendo monitorada! 🏠"
```

### 2.2 Daily Usage Flow (Material Entry)

```
📱 Open App (Push Notification: "Como está sua obra hoje?")
        │
        ▼
🏠 Dashboard View
Progress: 35% | Budget: R$ 15k used of R$ 100k
        │
        ▼ (Big Button: "📸 Fotografar Nota")
📷 Camera Opens
Smart guide: "Centralize a nota fiscal"
        │
        ▼ (Take Photo)
⏳ Processing (3-5 seconds)
"Analisando sua nota fiscal..."
        │
        ▼
✨ OCR Results
"Encontrei 4 itens:"
✅ Cimento CP2 50kg - R$ 25,00 - Qtd: 10
✅ Tijolo comum - R$ 0,45 - Qtd: 1000  
✅ Areia média m³ - R$ 45,00 - Qtd: 2
❓ Item não identificado - Verificar
        │
        ▼ (User confirms: "✅ Tá certo!")
💾 Auto-Save + Categorize
🏗️ Material Construção: R$ 1.340,00
        │
        ▼
📊 Budget Update
"Gastou R$ 1.340 hoje. Restam R$ 83.660"
"⚠️ Cuidado: Você comprou cimento para 3 meses!"
        │
        ▼
🔔 Smart Suggestions
"💡 Próximo: Compre ferro para laje (previsto R$ 2.500)"
```

### 2.3 Progress Photo Flow

```
📱 Open App
        │
        ▼
🏠 Dashboard Shows: "Fundação 80% completa"
        │
        ▼ ("📸 Foto do Progresso" button)
📷 Camera with Smart Guide
"Fotografe o progresso da fundação"
        │
        ▼ (Take Photo)
📸 Photo Captured with GPS + Time
        │
        ▼
🎯 Phase Selection (Visual Icons)
[🏗️ Fundação] [🧱 Alvenaria] [⚡ Instalações] [🎨 Acabamento]
        │
        ▼ (User taps: 🏗️ Fundação)
✅ Progress Question
"A fundação está concluída?"
[✅ Sim, terminou] [🔄 Ainda trabalhando]
        │
        ▼ (If "Sim, terminou")
🎉 Phase Complete!
"Fundação 100% concluída! 🎊"
"Próxima etapa: Alvenaria (inicia amanhã)"
        │
        ▼
📊 Auto Timeline Update
Progress: 35% → 45%
Timeline: "No prazo! ✅"
```

### 2.4 Weekly Report Generation (Automatic)

```
⏰ Sunday 18:00 (Auto Trigger)
        │
        ▼
🤖 AI Data Collection
• Photos from the week
• Materials purchased  
• Money spent
• Progress made
• Timeline status
        │
        ▼
📊 Smart Analysis
• "Gastou 15% mais que semana passada"
• "Progresso: +10% esta semana"
• "Obra no prazo ✅"
• "Sobra: muito cimento comprado"
        │
        ▼
📄 Report Generation
PDF with:
• Visual progress bar
• Photo gallery (before/after)
• Budget summary with charts
• Next week predictions
• Smart recommendations
        │
        ▼
📧📱 Multi-Channel Delivery
• Email: PDF + detailed view
• WhatsApp: Summary + PDF link
• App notification: "Seu relatório chegou!"
        │
        ▼
📊 User Engagement
Push: "Como foi sua semana? Veja o relatório!"
```

### 2.5 Budget Alert Flow

```
💰 Smart Budget Monitoring (Real-time)
        │
        ▼ (When 80% budget reached)
🚨 Smart Alert Trigger
        │
        ▼
📱 Push Notification
"⚠️ Cuidado! Você já gastou 80% do orçamento"
        │
        ▼ (User opens app)
📊 Budget Dashboard
Visual: Red zone warning
"Gastou: R$ 80.000 de R$ 100.000"
"Restam: R$ 20.000 (20%)"
        │
        ▼
🧠 AI Recommendations
"Para terminar a obra você precisa de mais R$ 15.000"
"Considere aumentar orçamento ou reduzir acabamentos"
        │
        ▼
⚙️ Action Options
[💰 Aumentar Orçamento] 
[📊 Ver Detalhes dos Gastos]
[💡 Dicas de Economia]
        │
        ▼ (If "Ver Detalhes")
📈 Expense Breakdown
• Material: R$ 45.000 (56%)
• Mão de obra: R$ 25.000 (31%)  
• Acabamentos: R$ 10.000 (13%)
"💡 Você pode economizar R$ 5k nos acabamentos"
```

---

## 3. Mobile PWA Architecture

### 3.1 PWA Structure

```
┌─────────────────────────────────────────────────────────────┐
│                PWA COMPONENTS                               │
├─────────────────┬─────────────────┬─────────────────────────┤
│   📸 Camera     │   📊 Dashboard  │   📱 Offline            │
│   Component     │   Component     │   Storage               │
├─────────────────┼─────────────────┼─────────────────────────┤
│   🔍 OCR        │   💰 Budget     │   🔄 Sync               │
│   Processor     │   Tracker       │   Manager               │
├─────────────────┼─────────────────┼─────────────────────────┤
│   📈 Progress   │   🔔 Notifications │  ⚙️ Settings        │
│   Timeline      │   Handler       │   Component             │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### 3.2 Offline-First Design

```javascript
// Service Worker Strategy
const CACHE_STRATEGY = {
  photos: 'cache-first', // Always available offline
  dashboard: 'network-first', // Fresh data when possible
  ocr: 'network-only', // Requires internet
  reports: 'stale-while-revalidate' // Show cached, update background
};

// Offline Data Flow
User Takes Photo (Offline)
        ↓
Store in IndexedDB
        ↓ 
Show "📤 Aguardando sincronização"
        ↓
When online: Auto-upload
        ↓
Process OCR in cloud
        ↓
Update local data
        ↓
Show "✅ Sincronizado!"
```

### 3.3 Smart Camera Integration

```javascript
// Smart Photo Capture
const SmartCamera = {
  // Receipt Detection
  detectReceipt: async (imageData) => {
    const analysis = await visionAPI.analyze(imageData);
    return {
      isReceipt: analysis.textDetection.confidence > 0.8,
      suggestions: [
        "Melhore a iluminação",
        "Centralize o documento",
        "Remova sombras"
      ]
    };
  },

  // Progress Photo Guidelines
  progressPhotoGuide: {
    foundation: "Fotografe toda a base da construção",
    walls: "Mostre as paredes de pelo menos 2 ângulos",
    roofing: "Foto geral do telhado completo",
    finishing: "Detalhes dos acabamentos instalados"
  },

  // Auto-Enhancement
  enhancePhoto: async (photo) => {
    return await imageProcessor.optimize(photo, {
      brightness: 'auto',
      contrast: 'enhance',
      sharpness: 'improve'
    });
  }
};
```

---

## 4. Simplified Database Schema

### 4.1 Core Tables (Minimalist)

```sql
-- Single User Table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT NOW()
);

-- User's Project
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    name VARCHAR(100) NOT NULL, -- "Minha Casa"
    type VARCHAR(20) DEFAULT 'house', -- house|apartment|commercial  
    total_budget DECIMAL(12,2) NOT NULL,
    start_date DATE NOT NULL,
    expected_end_date DATE,
    current_phase_id UUID,
    progress_percentage INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Pre-defined Construction Phases
CREATE TABLE phases (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    name VARCHAR(100) NOT NULL, -- "Fundação e Estrutura"
    phase_order INTEGER NOT NULL, -- 1,2,3,4,5
    status VARCHAR(20) DEFAULT 'not_started', -- not_started|in_progress|completed
    start_date DATE,
    completion_date DATE,
    progress_percentage INTEGER DEFAULT 0
);

-- Materials with OCR Data
CREATE TABLE materials (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    name VARCHAR(200) NOT NULL, -- "Cimento CP2 50kg"
    category VARCHAR(50) NOT NULL, -- Auto-categorized
    quantity DECIMAL(10,2) NOT NULL,
    unit VARCHAR(20) NOT NULL, -- "saco", "unidade", "metro"
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    purchase_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'bought', -- bought|used
    receipt_photo_url TEXT,
    ocr_confidence DECIMAL(3,2), -- OCR accuracy score
    created_at TIMESTAMP DEFAULT NOW()
);

-- Progress Photos
CREATE TABLE progress_photos (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    phase_id UUID REFERENCES phases(id),
    photo_url TEXT NOT NULL,
    caption TEXT,
    gps_latitude DECIMAL(10,8),
    gps_longitude DECIMAL(11,8),
    taken_at TIMESTAMP DEFAULT NOW()
);

-- Auto-Generated Reports
CREATE TABLE reports (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    report_type VARCHAR(20) DEFAULT 'weekly', -- weekly|monthly
    report_date DATE NOT NULL,
    pdf_url TEXT,
    email_sent BOOLEAN DEFAULT FALSE,
    whatsapp_sent BOOLEAN DEFAULT FALSE,
    generated_at TIMESTAMP DEFAULT NOW()
);

-- Smart Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type VARCHAR(30) NOT NULL, -- budget_alert|timeline_delay|material_shortage
    title VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 5. Smart OCR Processing Pipeline

### 5.1 Receipt Processing Flow

```javascript
class SmartOCRProcessor {
  async processReceipt(photoBuffer) {
    // Step 1: Image Enhancement
    const enhancedImage = await this.enhanceImage(photoBuffer);
    
    // Step 2: Google Cloud Vision OCR
    const ocrResult = await this.googleVisionOCR(enhancedImage);
    
    // Step 3: Smart Text Parsing
    const parsedData = await this.parseReceiptText(ocrResult.text);
    
    // Step 4: Material Categorization
    const categorizedItems = await this.categorizeItems(parsedData.items);
    
    // Step 5: Confidence Scoring
    const finalResult = await this.scoreConfidence(categorizedItems);
    
    return {
      success: true,
      confidence: finalResult.averageConfidence,
      items: finalResult.items,
      total: finalResult.total,
      supplier: finalResult.supplier,
      date: finalResult.date,
      needsReview: finalResult.averageConfidence < 0.8
    };
  }

  async parseReceiptText(fullText) {
    const patterns = {
      // Brazilian receipt patterns
      items: /(\d+)\s+([A-ZÁÊÇ\s]+)\s+([\d,]+)\s+(\d+[,\d]*)/g,
      total: /TOTAL.*?R?\$?\s?([\d,]+)/i,
      date: /(\d{2}\/\d{2}\/\d{4})/,
      supplier: /^([A-ZÁÊÇ\s]+)(?=\n|CNPJ)/m
    };

    const items = [];
    let match;
    
    while ((match = patterns.items.exec(fullText)) !== null) {
      items.push({
        quantity: parseFloat(match[1]),
        name: match[2].trim(),
        unitPrice: parseFloat(match[3].replace(',', '.')),
        total: parseFloat(match[4].replace(',', '.'))
      });
    }

    return {
      items,
      total: this.extractTotal(fullText),
      date: this.extractDate(fullText),
      supplier: this.extractSupplier(fullText)
    };
  }

  async categorizeItems(items) {
    const categories = {
      'Material de Construção': [
        'cimento', 'tijolo', 'bloco', 'areia', 'brita', 'cal', 'argamassa'
      ],
      'Instalações': [
        'fio', 'cabo', 'cano', 'tubo', 'registro', 'torneira', 'chuveiro'
      ],
      'Acabamentos': [
        'tinta', 'piso', 'azulejo', 'cerâmica', 'porta', 'janela'
      ],
      'Ferramentas': [
        'furadeira', 'martelo', 'parafuso', 'prego', 'serra'
      ]
    };

    return items.map(item => {
      const itemName = item.name.toLowerCase();
      let category = 'Outros';
      
      for (const [cat, keywords] of Object.entries(categories)) {
        if (keywords.some(keyword => itemName.includes(keyword))) {
          category = cat;
          break;
        }
      }

      return {
        ...item,
        category,
        confidence: this.calculateItemConfidence(item)
      };
    });
  }
}
```

### 5.2 Smart Suggestions Engine

```javascript
class SmartSuggestionsEngine {
  async generateSuggestions(projectData) {
    const suggestions = [];
    
    // Budget Analysis
    if (projectData.budgetUsed > 0.8) {
      suggestions.push({
        type: 'budget_warning',
        priority: 'high',
        title: '⚠️ Orçamento quase esgotado',
        message: `Você já gastou ${(projectData.budgetUsed * 100).toFixed(0)}% do orçamento`,
        action: 'review_expenses'
      });
    }

    // Material Optimization
    const excessMaterials = await this.findExcessMaterials(projectData);
    if (excessMaterials.length > 0) {
      suggestions.push({
        type: 'material_excess',
        priority: 'medium',
        title: '📦 Material sobrando',
        message: `Você tem ${excessMaterials[0].name} em excesso`,
        action: 'optimize_usage'
      });
    }

    // Timeline Predictions
    const timelineRisk = await this.assessTimelineRisk(projectData);
    if (timelineRisk.risk > 0.7) {
      suggestions.push({
        type: 'timeline_risk',
        priority: 'high',
        title: '⏰ Risco de atraso',
        message: `Obra pode atrasar ${timelineRisk.estimatedDelay} dias`,
        action: 'accelerate_work'
      });
    }

    // Next Steps Guidance
    const nextSteps = await this.predictNextSteps(projectData);
    suggestions.push({
      type: 'next_steps',
      priority: 'info',
      title: '🎯 Próximos passos',
      message: `Hora de comprar: ${nextSteps.nextMaterials.join(', ')}`,
      action: 'prepare_next_phase'
    });

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1, info: 0 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  async findExcessMaterials(projectData) {
    const usagePatterns = {
      'cimento': { usagePerM2: 3, unit: 'saco' },
      'tijolo': { usagePerM2: 75, unit: 'unidade' },
      'areia': { usagePerM2: 0.05, unit: 'm³' }
    };

    const excess = [];
    
    for (const material of projectData.materials) {
      const pattern = usagePatterns[material.name.toLowerCase()];
      if (pattern) {
        const expectedUsage = projectData.areaM2 * pattern.usagePerM2;
        if (material.quantity > expectedUsage * 1.2) { // 20% buffer
          excess.push({
            ...material,
            excess: material.quantity - expectedUsage,
            suggestion: `Considere usar em outra parte da obra`
          });
        }
      }
    }

    return excess;
  }
}
```

---

## 6. Intelligent Dashboard Components

### 6.1 Smart Dashboard Layout

```javascript
// React Component for Intelligent Dashboard
const SmartDashboard = () => {
  const [projectData, setProjectData] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [weeklyInsights, setWeeklyInsights] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const data = await api.getProjectOverview();
    const aiSuggestions = await api.getSmartSuggestions();
    const insights = await api.getWeeklyInsights();
    
    setProjectData(data);
    setSuggestions(aiSuggestions);
    setWeeklyInsights(insights);
  };

  return (
    <div className="dashboard-container">
      {/* Progress Ring */}
      <ProgressRing 
        percentage={projectData?.progress || 0}
        label="Obra Concluída"
        color={getProgressColor(projectData?.progress)}
      />

      {/* Budget Visual */}
      <BudgetMeter 
        totalBudget={projectData?.totalBudget}
        usedBudget={projectData?.usedBudget}
        projectedTotal={projectData?.projectedTotal}
        alertThreshold={0.8}
      />

      {/* Smart Suggestions */}
      <SuggestionCards suggestions={suggestions} />

      {/* Quick Actions */}
      <QuickActions>
        <ActionButton 
          icon="📸" 
          label="Foto da Nota"
          action={() => openCamera('receipt')}
          primary
        />
        <ActionButton 
          icon="🏗️" 
          label="Progresso"
          action={() => openCamera('progress')}
        />
        <ActionButton 
          icon="📊" 
          label="Relatório"
          action={() => viewReports()}
        />
      </QuickActions>

      {/* Timeline Preview */}
      <TimelinePreview 
        currentPhase={projectData?.currentPhase}
        nextPhases={projectData?.nextPhases}
        onSchedule={projectData?.onSchedule}
      />
    </div>
  );
};
```

### 6.2 Progressive Web App Features

```javascript
// PWA Configuration
const PWA_CONFIG = {
  name: 'Construkto',
  short_name: 'Construkto',
  description: 'Controle sua obra com facilidade',
  theme_color: '#2563eb',
  background_color: '#ffffff',
  display: 'standalone',
  orientation: 'portrait',
  start_url: '/',
  
  // Push Notifications
  notifications: {
    budgetAlerts: true,
    weeklyReports: true,
    timelineUpdates: true,
    materialSuggestions: true
  },

  // Offline Capabilities
  offline: {
    cacheStrategy: 'cache-first',
    syncWhenOnline: true,
    backgroundSync: true
  },

  // Device Features
  deviceAccess: {
    camera: true,
    location: true,
    storage: true,
    notifications: true
  }
};

// Service Worker for Offline Support
self.addEventListener('sync', event => {
  if (event.tag === 'photo-upload') {
    event.waitUntil(syncPhotos());
  }
  if (event.tag === 'material-sync') {
    event.waitUntil(syncMaterials());
  }
});

// Background photo upload
async function syncPhotos() {
  const pendingPhotos = await getOfflinePhotos();
  
  for (const photo of pendingPhotos) {
    try {
      await uploadPhoto(photo);
      await removeOfflinePhoto(photo.id);
      
      // Show success notification
      self.registration.showNotification('Foto sincronizada! 📸', {
        body: 'Sua foto foi processada com sucesso',
        icon: '/icon-192x192.png'
      });
    } catch (error) {
      console.error('Failed to sync photo:', error);
    }
  }
}
```

---

## 7. Automated Report Generation

### 7.1 AI-Powered Weekly Reports

```javascript
class WeeklyReportGenerator {
  async generateWeeklyReport(projectId, weekDate) {
    // Collect data from the week
    const weekData = await this.collectWeekData(projectId, weekDate);
    
    // Generate AI insights
    const insights = await this.generateInsights(weekData);
    
    // Create visual report
    const reportHTML = await this.createHTMLReport(weekData, insights);
    
    // Generate PDF
    const pdfBuffer = await this.generatePDF(reportHTML);
    
    // Send via multiple channels
    await this.distributeReport(projectId, pdfBuffer, insights);
    
    return {
      success: true,
      reportId: uuidv4(),
      insights: insights.summary,
      distributionStatus: 'sent'
    };
  }

  async collectWeekData(projectId, weekDate) {
    const startDate = moment(weekDate).startOf('week');
    const endDate = moment(weekDate).endOf('week');

    const [materials, photos, expenses, progress] = await Promise.all([
      db.materials.findAll({
        where: {
          project_id: projectId,
          purchase_date: { [Op.between]: [startDate, endDate] }
        }
      }),
      db.progress_photos.findAll({
        where: {
          project_id: projectId,
          taken_at: { [Op.between]: [startDate, endDate] }
        }
      }),
      this.calculateWeeklyExpenses(projectId, startDate, endDate),
      this.calculateWeeklyProgress(projectId, startDate, endDate)
    ]);

    return {
      materials,
      photos,
      expenses,
      progress,
      weekPeriod: `${startDate.format('DD/MM')} - ${endDate.format('DD/MM/YYYY')}`
    };
  }

  async generateInsights(weekData) {
    const insights = {
      progressInsight: this.analyzeProgress(weekData.progress),
      budgetInsight: this.analyzeBudget(weekData.expenses),
      materialInsight: this.analyzeMaterials(weekData.materials),
      timelineInsight: this.analyzeTimeline(weekData.progress),
      recommendations: [],
      summary: ''
    };

    // Generate smart recommendations
    if (weekData.expenses.weekTotal > weekData.expenses.averageWeekly * 1.5) {
      insights.recommendations.push({
        type: 'budget',
        message: 'Você gastou 50% mais que a média semanal. Revise os próximos gastos.',
        priority: 'high'
      });
    }

    if (weekData.progress.weeklyIncrease < 5) {
      insights.recommendations.push({
        type: 'timeline',
        message: 'Progresso lento esta semana. Considere acelerar o ritmo.',
        priority: 'medium'
      });
    }

    // Generate natural language summary
    insights.summary = this.generateNaturalLanguageSummary(insights);

    return insights;
  }

  generateNaturalLanguageSummary(insights) {
    const templates = [
      `Esta semana sua obra avançou ${insights.progressInsight.percentage}%. `,
      `Você gastou R$ ${insights.budgetInsight.weekTotal.toLocaleString()} `,
      `${insights.budgetInsight.trend === 'up' ? '(mais que a média)' : '(dentro da média)'}. `,
      `${insights.timelineInsight.status === 'on_track' ? 'Sua obra está no prazo! ✅' : 'Atenção ao cronograma ⚠️'}`
    ];

    return templates.join('');
  }

  async createHTMLReport(weekData, insights) {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Relatório Semanal - ${weekData.project.name}</title>
        <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
            .metric-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 30px 0; }
            .metric-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); text-align: center; }
            .metric-value { font-size: 2.5em; font-weight: bold; color: #667eea; margin-bottom: 10px; }
            .photo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin: 20px 0; }
            .photo-card img { width: 100%; height: 200px; object-fit: cover; border-radius: 8px; }
            .insight-box { background: #f8fafc; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; }
            .recommendation { background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 10px 0; border-radius: 0 8px 8px 0; }
            .progress-bar { background: #e2e8f0; height: 20px; border-radius: 10px; overflow: hidden; margin: 20px 0; }
            .progress-fill { background: linear-gradient(90deg, #10b981, #059669); height: 100%; transition: width 0.3s ease; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>📊 Relatório Semanal</h1>
            <h2>${weekData.project.name}</h2>
            <p>Período: ${weekData.weekPeriod}</p>
        </div>

        <div style="max-width: 1200px; margin: 0 auto; padding: 20px;">
            <!-- AI Summary -->
            <div class="insight-box">
                <h3>🤖 Resumo Inteligente</h3>
                <p style="font-size: 1.1em; line-height: 1.6;">${insights.summary}</p>
            </div>

            <!-- Metrics Grid -->
            <div class="metric-grid">
                <div class="metric-card">
                    <div class="metric-value">${weekData.progress.totalPercentage}%</div>
                    <div>Progresso Total</div>
                    <div style="color: #10b981; font-size: 0.9em;">+${weekData.progress.weeklyIncrease}% esta semana</div>
                </div>
                
                <div class="metric-card">
                    <div class="metric-value">R$ ${weekData.expenses.weekTotal.toLocaleString()}</div>
                    <div>Gasto Semanal</div>
                    <div style="color: ${weekData.expenses.trend === 'up' ? '#ef4444' : '#10b981'}; font-size: 0.9em;">
                        ${weekData.expenses.trend === 'up' ? '↗️ Acima da média' : '✅ Dentro da média'}
                    </div>
                </div>

                <div class="metric-card">
                    <div class="metric-value">${weekData.materials.length}</div>
                    <div>Materiais Comprados</div>
                    <div style="color: #6366f1; font-size: 0.9em;">Total: R$ ${weekData.materials.reduce((sum, m) => sum + m.total_price, 0).toLocaleString()}</div>
                </div>

                <div class="metric-card">
                    <div class="metric-value">${weekData.photos.length}</div>
                    <div>Fotos Registradas</div>
                    <div style="color: #8b5cf6; font-size: 0.9em;">Documentação em dia!</div>
                </div>
            </div>

            <!-- Progress Bar -->
            <h3>📈 Progresso da Obra</h3>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${weekData.progress.totalPercentage}%"></div>
            </div>
            <p style="text-align: center; color: #64748b;">
                ${weekData.progress.completedPhases} de ${weekData.progress.totalPhases} etapas concluídas
            </p>

            <!-- Photo Gallery -->
            ${weekData.photos.length > 0 ? `
            <h3>📸 Galeria da Semana</h3>
            <div class="photo-grid">
                ${weekData.photos.map(photo => `
                    <div class="photo-card">
                        <img src="${photo.photo_url}" alt="Progresso da obra">
                        <p style="margin: 10px 0; font-size: 0.9em; color: #64748b;">
                            ${photo.caption || 'Progresso registrado'} - ${moment(photo.taken_at).format('DD/MM')}
                        </p>
                    </div>
                `).join('')}
            </div>
            ` : '<p style="text-align: center; color: #64748b; padding: 40px;">Nenhuma foto registrada esta semana</p>'}

            <!-- Materials List -->
            ${weekData.materials.length > 0 ? `
            <h3>📦 Materiais Adquiridos</h3>
            <div style="background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                ${weekData.materials.map(material => `
                    <div style="padding: 15px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${material.name}</strong>
                            <div style="color: #64748b; font-size: 0.9em;">${material.quantity} ${material.unit}</div>
                        </div>
                        <div style="text-align: right;">
                            <strong>R$ ${material.total_price.toLocaleString()}</strong>
                            <div style="color: #64748b; font-size: 0.9em;">${material.category}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            ` : ''}

            <!-- Recommendations -->
            ${insights.recommendations.length > 0 ? `
            <h3>💡 Recomendações</h3>
            ${insights.recommendations.map(rec => `
                <div class="recommendation">
                    <strong>${rec.type === 'budget' ? '💰' : '⏰'} ${rec.message}</strong>
                </div>
            `).join('')}
            ` : ''}

            <!-- Footer -->
            <div style="text-align: center; margin-top: 50px; padding-top: 30px; border-top: 1px solid #e2e8f0; color: #64748b;">
                <p>Relatório gerado automaticamente pelo Construkto</p>
                <p>📱 Acesse: <a href="https://app.construkto.com" style="color: #667eea;">app.construkto.com</a></p>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  async distributeReport(projectId, pdfBuffer, insights) {
    const user = await db.users.findOne({
      where: { id: projectId }
    });

    // Email with PDF
    await emailService.sendWeeklyReport({
      to: user.email,
      subject: `📊 Relatório Semanal - ${insights.summary}`,
      html: this.createEmailHTML(insights),
      attachments: [{
        filename: 'relatorio_semanal.pdf',
        content: pdfBuffer
      }]
    });

    // WhatsApp with summary + PDF link
    if (user.phone) {
      const pdfUrl = await this.uploadPDFToCloud(pdfBuffer);
      
      await whatsappService.sendMessage({
        to: user.phone,
        message: `🏠 *Relatório da sua obra!*\n\n${insights.summary}\n\n📄 Ver completo: ${pdfUrl}`
      });
    }

    // Push notification
    await pushService.sendNotification({
      userId: user.id,
      title: '📊 Seu relatório chegou!',
      body: insights.summary,
      action: 'view_report'
    });

    return { success: true };
  }
}
```

---

## 8. Testing Strategy for Single User

### 8.1 User Experience Testing

```javascript
describe('Single User Experience Tests', () => {
  describe('First Time User Flow', () => {
    it('should complete onboarding in under 3 minutes', async () => {
      const startTime = Date.now();
      
      await user.openApp();
      await user.enterBasicInfo({
        projectName: 'Minha Casa',
        budget: 100000,
        type: 'house'
      });
      await user.takeFirstPhoto('sample_receipt.jpg');
      await user.confirmOCRResults();
      await user.completeTutorial();
      
      const completionTime = Date.now() - startTime;
      expect(completionTime).toBeLessThan(180000); // 3 minutes
    });

    it('should show clear guidance for non-technical users', async () => {
      await user.openCamera();
      
      const guidance = await user.getCameraGuidance();
      expect(guidance).toContain('Centralize a nota fiscal');
      expect(guidance).toContain('Melhore a iluminação');
      
      const result = await user.takePhoto('blurry_receipt.jpg');
      expect(result.suggestions).toContain('Tente com mais luz');
    });
  });

  describe('Daily Usage Patterns', () => {
    it('should handle typical daily workflow in under 30 seconds', async () => {
      const startTime = Date.now();
      
      await user.openApp();
      await user.takePhoto('receipt.jpg');
      await user.confirmOCRResults();
      await user.viewUpdatedBudget();
      
      const completionTime = Date.now() - startTime;
      expect(completionTime).toBeLessThan(30000); // 30 seconds
    });

    it('should work offline and sync when back online', async () => {
      await user.goOffline();
      await user.takePhoto('progress_photo.jpg');
      
      const offlineStatus = await user.getOfflineStatus();
      expect(offlineStatus.pendingUploads).toBe(1);
      
      await user.goOnline();
      await user.waitForSync();
      
      const onlineStatus = await user.getSyncStatus();
      expect(onlineStatus.pendingUploads).toBe(0);
    });
  });

  describe('Error Recovery', () => {
    it('should handle OCR failures gracefully', async () => {
      await user.takePhoto('unreadable_receipt.jpg');
      
      const result = await user.getOCRResult();
      expect(result.confidence).toBeLessThan(0.5);
      
      const fallbackOptions = await user.getFallbackOptions();
      expect(fallbackOptions).toContain('Digitar manualmente');
      expect(fallbackOptions).toContain('Tirar nova foto');
    });

    it('should provide helpful error messages', async () => {
      await user.exceedBudgetLimit();
      
      const alert = await user.getBudgetAlert();
      expect(alert.title).toContain('Cuidado');
      expect(alert.message).not.toContain('Error');
      expect(alert.message).toContain('R);
    });
  });
});
```

### 8.2 Performance Testing for Mobile

```javascript
describe('Mobile Performance Tests', () => {
  it('should load dashboard in under 2 seconds on 3G', async () => {
    await network.simulate3G();
    
    const startTime = Date.now();
    await user.openApp();
    await user.waitForDashboardLoad();
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(2000);
  });

  it('should handle photo processing without blocking UI', async () => {
    const photo = await user.takePhoto('large_receipt.jpg');
    
    // UI should remain responsive during OCR
    const dashboardClickable = await user.isDashboardClickable();
    expect(dashboardClickable).toBe(true);
    
    await user.waitForOCRCompletion();
    const result = await user.getOCRResult();
    expect(result.success).toBe(true);
  });

  it('should maintain good performance with 100+ materials', async () => {
    await database.seedMaterials(100);
    
    const startTime = Date.now();
    await user.openMaterialsList();
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(1000);
  });
});
```

---

Este documento técnico fornece uma arquitetura completa focada no usuário único (proprietário da obra), com fluxos ultra-simplificados, interface mobile-first, e automações inteligentes para pessoas leigas em construção. A documentação inclui desde a arquitetura técnica até estratégias de teste específicas para esse público-alvo.