# Construkto - Functional Requirements Document (FRD)

**Document Owner:** Technical Documentation Team  
**Based on PRD by:** Átalo Castilho  
**Version:** 2.0 - Single User Simplified  
**Date:** 19/08/2025

---

## 1. Functional Overview

### 1.1 System Purpose
Construkto é um sistema de acompanhamento de obras criado especificamente para **proprietários leigos** que desejam controlar suas construções residenciais ou comerciais sem conhecimento técnico. O sistema oferece uma interface ultra-simplificada para registro de materiais, acompanhamento de gastos, cronograma visual e relatórios automáticos.

### 1.2 System Architecture Overview
- **Frontend:** React.js com PWA para uso mobile no canteiro
- **Backend:** Node.js com Fastify framework
- **Database:** PostgreSQL para dados estruturados
- **File Storage:** Google Cloud Storage para fotos e documentos
- **OCR Processing:** Google Cloud Vision API para leitura automática de notas
- **Email:** EmailJS + Brevo para relatórios automáticos

### 1.3 Core Design Principles
- **Extrema Simplicidade:** Interface com linguagem não-técnica
- **Fluxos Rápidos:** Máximo 3 cliques para qualquer ação
- **Visual First:** Ícones, cores e fotos para comunicar status
- **Mobile Friendly:** Uso principalmente no canteiro de obra
- **Automação Máxima:** Mínima entrada manual de dados

---

## 2. Single User Model

### 2.1 Project Owner (Único Usuário)
**Perfil:**
- Pessoa física sem conhecimento técnico em construção
- Proprietário da obra (casa, apartamento, comércio)
- Usuário de smartphone/tablet com conhecimento básico
- Necessita controlar gastos e andamento da obra

**Principais Necessidades:**
- Entender o que está sendo feito na obra
- Controlar gastos sem estourar o orçamento
- Saber se a obra está no prazo
- Ter evidências fotográficas do progresso
- Receber relatórios simples e automáticos

**Dores que o Sistema Resolve:**
- "Não sei onde está meu dinheiro"
- "Não entendo o que o pedreiro está fazendo"
- "Não sei se a obra está no prazo"
- "Perco notas fiscais e não controlo gastos"
- "Não tenho como provar o que foi feito"

---

## 3. Simplified Module Requirements

### 3.1 Material Management (Gestão de Materiais)

#### 3.1.1 Ultra-Simplified Material Flow
```
Tirar Foto da Nota Fiscal → OCR Extrai Dados → Confirmar Items → Pronto!
```

**Core Features:**
- **Foto da Nota:** Câmera direta do celular
- **OCR Automático:** Sistema lê e extrai todos os itens automaticamente
- **Confirmação Visual:** Usuário apenas confirma se está correto
- **Status Visual:** Ícones coloridos (🔴 Pedido, 🟡 Comprado, 🟢 Usado)
- **Alerta de Sobra:** "Você comprou cimento demais!"
- **Alerta de Falta:** "Precisa comprar mais tijolo!"

**Simplified Input Fields:**
- Material: Extraído automaticamente (ex: "Cimento 50kg")
- Quantidade: Extraída da nota fiscal
- Valor: Extraído automaticamente
- Status: Botão simples "Comprei" / "Usei na obra"

#### 3.1.2 Smart Suggestions
- **Materiais Populares:** Lista pré-definida de materiais comuns
- **Unidades Automáticas:** Sistema já sabe que cimento é "saco", tijolo é "unidade"
- **Fornecedores Locais:** Sugestão baseada na localização do usuário

### 3.2 Simple Schedule (Cronograma Simples)

#### 3.2.1 Phase-Based Timeline
**Etapas Pré-Definidas (Template Residencial):**
1. 🏗️ Fundação e Estrutura
2. 🧱 Alvenaria e Telhado  
3. ⚡ Instalações (Elétrica/Hidráulica)
4. 🎨 Acabamentos
5. 🏡 Finalização

**Visual Timeline:**
- Barra de progresso colorida por etapa
- Cada etapa mostra: Data início, Data prevista fim, % concluído
- Cores intuitivas: Verde (OK), Amarelo (Atenção), Vermelho (Atrasado)

#### 3.2.2 Simple Task Management
- **Check-list Visual:** "✅ Fundação foi concluída?"
- **Foto Obrigatória:** Cada etapa precisa de foto para marcar como concluída
- **Data Automática:** Sistema calcula prazos baseado em médias do mercado
- **Alertas Simples:** "Sua obra está 5 dias atrasada"

### 3.3 Financial Control (Controle Financeiro)

#### 3.3.1 Budget Overview
**Dashboard Visual:**
- **Orçamento Total:** R$ 100.000 (definido pelo usuário)
- **Já Gastou:** R$ 35.000 (35% - barra verde)
- **Restante:** R$ 65.000 (alerta se < 20%)
- **Previsão Final:** "Vai gastar R$ 110.000 no total" (alerta se > orçamento)

#### 3.3.2 Expense Categories
**Categorias Pré-Definidas:**
- 🏗️ Material de Construção (cimento, tijolo, ferro)
- ⚡ Instalações (fios, canos, registros)
- 👷 Mão de Obra (pedreiro, ajudante, especialistas)
- 🎨 Acabamentos (tinta, piso, louças)
- 🚚 Outros (frete, aluguel, diversos)

**Auto-Categorization:**
- OCR identifica tipo de material e categoriza automaticamente
- Usuário apenas confirma se a categoria está correta

### 3.4 Quality Control (Controle de Qualidade)

#### 3.4.1 Photo-Based Quality Checks
**Simple Visual Inspection:**
- **Antes & Depois:** Duas fotos obrigatórias por etapa
- **Check-list Visual:** "A fundação está reta?" (Foto + Sim/Não)
- **Problema Report:** Foto + Descrição simples do problema
- **Status Colors:** 🟢 OK, 🟡 Atenção, 🔴 Problema

#### 3.4.2 Quality Templates
**Pre-defined Checklists:**
- **Fundação:** "Base está nivelada?", "Ferro posicionado?"
- **Alvenaria:** "Paredes estão aprumadas?", "Vãos corretos?"
- **Elétrica:** "Tomadas instaladas?", "Quadro organizado?"
- **Acabamento:** "Piso bem colocado?", "Pintura uniforme?"

### 3.5 Automated Reporting (Relatórios Automáticos)

#### 3.5.1 Weekly Auto-Reports
**Every Sunday at 6 PM:**
- **Progress Summary:** "Sua obra está 40% concluída"
- **Weekly Expenses:** "Você gastou R$ 3.500 esta semana"
- **Photo Gallery:** Principais fotos da semana
- **Next Week:** "Próxima etapa: Iniciar instalação elétrica"
- **Alerts:** "Atenção: Compre fios elétricos até quarta-feira"

**Delivery Methods:**
- 📧 Email com PDF anexo
- 📱 WhatsApp com resumo + link para PDF completo

#### 3.5.2 Smart Notifications
- **Budget Alert:** "Cuidado! Você já gastou 80% do orçamento"
- **Timeline Alert:** "Sua obra está 3 dias atrasada"
- **Material Alert:** "Acabou o cimento, precisa comprar mais"
- **Quality Alert:** "Há 2 dias você não tira fotos da obra"

---

## 4. Simplified User Experience

### 4.1 Mobile-First Interface

#### 4.1.1 Home Dashboard
```
┌─────────────────────────────────┐
│         🏠 Minha Obra           │
├─────────────────────────────────┤
│  📊 40% Concluída              │
│  ▓▓▓▓▓▓░░░░ [Barra Verde]       │
├─────────────────────────────────┤
│  💰 Gastou: R$ 35.000          │
│  💳 Restante: R$ 65.000        │
├─────────────────────────────────┤
│  ⏰ Próxima Etapa:             │
│  ⚡ Instalação Elétrica         │
├─────────────────────────────────┤
│ [📸 Tirar Foto] [📄 Ver Notas] │
│ [📊 Relatórios] [⚙️ Config]    │
└─────────────────────────────────┘
```

#### 4.1.2 Quick Actions (3 Taps Maximum)
1. **Add Material:** Camera → Confirm → Done
2. **Mark Progress:** Photo → Select Phase → Done  
3. **Check Budget:** Dashboard → Category → Details

### 4.2 Simplified Workflows

#### 4.2.1 Material Entry Flow
```
1. Tap "📸 Tirar Foto da Nota"
   ↓
2. Camera opens → Take photo
   ↓
3. OCR processes automatically
   ↓
4. "Encontrei 5 itens, está correto?" 
   [✅ Confirmar] [✏️ Corrigir]
   ↓
5. "Material adicionado! 🎉"
```

#### 4.2.2 Progress Update Flow
```
1. Tap "📸 Progresso da Obra"
   ↓
2. Camera opens → Take photo
   ↓
3. "Que etapa você fotografou?"
   [🏗️ Fundação] [🧱 Alvenaria] [⚡ Elétrica]
   ↓
4. "Etapa concluída?" [Sim] [Ainda trabalhando]
   ↓
5. "Foto salva! Cronograma atualizado 📊"
```

---

## 5. Data Models (Simplified)

### 5.1 Core Entities

```typescript
// Single User Model
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at: Date;
}

// Project Model
interface Project {
  id: string;
  user_id: string;
  name: string; // "Minha Casa"
  type: 'house' | 'apartment' | 'commercial';
  total_budget: number;
  start_date: Date;
  expected_end_date: Date;
  current_phase: string;
  progress_percentage: number;
}

// Simplified Material Model
interface Material {
  id: string;
  project_id: string;
  name: string; // "Cimento CP2 50kg"
  category: string; // "Material de Construção"
  quantity: number;
  unit: string; // "saco", "unidade", "metro"
  unit_price: number;
  total_price: number;
  purchase_date: Date;
  status: 'bought' | 'used';
  receipt_photo: string;
}

// Simple Phase Model  
interface Phase {
  id: string;
  project_id: string;
  name: string; // "Fundação e Estrutura"
  order: number; // 1, 2, 3, 4, 5
  status: 'not_started' | 'in_progress' | 'completed';
  start_date?: Date;
  completion_date?: Date;
  photos: string[];
  notes: string;
}
```

---

## 6. Simplified User Stories

### 6.1 Core User Stories

**Material Management:**
- **As a** property owner, **I want to** take a photo of my receipt, **so that** the system automatically adds all materials to my list
- **As a** property owner, **I want to** see clearly how much I spent this week, **so that** I don't overspend my budget
- **As a** property owner, **I want to** get alerts when I need to buy more materials, **so that** my work doesn't stop

**Progress Tracking:**
- **As a** property owner, **I want to** take photos to show progress, **so that** I have evidence of what was done
- **As a** property owner, **I want to** see a simple timeline of my project, **so that** I know if I'm on schedule
- **As a** property owner, **I want to** mark phases as complete with photos, **so that** I can track real progress

**Financial Control:**
- **As a** property owner, **I want to** see a simple budget dashboard, **so that** I know exactly where my money is going
- **As a** property owner, **I want to** get alerts before I overspend, **so that** I can control my budget
- **As a** property owner, **I want to** categorize expenses automatically, **so that** I don't need to think about accounting

**Reporting:**
- **As a** property owner, **I want to** receive weekly reports automatically, **so that** I stay informed without effort
- **As a** property owner, **I want to** share progress with family via WhatsApp, **so that** everyone stays updated

---

## 7. Simplified Validation Rules

### 7.1 Ultra-Simple Validations

**Material Entry:**
- Photo must be clear (OCR confidence > 70%)
- Price must be positive number
- Quantity must be positive number
- If OCR fails, user can skip and enter manually

**Budget Control:**
- Total budget must be defined before adding expenses
- Alert when 80% of budget is used
- Alert when projected total exceeds budget by 10%

**Progress Photos:**
- Each phase requires minimum 1 photo to mark as complete
- Photos automatically tagged with date/GPS location
- Maximum 10MB per photo

**Timeline:**
- Phases must be completed in order (can't mark Phase 3 complete if Phase 2 isn't done)
- Completion dates automatically recorded
- System suggests realistic timelines based on project type

---

## 8. Error Handling for Non-Technical Users

### 8.1 Friendly Error Messages

**OCR Failures:**
- ❌ "Não consegui ler esta nota fiscal"
- ✅ "Você pode digitar os itens manualmente ou tentar tirar outra foto com melhor iluminação"

**Photo Issues:**
- ❌ "Foto muito escura"
- ✅ "Tente tirar a foto com mais luz ou use o flash"

**Budget Exceeded:**
- ❌ "Budget exceeded by 15%"  
- ✅ "Cuidado! Você já gastou R$ 5.000 a mais do que planejou"

**Network Issues:**
- ❌ "Network error 500"
- ✅ "Sem internet? Seus dados ficarão salvos e serão enviados quando voltar a conexão"

### 8.2 Graceful Degradation

**Offline Mode:**
- Photos saved locally and uploaded when online
- Data entry works offline with sync later
- Clear indicator: "📶 Sem internet - dados serão salvos"

**OCR Backup:**
- If OCR fails, provide simple manual entry
- Pre-filled common materials list
- Voice-to-text option for descriptions

---

## 9. Performance Requirements (User-Focused)

### 9.1 Speed Requirements
- **Photo Upload:** < 3 seconds with progress bar
- **OCR Processing:** < 10 seconds with "Reading receipt..." message
- **Dashboard Load:** < 2 seconds
- **Report Generation:** < 5 seconds

### 9.2 Reliability Requirements
- **Offline Capability:** App works without internet for data entry
- **Data Backup:** All photos/data automatically backed up
- **99.9% Uptime:** System available when user needs it

---

## 10. Success Metrics (User-Centric)

### 10.1 Adoption Metrics
- **Time to First Value:** User completes first material entry < 5 minutes
- **Daily Usage:** User takes at least 1 photo per day during active construction
- **Feature Usage:** 80%+ of users use OCR feature
- **Retention:** 90%+ of users still active after 30 days

### 10.2 Satisfaction Metrics
- **NPS Score:** > 50 (would recommend to other homeowners)
- **Task Completion:** 95%+ success rate for core flows
- **Support Tickets:** < 5% of users need help with core features
- **Budget Control:** 80%+ of users stay within 10% of original budget

---

## 11. Mobile App Requirements

### 11.1 PWA Features
- **Camera Integration:** Direct access to device camera
- **Offline Storage:** Works without internet connection  
- **Push Notifications:** Budget alerts, progress reminders
- **Home Screen Install:** Acts like native app
- **GPS Tagging:** Automatic location tagging for photos

### 11.2 Accessibility for Non-Technical Users
- **Large Touch Targets:** Minimum 44px for easy tapping
- **High Contrast:** Clear visibility in bright sunlight (construction sites)
- **Simple Navigation:** Maximum 3 levels deep
- **Voice Commands:** "Add cement" creates material entry
- **Tutorial Mode:** Step-by-step first-use guidance

---

*This simplified FRD focuses exclusively on the property owner as a single user, with extremely simplified workflows designed for non-technical individuals managing their construction projects.*