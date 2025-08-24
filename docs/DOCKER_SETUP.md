# 🐳 Construkto Docker Setup

Este guia explica como configurar e executar o sistema Construkto usando Docker.

## 📋 Pré-requisitos

- Docker 20.10+ instalado
- Docker Compose 2.0+ instalado
- Pelo menos 4GB de RAM disponível
- Portas 80, 3000, 5432, 6379 disponíveis

## 🚀 Configuração Rápida

### Desenvolvimento

```bash
# Clonar o repositório
git clone <repository-url>
cd construkto

# Executar setup de desenvolvimento
./scripts/docker-setup.sh dev
```

Serviços disponíveis:
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000
- **PgAdmin**: http://localhost:5050 (admin@construkto.com / admin)
- **Redis Commander**: http://localhost:8081
- **Mailhog**: http://localhost:8025
- **Swagger UI**: http://localhost:8080

### Produção

```bash
# Configurar variáveis de ambiente
cp .env.production .env
# Editar .env com valores reais

# Executar setup de produção
./scripts/docker-setup.sh prod
```

Serviços disponíveis:
- **Aplicação**: http://localhost
- **Backend API**: http://localhost:3000

## 📁 Estrutura dos Arquivos

```
construkto/
├── docker-compose.yml          # Configuração principal
├── docker-compose.dev.yml      # Sobrescrita para desenvolvimento
├── .env.production             # Template de produção
├── .env.development            # Template de desenvolvimento
├── .env                        # Variáveis ativas (não commitado)
├── backend/
│   ├── Dockerfile             # Multi-stage build do backend
│   └── src/database/init/     # Scripts de inicialização
├── frontend/construkto-app/
│   ├── Dockerfile             # Multi-stage build do frontend
│   └── nginx.conf             # Configuração do Nginx
└── scripts/
    └── docker-setup.sh        # Script de gerenciamento
```

## 🔧 Gerenciamento

### Comandos Básicos

```bash
# Status dos serviços
./scripts/docker-setup.sh status

# Ver logs
./scripts/docker-setup.sh logs
./scripts/docker-setup.sh logs backend

# Parar serviços
./scripts/docker-setup.sh stop

# Reiniciar serviços
./scripts/docker-setup.sh restart
./scripts/docker-setup.sh restart backend

# Limpeza completa
./scripts/docker-setup.sh cleanup
```

### Backup e Restore

```bash
# Criar backup do banco
./scripts/docker-setup.sh backup

# Restaurar backup
./scripts/docker-setup.sh restore backup_file.sql
```

## 🔐 Configuração de Ambiente

### Variáveis Essenciais

```bash
# Banco de dados
DB_PASSWORD=senha_super_segura

# Redis
REDIS_PASSWORD=redis_senha_segura

# JWT (mínimo 256 caracteres)
JWT_SECRET=chave_jwt_super_secreta_256_caracteres_minimo
JWT_REFRESH_SECRET=chave_refresh_diferente_256_caracteres_minimo

# Google Cloud
GOOGLE_CLOUD_PROJECT_ID=seu-projeto-gcp
GOOGLE_CLOUD_STORAGE_BUCKET=seu-bucket-storage
```

### Configuração de Produção

1. **Copiar template**: `cp .env.production .env`
2. **Editar variáveis**: Substituir todos os `CHANGE_THIS`
3. **Validar configuração**: Script verifica automaticamente
4. **Configurar GCP**: Adicionar `backend/config/gcp-service-account.json`

## 🏗️ Arquitetura dos Containers

### Backend (Node.js + TypeScript)
- **Base**: node:18-alpine
- **Multi-stage**: dependencies → build → production
- **Otimizações**: Non-root user, health checks, security headers
- **Volumes**: uploads, logs, config

### Frontend (React + Nginx)
- **Build**: node:18-alpine para build
- **Runtime**: nginx:1.25-alpine
- **Otimizações**: Gzip, cache estático, SPA routing
- **Segurança**: Headers de segurança, non-root user

### Banco de Dados (PostgreSQL)
- **Versão**: PostgreSQL 15 Alpine
- **Locale**: pt_BR.UTF-8
- **Extensions**: uuid-ossp, pg_trgm, btree_gin
- **Health checks**: pg_isready

### Cache (Redis)
- **Versão**: Redis 7 Alpine
- **Persistência**: AOF habilitado
- **Segurança**: Senha obrigatória
- **Health checks**: ping automático

## 🔍 Monitoramento e Logs

### Health Checks

Todos os serviços possuem health checks configurados:

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/api/v1/health"]
  interval: 30s
  timeout: 10s
  retries: 3
```

### Logs Estruturados

```bash
# Logs em tempo real
docker-compose logs -f

# Logs específicos
docker-compose logs -f backend
docker-compose logs -f frontend

# Logs com filtro
docker-compose logs --tail=100 backend
```

## 🚨 Troubleshooting

### Problemas Comuns

1. **Porta em uso**
   ```bash
   # Verificar processos usando a porta
   sudo netstat -tlnp | grep :80
   sudo lsof -i :3000
   ```

2. **Permissões de arquivo**
   ```bash
   # Ajustar permissões
   sudo chown -R $USER:$USER ./backend/uploads
   ```

3. **Build falha**
   ```bash
   # Limpar cache e rebuild
   docker-compose build --no-cache
   docker system prune -f
   ```

4. **Banco não conecta**
   ```bash
   # Verificar logs do PostgreSQL
   docker-compose logs postgres
   
   # Testar conexão manual
   docker-compose exec postgres psql -U construkto_user -d construkto
   ```

### Debug Mode

Para desenvolvimento com debug:

```bash
# Backend com debugger
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d
# Debugger disponível na porta 9229
```

## 🔒 Segurança

### Medidas Implementadas

1. **Containers non-root**: Todos os serviços executam com usuário não-privilegiado
2. **Secrets externos**: Senhas via variáveis de ambiente
3. **Health checks**: Monitoramento automático de saúde
4. **Network isolation**: Rede isolada para inter-comunicação
5. **Headers de segurança**: CSP, HSTS, X-Frame-Options
6. **Rate limiting**: Configurado no Nginx

### Checklist de Produção

- [ ] Todas as senhas alteradas dos valores padrão
- [ ] JWT secrets com 256+ caracteres aleatórios
- [ ] HTTPS configurado (proxy reverso)
- [ ] Backup automático configurado
- [ ] Monitoramento externo configurado
- [ ] Logs centralizados
- [ ] Volumes com backup
- [ ] Firewall configurado

## 📊 Performance

### Otimizações

1. **Multi-stage builds**: Reduz tamanho das imagens
2. **Cache layers**: Docker layer caching
3. **Gzip compression**: Nginx com compressão
4. **Static cache**: Cache longo para assets estáticos
5. **Connection pooling**: PostgreSQL otimizado
6. **Redis caching**: Cache de sessões e dados

### Monitoramento

```bash
# Uso de recursos
docker stats

# Espaço em disco
docker system df

# Análise de imagens
docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
```

## 🤝 Contribuindo

Para contribuir com melhorias na infraestrutura Docker:

1. Testar mudanças em ambiente de desenvolvimento
2. Validar com `./scripts/docker-setup.sh dev`
3. Documentar alterações neste arquivo
4. Submeter pull request

## 📚 Referências

- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [PostgreSQL Docker](https://hub.docker.com/_/postgres)
- [Redis Docker](https://hub.docker.com/_/redis)