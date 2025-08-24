# 🔒 Construkto Security Guide

Este documento descreve as medidas de segurança implementadas no sistema Construkto para proteger dados pessoais e garantir conformidade com a LGPD (Lei Geral de Proteção de Dados).

## 🛡️ Arquitetura de Segurança

### Camadas de Proteção

1. **Rede e Infraestrutura**
   - HTTPS obrigatório em produção
   - Firewall configurado
   - Proxy reverso com Nginx
   - Isolamento de containers Docker

2. **Aplicação**
   - Headers de segurança (CSP, HSTS, etc.)
   - Validação de entrada rigorosa
   - Rate limiting adaptativo
   - Sanitização de dados

3. **Autenticação e Autorização**
   - JWT com refresh tokens
   - Controle de acesso baseado em funções
   - Senhas criptografadas com bcrypt
   - Sessões seguras

4. **Dados**
   - Criptografia de dados sensíveis
   - Anonimização automática
   - Backup criptografado
   - Auditoria completa

## 🔐 Implementações de Segurança

### 1. Security Middleware (`/middleware/security.ts`)

**Recursos Implementados:**
- **CORS**: Configuração dinâmica de origens permitidas
- **Headers de Segurança**: CSP, HSTS, X-Frame-Options, etc.
- **Rate Limiting**: Proteção contra ataques de força bruta
- **HTTPS Redirect**: Redirecionamento automático em produção
- **Request Context**: Tracking de segurança por requisição

**Configuração:**
```typescript
{
  corsOrigins: ['https://app.construkto.com.br'],
  rateLimitWindow: 15 * 60 * 1000, // 15 minutos
  rateLimitMax: 100, // requisições por janela
  enableSecureHeaders: true,
  enableHttpsRedirect: true,
  trustProxy: true
}
```

**Headers de Segurança Aplicados:**
- `Content-Security-Policy`: Prevenção de XSS
- `Strict-Transport-Security`: Força HTTPS
- `X-Content-Type-Options`: Previne MIME sniffing
- `X-Frame-Options`: Previne clickjacking
- `X-XSS-Protection`: Proteção XSS do navegador
- `Referrer-Policy`: Controle de referrer

### 2. Validação e Sanitização (`/middleware/validation.ts`)

**Validações Brasileiras:**
- **CPF**: Validação completa com dígito verificador
- **CNPJ**: Validação para pessoas jurídicas
- **Telefone**: Formatos brasileiros (10/11 dígitos)
- **CEP**: Validação de código postal brasileiro

**Sanitização de Dados:**
- Escape de HTML malicioso
- Limitação de tamanho de strings
- Validação de tipos de arquivo
- Limpeza de caracteres especiais

**Exemplo de Uso:**
```typescript
const schema = {
  body: {
    type: 'object',
    properties: {
      email: CommonSchemas.email,
      phone: CommonSchemas.brazilianPhone,
      cpf: CommonSchemas.cpf,
      budget: CommonSchemas.currency,
    }
  }
};

fastify.post('/endpoint', {
  preValidation: validationMiddleware(schema)
}, handler);
```

### 3. Conformidade LGPD (`/middleware/lgpd.ts`)

**Princípios Implementados:**
- **Finalidade**: Especificação clara do propósito
- **Adequação**: Compatibilidade com finalidades informadas
- **Necessidade**: Limitação ao mínimo necessário
- **Livre Acesso**: Garantia de consulta gratuita
- **Qualidade dos Dados**: Exatidão e atualização
- **Transparência**: Informações claras sobre tratamento
- **Segurança**: Medidas técnicas e administrativas
- **Prevenção**: Adoção de medidas preventivas
- **Não Discriminação**: Tratamento sem fins discriminatórios
- **Responsabilização**: Demonstração de conformidade

**Bases Legais Suportadas:**
- Consentimento do titular
- Execução de contrato
- Cumprimento de obrigação legal
- Exercício regular de direitos
- Proteção da vida ou da incolumidade física
- Tutela da saúde
- Interesse legítimo do controlador
- Proteção do crédito

**Direitos dos Titulares:**
- Confirmação da existência de tratamento
- Acesso aos dados
- Correção de dados incompletos, inexatos ou desatualizados
- Anonimização, bloqueio ou eliminação
- Portabilidade dos dados
- Eliminação dos dados tratados com consentimento
- Informação sobre compartilhamento
- Informação sobre possibilidade de não fornecer consentimento
- Revogação do consentimento

### 4. Criptografia (`/utils/encryption.ts`)

**Algoritmos Utilizados:**
- **AES-256-GCM**: Criptografia simétrica para dados sensíveis
- **PBKDF2**: Derivação de chaves a partir de senhas
- **bcrypt**: Hash de senhas com salt
- **SHA-256**: Hash para pseudonimização

**Dados Criptografados:**
- CPF/CNPJ
- Dados bancários
- Informações médicas
- Documentos pessoais
- Chaves de API

**Exemplo de Uso:**
```typescript
// Criptografar dados pessoais
const encrypted = PersonalDataEncryption.encryptPersonalData(
  cpf, 
  userId
);

// Descriptografar quando necessário
const decrypted = PersonalDataEncryption.decryptPersonalData(
  encrypted, 
  userId
);

// Hash de senha
const passwordHash = await PasswordSecurity.hashPassword(password);

// Verificação de senha
const isValid = await PasswordSecurity.verifyPassword(
  password, 
  passwordHash
);
```

### 5. Auditoria de Segurança (`/middleware/auditLog.ts`)

**Eventos Monitorados:**
- **Autenticação**: Login, logout, falhas
- **Autorização**: Acessos permitidos/negados
- **Dados**: Criação, leitura, modificação, exclusão
- **LGPD**: Exercício de direitos dos titulares
- **Sistema**: Configurações, backups, erros
- **Segurança**: Violações, atividades suspeitas

**Níveis de Risco:**
- **BAIXO**: Operações normais
- **MÉDIO**: Operações sensíveis
- **ALTO**: Operações administrativas
- **CRÍTICO**: Violações de segurança

**Log Structure:**
```typescript
{
  id: "uuid",
  timestamp: "2024-01-01T00:00:00Z",
  eventType: "login_success",
  riskLevel: "low",
  userId: "user-uuid",
  ipAddress: "192.168.1.1",
  userAgent: "Mozilla/5.0...",
  action: "User login",
  resource: "authentication",
  outcome: "success",
  dataProcessingPurpose: "authentication",
  legalBasis: "contract"
}
```

## 🚨 Gestão de Incidentes

### Detecção Automática

1. **Rate Limiting Violations**
   - Mais de 100 req/15min por IP
   - Mais de 5 tentativas de login/15min

2. **Suspicious Activities**
   - Acesso de IPs não brasileiros
   - Tentativas de SQL injection
   - Uploads de arquivos suspeitos

3. **Data Breaches**
   - Falhas de autenticação em massa
   - Acessos não autorizados a dados sensíveis
   - Modificações não auditadas

### Resposta a Incidentes

1. **Immediate Response** (0-1 hora)
   - Bloqueio automático de IPs suspeitos
   - Notificação da equipe de segurança
   - Isolamento de sistemas comprometidos

2. **Investigation** (1-24 horas)
   - Análise de logs de auditoria
   - Identificação do escopo do incidente
   - Preservação de evidências

3. **Recovery** (24-72 horas)
   - Restauração de backups se necessário
   - Patches de segurança
   - Fortalecimento de controles

4. **Post-Incident** (72+ horas)
   - Relatório detalhado do incidente
   - Notificação à ANPD se aplicável
   - Lessons learned e melhorias

## 📋 Conformidade LGPD

### Registro de Atividades de Tratamento

**Dados Coletados:**
- **Identificação**: Nome, email, telefone, CPF
- **Localização**: Endereço, CEP, cidade, estado
- **Projeto**: Informações da obra, orçamentos
- **Financeiro**: Gastos, fornecedores, notas fiscais
- **Técnico**: Fotos, relatórios, progresso

**Finalidades:**
- Prestação do serviço de gestão de obras
- Comunicação com o usuário
- Cumprimento de obrigações legais
- Melhorias do produto

**Bases Legais:**
- Execução de contrato (serviço principal)
- Interesse legítimo (melhorias)
- Consentimento (marketing)
- Obrigação legal (documentos fiscais)

**Tempo de Retenção:**
- Dados pessoais: 5 anos após encerramento
- Dados financeiros: 10 anos (legislação fiscal)
- Logs de auditoria: 5 anos
- Dados anonimizados: Indefinido

### Direitos dos Titulares

**Portal de Privacidade**: `/api/v1/privacy`

**Endpoints Implementados:**
- `GET /data-access`: Acesso aos dados
- `POST /data-rectification`: Correção de dados
- `DELETE /data-deletion`: Eliminação de dados
- `GET /data-portability`: Portabilidade de dados
- `POST /consent-withdrawal`: Revogação de consentimento
- `GET /processing-activities`: Atividades de tratamento

**Processo de Atendimento:**
1. Validação da identidade do titular
2. Verificação da viabilidade legal
3. Execução da solicitação
4. Confirmação para o titular
5. Log de auditoria da operação

## 🔧 Configuração de Produção

### Variáveis de Ambiente Críticas

```env
# Criptografia
ENCRYPTION_MASTER_KEY=<256-bit-hex-key>
JWT_SECRET=<secure-random-string>
JWT_REFRESH_SECRET=<different-secure-random-string>

# Database
DB_PASSWORD=<strong-password>
DB_SSL=true

# Redis
REDIS_PASSWORD=<secure-password>

# Rate Limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100

# Security
CORS_ORIGIN=https://app.construkto.com.br
SECURE_HEADERS=true
HTTPS_REDIRECT=true

# LGPD
LGPD_CONTACT_EMAIL=privacidade@construkto.com.br
DATA_RETENTION_DAYS=1825
ANONYMIZATION_SCHEDULE=0 2 * * *
```

### Checklist de Segurança

**Antes do Deploy:**
- [ ] Todas as senhas são fortes e únicas
- [ ] Certificados SSL válidos
- [ ] Firewall configurado
- [ ] Backup automático ativo
- [ ] Logs de auditoria funcionando
- [ ] Rate limiting configurado
- [ ] Headers de segurança ativos
- [ ] Validação de entrada implementada
- [ ] Criptografia de dados ativa
- [ ] LGPD compliance validada

**Monitoramento Contínuo:**
- [ ] Alertas de segurança configurados
- [ ] Análise de logs automatizada
- [ ] Scans de vulnerabilidade agendados
- [ ] Backup integrity checks
- [ ] Performance monitoring
- [ ] Uptime monitoring
- [ ] SSL certificate monitoring

## 📞 Contatos de Segurança

**Data Protection Officer (DPO):**
- Email: dpo@construkto.com.br
- Telefone: +55 11 9999-9999

**Equipe de Segurança:**
- Email: security@construkto.com.br
- Emergency: security-emergency@construkto.com.br

**Comunicação de Vulnerabilidades:**
- Email: security-reports@construkto.com.br
- PGP Key: [Key ID]

## 📚 Referências

- [LGPD - Lei 13.709/2018](http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [ANPD - Autoridade Nacional de Proteção de Dados](https://www.gov.br/anpd/pt-br)
- [OWASP Security Guidelines](https://owasp.org/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [ISO 27001](https://www.iso.org/isoiec-27001-information-security.html)

---

**Última Atualização**: Janeiro 2024  
**Versão**: 1.0  
**Status**: Implementado