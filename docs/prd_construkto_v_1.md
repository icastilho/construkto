**Product Requirements Document (PRD)**

**Product Name:** Construkto  
**Document Owner:** Ítalo Castilho  
**Version:** 1.0  
**Last Updated:** 19/08/2025

---

### 1. Overview

**1.1 Summary**

O Construkto é um sistema criado especialmente para pessoas sem conhecimento técnico em construção, que desejam acompanhar obras residenciais ou comerciais de forma clara e segura. A plataforma oferece uma visão simplificada, mas completa, do andamento da obra — incluindo materiais, cronograma, custos, qualidade da execução e relatórios semanais — ajudando os usuários a evitar erros, atrasos e surpresas desagradáveis.

**1.2 Objectives & Goals**

• Oferecer controle centralizado de obras para diversos perfis de usuário  
• Reduzir atrasos, desperdícios e retrabalho nas obras  
• Melhorar a comunicação entre cliente, engenheiro e equipe de obra  
• Facilitar o registro e o acompanhamento da execução via relatórios automatizados

**1.3 Success Metrics**

• % de usuários que registram materiais e cronograma diariamente  
• Redução média do desperdício de materiais relatado  
• Redução no número de dias de atraso por obra  
• Adoção do sistema em pelo menos X obras ativas após 3 meses

---

### 2. User Personas

**2.1 Primary Users**

**🧟 Proprietário(a) da Obra**  
• Perfil: Pessoa física, sem conhecimento técnico em construção.  
• Necessidades: Entender o que está sendo feito, acompanhar gastos e prazos, identificar problemas com antecedência.  
• Dores: Falta de visibilidade, dependência de terceiros para obter informações, receio de ser enganado ou ter prejuízos.  

**👷 Engenheiro(a) / Mestre de Obras**  
• Perfil: Profissional técnico responsável pela execução da obra.  
• Necessidades: Registrar o andamento da obra, controlar materiais, documentar entregas e comunicar-se com o cliente.  
• Dores: Falta de padronização nos relatórios, retrabalho na comunicação com o cliente, perda de tempo com controles manuais.  

**🏧 Pequena Empresa de Construção**  
• Perfil: Empresa com 1 a 5 obras em andamento simultaneamente, com gestão ainda informal.  
• Necessidades: Ter uma ferramenta de gestão acessível, com controle de custos e progresso das obras.  
• Dores: Falta de sistemas integrados, dificuldade de centralizar informações e compartilhar status com clientes.

---

### 3. Features & Requirements

**3.1 Core Features**

#### 🔹 MVP (versão inicial)

• **Gestão de Materiais**  
 – Cadastro de materiais com nome, unidade, fornecedor e valor  
 – Registro de status: pedido / comprado / entregue / consumido  
 – Estoque em tempo real com alertas de falta ou sobra  
 – Upload de orçamentos e notas fiscais  
 – Leitura automática via OCR para extrair itens e valores

• **Cronograma da Obra**  
 – Criação de etapas e subetapas (ex: fundação, alvenaria, acabamento)  
 – Linha do tempo visual (Gantt simplificado)  
 – Checklist de tarefas diárias/semanal  
 – Alertas de atraso

• **Controle Financeiro**  
 – Comparativo entre orçamento previsto e realizado  
 – Registro de pagamentos (por fornecedor, tipo e forma de pagamento)  
 – Dashboard com visão de custos acumulados e saldo  
 – Relatórios por etapa da obra

• **Qualidade da Execução**  
 – Checklists por etapa (fundação, estrutura, elétrica etc.)  
 – Upload de fotos e vídeos com anotações  
 – Indicadores de conformidade (OK / Reparo necessário)

• **Relatórios Semanais Automatizados**  
 – Geração de PDF com progresso, materiais usados, custos e pendências  
 – Envio automático por e-mail e WhatsApp

• **Gestão de Usuários e Permissões**  
 – Perfis diferenciados: Dono da obra, Engenheiro/Pedreiro, Fornecedor  
 – Permissões de visualização e edição conforme perfil

• **Integração com OCR**  
 – Extração automática de itens e valores a partir de notas fiscais e orçamentos digitalizados  
 – Suporte a arquivos PDF e imagem (com pré-visualização e correção manual)

#### 🔹 Futuras Funcionalidades

• Integração com fornecedores para solicitação de cotações  
• Previsão de consumo de materiais com apoio de IA  
• Módulo de comparação entre planejado e realizado  
• Relatórios financeiros e operacionais avançados  
• Integração com Google Sheets  
• Modo offline com sincronização posterior  
• Suporte mobile via app ou PWA

---

### 4. Technical Considerations

**4.1 Tech Stack**

• Backend: Node.js com Fastify  
• Frontend: React.js (com opção de PWA para mobile)  
• Banco de Dados: PostgreSQL ou Firebase (dependendo da necessidade de offline)  
• OCR: Google Cloud Vision API  
• Armazenamento de arquivos: Google Cloud Storage  
• Integrações: Google Sheets API, envio via WhatsApp API (ex: Twilio), e-mail (SMTP ou SendGrid)

**4.2 Scalability & Performance**

• Suporte a múltiplas obras por usuário  
• Tempo de resposta máximo por operação: <2 segundos  
• Infraestrutura em nuvem com auto scaling  
• Sincronização eficiente para lançamentos offline (modo campo)

**4.3 Security & Compliance**

• Autenticação com controle de permissões por tipo de usuário  
• Criptografia de dados sensíveis (em trânsito e em repouso)  
• Backups automáticos diários em nuvem  
• Conformidade com LGPD

---

### 5. UX & Design Considerations

• Interface simples e intuitiva, pensada para usuários com pouca familiaridade com tecnologia ou construção  
• Layout visual com ícones e cores para facilitar a identificação de status e etapas da obra  
• Uso de gráficos e indicadores visuais (ex: percentual concluído, semáforos de atraso)  
• Versão mobile responsiva ou PWA com foco em uso no canteiro de obras  
• Fluxos rápidos para ações recorrentes: registrar entrega, marcar etapa como concluída, subir foto  
• Upload de arquivos por drag & drop e captura direta de fotos no mobile  
• Modo escuro para facilitar uso em campo  
• Feedback visual imediato após cada ação  
• Acessibilidade básica: tamanho de fonte ajustável e contraste adequado  
• Separacão clara entre visões de dono da obra, engenheiro e fornecedor

---

### 6. Dependencies & Risks

**6.1 Dependencies**

• APIs de terceiros: Google Cloud Vision, Google Sheets API, WhatsApp API, Google Cloud Storage  
• Infraestrutura em nuvem: Google Cloud Platform  
• Equipe técnica: Backend (Node.js + Fastify), Frontend (React), Designer UI/UX, especialista em OCR

**6.2 Risks & Mitigation**

• Baixa adesão por usuários leigos  
 – Mitigação: onboarding guiado, interface simples, testes com usuários reais  
• Erros na extração via OCR  
 – Mitigação: revisão manual dos dados extraídos, melhoria iterativa  
• Uso em campo com conexão limitada  
 – Mitigação: modo offline com sincronização  
• Atraso nas integrações externas  
 – Mitigação: priorização das integrações críticas (OCR, WhatsApp)  
• Vazamento de dados  
 – Mitigação: criptografia, autenticação segura e backups

---

### 7. Roadmap & Timeline

**Mês 0–1: Planejamento e Design**  
• Validação com usuários reais  
• Definição da arquitetura técnica  
• Protótipos de alta fidelidade

**Mês 2–3: Desenvolvimento do MVP**  
• Gestão de materiais e OCR  
• Cronograma de obra  
• Controle financeiro básico  
• Checklists e upload de fotos  
• Relatórios semanais  
• Permissões de usuários

**Mês 4–6: Lçamento e Versão 2**  
• Dashboard financeiro consolidado  
• Relatórios avançados  
• Integração com Google Sheets

**Mês 7–12: Versão 3 e Escala**  
• Integração com fornecedores  
• IA para previsão de consumo  
• Comparação previsto x realizado  
• Modo offline e apps nativos

---

### 8. Open Questions

• Modelo de monetização: Assinatura mensal  
• Onboarding para usuários leigos: Suporte humano direto  
• Versão mobile: Apps nativos para Android/iOS  
• OCR no MVP: Google Cloud Vision  
• Limite de obras por usuário: Sem limite  
• Envio via WhatsApp: Uso de API oficial  
• Área para fornecedores: Não necessária nesta fase

